export interface DetailedBranchItem {
  id: string;
  name: string;
  code: string;
  location: string;
  region: "North" | "South" | "East" | "West" | "Central";
  status: "Active" | "Inactive";
  headName: string;
  students: number;
  admissions: number;
  revenue: number;
  staff: number;
  coursesCount: number;
  growth: string;
  image?: string;
}

export const kpiData = [
  {
    title: "Total Students",
    value: "8,764",
    growth: "5.2%",
    trend: "up",
    comparison: "vs Last Month"
  },
  {
    title: "Active Courses",
    value: "48",
    growth: "2.1%",
    trend: "up",
    comparison: "vs Last Month"
  },
  {
    title: "Total Revenue",
    value: "₹ 2.45 Cr",
    growth: "12.3%",
    trend: "up",
    comparison: "vs Last Month"
  },
  {
    title: "Active Branches",
    value: "8",
    growth: "0%",
    trend: "up",
    comparison: "vs Last Month"
  },
  {
    title: "Staff Members",
    value: "312",
    growth: "3.4%",
    trend: "up",
    comparison: "vs Last Month"
  },
  {
    title: "Admissions",
    value: "842",
    growth: "8.7%",
    trend: "up",
    comparison: "vs Last Month"
  }
];

export const studentsByCourseData = [
  { name: "B.Tech CSE", value: 3500, color: "#6366F1" },
  { name: "B.Sc Biotech", value: 2200, color: "#3B82F6" },
  { name: "BBA Finance", value: 1800, color: "#F59E0B" },
  { name: "MBA Marketing", value: 1264, color: "#10B981" }
];

export const feeCollectionData = [
  { name: "Collected", value: 78, color: "#22C55E" },
  { name: "Pending", value: 22, color: "#EF4444" }
];

export const detailedBranchesData: DetailedBranchItem[] = [
  {
    id: "BR1",
    name: "Main Campus (Chennai)",
    code: "CHN01",
    location: "Chennai",
    region: "South",
    status: "Active",
    headName: "Dr. A. Ramesh",
    students: 4200,
    admissions: 420,
    revenue: 12000000,
    staff: 150,
    coursesCount: 24,
    growth: "15.4%",
    image: "https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=100&h=100&fit=crop"
  },
  {
    id: "BR2",
    name: "South Branch (Bangalore)",
    code: "BLR02",
    location: "Bangalore",
    region: "South",
    status: "Active",
    headName: "Prof. S. Janani",
    students: 2800,
    admissions: 280,
    revenue: 8050000,
    staff: 95,
    coursesCount: 18,
    growth: "12.2%",
    image: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?q=80&w=100&h=100&fit=crop"
  },
  {
    id: "BR3",
    name: "North Branch (Hyderabad)",
    code: "HYD03",
    location: "Hyderabad",
    region: "South",
    status: "Active",
    headName: "Dr. K. Lokesh",
    students: 1420,
    admissions: 142,
    revenue: 4450000,
    staff: 60,
    coursesCount: 12,
    growth: "8.7%",
    image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=100&h=100&fit=crop"
  },
  {
    id: "BR4",
    name: "West Branch (Pune)",
    code: "PNE04",
    location: "Pune",
    region: "West",
    status: "Active",
    headName: "M. Amit Kumar",
    students: 344,
    admissions: 34,
    revenue: 1540000,
    staff: 15,
    coursesCount: 6,
    growth: "5.1%",
    image: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?q=80&w=100&h=100&fit=crop"
  }
];
