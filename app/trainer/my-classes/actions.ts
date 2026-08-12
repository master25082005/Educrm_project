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

export async function fetchClassesPageData(params?: {
  page?: number;
  pageSize?: number;
  activeTab?: string;
  searchTerm?: string;
  selectedBatch?: string;
  customClasses?: ClassItem[];
  cancelledClassIds?: string[];
}): Promise<MyClassesPageData> {
  try {
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 10;
    const activeTab = params?.activeTab || "All";
    const searchTerm = params?.searchTerm || "";
    const selectedBatch = params?.selectedBatch || "All Batches";
    const customClasses = params?.customClasses || [];
    const clientCancelledIds = new Set(params?.cancelledClassIds || []);

    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);

    const classRepo = new ClassRepository(supabase);
    const studentRepo = new StudentRepository(supabase);
    const classService = new ClassService(classRepo, studentRepo);

    const batchRepo = new BatchRepository(supabase);
    const batchService = new BatchService(batchRepo, studentRepo);

    // Fetch dynamically generated classes for trainer batches
    const uiClasses = await classService.getTrainerClasses(trainer.name);

    // Fetch trainer's batches for the selection dropdown in CRUD forms and filter bar
    const uiBatches = await batchService.getTrainerBatches(trainer.name);

    // Combine batch list from both uiBatches and any referenced in uiClasses
    const batchMap = new Map<string, { id: string; name: string; code: string; maxStudents: number; courseName: string }>();
    uiBatches.forEach((b) => {
      batchMap.set(b.id, {
        id: b.id,
        name: b.title || b.name || "Unnamed Batch",
        code: b.code || "NO-CODE",
        maxStudents: b.studentsCapacity || 30,
        courseName: b.course || "No Course",
      });
    });
    uiClasses.forEach((c) => {
      if (c.batchId && !batchMap.has(c.batchId)) {
        batchMap.set(c.batchId, {
          id: c.batchId,
          name: c.batchName || "Unnamed Batch",
          code: c.batchCode || "NO-CODE",
          maxStudents: c.studentsCapacity || 30,
          courseName: c.courseName || "No Course",
        });
      }
    });
    const batchesList = Array.from(batchMap.values());

    // Fetch cancelled class records from Supabase classes table
    const { data: dbCancelled } = await supabase
      .from("classes")
      .select("id, status")
      .eq("status", "cancelled");
    const dbCancelledIds = new Set((dbCancelled || []).map((c) => c.id));

    // Merge server-generated classes with client custom scheduled classes
    const rawMerged = [...(uiClasses as unknown as ClassItem[]), ...customClasses];

    // Apply cancelled status from DB or client cancelled IDs
    const mergedList = rawMerged.map((c) => {
      if (dbCancelledIds.has(c.id) || clientCancelledIds.has(c.id)) {
        return { ...c, status: "Cancelled" as const };
      }
      return c;
    });

    // Filter list on the server side
    const filtered = mergedList.filter((c) => {
      // Tab filter
      if (activeTab === "Live" && c.status !== "Live") return false;
      if (activeTab === "Upcoming" && c.status !== "Upcoming") return false;
      if (activeTab === "Completed" && c.status !== "Completed") return false;
      if (activeTab === "Cancelled" && c.status !== "Cancelled") return false;

      // Search filter
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        if (
          !c.topic.toLowerCase().includes(q) &&
          !c.description.toLowerCase().includes(q) &&
          !c.batchCode.toLowerCase().includes(q) &&
          !c.batchName.toLowerCase().includes(q)
        )
          return false;
      }

      // Batch filter
      if (selectedBatch !== "All Batches" && c.batchId !== selectedBatch) return false;

      return true;
    });

    // Sort according to requirements:
    // - For upcoming/live classes: earliest date and time first (ascending)
    // - For completed classes: most recent completed class first (descending)
    // - For cancelled classes: most recent date first (descending)
    filtered.sort((a, b) => {
      const timeA = new Date(a.startsAt).getTime();
      const timeB = new Date(b.startsAt).getTime();

      if (activeTab === "Completed" || activeTab === "Cancelled") {
        return timeB - timeA;
      }
      if (activeTab === "Live" || activeTab === "Upcoming") {
        return timeA - timeB;
      }
      // For "All" tab: group by status priority then chronological
      const statusOrder: Record<string, number> = {
        Live: 0,
        Upcoming: 1,
        Completed: 2,
        Cancelled: 3,
      };
      const orderA = statusOrder[a.status] ?? 4;
      const orderB = statusOrder[b.status] ?? 4;
      if (orderA !== orderB) {
        return orderA - orderB;
      }
      if (a.status === "Completed" || a.status === "Cancelled") {
        return timeB - timeA;
      }
      return timeA - timeB;
    });

    // Filter base list by search and batch (but not tab) to get tab counts
    const baseFiltered = mergedList.filter((c) => {
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        if (
          !c.topic.toLowerCase().includes(q) &&
          !c.description.toLowerCase().includes(q) &&
          !c.batchCode.toLowerCase().includes(q) &&
          !c.batchName.toLowerCase().includes(q)
        )
          return false;
      }

      if (selectedBatch !== "All Batches" && c.batchId !== selectedBatch) return false;

      return true;
    });

    const tabCounts = {
      All: baseFiltered.length,
      Live: baseFiltered.filter((c) => c.status === "Live").length,
      Upcoming: baseFiltered.filter((c) => c.status === "Upcoming").length,
      Completed: baseFiltered.filter((c) => c.status === "Completed").length,
      Cancelled: baseFiltered.filter((c) => c.status === "Cancelled").length,
    };

    // Paginate results
    const startIndex = (page - 1) * pageSize;
    const paginatedClasses = filtered.slice(startIndex, startIndex + pageSize);

    return {
      classes: paginatedClasses,
      batches: batchesList,
      totalCount: filtered.length,
      page,
      pageSize,
      totalPages: Math.ceil(filtered.length / pageSize),
      tabCounts,
    };
  } catch (error) {
    console.error("[my-classes action] fetchClassesPageData exception:", error);
    return {
      classes: [],
      batches: [],
      totalCount: 0,
      page: 1,
      pageSize: 10,
      totalPages: 1,
      tabCounts: { All: 0, Live: 0, Upcoming: 0, Completed: 0, Cancelled: 0 },
    };
  }
}

export async function createClassAction(input: ClassInput) {
  try {
    const validation = validateClassInput(input);
    if (!validation.success) {
      return { success: false, error: validation.error };
    }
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
    revalidatePath("/trainer/my-classes");
    return { success: true };
  } catch (error: any) {
    console.error("[my-classes action] updateClassAction exception:", error);
    return { success: false, error: error.message || "Execution exception" };
  }
}

export async function cancelClassAction(id: string) {
  try {
    const supabase = await createSupabaseServerClient();
    await getTrainerOrThrow(supabase);

    // Update status to cancelled in classes table if the record exists
    await supabase
      .from("classes")
      .update({ status: "cancelled" })
      .eq("id", id);

    revalidatePath("/trainer/my-classes");
    return { success: true };
  } catch (error: any) {
    console.error("[my-classes action] cancelClassAction exception:", error);
    return { success: false, error: error.message || "Execution exception" };
  }
}

export async function deleteClassAction(id: string) {
  return cancelClassAction(id);
}
