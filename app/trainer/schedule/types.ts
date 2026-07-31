import { ClassItem } from "../my-classes/types";

export interface SchedulePageData {
  classes: ClassItem[];
  stats: {
    totalClasses: number;
    upcomingClasses: number;
    completedClasses: number;
    cancelledClasses: number;
    rescheduledClasses: number;
  };
}
export type { ClassItem };
