'use server';

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { BatchesPageData, Student } from "./types";
import {
  queryTrainerBatches,
  queryCourses,
  queryBatchStudentsCount,
  queryBatchClasses,
  queryBatchAttendance,
  queryStudentsForBatchDetail
} from "./queries";
import { mapBatch, mapBatchStudent } from "./mapper";

export async function fetchBatchesPageData(): Promise<BatchesPageData> {
  try {
    const supabase = await createSupabaseServerClient();

    const [batchesResult, coursesResult] = await Promise.all([
      queryTrainerBatches(supabase),
      queryCourses(supabase)
    ]);

    const rawBatches = batchesResult.data || [];
    const courses = (coursesResult.data || []) as { id: string; name: string }[];

    // Fetch dependent details in parallel for each batch
    const batches = await Promise.all(
      rawBatches.map(async (b) => {
        const [studentsCountResult, classesResult, attendanceResult] = await Promise.all([
          queryBatchStudentsCount(supabase, b.id),
          queryBatchClasses(supabase, b.id),
          queryBatchAttendance(supabase, b.id)
        ]);

        const studentCount = studentsCountResult.count ?? 0;
        const classes = classesResult.data || [];
        const attendance = attendanceResult.data || [];

        return mapBatch(b, studentCount, classes, attendance);
      })
    );

    return { batches, courses };
  } catch (error) {
    console.error("[my-batches] fetchBatchesPageData exception:", error);
    return { batches: [], courses: [] };
  }
}

export async function fetchBatchStudentsDetails(batchId: string): Promise<Student[]> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await queryStudentsForBatchDetail(supabase, batchId);

    if (error) {
      console.error("[my-batches] Error querying batch students details:", error);
      return [];
    }

    return (data || []).map(mapBatchStudent);
  } catch (error) {
    console.error("[my-batches] fetchBatchStudentsDetails exception:", error);
    return [];
  }
}
