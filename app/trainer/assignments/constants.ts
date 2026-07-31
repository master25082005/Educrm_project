export const DEFAULT_PAGE_SIZE = 8;

export const STATUS_TABS = [
  "All Assignments",
  "Active",
  "Upcoming",
  "Submitted",
  "Graded",
  "Overdue"
];

export const STATUS_BADGES: Record<string, string> = {
  Active: 'bg-[#D1FAE5] text-[#10B981]',
  Upcoming: 'bg-[#E0F2FE] text-[#0EA5E9]',
  Submitted: 'bg-[#FEF3C7] text-[#D97706]',
  Graded: 'bg-[#F3E8FF] text-[#9333EA]',
  Overdue: 'bg-[#FFE4E6] text-[#F43F5E]',
};
