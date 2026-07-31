'use server';

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SchedulePageData } from "./types";
import { queryScheduleClasses, queryScheduleStatsCounts } from "./queries";
import { mapClassItem } from "./mapper";
import { queryEnrolledCount } from "../my-classes/queries";

export async function fetchSchedulePageData(): Promise<SchedulePageData> {
  try {
    const supabase = await createSupabaseServerClient();

    // 1. Calculate date boundaries
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1).toISOString();
    
    const next7DaysDate = new Date();
    next7DaysDate.setDate(now.getDate() + 7);
    const next7Days = next7DaysDate.toISOString();

    // 2. Fetch classes and counts in parallel
    const [
      classesResult,
      [totalRes, upcomingRes, completedRes, cancelledRes]
    ] = await Promise.all([
      queryScheduleClasses(supabase),
      queryScheduleStatsCounts(supabase, startOfMonth, endOfMonth, next7Days)
    ]);

    const rawClasses = classesResult.data || [];

    // Calculate rescheduled classes count (classes where updated_at > created_at + 1 minute)
    let rescheduledClasses = 0;
    const classesList = await Promise.all(
      rawClasses.map(async (c) => {
        const batchObj = Array.isArray(c.batches) ? c.batches[0] : c.batches;
        const enrolledCountResult = await queryEnrolledCount(supabase, batchObj?.id);
        const enrolledCount = enrolledCountResult.count ?? 0;

        const isRescheduled = c.created_at && c.updated_at &&
          (new Date(c.updated_at).getTime() - new Date(c.created_at).getTime() > 60000);
        if (isRescheduled) {
          rescheduledClasses++;
        }

        return mapClassItem(c, enrolledCount);
      })
    );

    return {
      classes: classesList,
      stats: {
        totalClasses: totalRes.count ?? 0,
        upcomingClasses: upcomingRes.count ?? 0,
        completedClasses: completedRes.count ?? 0,
        cancelledClasses: cancelledRes.count ?? 0,
        rescheduledClasses
      }
    };
  } catch (error) {
    console.error("[schedule] fetchSchedulePageData exception:", error);
    return {
      classes: [],
      stats: {
        totalClasses: 0,
        upcomingClasses: 0,
        completedClasses: 0,
        cancelledClasses: 0,
        rescheduledClasses: 0
      }
    };
  }
}
