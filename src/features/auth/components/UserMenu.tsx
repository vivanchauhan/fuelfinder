"use client";

import { Loader2, LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useSignOut } from "../hooks";

export default function UserMenu() {
  const signOut = useSignOut();

  return (
    <Button
      variant="destructive"
      onClick={() => signOut.mutate()}
      disabled={signOut.isPending}
    >
      {signOut.isPending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Signing out...
        </>
      ) : (
        <>
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </>
      )}
    </Button>
  );
}
