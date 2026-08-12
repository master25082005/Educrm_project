export interface DatabaseStudentRow {
  id: string;
  course_id: string;
  current_batch_id: string | null;
  roll_number: string | null;
  status: string | null;
  enrollment_date: string | null;
  courses: {
    name: string | null;
  } | null;
  batches: {
    name: string | null;
  } | null;
  student_profiles: {
    guardian_phone: string | null;
    admission_date: string | null;
    gender: string | null;
    date_of_birth: string | null;
    users: {
      id: string | null;
      full_name: string | null;
      phone: string | null;
      profile_photo_path: string | null;
      institutions: {
        name: string | null;
      } | null;
    } | null;
  } | null;
}

export interface Student {
  id: number | string;
  name: string;
  roll: string;
  course: string;
  courseId: string;
  batch: string;
  batchId: string;
  branch: string;
  phone: string;
  email: string;
  date: string;
  status: string;
  avatar: string;
  enrollmentDate: string | null;
  gender?: string;
  dateOfBirth?: string;
  guardianName?: string;
  guardianPhone?: string;
  admissionDate?: string;
}

export interface CourseOption {
  id: string;
  name: string;
}

export interface BatchOption {
  id: string;
  name: string;
  course_id: string;
  code?: string;
}

export interface StudentStats {
  totalStudents: number;
  activeStudents: number;
  newThisMonth: number;
  totalEnrolled: number;
  placedCompleted: number;
}

export interface StudentsPageData {
  students: Student[];
  courses: CourseOption[];
  batches: BatchOption[];
  stats: StudentStats;
}

export interface CreateStudentPayload {
  name: string;
  email: string;
  phone: string;
  courseId: string;
  batchId: string;
  rollNumber: string;
  admissionNumber: string;
  guardianName?: string;
  gender?: string;
  dateOfBirth?: string;
  guardianPhone?: string;
  admissionDate?: string;
}

export interface CreateStudentRpcPayload {
  full_name: string;
  phone: string;
  institution_id: string;
  course_id: string;
  batch_id: string;
  roll_number: string;
  admission_number: string;
  guardian_name: string | null;
}

export interface UpdateStudentPayload {
  name: string;
  originalEmail: string;
  email: string;
  phone: string;
  courseId: string;
  batchId: string;
  status: string;
  rollNumber?: string;
  admissionNumber?: string;
  guardianName?: string;
  gender?: string;
  dateOfBirth?: string;
  guardianPhone?: string;
  admissionDate?: string;
}

export interface UpdateStudentRpcPayload {
  full_name: string;
  phone: string;
  course_id: string;
  batch_id: string;
  guardian_name: string | null;
  status: string;
}
export interface StudentDetailsDatabaseRow {
  id: string;
  roll_number: string | null;
  admission_number: string | null;
  status: string | null;
  enrollment_date: string | null;
  created_at: string;
  updated_at: string;
  course_id: string;
  current_batch_id: string | null;
  courses: {
    id: string;
    name: string | null;
  } | null;
  batches: {
    id: string;
    name: string | null;
  } | null;
  student_profiles: {
    id: string;
    guardian_name: string | null;
    guardian_phone: string | null;
    admission_date: string | null;
    gender: string | null;
    date_of_birth: string | null;
    created_at: string;
    updated_at: string;
    users: {
      id: string;
      full_name: string | null;
      phone: string | null;
      profile_photo_path: string | null;
      institutions: {
        id: string;
        name: string | null;
      } | null;
    } | null;
  } | null;
}

export interface StudentDetails {
  id: string;
  name: string;
  avatar: string;
  rollNumber: string;
  admissionNumber: string;
  guardianName: string;
  guardianPhone: string;
  gender: string;
  dateOfBirth: string;
  admissionDate: string;
  phone: string;
  email?: string;
  courseName: string;
  courseId: string;
  batchName: string;
  batchId: string;
  enrollmentDate: string;
  status: string;
  branchName: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudentExportRow {
  "Student Name": string;
  "Email": string;
  "Phone": string;
  "Guardian Name": string;
  "Guardian Phone": string;
  "Gender": string;
  "Date of Birth": string;
  "Admission Date": string;
  "Roll Number": string;
  "Admission Number": string;
  "Course": string;
  "Batch": string;
  "Enrollment Date": string;
  "Status": string;
  "Branch": string;
}

export interface StudentExportDatabaseRow {
  roll_number: string | null;
  admission_number: string | null;
  status: string | null;
  enrollment_date: string | null;
  courses: {
    name: string | null;
  } | null;
  batches: {
    name: string | null;
  } | null;
  student_profiles: {
    guardian_name: string | null;
    guardian_phone: string | null;
    admission_date: string | null;
    gender: string | null;
    date_of_birth: string | null;
    users: {
      id: string;
      full_name: string | null;
      phone: string | null;
      institutions: {
        name: string | null;
      } | null;
    } | null;
  } | null;
}

export interface StudentExportOptions {
  mode: "current" | "selected" | "all";
  searchQuery?: string;
  selectedCourse?: string;
  selectedBatch?: string;
  selectedStatus?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  selectedIds?: string[];
  format: "csv" | "xlsx";
  includeColumns?: string[];
}


export interface StudentExportResult {
  success: boolean;
  exportedRows: number;
  totalRows: number;
  format: "csv" | "xlsx";
  filename: string;
  generatedAt: string;
  durationMs: number;
  filtersApplied: boolean;
  exportMode: "current" | "selected" | "all";
}

export type BulkStudentAction = "delete" | "activate" | "deactivate";

export interface BulkStudentActionRequest {
  action: BulkStudentAction;
  studentIds: string[];
}

export interface BulkActionError {
  studentId: string;
  studentName?: string;
  message: string;
}

export interface BulkStudentActionResult {
  success: boolean;
  action: BulkStudentAction;
  totalSelected: number;
  processed: number;
  succeeded: number;
  failed: number;
  durationMs: number;
  completedAt: string;
  errors: BulkActionError[];
}
