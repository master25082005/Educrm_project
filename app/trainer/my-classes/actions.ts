'use server';

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { MyClassesPageData } from "./types";
import { queryMyClasses, queryTrainerBatchesForSelect, queryEnrolledCount } from "./queries";
import { mapClassItem } from "./mapper";
import { validateClassInput, ClassInput } from "./validation";

export async function fetchClassesPageData(): Promise<MyClassesPageData> {
  try {
    const supabase = await createSupabaseServerClient();

    // Parallel execution of list queries
    const [classesResult, batchesResult] = await Promise.all([
      queryMyClasses(supabase),
      queryTrainerBatchesForSelect(supabase)
    ]);

    const rawClasses = classesResult.data || [];
    const rawBatches = batchesResult.data || [];

    const classesList = await Promise.all(
      rawClasses.map(async (c) => {
        const batchObj = Array.isArray(c.batches) ? c.batches[0] : c.batches;
        const enrolledCountResult = await queryEnrolledCount(supabase, batchObj?.id);
        const enrolledCount = enrolledCountResult.count ?? 0;
        return mapClassItem(c, enrolledCount);
      })
    );

    const batchesList = rawBatches.map((b) => {
      const courseObj = Array.isArray(b.courses) ? b.courses[0] : b.courses;
      return {
        id: b.id,
        name: b.name ?? "Unnamed Batch",
        code: b.code ?? "NO-CODE",
        maxStudents: b.max_students ?? 30,
        courseName: courseObj?.name ?? "No Course"
      };
    });

    return {
      classes: classesList,
      batches: batchesList
    };
  } catch (error) {
    console.error("[my-classes] fetchClassesPageData exception:", error);
    return { classes: [], batches: [] };
  }
}

function mapStatusToDb(status: ClassInput["status"]): 'scheduled' | 'cancelled' {
  if (status === "Cancelled") {
    return "cancelled";
  }
  return "scheduled";
}

export async function createClassAction(input: ClassInput) {
  try {
    const validation = validateClassInput(input);
    if (!validation.success) {
      return { success: false, error: validation.error };
    }
    const parsed = validation.data;
    const supabase = await createSupabaseServerClient();

    // 1. Query the classes table for the highest sequence number in this batch
    const { data: maxSeqData, error: maxSeqError } = await supabase
      .from("classes")
      .select("sequence_number")
      .eq("batch_id", parsed.batchId)
      .order("sequence_number", { ascending: false })
      .limit(1);

    if (maxSeqError) {
      console.error("[my-classes] Error querying highest sequence number:", maxSeqError);
      return { success: false, error: "Failed to determine sequence number: " + maxSeqError.message };
    }

    let nextSequenceNumber = 1;
    if (maxSeqData && maxSeqData.length > 0) {
      const highest = maxSeqData[0].sequence_number;
      if (highest !== null && highest !== undefined) {
        nextSequenceNumber = highest + 1;
      }
    }

    const dbData = {
      title: parsed.topic,
      description: parsed.description || null,
      batch_id: parsed.batchId,
      sequence_number: nextSequenceNumber,
      starts_at: parsed.startsAt,
      ends_at: parsed.endsAt,
      mode: parsed.mode,
      status: 'scheduled', // Stored as 'scheduled' on creation (presentation state derived in UI)
      meeting_url: parsed.mode === "online" ? parsed.meetingUrl : null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { error } = await supabase.from("classes").insert(dbData);
    if (error) {
      console.error("[my-classes] Error creating class in Supabase:", error);
      return { success: false, error: error.message };
    }

    revalidatePath("/trainer/my-classes");
    return { success: true };
  } catch (error: any) {
    console.error("[my-classes] createClassAction exception:", error);
    return { success: false, error: error.message || "Execution exception" };
  }
}

export async function updateClassAction(id: string, input: ClassInput) {
  try {
    const validation = validateClassInput(input);
    if (!validation.success) {
      return { success: false, error: validation.error };
    }
    const parsed = validation.data;
    const supabase = await createSupabaseServerClient();

    const dbData = {
      title: parsed.topic,
      description: parsed.description || null,
      batch_id: parsed.batchId,
      starts_at: parsed.startsAt,
      ends_at: parsed.endsAt,
      mode: parsed.mode,
      status: mapStatusToDb(parsed.status), // Preserve cancelled status if editing a cancelled class, else scheduled
      meeting_url: parsed.mode === "online" ? parsed.meetingUrl : null,
      updated_at: new Date().toISOString()
    };

    const { error } = await supabase
      .from("classes")
      .update(dbData)
      .eq("id", id);

    if (error) {
      console.error("[my-classes] Error updating class in Supabase:", error);
      return { success: false, error: error.message };
    }

    revalidatePath("/trainer/my-classes");
    return { success: true };
  } catch (error: any) {
    console.error("[my-classes] updateClassAction exception:", error);
    return { success: false, error: error.message || "Execution exception" };
  }
}

export async function deleteClassAction(id: string) {
  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase
      .from("classes")
      .update({ 
        deleted_at: new Date().toISOString(), 
        cancelled_at: new Date().toISOString(),
        status: 'cancelled',
        updated_at: new Date().toISOString() 
      })
      .eq("id", id);

    if (error) {
      console.error("[my-classes] Error soft deleting class in Supabase:", error);
      return { success: false, error: error.message };
    }

    revalidatePath("/trainer/my-classes");
    return { success: true };
  } catch (error: any) {
    console.error("[my-classes] deleteClassAction exception:", error);
    return { success: false, error: error.message || "Execution exception" };
  }
}
