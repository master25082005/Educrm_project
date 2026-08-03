'use server';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  // Table-based queries (deployed schema)
  getStudentsSummaryQuery,
  getBatchesSummaryQuery,
  getAssignmentsSummaryQuery,
  // View-based queries (future migrations)
  getViewTrainerPerformanceSummary,
  getViewBatchPerformance,
  getViewCoursePerformance,
  getViewTopPerformers,
  getViewWeakStudents,
  // Row types
  type RawStudent,
  type RawBatch,
  type RawAssignment,
  type ViewTrainerPerformanceRow,
  type ViewBatchPerformanceRow,
  type ViewCoursePerformanceRow,
  type ViewStudentPerformanceRow,
} from './queries';
import {
  buildEmptyDashboardData,
  mapBatchPerformance,
  mapCoursePerformance,
  mapPerformanceTrend,
  mapTopPerformers,
  mapTrainerPerformanceSummary,
  mapWeakStudents,
} from './mapper';
import { validateTrainerUserId } from './validation';
import type {
  PerformanceReportsActionResponse,
  PerformanceReportsDashboardData,
  PerformanceReportsError,
} from './types';

// ============================================================================
// PostgREST / Supabase error codes
// ============================================================================

/** PGRST205: relation (table or view) not found in schema cache. */
const PGRST_RELATION_NOT_FOUND = 'PGRST205';

/** PostgreSQL 42501: insufficient privilege. */
const PG_INSUFFICIENT_PRIVILEGE = '42501';

/** PostgreSQL 42P01: undefined table. */
const PG_UNDEFINED_TABLE = '42P01';

/** Supabase JWT error codes. */
const SUPABASE_JWT_CODES = new Set(['invalid_jwt', 'jwt_expired', 'pgjwt_error']);

// ============================================================================
// Error classification
// ============================================================================

/**
 * Classifies a raw Supabase / PostgREST error into a structured
 * PerformanceReportsError and logs the original error server-side.
 *
 * @param error   The raw error value from a Supabase query result.
 * @param context A short string identifying where the error occurred (for logging).
 */
function classifyError(error: unknown, context: string): PerformanceReportsError {
  // Always log the full original error for server-side debugging.
  console.error(`[performance-reports] Error in ${context}:`, error);

  if (!error) {
    return {
      message: 'An unexpected error occurred. Please try again.',
      code: 'UNKNOWN_ERROR',
    };
  }

  if (typeof error !== 'object' || error === null) {
    return {
      message: 'An unexpected error occurred. Please try again.',
      code: 'UNKNOWN_ERROR',
    };
  }

  const err = error as Record<string, unknown>;
  const code = typeof err.code === 'string' ? err.code : '';
  const message = typeof err.message === 'string' ? err.message : '';

  // JWT / session expiry → authentication failure (HTTP 401 equivalent)
  if (SUPABASE_JWT_CODES.has(code) || message.toLowerCase().includes('jwt')) {
    return {
      message: 'Your session has expired. Please sign in again.',
      code: 'SESSION_EXPIRED',
    };
  }

  // PostgreSQL permission denied (HTTP 403 equivalent) — RLS policy rejection
  if (code === PG_INSUFFICIENT_PRIVILEGE) {
    return {
      message: 'You do not have permission to view this report.',
      code: 'INSUFFICIENT_PRIVILEGES',
    };
  }

  // PostgREST: relation not in schema cache — views/tables not deployed
  if (code === PGRST_RELATION_NOT_FOUND) {
    return {
      message: 'A required database object could not be found.',
      code: 'DATABASE_SCHEMA_ERROR',
    };
  }

  // PostgreSQL: undefined table
  if (code === PG_UNDEFINED_TABLE) {
    return {
      message: 'A required database table does not exist.',
      code: 'DATABASE_SCHEMA_ERROR',
    };
  }

  // Supabase Auth errors embedded as PGRST rows
  if (message.toLowerCase().includes('permission denied')) {
    return {
      message: 'You do not have permission to view this report.',
      code: 'INSUFFICIENT_PRIVILEGES',
    };
  }

  // Generic database failure
  return {
    message: 'A database error occurred. Please try again later.',
    code: 'DATABASE_ERROR',
  };
}

