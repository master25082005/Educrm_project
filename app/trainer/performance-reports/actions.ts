"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getTrainerOrThrow } from "@/lib/auth/trainerAuth";
import { createTrainerContainer } from "@/lib/container/trainerContainer";
import { buildEmptyDashboardData } from "./mapper";
import type {
  PerformanceReportsActionResponse,
} from "./types";

/**
 * Server Action: Fetch all performance report dashboard data.
 *
 * Authentication: getTrainerOrThrow() — returns 401 if session is missing.
 * Data scope: Only batches/students/assignments owned by the authenticated trainer.
 * Business logic: Delegated entirely to PerformanceService.
 * Repository: PerformanceRepository performs CRUD only — no calculations.
 */
export async function getPerformanceReportsData(): Promise<PerformanceReportsActionResponse> {
  try {
    const supabase = await createSupabaseServerClient();

    // ── Step 1: Authenticate ───────────────────────────────────────────────
    const trainer = await getTrainerOrThrow(supabase);

    // ── Step 2: Build dependency container ────────────────────────────────
    const container = createTrainerContainer(supabase);

    // ── Step 3: Delegate to PerformanceService ────────────────────────────
    const data = await container.performanceService.getTrainerDashboard(trainer.name);

    return { success: true, data };

  } catch (err: any) {
    console.error("[performance-reports] Error in getPerformanceReportsData:", err);

    const message = err?.message || "An unexpected server error occurred. Please try again later.";

    // Surface auth errors as a distinct code so the UI can redirect if needed
    const code =
      message.toLowerCase().includes("unauthorized") ||
      message.toLowerCase().includes("not authenticated")
        ? "SESSION_EXPIRED"
        : "UNKNOWN_ERROR";

    return {
      success: false,
      data: buildEmptyDashboardData(),
      error: { message, code },
    };
  }
}
