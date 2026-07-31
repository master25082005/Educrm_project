export interface AssignmentItem {
  id: string;
  title: string;
  type: string;
  course: string;
  batch: string;
  dueDate: string;
  dueTime: string;
  submissions: number;
  totalStudents: number;
  subPct: number;
  status: 'Active' | 'Upcoming' | 'Submitted' | 'Graded' | 'Overdue';
}

export interface AssignmentFilterOptions {
  page?: number;
  pageSize?: number;
  searchQuery?: string;
  statusFilter?: string | null;
  classFilter?: string | null;
  batchFilter?: string | null;
}

export interface AssignmentKPIMetrics {
  total: number;
  active: number;
  upcoming: number;
  submitted: number;
  graded: number;
  overdue: number;
}

export interface AssignmentListResult {
  records: AssignmentItem[];
  stats: AssignmentKPIMetrics;
  totalCount: number;
}

export interface AssignmentDatabaseRow {
  id: string;
  title: string;
  description: string | null;
  status: string;
  total_marks: number | null;
  due_at: string;
  created_at: string;
  classes: {
    id: string;
    title: string;
    batches: {
      id: string;
      name: string;
      courses: {
        name: string;
      } | { name: string }[] | null;
    } | { id: string; name: string; courses: any }[] | null;
  } | { id: string; title: string; batches: any }[] | null;
  assignment_submissions: { count: number }[] | { count: number } | null;
}

export interface DropdownFilters {
  classes: { id: string; title: string }[];
  batches: { id: string; name: string }[];
}

export interface AssignmentDetails {
  id: string;
  title: string;
  description: string | null;
  status: 'Active' | 'Upcoming' | 'Submitted' | 'Graded' | 'Overdue';
  totalMarks: number | null;
  dueDate: string;
  dueTime: string;
  createdDate: string;
  courseName: string;
  batchName: string;
  className: string;
  dueAt: string;
  classId: string;
}

export interface AssignmentAttachment {
  id: string;
  fileName: string;
  filePath: string;
  mimeType: string | null;
  fileSizeStr: string;
  downloadUrl?: string;
}

export interface AssignmentSubmissionItem {
  studentId: string;
  studentName: string;
  rollNumber: string;
  avatar: string;
  status: 'Pending' | 'Submitted' | 'Graded';
  submittedAt: string;
  marks: string;
}

export interface AssignmentSubmissionSummary {
  totalStudents: number;
  submitted: number;
  pending: number;
  graded: number;
  submissionRate: number;
}

export interface AssignmentDetailsResult {
  details: AssignmentDetails;
  attachments: AssignmentAttachment[];
  submissions: AssignmentSubmissionItem[];
  summary: AssignmentSubmissionSummary;
}

export interface CreateAssignmentResult {
  success: boolean;
  assignmentId?: string;
  validationErrors?: Record<string, string>;
  message?: string;
}

export interface EditableAttachment {
  id: string;
  fileName: string;
  filePath: string;
  mimeType: string | null;
  fileSizeStr: string;
  isExisting: boolean;
  file?: File;
  downloadUrl?: string;
}

export interface UpdateAssignmentResult {
  success: boolean;
  validationErrors?: Record<string, string>;
  message?: string;
}

export interface DeleteAssignmentResult {
  success: boolean;
  message?: string;
  redirectTo?: string;
}
