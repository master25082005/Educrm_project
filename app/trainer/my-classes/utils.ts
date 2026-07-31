export function calculateStatus(
  startsAt: string,
  endsAt: string,
  isCancelled: boolean
): 'Live' | 'Upcoming' | 'Completed' | 'Cancelled' {
  if (isCancelled) return 'Cancelled';
  const now = Date.now();
  const start = new Date(startsAt).getTime();
  const end = new Date(endsAt).getTime();
  if (isNaN(start) || isNaN(end)) return 'Upcoming';
  
  if (now < start) return 'Upcoming';
  if (now >= start && now <= end) return 'Live';
  return 'Completed';
}
