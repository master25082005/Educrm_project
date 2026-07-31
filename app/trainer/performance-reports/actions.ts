'use server';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  getBatchPerformanceQuery,
  getCoursePerformanceQuery,
  getPerformanceSummaryQuery,
  getPerformanceTrendQuery,
  getTopPerformersQuery,
  getWeakStudentsQuery,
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

function translatePerformanceReportsError(error: unknown): PerformanceReportsError {
  console.error('Performance Reports Query Error:', error);

  if (!error) {
    return { message: 'An unexpected database error occurred.', code: 'UNKNOWN_ERROR' };
  }

  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as { code?: string }).code;
    if (code === '42501') {
      return {
        message: 'Access denied. You do not have permission to view this report.',
        code: 'INSUFFICIENT_PRIVILEGES',
      };
    }
  }

  return {
    message: 'A database error occurred while retrieving performance reports. Please try again later.',
    code: 'DATABASE_ERROR',
  };
}

function buildEmptyResponse(): PerformanceReportsActionResponse {
  return {
    success: false,
    data: buildEmptyDashboardData(),
    error: { message: 'No report data is available right now.', code: 'NO_DATA' },
  };
}

export async function getPerformanceReportsData(): Promise<PerformanceReportsActionResponse> {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        success: false,
        data: buildEmptyDashboardData(),
        error: { message: 'Unauthorized access.', code: 'UNAUTHORIZED' },
      };
    }

    if (!validateTrainerUserId(user.id)) {
      return {
        success: false,
        data: buildEmptyDashboardData(),
        error: { message: 'Invalid trainer context.', code: 'INVALID_CONTEXT' },
      };
    }

    const [summaryResult, trendResult, batchResult, courseResult, topResult, weakResult] =
      await Promise.allSettled([
        getPerformanceSummaryQuery(supabase, user.id),
        getPerformanceTrendQuery(supabase, user.id),
        getBatchPerformanceQuery(supabase, user.id),
        getCoursePerformanceQuery(supabase, user.id),
        getTopPerformersQuery(supabase, user.id),
        getWeakStudentsQuery(supabase, user.id),
      ]);

    const errors: PerformanceReportsError[] = [];

    const summaryPayload = summaryResult.status === 'fulfilled' ? summaryResult.value : null;
    if (summaryPayload?.error) {
      errors.push(translatePerformanceReportsError(summaryPayload.error));
    }

    const trendPayload = trendResult.status === 'fulfilled' ? trendResult.value : null;
    if (trendPayload?.error) {
      errors.push(translatePerformanceReportsError(trendPayload.error));
    }

    const batchPayload = batchResult.status === 'fulfilled' ? batchResult.value : null;
    if (batchPayload?.error) {
      errors.push(translatePerformanceReportsError(batchPayload.error));
    }

    const coursePayload = courseResult.status === 'fulfilled' ? courseResult.value : null;
    if (coursePayload?.error) {
      errors.push(translatePerformanceReportsError(coursePayload.error));
    }

    const topPayload = topResult.status === 'fulfilled' ? topResult.value : null;
    if (topPayload?.error) {
      errors.push(translatePerformanceReportsError(topPayload.error));
    }

    const weakPayload = weakResult.status === 'fulfilled' ? weakResult.value : null;
    if (weakPayload?.error) {
      errors.push(translatePerformanceReportsError(weakPayload.error));
    }

    const summaryRow = (summaryPayload?.data ?? null) as Parameters<typeof mapTrainerPerformanceSummary>[0];
    const trendRows = Array.isArray(trendPayload?.data) ? trendPayload.data : [];
    const batchRows = Array.isArray(batchPayload?.data) ? batchPayload.data : [];
    const courseRows = Array.isArray(coursePayload?.data) ? coursePayload.data : [];
    const topRows = Array.isArray(topPayload?.data) ? topPayload.data : [];
    const weakRows = Array.isArray(weakPayload?.data) ? weakPayload.data : [];

    const topPerformers = mapTopPerformers(topRows);
    const weakStudents = mapWeakStudents(weakRows);
    const summary = mapTrainerPerformanceSummary(
      summaryRow,
      topPerformers[0]
        ? { name: topPerformers[0].name, score: topPerformers[0].score }
        : undefined,
      weakStudents.length
    );

    const data: PerformanceReportsDashboardData = {
      summary,
      trend: mapPerformanceTrend(trendRows),
      batchPerformance: mapBatchPerformance(batchRows),
      coursePerformance: mapCoursePerformance(courseRows),
      topPerformers,
      weakStudents,
    };

    if (errors.length > 0) {
      return {
        success: true,
        data,
        error: errors[0],
      };
    }

    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error('Error in getPerformanceReportsData Server Action:', error);
    return {
      success: false,
      data: buildEmptyDashboardData(),
      error: translatePerformanceReportsError(error),
    };
  }
}
