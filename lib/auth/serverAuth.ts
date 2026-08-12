import type { SupabaseClient } from "@supabase/supabase-js";
import type { DBUser } from "../types/database.types";

export async function getCurrentUser(supabase: SupabaseClient): Promise<DBUser | null> {
  const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();

  if (authError || !authUser) return null;

  const { data: userProfile, error: dbError } = await supabase
    .from("users")
    .select("*")
    .eq("id", authUser.id)
    .maybeSingle();

  if (dbError) throw dbError;

  if (!userProfile) {
    console.warn(
      `[Auth Error] Authenticated user exists but profile is missing in public.users.\n` +
      `Auth User ID: ${authUser.id}\n` +
      `Auth Email: ${authUser.email || "N/A"}\n` +
      `Missing Profile: true`
    );
    throw new Error(
      `Authenticated user (${authUser.email || "N/A"})\n` +
      `exists in auth.users\n` +
      `but no matching profile exists in public.users.\n\n` +
      `User ID:\n` +
      `${authUser.id}`
    );
  }

  return userProfile;
}
