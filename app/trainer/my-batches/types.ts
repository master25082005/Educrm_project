export interface Student {
  id: string;
  name: string;
  performance: string;
  attendance: number;
}

export interface Batch {
  id: string; // Changed to string UUID
  name: string;
  code: string;
  course: string;
  courseId?: string;
  course_id?: string;
  branch: string;
  startDate: string;
  endDate: string;
  dateRange?: string;
  days: string;
  time: string;
  studentsEnrolled: number;
  studentsCapacity: number;
  attendanceAvg: number;
  attendanceTrend: string;
  attendanceTrendDirection: 'up' | 'down' | 'none';
  progress: number;
  status: 'Live' | 'Upcoming' | 'Completed' | 'Cancelled';
  isPrimary?: boolean;
}

export interface BatchesPageData {
  batches: Batch[];
  courses: { id: string; name: string }[];
}