/**
 * Returns true when the error indicates a relation (table or view) is missing
 * from the Supabase schema cache. Used to trigger the fallback strategy.
 */
function isRelationNotFound(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const code = (error as Record<string, unknown>).code;
  return code === PGRST_RELATION_NOT_FOUND || code === PG_UNDEFINED_TABLE;
}

// ============================================================================
// Score parsing utility
// ============================================================================

/**
 * Parses an assignment score into a 0–100 numeric value.
 *
 * Handles multiple formats present in the deployed `assignments` table:
 *   • obtained_marks / max_marks  (preferred — most accurate)
 *   • "85/100"                   (slash-separated string)
 *   • "85%"                      (percentage string)
 *   • "85"                       (plain numeric string)
 *
 * Returns null when the value cannot be reliably parsed.
 */
function parseAssignmentScore(
  obtainedMarks: number | null | undefined,
  maxMarks: number | null | undefined,
  scoreStr: string | null | undefined
): number | null {
  // Prefer numeric columns when both are present and valid.
  if (
    typeof obtainedMarks === 'number' &&
    typeof maxMarks === 'number' &&
    maxMarks > 0
  ) {
    return Math.min(100, Math.round((obtainedMarks / maxMarks) * 100));
  }

  if (!scoreStr) return null;

  // "85/100" format
  const slashMatch = scoreStr.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
  if (slashMatch) {
    const num = parseFloat(slashMatch[1]);
    const den = parseFloat(slashMatch[2]);
    if (den > 0) return Math.min(100, Math.round((num / den) * 100));
  }

  // "85%" or "85" format
  const numStr = scoreStr.replace('%', '').trim();
  const val = parseFloat(numStr);
  if (!Number.isNaN(val)) return Math.min(100, Math.max(0, Math.round(val)));

  return null;
}

// ============================================================================
// Aggregation helpers — table-based (deployed schema)
// ============================================================================

/** Computes the arithmetic mean of an array of scores, rounded to 1 decimal. */
function computeAverageScore(scores: number[]): number {
  if (scores.length === 0) return 0;
  const sum = scores.reduce((a, b) => a + b, 0);
  return parseFloat((sum / scores.length).toFixed(1));
}

/**
 * Builds a trainer-level summary aggregate row from raw table data.
 * Shape is compatible with the mapper's TrainerPerformanceRow type.
 */
function computeKpiSummaryRow(
  students: RawStudent[],
  batches: RawBatch[],
  assignments: RawAssignment[]
) {
  const gradedAssignments = assignments.filter(
    (a) => a.status === 'Graded' && (a.obtained_marks !== null || a.score !== null)
  );

  const gradedScores = gradedAssignments
    .map((a) => parseAssignmentScore(a.obtained_marks, a.max_marks, a.score))
    .filter((s): s is number => s !== null);

  const averageMarks = computeAverageScore(gradedScores);

  return {
    total_batches: batches.length,
    total_students: students.length,
    total_classes: batches.length, // proxy — no separate classes table in deployed schema
    attendance_records: 0,         // not available in deployed schema
    present_count: 0,
    absent_count: 0,
    late_count: 0,
    excused_count: 0,
    total_assignments: assignments.length,
    assignment_submissions: assignments.filter((a) => a.status !== 'Pending').length,
    average_assignment_marks: averageMarks,
    total_assessments: 0,          // no assessments table in deployed schema
    assessment_submissions: 0,
    average_assessment_marks: averageMarks, // mirrors assignment metric as best proxy
  };
}

/**
 * Computes per-batch performance rows for the pie chart and trend line.
 * Matches on batch.title or batch.code against assignment.batch / student.batch.
 */
function computeBatchPerformance(
  batches: RawBatch[],
  students: RawStudent[],
  assignments: RawAssignment[]
): ViewBatchPerformanceRow[] {
  return batches.slice(0, 8).map((batch) => {
    const batchStudents = students.filter(
      (s) => s.batch === batch.title || s.batch === batch.code
    );
    const batchGradedScores = assignments
      .filter(
        (a) =>
          (a.batch === batch.title || a.batch === batch.code) &&
          a.status === 'Graded'
      )
      .map((a) => parseAssignmentScore(a.obtained_marks, a.max_marks, a.score))
      .filter((s): s is number => s !== null);

    const avg = computeAverageScore(batchGradedScores);

    return {
      batch_name: batch.title,
      total_students: batchStudents.length,
      average_assignment_marks: avg,
      average_assessment_marks: avg,
    };
  });
}

