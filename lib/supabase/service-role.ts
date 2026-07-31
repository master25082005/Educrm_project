import { createClient } from "@supabase/supabase-js";

/**
 * Creates a Supabase client authenticated with the Service Role key.
 * This client bypasses Row Level Security and has full admin access.
 *
 * IMPORTANT: Only use this client in Server Actions or API routes.
 * Never expose it to the browser. Never use NEXT_PUBLIC_ prefix for this key.
 */
export function createSupabaseServiceRoleClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      "Missing Supabase service role environment variables. " +
      "Ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set server-side."
    );
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
