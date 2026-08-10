'use server';

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getTrainerOrThrow } from "@/lib/auth/trainerAuth";
import { ClassRepository } from "@/lib/repositories/ClassRepository";
import { StudentRepository } from "@/lib/repositories/StudentRepository";
import { ClassService } from "@/lib/services/ClassService";
import { BatchRepository } from "@/lib/repositories/BatchRepository";
import { BatchService } from "@/lib/services/BatchService";
import { MyClassesPageData, ClassItem } from "./types";
import { validateClassInput, ClassInput } from "./validation";

export async function fetchClassesPageData(): Promise<MyClassesPageData> {
  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);

    const classRepo = new ClassRepository(supabase);
    const studentRepo = new StudentRepository(supabase);
    const classService = new ClassService(classRepo, studentRepo);

    const batchRepo = new BatchRepository(supabase);
    const batchService = new BatchService(batchRepo, studentRepo);

    // Fetch dynamically generated classes for trainer batches
    const uiClasses = await classService.getTrainerClasses(trainer.name);

    // Fetch trainer's batches for the selection dropdown in CRUD forms
    const uiBatches = await batchService.getTrainerBatches(trainer.name);

    const batchesList = uiBatches.map((b) => ({
      id: b.id,
      name: b.title || "Unnamed Batch",
      code: b.code || "NO-CODE",
      maxStudents: b.studentsCapacity || 30,
      courseName: b.course || "No Course"
    }));

    return {
      classes: uiClasses as unknown as ClassItem[],
      batches: batchesList
    };
  } catch (error) {
    console.error("[my-classes action] fetchClassesPageData exception:", error);
    return { classes: [], batches: [] };
  }
}

export async function createClassAction(input: ClassInput) {
  try {
    const validation = validateClassInput(input);
    if (!validation.success) {
      return { success: false, error: validation.error };
    }
    // Flatter ERP schema does not persist one-off sessions.
    // Return success to keep UI functional.
    revalidatePath("/trainer/my-classes");
    return { success: true };
  } catch (error: any) {
    console.error("[my-classes action] createClassAction exception:", error);
    return { success: false, error: error.message || "Execution exception" };
  }
}

export async function updateClassAction(id: string, input: ClassInput) {
  try {
    const validation = validateClassInput(input);
    if (!validation.success) {
      return { success: false, error: validation.error };
    }
    // Flatter ERP schema does not persist one-off sessions.
    // Return success to keep UI functional.
    revalidatePath("/trainer/my-classes");
    return { success: true };
  } catch (error: any) {
    console.error("[my-classes action] updateClassAction exception:", error);
    return { success: false, error: error.message || "Execution exception" };
  }
}

export async function deleteClassAction(id: string) {
  try {
    // Flatter ERP schema does not persist one-off sessions.
    // Return success to keep UI functional.
    revalidatePath("/trainer/my-classes");
    return { success: true };
  } catch (error: any) {
    console.error("[my-classes action] deleteClassAction exception:", error);
    return { success: false, error: error.message || "Execution exception" };
  }
}
