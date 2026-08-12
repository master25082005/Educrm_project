'use server';

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getTrainerOrThrow } from "@/lib/auth/trainerAuth";
import { BatchRepository } from "@/lib/repositories/BatchRepository";
import { StudentRepository } from "@/lib/repositories/StudentRepository";
import { BatchService } from "@/lib/services/BatchService";
import { StudentService } from "@/lib/services/StudentService";
import { BatchesPageData, Student } from "./types";

export async function fetchBatchesPageData(): Promise<BatchesPageData> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);

    const batchRepo = new BatchRepository(supabase);
    const studentRepo = new StudentRepository(supabase);
    const batchService = new BatchService(batchRepo, studentRepo);
    const studentService = new StudentService(studentRepo);

    // Fetch trainer's batches (instructor name matches trainer.name)
    const uiBatches = await batchService.getTrainerBatches(trainer.name);

    // Fetch unique courses list dynamically derived from students and batches
    const uniqueCourses = await studentService.getUniqueCourses();
    const batchCourses = uiBatches.map((b) => b.course).filter((c): c is string => typeof c === "string" && c.trim().length > 0 && c !== "No Course");
    const allCoursesSet = new Set([...batchCourses, ...uniqueCourses]);
    const courses = Array.from(allCoursesSet)
      .sort((a, b) => a.localeCompare(b))
      .map((c) => ({
        id: c.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        name: c,
      }));

    return { 
      batches: uiBatches as unknown as any[], 
      courses 
    };
  } catch (error) {
    console.error("[my-batches action] fetchBatchesPageData exception:", error);
    return { batches: [], courses: [] };
  }
}

export async function fetchBatchStudentsDetails(batchId: string): Promise<Student[]> {
  try {
    const supabase = await createSupabaseServerClient();
    await getTrainerOrThrow(supabase);
    const batchRepo = new BatchRepository(supabase);
    const studentRepo = new StudentRepository(supabase);
    const batchService = new BatchService(batchRepo, studentRepo);

    // Retrieve batch details to get batch title
    const batchResult = await batchRepo.findById(batchId);
    if (batchResult.error || !batchResult.data) {
      console.error("[my-batches action] Batch not found:", batchResult.error);
      return [];
    }

    const students = await batchService.getBatchStudents(batchId, batchResult.data.title);
    return students as unknown as Student[];
  } catch (error) {
    console.error("[my-batches action] fetchBatchStudentsDetails exception:", error);
    return [];
  }
}
