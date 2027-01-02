// Supabase Edge Function: cleanup-rejected-pumps (PRODUCTION AUDIT — DO NOT DEPLOY)
//
// Modes (JSON body {"mode": "expire" | "storage" | "all"}, default "all"):
//   - "expire":  daily schedule (0 3 * * * UTC = 08:30 AM IST)
//   - "storage": frequent worker schedule (*/15 * * * *)
//   - "all":     runs both phases; Phase 2 STILL runs even if Phase 1 fails.
//
// Auth:
//   - Requires supabase/config.toml verify_jwt = false so the gateway accepts
//     Authorization: Bearer <CLEANUP_CRON_SECRET> (constant-time verified).
//   - Service-role credentials live strictly inside Deno.env (never frontend).

import { createClient } from "jsr:@supabase/supabase-js@2";

const BUCKET_ID = "pump-images";
const MIN_RETENTION_DAYS = 14;
const MAX_PUMPS_PER_RUN = 25;
const STORAGE_BATCH_SIZE = 50;

type RunMode = "expire" | "storage" | "all";

interface StorageErrorShape {
  message?: string;
  statusCode?: string | number;
  status?: number;
  error?: string;
}

function constantTimeEquals(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);

  if (aBytes.length !== bBytes.length) {
    return false;
  }

  let diff = 0;
  for (let i = 0; i < aBytes.length; i++) {
    diff |= aBytes[i] ^ bBytes[i];
  }
  return diff === 0;
}

/**
 * Strict classification: ONLY a confirmed missing object (404 / NoSuchKey /
 * object-not-found) counts as idempotent success.
 * Missing buckets (NoSuchBucket / "bucket not found"), 401/403 auth errors,
 * and 5xx errors MUST be retried as failures.
 */