/**
 * Computes per-course performance rows for the subject breakdown chart.
 * Unions scored assignments with student course enrollments so every course
 * with enrolled students appears even if no assignments have been graded yet.
 */
function computeCoursePerformance(
  students: RawStudent[],
  assignments: RawAssignment[]
): ViewCoursePerformanceRow[] {
  const courseScoreMap = new Map<string, number[]>();

  // Build score lists from graded assignments
  for (const assignment of assignments) {
    if (assignment.status !== 'Graded' || !assignment.course) continue;
    const score = parseAssignmentScore(
      assignment.obtained_marks,
      assignment.max_marks,
      assignment.score
    );
    if (score === null) continue;
    const list = courseScoreMap.get(assignment.course) ?? [];
    list.push(score);
    courseScoreMap.set(assignment.course, list);
  }

  // Ensure every student course appears even with no graded assignments
  for (const student of students) {
    if (!student.course) continue;
    if (!courseScoreMap.has(student.course)) {
      courseScoreMap.set(student.course, []);
    }
  }

  return Array.from(courseScoreMap.entries())
    .slice(0, 6)
    .map(([courseName, scores]) => ({
      course_name: courseName,
      total_students: students.filter((s) => s.course === courseName).length,
      average_assignment_marks: computeAverageScore(scores),
      average_assessment_marks: computeAverageScore(scores),
    }));
}

/**
 * Builds per-student score rows needed for both top performers and weak students.
 * Only includes students who have at least one graded assignment.
 */
function computeStudentPerformanceRows(
  students: RawStudent[],
  assignments: RawAssignment[]
): ViewStudentPerformanceRow[] {
  const studentScoreMap = new Map<
    string,
    { name: string; batch: string; scores: number[] }
  >();

  // Index students by their username (the FK used in assignments.student_id)
  for (const student of students) {
    studentScoreMap.set(student.username, {
      name: student.name,
      batch: student.batch ?? 'Unassigned',
      scores: [],
    });
  }

  // Collect graded scores per student
  for (const assignment of assignments) {
    if (assignment.status !== 'Graded' || !assignment.student_id) continue;
    const score = parseAssignmentScore(
      assignment.obtained_marks,
      assignment.max_marks,
      assignment.score
    );
    if (score === null) continue;
    const entry = studentScoreMap.get(assignment.student_id);
    if (entry) entry.scores.push(score);
  }

  // Only return students who have at least one scored assignment
  return Array.from(studentScoreMap.values())
    .filter((s) => s.scores.length > 0)
    .map((s) => {
      const avg = computeAverageScore(s.scores);
      return {
        student_name: s.name,
        batch_name: s.batch,
        average_assignment_marks: avg,
        average_assessment_marks: avg,
      };
    });
}

/**
 * Extracts the top N performers (highest average score) from student rows.
 */
function computeTopPerformers(
  studentRows: ViewStudentPerformanceRow[],
  limit = 5
): ViewStudentPerformanceRow[] {
  return [...studentRows]
    .sort(
      (a, b) =>
        (b.average_assignment_marks ?? 0) - (a.average_assignment_marks ?? 0)
    )
    .slice(0, limit);
}

/**
 * Extracts the bottom N performers (lowest average score) from student rows.
 */
function computeWeakStudents(
  studentRows: ViewStudentPerformanceRow[],
  limit = 5
): ViewStudentPerformanceRow[] {
  return [...studentRows]
    .sort(
      (a, b) =>
        (a.average_assignment_marks ?? 0) - (b.average_assignment_marks ?? 0)
    )
    .slice(0, limit);
}

// ============================================================================
// Data source strategies
// ============================================================================

type RawTableData = {
  students: RawStudent[];
  batches: RawBatch[];
  assignments: RawAssignment[];
};

type TableFetchErrors = PerformanceReportsError[];

