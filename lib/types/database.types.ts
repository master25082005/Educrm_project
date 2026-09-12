export interface DBUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  department: string | null;
  status: string;
  last_login: string | null;
  avatar: string | null;
  date_of_joining: string | null;
  campus: string | null;
  access_level: string | null;
  program_access: string | null;
  last_seen: string | null;
  created_by_id: string | null;
  reporting_to_id: string | null;
  institute_id?: number | null;
  account_status?: string | null;
  created_at: string;
}

export interface DBStudent {
  id: number;
  name: string;
  username: string; // Foreign key target (e.g. ROLL-001)
  course: string | null;
  batch: string | null;
  status: string;
  phone: string | null;
  avatar_url: string | null;
  fees_progress: string | null;
  admission_date: string | null;
  email: string | null;
  dob: string | null;
  gender: string | null;
  city: string | null;
  pincode: string | null;
  state: string | null;
  country: string | null;
  address: string | null;
  referral_source: string | null;
  contact_time: string | null;
  notes: string | null;
  created_at: string;
}

export interface DBBatch {
  id: string;
  title: string;
  code: string;
  status: string;
  schedule_days: string | null;
  schedule_time: string | null;
  duration: string | null;
  date_range: string | null;
  instructor_name: string | null;
  theme: string | null;
  created_at: string;
}

export interface DBAssignment {
  id: string;
  student_id: string | null; // FK to students.username
  title: string;
  description: string | null;
  status: string;
  due_date: string | null;
  due_time: string | null;
  score: string | null;
  max_score: string | null;
  theme: string | null;
  type: string | null;
  course: string | null;
  batch: string | null;
  submitted_at: string | null;
  grade: string | null;
  feedback: string | null;
  max_marks: number;
  obtained_marks: number | null;
  created_at: string;
}

export interface DBAnnouncement {
  id: string;
  title: string;
  content: string;
  type: string | null;
  target_audience: string | null;
  status: string | null;
  publish_date: string | null;
  publish_time: string | null;
  pin_to_top: boolean | null;
  priority: string | null;
  sender: string | null;
  is_new: boolean | null;
  created_at: string;
}

export interface DBStudyMaterial {
  id: number;
  title: string;
  subject: string | null;
  course: string | null;
  batch: string | null;
  type: string | null;
  uploaded_by: string | null;
  upload_date: string | null;
  bucket: string | null;
  path: string | null;
  file_name: string | null;
  mime_type: string | null;
  size: number | null;
  external_url: string | null;
  is_downloadable: boolean | null;
  created_at: string;
}

export interface DBFeedback {
  id: number;
  student_id: string | null; // FK to students.username
  title: string;
  description: string;
  category: string | null;
  status: string | null;
  created_at: string;
}

export interface DBAttendanceRecord {
  id: number;
  student_id: string | null; // FK to students.username
  date: string;
  day: string | null;
  course: string | null;
  batch: string | null;
  time: string | null;
  status: string | null;
  remarks: string | null;
  created_at: string;
}

export interface DBEnrolledCourse {
  id: string;
  student_id: string | null;
  course_id: string | null;
  batch_id: string | null;
  progress_percent: number;
  modules_completed: number;
  total_modules: number;
  created_at: string;
}

export interface DBConversation {
  id: string;
  type: string | null;
  name: string | null;
  created_by: string | null;
  created_at: string;
}

export interface DBMessage {
  id: string;
  conversation_id: string | null;
  sender_id: string | null;
  message: string | null;
  message_type: string | null;
  attachment_url: string | null;
  edited_at: string | null;
  deleted: boolean | null;
  created_at: string;
}

export interface DBAdjustment {
  id: string;
  student_name: string;
  roll_no: string;
  department: string;
  date: string;
  time: string;
  type: string;
  reason_category: string;
  reason_details: string | null;
  amount: number;
  affects: string;
  affects_no: string;
  status: string;
  reference_no: string | null;
  tags: string | null;
  notes: string | null;
  institute_id: number | null;
  created_by: string | null;
  approved_by: string | null;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface DBAdjustmentAttachment {
  id: string;
  adjustment_id: string;
  file_name: string;
  file_path: string;
  file_type: string | null;
  file_size: number | null;
  uploaded_by: string | null;
  created_at: string;
}

export interface DBInvoice {
  id: string;
  name: string;
  roll: string;
  course: string;
  batch: string;
  date: string;
  due_date: string;
  amount: number;
  paid: number;
  status: string;
  academic_year?: string | null;
  invoice_type?: string | null;
  payment_terms?: string | null;
  reference_no?: string | null;
  subtotal?: number | null;
  discount?: number | null;
  tax?: number | null;
  notes?: string | null;
  terms?: string | null;
  items?: any;
  institute_id?: number | null;
  created_by?: string | null;
  created_at: string;
  updated_at?: string | null;
}

export interface DBInstitute {
  id: number;
  name: string;
  code: string;
  contact_person: string | null;
  plan_name: string | null;
  email: string | null;
  phone: string | null;
  status: string | null;
  address: string | null;
  created_at: string;
}

export interface RepositoryResult<T> {
  data: T | null;
  error: Error | null;
}

