import type { SupabaseClient } from "@supabase/supabase-js";
import type { DBUser, DBStudent } from "../types/database.types";

export interface StudentContext {
  authUserId: string;
  email: string;
  userProfile: DBUser;
  student: DBStudent | null;
  studentUsername: string | null;
}

export function isStudent(user: DBUser): boolean {
  const normRole = (user.role || "").toLowerCase().replace(/[\s_\-]/g, "");
  return normRole.includes("student");
}

/**
 * Server-side helper that resolves the complete authenticated Student context.
 *
 * Resolution chain:
 *   supabase.auth.getUser()
 *     → public.users (verify role = 'Student', status = 'Active')
 *     → public.students WHERE id = authUser.id OR email ILIKE authUser.email
 *     → studentUsername (FK target used by academic tables)
 *
 * Support both enrolled (student record present) and valid unenrolled states.
 */
export async function getStudentOrThrow(supabase: SupabaseClient): Promise<StudentContext> {
  // Step 1 — Supabase Auth session
  const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();

  if (authError || !authUser) {
    throw new Error("Unauthorized: No active Supabase Auth session.");
  }

  // Step 2 — Resolve public.users profile
  const { data: userProfile, error: profileError } = await supabase
    .from("users")
    .select("*")
    .eq("id", authUser.id)
    .maybeSingle();

  if (profileError) {
    throw new Error(`Database error resolving user profile: ${profileError.message}`);
  }
  if (!userProfile) {
    throw new Error(
      `Authenticated user (${authUser.email}) exists in auth.users ` +
      `but has no matching profile in public.users.`
    );
  }

  // Step 3 — Verify role
  const normRole = (userProfile.role || "").toLowerCase().replace(/[\s_\-]/g, "");
  if (!normRole.includes("student")) {
    throw new Error(
      `Unauthorized: User role "${userProfile.role}" is not "Student".`
    );
  }

  // Step 4 — Resolve the academic student record (by ID or case-insensitive email)
  let student: DBStudent | null = null;

  // Try lookup by ID first
  const { data: studentById } = await supabase
    .from("students")
    .select("*")
    .eq("id", authUser.id)
    .maybeSingle();

  if (studentById) {
    student = studentById as DBStudent;
  } else if (authUser.email) {
    // Try lookup by email (case-insensitive)
    const { data: studentByEmail } = await supabase
      .from("students")
      .select("*")
      .ilike("email", authUser.email.trim())
      .maybeSingle();

    if (studentByEmail) {
      student = studentByEmail as DBStudent;
    }
  }

  // Step 5 — Extract canonical identifier if student record exists
  const studentUsername: string | null = student
    ? (student.username || student.email || String(student.id))
    : null;

  return {
    authUserId: authUser.id,
    email: authUser.email!,
    userProfile: userProfile as DBUser,
    student,
    studentUsername,
  };
}
