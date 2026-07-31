export const PERFORMANCE_COLORS = [
  "#9333EA",
  "#10B981",
  "#F59E0B",
  "#3B82F6",
  "#EF4444",
  "#94A3B8",
] as const;

export const PERFORMANCE_AVATAR_BASE = "https://i.pravatar.cc/150?u=";

export const EMPTY_PERFORMANCE_SUMMARY = [
  {
    title: "Total Students",
    value: "0",
    subtitle: "No data available",
    icon: "Users" as const,
    color: "text-[#9333EA]",
    bgColor: "bg-[#F3E8FF]",
    hoverBorder: "hover:border-[#9333EA]",
  },
  {
    title: "Average Score",
    value: "0.0%",
    subtitle: "No data available",
    icon: "TrendingUp" as const,
    color: "text-[#10B981]",
    bgColor: "bg-[#ECFDF5]",
    subtitleColor: "text-[#10B981]",
    hoverBorder: "hover:border-[#10B981]",
  },
  {
    title: "Top Performer",
    value: "0.0%",
    subtitle: "No data available",
    icon: "Star" as const,
    color: "text-[#F59E0B]",
    bgColor: "bg-[#FFF4E5]",
    hoverBorder: "hover:border-[#F59E0B]",
  },
  {
    title: "Pass Percentage",
    value: "0.0%",
    subtitle: "No data available",
    icon: "TrendingUp" as const,
    color: "text-[#0EA5E9]",
    bgColor: "bg-[#E0F2FE]",
    subtitleColor: "text-[#10B981]",
    hoverBorder: "hover:border-[#0EA5E9]",
  },
  {
    title: "At Risk Students",
    value: "0",
    subtitle: "No data available",
    icon: "AlertCircle" as const,
    color: "text-[#EF4444]",
    bgColor: "bg-[#FEF2F2]",
    subtitleColor: "text-[#64748B]",
    hoverBorder: "hover:border-[#EF4444]",
  },
];