/**
 * Fetches raw data from the three deployed base tables concurrently.
 * Returns the data arrays and any non-fatal errors encountered.
 */
async function fetchRawTableData(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>
): Promise<{ data: RawTableData; errors: TableFetchErrors }> {
  const [studentsResult, batchesResult, assignmentsResult] = await Promise.all([
    getStudentsSummaryQuery(supabase),
    getBatchesSummaryQuery(supabase),
    getAssignmentsSummaryQuery(supabase),
  ]);

  const errors: TableFetchErrors = [];
  if (studentsResult.error) {
    errors.push(classifyError(studentsResult.error, 'getStudentsSummaryQuery'));
  }
  if (batchesResult.error) {
    errors.push(classifyError(batchesResult.error, 'getBatchesSummaryQuery'));
  }
  if (assignmentsResult.error) {
    errors.push(classifyError(assignmentsResult.error, 'getAssignmentsSummaryQuery'));
  }

  return {
    data: {
      students: (studentsResult.data ?? []) as RawStudent[],
      batches: (batchesResult.data ?? []) as RawBatch[],
      assignments: (assignmentsResult.data ?? []) as RawAssignment[],
    },
    errors,
  };
}

/**
 * Assembles the full dashboard data object from raw table data.
 * All aggregation is performed in-memory here — no additional DB calls.
 */
function buildDashboardFromTables(raw: RawTableData): PerformanceReportsDashboardData {
  const summaryRow = computeKpiSummaryRow(raw.students, raw.batches, raw.assignments);
  const batchRows = computeBatchPerformance(raw.batches, raw.students, raw.assignments);
  const courseRows = computeCoursePerformance(raw.students, raw.assignments);
  const allStudentRows = computeStudentPerformanceRows(raw.students, raw.assignments);
  const topRows = computeTopPerformers(allStudentRows);
  const weakRows = computeWeakStudents(allStudentRows);

  // Trend uses batch rows ordered chronologically (already sorted by created_at in query)
  const trendRows = batchRows.slice(0, 6);

  const topPerformers = mapTopPerformers(topRows);
  const weakStudents = mapWeakStudents(weakRows);
  const summary = mapTrainerPerformanceSummary(
    summaryRow,
    topPerformers[0]
      ? { name: topPerformers[0].name, score: topPerformers[0].score }
      : undefined,
    weakStudents.length
  );

  return {
    summary,
    trend: mapPerformanceTrend(trendRows),
    batchPerformance: mapBatchPerformance(batchRows),
    coursePerformance: mapCoursePerformance(courseRows),
    topPerformers,
    weakStudents,
  };
}

/**
 * Attempts to fetch and assemble dashboard data from the Postgres views
 * (migrations 16f–16i). Returns null if any view is missing (PGRST205),
 * signalling the caller to fall back to table-based aggregation.
 *
 * Any non-schema error (permission denied, query failure) is re-thrown so the
 * caller can classify and surface it correctly.
 */
