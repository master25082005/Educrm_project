'use server';

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getTrainerOrThrow } from "@/lib/auth/trainerAuth";
import { ClassRepository } from "@/lib/repositories/ClassRepository";
import { StudentRepository } from "@/lib/repositories/StudentRepository";
import { ClassService } from "@/lib/services/ClassService";
import { SchedulePageData, ClassItem } from "./types";

export async function fetchSchedulePageData(): Promise<SchedulePageData> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);

    const classRepo = new ClassRepository(supabase);
    const studentRepo = new StudentRepository(supabase);
    const classService = new ClassService(classRepo, studentRepo);

    // Fetch dynamically generated classes from the shared ClassService
    const uiClasses = await classService.getTrainerClasses(trainer.name);

    // Calculate metrics directly from the generated schedule data (no duplicate scheduling logic)
    const totalClasses = uiClasses.length;
    let upcomingClasses = 0;
    let completedClasses = 0;
    let cancelledClasses = 0;
    let rescheduledClasses = 0;

    uiClasses.forEach((c) => {
      const status = (c.status || "").toLowerCase();
      if (status === "upcoming" || status === "live") {
        upcomingClasses++;
      } else if (status === "completed") {
        completedClasses++;
      } else if (status === "cancelled") {
        cancelledClasses++;
      } else if (status === "rescheduled") {
        rescheduledClasses++;
      }
    });

    return {
      classes: uiClasses as unknown as ClassItem[],
      stats: {
        totalClasses,
        upcomingClasses,
        completedClasses,
        cancelledClasses,
        rescheduledClasses
      }
    };
  } catch (error) {
    console.error("[schedule action] fetchSchedulePageData exception:", error);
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
