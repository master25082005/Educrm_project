"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getTrainerOrThrow } from "@/lib/auth/trainerAuth";
import { createTrainerContainer } from "@/lib/container/trainerContainer";
import type { DashboardPageData } from "./types";

// ─── Fallback ─────────────────────────────────────────────────────────────────

function emptyDashboardData(trainerName = "Trainer"): DashboardPageData {
  return {
    trainerName,
    stats: {
      activeBatches:    0,
      totalStudents:    0,
      classesThisWeek:  0,
      classesCompleted: 0,
      attendanceAvg:    0,
    },
    todaySchedule:      [],
    upcomingClasses:    [],
    topStudents:        [],
    announcements:      [],
    recentAssignments:  [],
    recentFeedback:     [],
  };
}

// ─── Server Action ────────────────────────────────────────────────────────────

/**
 * Fetches the complete dashboard payload for the authenticated trainer.
 *
 * Authentication: getTrainerOrThrow() — falls back to empty data on failure.
 * Business logic: Delegated entirely to DashboardService.
 * Data scope:     Only trainer-scoped batches, students, assignments, and feedback.
 *
 * No calculations are performed here.
 * No direct Supabase queries are made here.
 */
export async function fetchDashboardPageData(): Promise<DashboardPageData> {
  try {
    const supabase  = await createSupabaseServerClient();
    const trainer   = await getTrainerOrThrow(supabase);
    const container = createTrainerContainer(supabase);

    return await container.dashboardService.getDashboardData(trainer.name);

  } catch (err: any) {
    console.error("[trainer/dashboard] fetchDashboardPageData error:", err?.message ?? err);
    return emptyDashboardData();
  }
}
