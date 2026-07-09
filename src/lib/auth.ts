import { supabase } from "./supabase";
import type { AuthField, AuthMode, Profile } from "../types/terminal";

type AuthValues = Partial<Record<AuthField, string>>;

export type AuthResult = {
  lines: string[];
  username?: string;
  returnHome?: boolean;
};

async function ensureProfile(userId: string, values: AuthValues) {
  const username = values.username?.trim().toLowerCase();
  const fallbackUsername = values.email?.split("@")[0]?.toLowerCase();
  const displayName = values.displayName?.trim() || null;

  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", userId)
    .maybeSingle();

  if (existingProfile?.username) {
    return existingProfile.username;
  }

  const profileUsername = username || fallbackUsername || `user_${userId.slice(0, 8)}`;
  const { error } = await supabase.from("profiles").upsert({
    id: userId,
    username: profileUsername,
    display_name: displayName,
  });

  if (error) {
    throw new Error(error.message);
  }

  return profileUsername;
}

export async function submitAuth(mode: AuthMode, values: AuthValues): Promise<AuthResult> {
  if (mode === "login") {
    const { error } = await supabase.auth.signInWithPassword({
      email: values.email ?? "",
      password: values.password ?? "",
    });

    if (error) {
      return { lines: [`Login failed: ${error.message}`] };
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { lines: ["Login failed: no active user returned."] };
    }

    try {
      const username = await ensureProfile(user.id, values);
      return {
        lines: ["Login complete.", "Profile connected.", "Returning to home terminal..."],
        username,
        returnHome: true,
      };
    } catch (error) {
      return {
        lines: [
          "Login complete, but profile lookup failed.",
          error instanceof Error ? error.message : "Unknown profile error.",
        ],
      };
    }
  }

  const username = values.username?.trim().toLowerCase() ?? "";
  const displayName = values.displayName?.trim() || null;

  const { data, error } = await supabase.auth.signUp({
    email: values.email ?? "",
    password: values.password ?? "",
    options: {
      data: {
        username,
        display_name: displayName,
      },
    },
  });

  if (error) {
    return { lines: [`Sign up failed: ${error.message}`] };
  }

  if (data.user && data.session) {
    try {
      const profileUsername = await ensureProfile(data.user.id, values);
      return {
        lines: ["Account created.", "Profile connected.", "Returning to home terminal..."],
        username: profileUsername,
        returnHome: true,
      };
    } catch (profileError) {
      return {
        lines: [
          "Account created, but profile setup failed.",
          profileError instanceof Error ? profileError.message : "Unknown profile error.",
        ],
      };
    }
  }

  return {
    lines: [
      "Account created.",
      "Check your email to confirm the account before logging in.",
      "The database trigger should create your profile automatically.",
    ],
  };
}

export async function getCurrentProfile() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, profile: null };
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, username, display_name, bio, avatar_url, created_at, updated_at")
    .eq("id", user.id)
    .maybeSingle<Profile>();

  if (error) {
    throw new Error(error.message);
  }

  return { user, profile };
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(error.message);
  }
}
