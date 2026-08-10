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

    // Fetch unique courses list dynamically derived from students
    const uniqueCourses = await studentService.getUniqueCourses();
    const courses = uniqueCourses.map(c => ({ id: c, name: c }));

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