function isConfirmedObjectNotFound(error: StorageErrorShape): boolean {
  const rawStatus = Number(error.statusCode ?? error.status ?? NaN);
  const code = (error.error ?? "").toLowerCase();
  const message = (error.message ?? "").toLowerCase();

  // Never treat 5xx, bucket-level, or auth errors as object deletion success.
  if (
    (Number.isFinite(rawStatus) && rawStatus >= 500) ||
    rawStatus === 401 ||
    rawStatus === 403 ||
    code.includes("nosuchbucket") ||
    message.includes("bucket not found") ||
    message.includes("unauthorized") ||
    message.includes("forbidden")
  ) {
    return false;
  }

  if (code === "nosuchkey" || message === "object not found") {
    return true;
  }

  return rawStatus === 404 && message.includes("object") && message.includes("not found");
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const cronSecret = Deno.env.get("CLEANUP_CRON_SECRET");
  if (!cronSecret) {
    return jsonResponse(
      { error: "Server misconfiguration: CLEANUP_CRON_SECRET is not set" },
      500,
    );
  }

  const authHeader = req.headers.get("authorization") ?? "";
  if (!constantTimeEquals(authHeader, `Bearer ${cronSecret}`)) {
    return jsonResponse({ error: "Unauthorized" }, 401);
  }

  let mode: RunMode = "all";
  try {
    const raw = await req.text();
    if (raw.trim().length > 0) {
      const parsed = JSON.parse(raw) as { mode?: string };
      if (parsed.mode === "expire" || parsed.mode === "storage" || parsed.mode === "all") {
        mode = parsed.mode;
      } else if (parsed.mode !== undefined) {
        return jsonResponse({ error: "Invalid mode; expected expire, storage, or all" }, 400);
      }
    }
  } catch {
    return jsonResponse({ error: "Invalid JSON body" }, 400);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse(
      { error: "Missing Supabase server environment variables" },
      500,
    );
  }

  const configuredRetention = Number(
    Deno.env.get("REJECTED_PUMP_RETENTION_DAYS") ?? MIN_RETENTION_DAYS,
  );
  if (
    !Number.isInteger(configuredRetention) ||
    configuredRetention < MIN_RETENTION_DAYS
  ) {
    return jsonResponse(
      {
        error: `REJECTED_PUMP_RETENTION_DAYS must be an integer >= ${MIN_RETENTION_DAYS}`,
      },
      400,
    );
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);

  let expireError: string | null = null;
  const pumpResults: Array<{
    pumpId: string;
    deleted: boolean;
    reason?: string;
    enqueuedPhotos?: number;
    error?: string;
  }> = [];

  // ---------------------------------------------------------------------------
  // Phase 1: Bounded candidate lookup & atomic row-locked deletion
  // ---------------------------------------------------------------------------
  if (mode === "expire" || mode === "all") {
    const { data: candidates, error: fetchError } = await supabase.rpc(
      "get_expired_rejected_pumps",
      {
        p_retention_days: configuredRetention,
        p_limit: MAX_PUMPS_PER_RUN,
      },
    );

    if (fetchError) {
      expireError = fetchError.message;
    } else {
      for (const row of candidates ?? []) {
        const { data: result, error: deleteError } = await supabase.rpc(
          "delete_expired_rejected_pump",
          {
            p_pump_id: row.pump_id,
            p_retention_days: configuredRetention,
            p_bucket_id: BUCKET_ID,
          },
        );

        if (deleteError) {
          pumpResults.push({
            pumpId: row.pump_id,
            deleted: false,
            error: deleteError.message,
          });
          continue;
        }

        pumpResults.push({
          pumpId: row.pump_id,
          deleted: Boolean(result?.deleted),
          reason: result?.reason,
          enqueuedPhotos: result?.enqueued_photos ?? 0,
        });
      }
    }
  }

  // ---------------------------------------------------------------------------
  // Phase 2: Durable Storage queue drain (runs EVEN IF Phase 1 failed)
  // ---------------------------------------------------------------------------
  let storageClaimError: string | null = null;
  const storageResults: Array<{
    queueId: string;
    storagePath: string;
    deleted: boolean;
    error?: string;
  }> = [];

  if (mode === "storage" || mode === "all") {
    const { data: queueItems, error: claimError } = await supabase.rpc(
      "claim_storage_cleanup_batch",
      { p_batch_size: STORAGE_BATCH_SIZE },
    );

    if (claimError) {
      storageClaimError = claimError.message;
    } else {
      for (const item of queueItems ?? []) {
        const { error: removeError } = await supabase.storage
          .from(item.bucket_id)
          .remove([item.storage_path]);

        if (
          removeError &&
          !isConfirmedObjectNotFound(removeError as StorageErrorShape)
        ) {
          const { data: markedFailed, error: failRpcError } = await supabase.rpc(
            "fail_storage_cleanup_item",
            {
              p_id: item.id,
              p_claim_token: item.claim_token,
              p_error: removeError.message,
            },
          );

          storageResults.push({
            queueId: item.id,
            storagePath: item.storage_path,
            deleted: false,
            error: failRpcError
              ? `Storage error (${removeError.message}); fail RPC error (${failRpcError.message})`
              : markedFailed !== true
                ? `Storage error (${removeError.message}); claim token no longer owned`
                : removeError.message,
          });
          continue;
        }

        const { data: completed, error: completeRpcError } = await supabase.rpc(
          "complete_storage_cleanup_item",
          {
            p_id: item.id,
            p_claim_token: item.claim_token,
          },
        );

        if (completeRpcError || completed !== true) {
          storageResults.push({
            queueId: item.id,
            storagePath: item.storage_path,
            deleted: false,
            error: completeRpcError
              ? `complete_storage_cleanup_item failed: ${completeRpcError.message}`
              : "complete_storage_cleanup_item rejected stale claim token",
          });
          continue;
        }

        storageResults.push({
          queueId: item.id,
          storagePath: item.storage_path,
          deleted: true,
        });
      }
    }
  }

  const hasFatalPhaseError =
    Boolean(expireError) || Boolean(storageClaimError);

  return jsonResponse(
    {
      mode,
      retentionDays: configuredRetention,
      bucketId: BUCKET_ID,
      expireError,
      pumpsProcessed: pumpResults.length,
      pumpsDeleted: pumpResults.filter((r) => r.deleted).length,
      pumpResults,
      storageClaimError,
      storageClaimed: storageResults.length,
      storageDeleted: storageResults.filter((r) => r.deleted).length,
      storageFailed: storageResults.filter((r) => !r.deleted).length,
      storageResults,
    },
    hasFatalPhaseError ? 500 : 200,
  );
});
