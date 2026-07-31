import { createSupabaseServiceRoleClient } from "@/lib/supabase/service-role";
import type { AuthError } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";

/**
 * Auth Admin Helper Layer
 *
 * All Supabase Auth Admin API interactions are centralised here.
 * This file is the single place that imports createSupabaseServiceRoleClient.
 *
 * IMPORTANT: Only import this file from:
 *   - Server Actions ('use server')
 *   - Route Handlers (app/api/*)
 *   - Other server-only modules
 *
 * Never import into Client Components or any file that runs in the browser.
 */

// ─── Return-shape types ───────────────────────────────────────────────────────

export interface AdminUserResult {
  userId: string | null;
  error: AuthError | null;
}

export interface AdminErrorResult {
  error: AuthError | null;
}

export interface AdminUsersListResult {
  users: { id: string; email?: string }[];
  error: AuthError | null;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Creates a new auth user with the given email.
 * Email is automatically confirmed — no password is set upfront.
 * The user can set a password via the reset-password flow.
 */
export async function createAuthUser(email: string): Promise<AdminUserResult> {
  const admin = createSupabaseServiceRoleClient();
  const { data, error } = await admin.auth.admin.createUser({
    email,
    email_confirm: true,
  });
  return {
    userId: data?.user?.id ?? null,
    error,
  };
}

/**
 * Permanently deletes a user from auth.users by their UUID.
 * Call only after all application data cleanup is complete.
 */
export async function deleteAuthUser(userId: string): Promise<AdminErrorResult> {
  const admin = createSupabaseServiceRoleClient();
  const { error } = await admin.auth.admin.deleteUser(userId);
  return { error };
}

/**
 * Updates the email address for an existing auth user.
 * If the update later needs to be rolled back, call this again
 * with the original email address.
 */
export async function updateAuthUserEmail(
  userId: string,
  email: string
): Promise<AdminErrorResult> {
  const admin = createSupabaseServiceRoleClient();
  const { error } = await admin.auth.admin.updateUserById(userId, { email });
  return { error };
}

/**
 * Returns a flat list of all auth users with their id and email.
 * Uses perPage=1000 to retrieve a large page in a single call.
 * For projects with >1000 users, pagination should be added.
 */
export async function listAuthUsers(
  perPage = 1000
): Promise<AdminUsersListResult> {
  const admin = createSupabaseServiceRoleClient();
  const { data, error } = await admin.auth.admin.listUsers({ perPage });
  return {
    users: (data?.users ?? []).map((u) => ({ id: u.id, email: u.email })),
    error,
  };
}

export const getCachedAuthUsers = unstable_cache(
  async () => {
    return listAuthUsers();
  },
  ["auth-users-list"],
  {
    revalidate: 300,
    tags: ["auth-users"]
  }
);

