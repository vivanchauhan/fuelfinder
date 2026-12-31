"use client";

import { ReactNode, useEffect, useState } from "react";

import { Session, User } from "@supabase/supabase-js";

import { supabase } from "@/lib/supabase/browser";
import { AuthContext, AppUser } from "@/contexts/auth-context";
import { getCurrentUser } from "@/features/auth/api/get-current-user";
import { toast } from "sonner";

interface Props {
  children: ReactNode;
}

export default function AuthProvider({ children }: Props) {
  const [loading, setLoading] = useState(true);

  const [session, setSession] = useState<Session | null>(null);

  const [user, setUser] = useState<User | null>(null);

  const [profile, setProfile] = useState<AppUser | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadProfile(userId: string) {
      try {
        const profile = await getCurrentUser(userId);

        if (!mounted) return;

        setProfile(profile);
      } catch (error) {
        console.error(error);

        if (!mounted) return;

        setProfile(null);
      }
    }

    async function initialize() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!mounted) return;

        setSession(session);
        setUser(session?.user ?? null);

        if (session?.user) {
          await loadProfile(session.user.id);
        }
      } catch (error) {
        console.error("Failed to load user session:", error);
        toast.error("Failed to load user session");
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    initialize();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return;

      setSession(session);
      setUser(session?.user ?? null);

      if (session?.user) {
        await loadProfile(session.user.id);
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        loading,
        session,
        user,
        profile,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