async function tryBuildDashboardFromViews(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  userId: string
): Promise<PerformanceReportsDashboardData | null> {
  // Probe the primary summary view first — cheapest check.
  const summaryResult = await getViewTrainerPerformanceSummary(supabase, userId);

  if (summaryResult.error) {
    if (isRelationNotFound(summaryResult.error)) {
      // Views not yet deployed → signal fallback
      console.info(
        '[performance-reports] vw_trainer_performance not found (PGRST205). ' +
          'Falling back to table-based aggregation. ' +
          'Deploy migrations 16f–16i to enable view-based reporting.'
      );
      return null;
    }
    // Any other error (permission, auth, etc.) is not a schema issue — re-throw
    throw summaryResult.error;
  }

  // Views are present — fetch all remaining view data concurrently
  const [batchResult, courseResult, topResult, weakResult] = await Promise.all([
    getViewBatchPerformance(supabase, userId),
    getViewCoursePerformance(supabase),
    getViewTopPerformers(supabase, userId),
    getViewWeakStudents(supabase, userId),
  ]);

  // Surface per-query errors (log but don't crash — partial data is better than nothing)
  if (batchResult.error)
    console.error('[performance-reports] vw_batch_performance error:', batchResult.error);
  if (courseResult.error)
    console.error('[performance-reports] vw_course_performance error:', courseResult.error);
  if (topResult.error)
    console.error('[performance-reports] vw_student_performance (top) error:', topResult.error);
  if (weakResult.error)
    console.error('[performance-reports] vw_student_performance (weak) error:', weakResult.error);

  const summaryRow = (summaryResult.data ?? null) as ViewTrainerPerformanceRow | null;
  const batchRows = (batchResult.data ?? []) as ViewBatchPerformanceRow[];
  const courseRows = (courseResult.data ?? []) as ViewCoursePerformanceRow[];
  const topRows = (topResult.data ?? []) as ViewStudentPerformanceRow[];
  const weakRows = (weakResult.data ?? []) as ViewStudentPerformanceRow[];

  // Trend re-uses batch data ordered by batch name (chronological proxy)
  const trendRows = batchRows.slice(0, 6);

  const topPerformers = mapTopPerformers(topRows);
  const weakStudents = mapWeakStudents(weakRows);
  const summary = mapTrainerPerformanceSummary(
    summaryRow,
    topPerformers[0]
      ? { name: topPerformers[0].name, score: topPerformers[0].score }
      : undefined,
    weakStudents.length
  );

  return {
    summary,
    trend: mapPerformanceTrend(trendRows),
    batchPerformance: mapBatchPerformance(batchRows),
    coursePerformance: mapCoursePerformance(courseRows),
    topPerformers,
    weakStudents,
  };
}

// ============================================================================
// Authentication guard
// ============================================================================

type AuthResult =
  | { authenticated: true; userId: string }
  | { authenticated: false; error: PerformanceReportsError };

/**
 * Verifies the current Supabase session and validates the user ID.
 * Returns a discriminated union — callers must check authenticated before
 * accessing userId.
 */
async function verifyAuthentication(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>
): Promise<AuthResult> {
  // ── Call getUser() ────────────────────────────────────────────────────────
  // @supabase/ssr v0.12+ throws AuthSessionMissingError as an exception (not
  // as a returned error) when there is no valid session cookie. We must catch
  // both the thrown exception AND the returned-error case.
  let user = null;
  let authError: unknown = null;

  try {
    const result = await supabase.auth.getUser();
    user = result.data.user;
    authError = result.error ?? null;
  } catch (thrown) {
    // getUser() threw — most commonly AuthSessionMissingError (no cookies).
    const name = thrown instanceof Error ? thrown.name : '';
    const message = thrown instanceof Error ? thrown.message : String(thrown);

    console.error(
      `[performance-reports] supabase.auth.getUser() threw: [${name}] ${message}`
    );

    if (name === 'AuthSessionMissingError') {
      return {
        authenticated: false,
        error: {
          message: 'No active session. Please sign in to view performance reports.',
          code: 'UNAUTHORIZED',
        },
      };
    }

    // Any other thrown exception from getUser() is an auth system failure.
    return {
      authenticated: false,
      error: {
        message: 'Authentication check failed. Please sign in again.',
        code: 'AUTH_ERROR',
      },
    };
  }

  // ── Handle returned error ─────────────────────────────────────────────────
  if (authError) {
    const err = authError as Record<string, unknown>;
    const code = typeof err.code === 'string' ? err.code : '';
    const message = typeof err.message === 'string' ? err.message : '';

    console.error('[performance-reports] Auth error returned by supabase.auth.getUser():', {
      code,
      message,
      name: typeof err.name === 'string' ? err.name : '',
    });

    // Distinguish session-missing from other auth failures.
    if (
      code === 'AuthSessionMissingError' ||
      (err instanceof Error && err.name === 'AuthSessionMissingError') ||
      message.toLowerCase().includes('auth session missing') ||
      message.toLowerCase().includes('no session')
    ) {
      return {
        authenticated: false,
        error: {
          message: 'No active session. Please sign in to view performance reports.',
          code: 'UNAUTHORIZED',
        },
      };
    }

    return {
      authenticated: false,
      error: {
        message: 'Authentication failed. Please sign in again.',
        code: 'AUTH_ERROR',
      },
    };
  }

  // ── No session (null user, no error) ─────────────────────────────────────
  if (!user) {
    return {
      authenticated: false,
      error: {
        message: 'No active session. Please sign in to view performance reports.',
        code: 'UNAUTHORIZED',
      },
    };
  }

  // ── Validate user ID ──────────────────────────────────────────────────────
  if (!validateTrainerUserId(user.id)) {
    console.error('[performance-reports] Invalid user ID format:', user.id);
    return {
      authenticated: false,
      error: {
        message: 'Invalid trainer context. Please contact your administrator.',
        code: 'INVALID_CONTEXT',
      },
    };
  }

  return { authenticated: true, userId: user.id };
}


