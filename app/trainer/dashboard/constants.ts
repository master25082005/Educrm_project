export const DASHBOARD_LIMITS = {
  ANNOUNCEMENTS_LIMIT: 5,
  UPCOMING_CLASSES_LIMIT: 5,
  TOP_STUDENTS_LIMIT: 4,
};

export const QUICK_ACTIONS = [
  {
    title: 'Create Assignment',
    href: '/trainer/assignments',
    color: 'bg-[#EEF2FF] text-[#4F46E5]',
    iconColor: 'text-[#4F46E5]',
    hover: 'hover:bg-[#E0E7FF]'
  },
  {
    title: 'Schedule Class',
    href: '/trainer/my-classes?schedule=true',
    color: 'bg-[#FFF4E5] text-[#B06000]',
    iconColor: 'text-[#B06000]',
    hover: 'hover:bg-[#FFE8CC]'
  },
  {
    title: 'Upload Materials',
    href: '/trainer/materials',
    color: 'bg-[#E0F2FE] text-[#0369A1]',
    iconColor: 'text-[#0369A1]',
    hover: 'hover:bg-[#bae6fd]'
  },
  {
    title: 'Send Announcement',
    href: '/trainer/announcements',
    color: 'bg-[#E0F2F1] text-[#00695C]',
    iconColor: 'text-[#00695C]',
    hover: 'hover:bg-[#B2DFDB]'
  }
];
