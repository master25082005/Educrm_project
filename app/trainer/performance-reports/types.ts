export type KPIIconName = "Users" | "TrendingUp" | "Star" | "AlertCircle";

export interface PerformanceReportsError {
  message: string;
  code: string;
}

export interface PerformanceReportsDashboardData {
  summary: DashboardKpi[];
  trend: PerformanceTrendPoint[];
  batchPerformance: BatchPerformanceItem[];
  coursePerformance: CoursePerformanceItem[];
  topPerformers: TopPerformerItem[];
  weakStudents: WeakStudentItem[];
}

export interface DashboardKpi {
  title: string;
  value: string;
  subtitle: string;
  icon: KPIIconName;
  color: string;
  bgColor: string;
  subtitleColor?: string;
  hoverBorder: string;
}

export interface PerformanceTrendPoint {
  name: string;
  avg: number;
  pass: number;
}

export interface BatchPerformanceItem {
  name: string;
  value: number;
  score: string;
  color: string;
}

export interface CoursePerformanceItem {
  name: string;
  score: string;
  color: string;
}

export interface TopPerformerItem {
  rank: number;
  name: string;
  avatar: string;
  batch: string;
  score: string;
  trend: string;
}

export interface WeakStudentItem {
  name: string;
  batch: string;
  score: string;
}

export interface PerformanceReportsActionResponse {
  success: boolean;
  data: PerformanceReportsDashboardData;
  error?: PerformanceReportsError;
}
