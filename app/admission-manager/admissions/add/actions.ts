"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service-role";
import { getAdmissionManagerOrThrow } from "@/lib/auth/admissionManagerAuth";

export interface CreateStudentAdmissionInput {
  fullName: string;
  email: string;
  password?: string;
  phoneCode?: string;
  phoneNumber?: string;
  course: string;
  batch: string;
  studentId: string;
  dob?: string;
  gender?: string;
  city?: string;
  pincode?: string;
  state?: string;
  country?: string;
  address?: string;
  feesProgress?: string;
  referralSource?: string;
  contactTime?: string;
  admissionDate?: string;
  joiningDate?: string;
  notes?: string;
  avatarUrl?: string;
}

export interface CreateStudentAdmissionResult {
  success: boolean;
  message?: string;
  studentDbId?: number;
  authUserId?: string;
  calculatedStatus?: string;
}

/**
 * Calculates admission/student status based on Joining/Admission Date.
 * - joiningDate <= today (local date) => "Active"
 * - joiningDate > today (local date) => "Inactive"
 */
function calculateStudentStatus(joiningDateStr?: string): "Active" | "Inactive" {
  if (!joiningDateStr) return "Active";

  const cleanDate = joiningDateStr.split("T")[0];
  const [year, month, day] = cleanDate.split("-").map(Number);
  if (!year || !month || !day) return "Active";

  const joiningDate = new Date(year, month - 1, day);
  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  if (joiningDate > todayStart) {
    return "Inactive";
  }
  return "Active";
}

/**
 * Server Action for Admission Manager to enroll a new Student and create their Auth + Profile account.
 *
 * Enforces:
 *   1. Caller is authorized as Admission Manager
 *   2. Duplicate email check in auth.users
 *   3. Auto-calculated status from Joining/Admission Date
 *   4. Creates Auth User in auth.users
 *   5. Creates public.users profile with auth.users.id === public.users.id
 *   6. Enrolls record in public.students table
 */
export async function createStudentAdmissionAction(
  input: CreateStudentAdmissionInput
): Promise<CreateStudentAdmissionResult> {
  try {
    // 1. Verify caller is authorized as Admission Manager
    const supabaseServer = await createSupabaseServerClient();
    const amUser = await getAdmissionManagerOrThrow(supabaseServer);

    const admin = createSupabaseServiceRoleClient();

    const cleanName = input.fullName.trim();
    const cleanEmail = input.email.trim().toLowerCase();
    const cleanPassword = input.password?.trim();
    const phone = `${input.phoneCode || "+91"} ${input.phoneNumber || ""}`.trim();
    const dateStr = input.joiningDate || input.admissionDate || new Date().toISOString().split("T")[0];

    if (!cleanName || !cleanEmail || !cleanPassword) {
      return {
        success: false,
        message: "Missing required student credentials: Full Name, Email, or Password.",
      };
    }

    if (cleanPassword.length < 6) {
      return {
        success: false,
        message: "Student login password must be at least 6 characters long.",
      };
    }

    if (!input.pincode || !/^\d{6}$/.test(input.pincode.trim())) {
      return {
        success: false,
        message: "Enter a valid 6-digit pincode.",
      };
    }

    // 2. Check duplicate email in auth.users
    const { data: usersList } = await admin.auth.admin.listUsers({ perPage: 1000 });
    const existingAuthUser = usersList?.users?.find(
      (u) => u.email?.toLowerCase() === cleanEmail
    );

    if (existingAuthUser) {
      return {
        success: false,
        message: `An account with email "${cleanEmail}" already exists in Supabase Auth. Please use a different email for the student.`,
      };
    }

    // 3. Calculate status automatically from joining date
    const calculatedStatus = calculateStudentStatus(dateStr);

    // 4. Create Auth User in auth.users
    const { data: authData, error: authErr } = await admin.auth.admin.createUser({
      email: cleanEmail,
      password: cleanPassword,
      email_confirm: true,
      user_metadata: {
        name: cleanName,
        role: "Student",
        phone: phone,
      },
    });

    if (authErr || !authData?.user?.id) {
      return {
        success: false,
        message: `Failed to create Student Auth account: ${authErr?.message || "Auth error"}`,
      };
    }

    const authUserId = authData.user.id;

    // 5. Create public.users profile (id MUST equal authUserId)
    const { error: profileErr } = await admin.from("users").upsert(
      {
        id: authUserId, // EXACT MATCH
        name: cleanName,
        email: cleanEmail,
        phone: phone,
        role: "Student", // Canonical DB role
        status: calculatedStatus,
        date_of_joining: dateStr,
        department: "Admissions",
        campus: "Main Campus",
        created_by_id: amUser.id,
        reporting_to_id: amUser.id,
        institute_id: amUser.institute_id || null,
      },
      { onConflict: "id" }
    );

    if (profileErr) {
      // Rollback Auth User
      await admin.auth.admin.deleteUser(authUserId);
      return {
        success: false,
        message: `Failed to create application profile for Student: ${profileErr.message}`,
      };
    }

    // 6. Create public.students academic record
    const { data: studentRecord, error: studentErr } = await admin
      .from("students")
      .insert({
        name: cleanName,
        username: input.studentId || `ENR-${Date.now()}`,
        course: input.course,
        batch: input.batch,
        status: calculatedStatus,
        phone: phone,
        avatar_url: input.avatarUrl || null,
        email: cleanEmail,
        dob: input.dob || null,
        gender: input.gender || null,
        city: input.city || null,
        pincode: input.pincode || null,
        state: input.state || null,
        country: input.country || null,
        address: input.address || null,
        fees_progress: input.feesProgress || "0% Paid",
        referral_source: input.referralSource || null,
        contact_time: input.contactTime || null,
        admission_date: dateStr,
        notes: input.notes || null,
      })
      .select()
      .single();

    if (studentErr) {
      // Rollback Auth user & profile
      await admin.from("users").delete().eq("id", authUserId);
      await admin.auth.admin.deleteUser(authUserId);
      return {
        success: false,
        message: `Failed to enroll student record: ${studentErr.message}`,
      };
    }

    // 7. Log action
    try {
      await admin.from("system_logs").insert([
        {
          timestamp: new Date().toISOString(),
          user_name: amUser.name || "Admission Manager",
          module: "Admissions",
          action: "Enrolled Student",
          action_status: "success",
          details: `Enrolled student ${cleanName} (${cleanEmail}) for course ${input.course} with status ${calculatedStatus}`,
          ip_address: "127.0.0.1",
          log_level: "Info",
        },
      ]);
    } catch (e) {
      console.warn("[createStudentAdmissionAction] Logging notice:", e);
    }

    return {
      success: true,
      message: `Student ${cleanName} enrolled successfully with Auth login account (Status: ${calculatedStatus})!`,
      studentDbId: studentRecord?.id,
      authUserId: authUserId,
      calculatedStatus: calculatedStatus,
    };
  } catch (err: any) {
    console.error("[createStudentAdmissionAction] Exception:", err);
    return {
      success: false,
      message: err?.message || "An unexpected server error occurred.",
    };
  }
}
