import { DatabaseStudentRow, Student, StudentDetails, StudentDetailsDatabaseRow, StudentExportRow, StudentExportDatabaseRow } from "./types";

function formatEnrollmentDate(enrollmentDate: string | null): string {
  if (!enrollmentDate) return "—";
  try {
    const d = new Date(enrollmentDate);
    return d.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch (e) {
    return enrollmentDate;
  }
}

function mapStatus(dbStatus: string | null): string {
  if (!dbStatus) return "Inactive";
  switch (dbStatus.toLowerCase()) {
    case "active":
      return "Active";
    case "inactive":
      return "Inactive";
    case "completed":
      return "Completed";
    case "withdrawn":
      return "Withdrawn";
    default:
      return "Inactive";
  }
}

export function mapStudent(row: DatabaseStudentRow, emailMap?: Map<string, string>): Student {
  const user = row.student_profiles?.users;
  const name = user?.full_name ?? "Unknown";
  const email = (user?.id && emailMap) ? (emailMap.get(user.id) ?? "") : "";

  return {
    id: row.id,
    name: name,
    roll: row.roll_number ?? "—",
    course: row.courses?.name ?? "—",
    courseId: row.course_id,
    batch: row.batches?.name ?? "—",
    batchId: row.current_batch_id ?? "",
    branch: user?.institutions?.name ?? "—",
    phone: user?.phone ?? "—",
    email: email || "Not Available",
    date: formatEnrollmentDate(row.enrollment_date),
    status: mapStatus(row.status),
    avatar: user?.profile_photo_path ?? `https://i.pravatar.cc/150?u=${row.id}`,
    enrollmentDate: row.enrollment_date,
    gender: row.student_profiles?.gender ?? undefined,
    dateOfBirth: row.student_profiles?.date_of_birth ?? undefined,
    guardianPhone: row.student_profiles?.guardian_phone ?? undefined,
    admissionDate: row.student_profiles?.admission_date ?? undefined,
  };
}

function formatDateTime(isoString: string | null): string {
  if (!isoString) return "—";
  try {
    const d = new Date(isoString);
    return d.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch (e) {
    return isoString;
  }
}

export function mapStudentDetails(row: StudentDetailsDatabaseRow): StudentDetails {
  const profile = row.student_profiles;
  const user = profile?.users;
  const name = user?.full_name ?? "Unknown";

  return {
    id: row.id,
    name: name,
    avatar: user?.profile_photo_path ?? `https://i.pravatar.cc/150?u=${row.id}`,
    rollNumber: row.roll_number ?? "—",
    admissionNumber: row.admission_number ?? "—",
    guardianName: profile?.guardian_name ?? "—",
    guardianPhone: profile?.guardian_phone ?? "—",
    gender: profile?.gender ?? "—",
    dateOfBirth: profile?.date_of_birth ?? "—",
    admissionDate: profile?.admission_date ?? "—",
    phone: user?.phone ?? "—",
    courseName: row.courses?.name ?? "—",
    courseId: row.course_id,
    batchName: row.batches?.name ?? "—",
    batchId: row.current_batch_id ?? "",
    enrollmentDate: formatEnrollmentDate(row.enrollment_date),
    status: mapStatus(row.status),
    branchName: user?.institutions?.name ?? "—",
    createdAt: formatDateTime(row.created_at),
    updatedAt: formatDateTime(row.updated_at),
  };
}

export function mapStudentExportRow(
  row: StudentExportDatabaseRow,
  emailMap?: Map<string, string>
): StudentExportRow {
  const profile = row.student_profiles;
  const user = profile?.users;
  const name = user?.full_name ?? "Unknown";
  const email = (user?.id && emailMap) ? (emailMap.get(user.id) ?? "") : "";

  return {
    "Student Name": name,
    "Email": email || "Not Available",
    "Phone": user?.phone ?? "—",
    "Guardian Name": profile?.guardian_name ?? "—",
    "Guardian Phone": profile?.guardian_phone ?? "—",
    "Gender": profile?.gender ?? "—",
    "Date of Birth": profile?.date_of_birth ?? "—",
    "Admission Date": profile?.admission_date ?? "—",
    "Roll Number": row.roll_number ?? "—",
    "Admission Number": row.admission_number ?? "—",
    "Course": row.courses?.name ?? "—",
    "Batch": row.batches?.name ?? "—",
    "Enrollment Date": formatEnrollmentDate(row.enrollment_date),
    "Status": mapStatus(row.status),
    "Branch": user?.institutions?.name ?? "—",
  };
}
