import { createContext } from "react";
import { Session, User } from "@supabase/supabase-js";

export interface AppUser {
  id: string;
  email: string;
  display_name: string | null;
  bio?: string | null;
  avatar_url: string | null;
  role: string;
  reputation: number;
  contribution_score: number;
  is_verified: boolean;
}

export interface AuthContextType {
  loading: boolean;
  session: Session | null;
  user: User | null;
  profile: AppUser | null;
  isAuthenticated: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);
