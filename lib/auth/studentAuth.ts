import type { SupabaseClient } from "@supabase/supabase-js";
import type { DBUser, DBStudent } from "../types/database.types";

export interface StudentContext {
  authUserId: string;
  email: string;
  userProfile: DBUser;
  student: DBStudent;
  studentUsername: string;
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
 *     → public.students WHERE email = authUser.email
 *     → student.username (FK used by all academic tables)
 *
 * NEVER accepts student identity from URL params, localStorage, or client state.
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

  // Step 3 — Verify role and status
  if (userProfile.role !== "Student") {
    throw new Error(
      `Unauthorized: User role "${userProfile.role}" is not "Student".`
    );
  }
  if (userProfile.status !== "Active") {
    throw new Error(
      `Unauthorized: Student account status is "${userProfile.status}". Only Active accounts may access the portal.`
    );
  }

  // Step 4 — Resolve the academic student record via email
  const { data: student, error: studentError } = await supabase
    .from("students")
    .select("*")
    .eq("email", authUser.email!)
    .maybeSingle();

  if (studentError) {
    throw new Error(`Database error resolving student record: ${studentError.message}`);
  }
  if (!student) {
    throw new Error(
      `No student academic record found in public.students for email: ${authUser.email}. ` +
      `The student must be enrolled before accessing the portal.`
    );
  }

  // Step 5 — Extract the canonical academic identifier
  const studentUsername: string = student.username;

  if (!studentUsername) {
    throw new Error(
      `Student record for ${authUser.email} is missing a username (enrollment number). ` +
      `Contact the administration to complete enrollment.`
    );
  }

  return {
    authUserId: authUser.id,
    email: authUser.email!,
    userProfile: userProfile as DBUser,
    student: student as DBStudent,
    studentUsername,
  };
}
