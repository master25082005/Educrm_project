export interface UIUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  department: string;
  status: string;
  avatar: string;
  dateOfJoining: string | null;
  campus: string | null;
  designation?: string | null;
}

export interface UIStudent {
  id: string | number;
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
  admissionDate?: string | null;
}

export interface UIStudentDetails {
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

export interface UIBatch {
  id: string;
  title: string;
  code: string;
  status: 'Live' | 'Upcoming' | 'Completed' | 'Cancelled';
  scheduleDays: string | null;
  scheduleTime: string | null;
  duration: string | null;
  dateRange: string | null;
  instructorName: string | null;
  theme: string | null;
  // UI decoupled properties
  name: string;
  course: string;
  courseId: string;
  course_id?: string;
  branch: string;
  startDate: string;
  endDate: string;
  days: string;
  time: string;
  studentsEnrolled: number;
  studentsCapacity: number;
  attendanceAvg: number;
  attendanceTrend: string;
  attendanceTrendDirection: 'up' | 'down' | 'none';
  progress: number;
}

export interface UIAssignment {
  id: string;
  studentId: string | null;
  title: string;
  description: string | null;
  status: string;
  dueDate: string | null;
  dueTime: string | null;
  score: string | null;
  maxScore: string | null;
  theme: string | null;
  type: string | null;
  course: string | null;
  batch: string | null;
  submittedAt: string | null;
  grade: string | null;
  feedback: string | null;
  maxMarks: number;
  obtainedMarks: number | null;
  createdAt: string;
}

export interface UIAttendance {
  id: number;
  studentId: string | null;
  date: string;
  day: string | null;
  course: string | null;
  batch: string | null;
  time: string | null;
  status: string | null;
  remarks: string | null;
}

export interface UIStudyMaterial {
  id: number;
  title: string;
  subject: string | null;
  course: string | null;
  batch: string | null;
  type: string | null;
  uploadedBy: string | null;
  uploadDate: string | null;
}

export interface UIAnnouncement {
  id: string;
  title: string;
  content: string;
  type: string | null;
  targetAudience: string | null;
  status: string | null;
  publishDateTime: string | null;
  pinned: boolean | null;
  priority: string | null;
  sender: string | null;
  isNew: boolean | null;
}

export interface UIFeedback {
  id: number;
  studentId: string | null;
  title: string;
  description: string;
  category: string | null;
  status: string | null;
  createdAt: string;
}

export interface UIPerformanceSummary {
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  passPercentage: number;
  completionRate: number;
  totalSubmissions: number;
}

export interface BatchStatistics {
  total: number;
  active: number;
  completed: number;
  studentCount: number;
  averageSize: number;
}

export interface ClassViewModel {
  id: string;
  topic: string;
  description: string;
  batchId: string;
  batchName: string;
  batchCode: string;
  courseName: string;
  date: string;
  time: string;
  duration: string;
  studentsEnrolled: number;
  studentsCapacity: number;
  status: 'Live' | 'Upcoming' | 'Completed' | 'Cancelled';
  startsAt: string;
  endsAt: string;
  mode: 'online' | 'offline';
  meetingUrl?: string | null;
}

export interface ClassStatistics {
  todayClasses: number;
  upcomingClasses: number;
  completedClasses: number;
  studentsToday: number;
  averageAttendance: number;
}