// ============================================================================
// Main Server Action
// ============================================================================

/**
 * Fetches all data required to render the Performance Reports dashboard.
 *
 * Strategy (automatic, no configuration required):
 *   1. Verify authentication — return UNAUTHORIZED if session is missing/invalid.
 *   2. Attempt to read from deployed Postgres views (migrations 16f–16i).
 *      → If views are present: use view data (most efficient, most accurate).
 *      → If views are absent (PGRST205): fall back to in-memory aggregation
 *        over the three base tables (students, batches, assignments).
 *   3. Classify and log any database errors without leaking internal details.
 *
 * UI contract: mapper.ts, PerformanceReportsClient.tsx, and page.tsx are
 * unchanged. The output shape is always PerformanceReportsActionResponse.
 */
export async function getPerformanceReportsData(): Promise<PerformanceReportsActionResponse> {
  try {
    const supabase = await createSupabaseServerClient();

    // ── Step 1: Authenticate ───────────────────────────────────────────────
    const authResult = await verifyAuthentication(supabase);
    if (!authResult.authenticated) {
      return {
        success: false,
        data: buildEmptyDashboardData(),
        error: authResult.error,
      };
    }

    const { userId } = authResult;

    // ── Step 2: Try view-based data (future-compatible path) ───────────────
    try {
      const viewData = await tryBuildDashboardFromViews(supabase, userId);
      if (viewData !== null) {
        // Views are deployed and returned data successfully
        console.info('[performance-reports] Successfully loaded from Postgres views.');
        return { success: true, data: viewData };
      }
    } catch (viewError) {
      // Non-schema error from the view layer (e.g. permission denied)
      const classified = classifyError(viewError, 'tryBuildDashboardFromViews');

      // For auth/permission failures, surface the error immediately — do not fall back.
      if (
        classified.code === 'INSUFFICIENT_PRIVILEGES' ||
        classified.code === 'SESSION_EXPIRED' ||
        classified.code === 'AUTH_ERROR'
      ) {
        return {
          success: false,
          data: buildEmptyDashboardData(),
          error: classified,
        };
      }

      // For other view errors, log and fall through to the table-based path.
      console.warn(
        '[performance-reports] View query failed with non-schema error; ' +
          'attempting table-based fallback.',
        classified
      );
    }

    // ── Step 3: Table-based aggregation (current deployed schema) ──────────
    console.info('[performance-reports] Loading from base tables (students, batches, assignments).');
    const { data: rawData, errors: tableErrors } = await fetchRawTableData(supabase);

    // If the base tables themselves failed, we cannot produce any data.
    const fatalTableError = tableErrors.find(
      (e) => e.code === 'INSUFFICIENT_PRIVILEGES' || e.code === 'DATABASE_SCHEMA_ERROR'
    );
    if (fatalTableError) {
      return {
        success: false,
        data: buildEmptyDashboardData(),
        error: fatalTableError,
      };
    }

    const data = buildDashboardFromTables(rawData);

    // Surface the first non-fatal table error as a warning banner (success: true
    // means the page renders; error?.message appears as an amber notice in the header)
    if (tableErrors.length > 0) {
      return { success: true, data, error: tableErrors[0] };
    }

    return { success: true, data };

  } catch (unexpectedError) {
    // Final safety net — should never be reached under normal operation.
    console.error(
      '[performance-reports] Unhandled exception in getPerformanceReportsData:',
      unexpectedError
    );
    return {
      success: false,
      data: buildEmptyDashboardData(),
      error: {
        message: 'An unexpected server error occurred. Please try again later.',
        code: 'UNKNOWN_ERROR',
      },
    };
  }
}
