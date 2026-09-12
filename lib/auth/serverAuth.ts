import type { SupabaseClient } from "@supabase/supabase-js";
import type { DBUser } from "../types/database.types";

export async function getCurrentUser(supabase: SupabaseClient): Promise<DBUser | null> {
  const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();

  if (authError || !authUser) return null;

  // 1. Primary lookup by auth user ID
  let { data: userProfile, error: dbError } = await supabase
    .from("users")
    .select("*")
    .eq("id", authUser.id)
    .maybeSingle();

  if (dbError) {
    console.error("[getCurrentUser DB Error]:", dbError);
    return null;
  }

  // 2. Secondary fallback by exact email if id mapping differs
  if (!userProfile && authUser.email) {
    const { data: emailProfile } = await supabase
      .from("users")
      .select("*")
      .ilike("email", authUser.email.trim())
      .maybeSingle();

    if (emailProfile) {
      userProfile = emailProfile;
    }
  }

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

  if (userProfile.account_status === "On Hold") {
    throw new Error("Your account is on hold. Please contact your Institute Owner.");
  }

  return userProfile;
}
