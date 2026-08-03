export interface DashboardStats {
  activeBatches: number;
  totalStudents: number;
  classesThisWeek: number;
  classesCompleted: number;
  attendanceAvg: number;
}

export interface DashboardClass {
  id: string;
  title: string;
  batchCode: string;
  courseName: string;
  scheduleDays: string;
  scheduleTime: string;
  instructorName: string;
  duration: string;
  dateRange: string;
  status: string;
  theme: string;
}

export interface DashboardAnnouncement {
  id: string;
  title: string;
  content: string;
  publishedAt: string;
  type: string;
  targetAudience: string;
  authorName: string;
  priority: string;
}

export interface DashboardStudent {
  id: string;
  name: string;
  username: string;
  batchName: string;
  courseName: string;
  status: string;
  feesProgress: string;
  avatar: string;
}

export interface DashboardAssignment {
  id: string;
  title: string;
  description: string;
  course: string;
  batch: string;
  dueDate: string;
  dueTime: string;
  status: string;
  score: string;
  maxScore: string;
}

export interface DashboardFeedback {
  id: string;
  studentName: string;
  course: string;
  rating: number;
  comment: string;
  date: string;
}

export interface DashboardPageData {
  trainerName: string;
  stats: DashboardStats;
  todaySchedule: DashboardClass[];
  announcements: DashboardAnnouncement[];
  upcomingClasses: DashboardClass[];
  topStudents: DashboardStudent[];
  recentAssignments: DashboardAssignment[];
  recentFeedback: DashboardFeedback[];
}
