export interface ClassItem {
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

export interface MyClassesPageData {
  classes: ClassItem[];
  batches: { id: string; name: string; code: string; maxStudents: number; courseName: string }[];
  totalCount?: number;
  page?: number;
  pageSize?: number;
  totalPages?: number;
  tabCounts?: { All: number; Live: number; Upcoming: number; Completed: number; Cancelled: number };
}
