import type { SupabaseClient } from "@supabase/supabase-js";
import type { DBUser } from "../types/database.types";

export async function getCurrentUser(supabase: SupabaseClient): Promise<DBUser | null> {
  const authResult = await supabase.auth.getUser();
  const { data: { user: authUser }, error: authError } = authResult;

  console.log("[getCurrentUser] --- AUTH AUDIT ---");
  console.log("authResult keys:", Object.keys(authResult || {}));
  console.log("authError:", authError ? { message: authError.message, status: authError.status } : "None");
  console.log("authUser exists:", !!authUser);
  if (authUser) {
    console.log(`authUser.id: "${authUser.id}"`);
    console.log(`authUser.email: "${authUser.email || "N/A"}"`);
  }
  console.log("------------------------------------");

  if (authError || !authUser) return null;

  const { data: userProfile, error: dbError } = await supabase
    .from("users")
    .select("*")
    .eq("id", authUser.id)
    .maybeSingle();

  console.log("[getCurrentUser] --- DB USER LOOKUP AUDIT ---");
  console.log(`Query: SELECT * FROM public.users WHERE id = "${authUser.id}"`);
  console.log("dbError:", dbError ? { message: dbError.message, code: dbError?.code } : "None");
  console.log("userProfile exists:", !!userProfile);
  if (userProfile) {
    console.log("userProfile data:", JSON.stringify(userProfile));
  }
  console.log("---------------------------------------------");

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
