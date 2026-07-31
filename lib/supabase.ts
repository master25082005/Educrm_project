import { supabase } from "./supabase/client";

export { supabase };

export let STUDENT_ID = process.env.NEXT_PUBLIC_STUDENT_ID || "00000000-0000-0000-0000-000000000001";

export function setStudentId(id: string) {
  STUDENT_ID = id;
}

export interface Announcement {
  id: string | number;
  title: string;
  category?: string;
  content?: string;
  description?: string;
  created_at?: any;
  author?: string;
  posted_by?: string;
  importance?: string;
  is_important?: boolean;
  is_new?: boolean;
  priority?: string;
  [key: string]: any;
}

export interface Assignment {
  id: string | number;
  title: string;
  subject?: string;
  due_date?: any;
  status?: string;
  [key: string]: any;
}

export interface Batch {
  id: string | number;
  name?: string;
  batch_name?: string;
  course_name?: string;
  time?: string;
  schedule?: string;
  status?: string;
  [key: string]: any;
}

export interface EnrolledCourse {
  id: string | number;
  course_name?: string;
  name?: string;
  code?: string;
  status?: string;
  [key: string]: any;
}

export interface Certificate {
  id: string | number;
  title: string;
  issue_date?: any;
  status?: string;
  [key: string]: any;
}

export interface FeeInvoice {
  id: string | number;
  invoice_no?: string;
  amount?: number;
  due_date?: any;
  status?: string;
  [key: string]: any;
}

export interface AttendanceRecord {
  id: string | number;
  date?: any;
  status?: string;
  [key: string]: any;
}
