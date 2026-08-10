"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getTrainerOrThrow } from "@/lib/auth/trainerAuth";
import { MaterialRepository } from "@/lib/repositories/MaterialRepository";
import { BatchRepository } from "@/lib/repositories/BatchRepository";
import { StorageService } from "@/lib/storage/StorageService";
import { MaterialService } from "@/lib/services/MaterialService";
import { MaterialMapper } from "@/lib/mappers/MaterialMapper";
import { 
  MaterialsListResult, 
  MaterialsFilterOptions, 
  DropdownFilters, 
  MaterialDetailsResult,
  CreateMaterialResult
} from "./types";

function getServices(supabase: any) {
  const materialRepo = new MaterialRepository(supabase);
  const batchRepo = new BatchRepository(supabase);
  const storageService = new StorageService(supabase);
  const materialService = new MaterialService(materialRepo, storageService, "materials");
  return { materialService, batchRepo };
}

export async function getTrainerMaterials(
  options: MaterialsFilterOptions = {}
): Promise<MaterialsListResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getTrainerOrThrow(supabase);
    
    const { materialService } = getServices(supabase);

    // Fetch raw enriched materials
    const rawMaterials = await materialService.getTrainerMaterials(user.name);
    
    // Apply Filters Post-Fetch
    let filtered = rawMaterials;

    if (options.search) {
      const q = options.search.toLowerCase();
      filtered = filtered.filter(m => 
        (m.title && m.title.toLowerCase().includes(q)) || 
        (m.file_name && m.file_name.toLowerCase().includes(q))
      );
    }

    if (options.typeFilter && options.typeFilter !== "all") {
      filtered = filtered.filter(m => m.type && m.type.toLowerCase() === options.typeFilter?.toLowerCase());
    }

    if (options.classId) {
      filtered = filtered.filter(m => m.batch === options.classId);
    }

    const totalCount = filtered.length;

    // Pagination
    const page = options.page ?? 1;
    const limit = options.limit ?? 10;
    const startIndex = (page - 1) * limit;
    const paginated = filtered.slice(startIndex, startIndex + limit);

    // Map to ViewModels
    const materials = paginated.map(MaterialMapper.toMaterialItem);

    return {
      success: true,
      materials,
      totalCount
    };
  } catch (err: any) {
    console.error("Error retrieving trainer materials:", err);
    return { success: false, materials: [], totalCount: 0, message: err.message };
  }
}

export async function getTrainerMaterialsFilters(): Promise<DropdownFilters> {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getTrainerOrThrow(supabase);
    
    const { batchRepo } = getServices(supabase);
    const batchesRes = await batchRepo.findTrainerBatches(user.name);
    
    const classes = (batchesRes.data || []).map(b => ({
      id: b.title,
      title: b.title
    }));

    const types = [
      { value: "pdf", label: "PDF Documents" },
      { value: "doc", label: "Word Documents" },
      { value: "ppt", label: "Presentations" },
      { value: "zip", label: "Archives" },
      { value: "video", label: "Videos" }
    ];

    return { classes, types };
  } catch (err) {
    console.error("Error fetching trainer materials filters:", err);
    return { classes: [], types: [] };
  }
}

export async function getMaterialDetails(
  materialId: string
): Promise<MaterialDetailsResult> {
  try {
    const supabase = await createSupabaseServerClient();
    await getTrainerOrThrow(supabase);
    
    const { materialService } = getServices(supabase);
    
    const idNum = parseInt(materialId, 10);
    if (isNaN(idNum)) return { success: false, error: "Invalid material ID format." };

    // We can use getTrainerMaterials to easily resolve URLs or fetch by ID
    // Since getTrainerMaterials enriches with URLs, let's fetch by ID and manually enrich
    const repo = new MaterialRepository(supabase);
    const storage = new StorageService(supabase);
    
    const fetchRes = await repo.findById(idNum);
    if (fetchRes.error || !fetchRes.data) return { success: false, error: "Material not found." };
    
    let url = "";
    if (fetchRes.data.bucket && fetchRes.data.path) {
      url = await storage.getPublicUrl(fetchRes.data.bucket, fetchRes.data.path);
    }
    
    const details = MaterialMapper.toMaterialDetails({ ...fetchRes.data, url });

    return { success: true, data: details };
  } catch (error: any) {
    console.error("Error fetching material details:", error);
    return { success: false, error: error.message };
  }
}

export async function createMaterial(
  formData: FormData
): Promise<CreateMaterialResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getTrainerOrThrow(supabase);
    
    const { materialService, batchRepo } = getServices(supabase);

    const title = formData.get("title")?.toString() || "";
    const description = formData.get("description")?.toString() || "";
    const batchName = formData.get("classId")?.toString() || "";
    const file = formData.get("file") as File | null;

    if (!title) return { success: false, message: "Title is required." };
    if (!batchName) return { success: false, message: "Batch is required." };
    if (!file) return { success: false, message: "File attachment is required." };

    // Resolve course from batch safely via generic mapping
    const batchesRes = await batchRepo.findMany({ title: batchName });
    let courseName = "General";
    if (!batchesRes.error && batchesRes.data && batchesRes.data.length > 0) {
      const b: any = batchesRes.data[0];
      if (b.course) courseName = b.course;
      else if (b.courses && Array.isArray(b.courses)) {
         courseName = b.courses[0]?.name || "General";
      }
    }

    const res = await materialService.uploadMaterial(file, {
      title,
      subject: description,
      batch: batchName,
      course: courseName,
      uploadedBy: user.name
    });

    if (res.error) {
      return { success: false, message: res.error.message };
    }

    return { 
      success: true, 
      message: "Material uploaded successfully.",
      materialId: res.data?.id.toString(),
      redirectTo: "/trainer/materials"
    };
  } catch (error: any) {
    console.error("Material upload error:", error);
    return { success: false, message: error.message || "Failed to upload material." };
  }
}

export async function updateMaterial(
  materialId: string,
  formData: FormData
): Promise<{ success: boolean; message?: string; validationErrors?: Record<string, string>; redirectTo?: string }> {
  try {
    const supabase = await createSupabaseServerClient();
    await getTrainerOrThrow(supabase);
    
    const idNum = parseInt(materialId, 10);
    if (isNaN(idNum)) return { success: false, message: "Invalid material ID format." };

    const title = formData.get("title")?.toString();
    const description = formData.get("description")?.toString();
    
    const repo = new MaterialRepository(supabase);
    const updateRes = await repo.update(idNum, { 
      title: title || undefined, 
      subject: description || undefined 
    });

    if (updateRes.error) return { success: false, message: updateRes.error.message };
    return { success: true, message: "Material updated successfully.", redirectTo: "/trainer/materials" };
  } catch (error: any) {
    return { success: false, message: error.message || "Failed to update material." };
  }
}

export async function deleteMaterial(
  materialId: string
): Promise<{ success: boolean; message?: string; error?: string; redirectTo?: string }> {
  try {
    const supabase = await createSupabaseServerClient();
    await getTrainerOrThrow(supabase);
    
    const { materialService } = getServices(supabase);
    
    const idNum = parseInt(materialId, 10);
    if (isNaN(idNum)) return { success: false, error: "Invalid material ID format." };

    const res = await materialService.deleteMaterial(idNum);
    if (res.error) return { success: false, error: res.error.message };

    return { success: true, message: "Material and associated files deleted.", redirectTo: "/trainer/materials" };
  } catch (error: any) {
    return { success: false, error: error.message || "Failed to delete material." };
  }
}
