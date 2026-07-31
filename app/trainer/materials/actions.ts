"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { 
  buildMaterialsListQuery, 
  buildMaterialsFiltersQuery, 
  buildMaterialDetailsQuery, 
  verifyTrainerClassAccess, 
  insertMaterial,
  updateMaterialQuery,
  softDeleteMaterial
} from "./queries";
import { mapMaterialRow, mapClassFilter, mapMaterialDetails } from "./mapper";
import { 
  translateMaterialsError, 
  validateMaterialsFilters, 
  validateMaterialId,
  validateCreateMaterialInput
} from "./validation";
import { 
  MaterialsListResult, 
  MaterialsFilterOptions, 
  DropdownFilters, 
  MaterialDetailsResult,
  CreateMaterialResult
} from "./types";
import { FILTER_OPTIONS } from "./constants";

export async function getTrainerMaterials(
  options: MaterialsFilterOptions = {}
): Promise<MaterialsListResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, materials: [], totalCount: 0, message: "Unauthorized access." };
    }

    const sanitized = validateMaterialsFilters(options);

    let query = buildMaterialsListQuery(supabase, user.id);

    // Apply Search
    if (sanitized.search) {
      query = query.or(`title.ilike.%${sanitized.search}%,file_name.ilike.%${sanitized.search}%`);
    }

    // Apply material_type Category Filter
    if (sanitized.typeFilter && sanitized.typeFilter !== "all") {
      const option = FILTER_OPTIONS.find(o => o.value === sanitized.typeFilter);
      if (option && option.types.length > 0) {
        const dbTypes: string[] = [];
        option.types.forEach(t => {
          if (t === "Presentation") dbTypes.push("presentation");
          if (t === "Document") dbTypes.push("document");
          if (t === "Notes") dbTypes.push("document");
          if (t === "Video") dbTypes.push("video");
          if (t === "Worksheet") dbTypes.push("spreadsheet");
          if (t === "Zip File") dbTypes.push("archive");
        });
        
        if (dbTypes.length > 0) {
          query = query.in("material_type", dbTypes);
        }
      }
    }

    // Apply target Class Filter (if specified)
    if (sanitized.classId) {
      query = query.eq("class_id", sanitized.classId);
    }

    // Apply pagination range selection
    const page = sanitized.page ?? 1;
    const limit = sanitized.limit ?? 10;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    query = query.range(from, to);

    const { data, count, error } = await query;
    if (error) throw error;

    const materials = (data ?? []).map(mapMaterialRow);

    return {
      success: true,
      materials,
      totalCount: count ?? 0
    };
  } catch (err: any) {
    console.error("Error in getTrainerMaterials action:", err);
    return { 
      success: false, 
      materials: [], 
      totalCount: 0, 
      message: translateMaterialsError(err) 
    };
  }
}

export async function getTrainerMaterialsFilters(): Promise<DropdownFilters> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { classes: [], types: [] };
    }

    const { data: classesRaw, error: classesErr } = await buildMaterialsFiltersQuery(supabase, user.id);
    if (classesErr) throw classesErr;

    const classes = (classesRaw ?? []).map(mapClassFilter);

    // Populate type filter values dynamically
    const types = FILTER_OPTIONS.map(opt => ({
      value: opt.value,
      label: opt.label
    }));

    return {
      classes,
      types
    };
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
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { success: false, error: "Unauthorized access." };
    }

    if (!validateMaterialId(materialId)) {
      return { success: false, error: "Invalid material ID format." };
    }

    const { data, error } = await buildMaterialDetailsQuery(supabase, materialId);
    if (error || !data) {
      console.error("Material not found or error:", error);
      return { success: false, error: "Material not found." };
    }

    // Verify trainer ownership/authorization
    const classData = Array.isArray(data.classes) ? data.classes[0] : data.classes;
    const batchData = Array.isArray(classData?.batches) ? classData.batches[0] : classData?.batches;
    const trainerUserId = batchData?.trainer_user_id;

    if (trainerUserId && trainerUserId !== user.id) {
      return { success: false, error: "Access denied. You do not teach this batch." };
    }

    const mapped = mapMaterialDetails(data);

    // If file is stored in Supabase Storage, generate a signed URL
    if (mapped.filePath) {
      const { data: signedData, error: signedErr } = await supabase.storage
        .from("materials")
        .createSignedUrl(mapped.filePath, 3600); // 1 hour token expiration
      
      if (!signedErr && signedData?.signedUrl) {
        mapped.signedUrl = signedData.signedUrl;
      } else {
        console.error("Failed to generate signed download link:", signedErr);
      }
    }

    return {
      success: true,
      data: mapped
    };
  } catch (err: any) {
    console.error("Error in getMaterialDetails server action:", err);
    return {
      success: false,
      error: translateMaterialsError(err)
    };
  }
}

export async function createMaterial(
  formData: FormData
): Promise<CreateMaterialResult> {
  let uploadedPath: string | null = null;
  const supabase = await createSupabaseServerClient();

  try {
    // 1. Authenticate trainer
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return { success: false, message: "Unauthorized access." };
    }

    // 2. Extract inputs from FormData
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const classId = formData.get("classId") as string;
    const materialType = formData.get("materialType") as string;
    const sourceType = formData.get("sourceType") as string;
    const externalUrl = formData.get("externalUrl") as string;
    const isDownloadable = formData.get("isDownloadable") === "true";

    // 3. Validate form inputs
    const { errors, sanitized } = validateCreateMaterialInput({
      title,
      description,
      classId,
      materialType,
      sourceType,
      externalUrl,
      isDownloadable
    });

    if (Object.keys(errors).length > 0) {
      return { success: false, validationErrors: errors, message: "Validation failed." };
    }

    // 4. Verify trainer teaches the selected class
    const { data: classAuth, error: authCheckErr } = await verifyTrainerClassAccess(supabase, user.id, sanitized!.classId);
    if (authCheckErr || !classAuth) {
      return { success: false, message: "Access denied. You do not teach this class." };
    }

    const materialId = crypto.randomUUID();
    let fileName: string | null = null;
    let mimeType: string | null = null;
    let fileSize: number | null = null;

    // 5. Handle File Storage Upload if file source type is active
    if (sanitized!.sourceType === "file") {
      const file = formData.get("file") as File | null;
      if (!file || file.name === "" || file.size === 0) {
        return { 
          success: false, 
          validationErrors: { file: "Please select a valid file to upload." }, 
          message: "Validation failed." 
        };
      }

      if (file.size > 10 * 1024 * 1024) {
        return { 
          success: false, 
          validationErrors: { file: "File size exceeds the 10MB limit." }, 
          message: "Validation failed." 
        };
      }

      fileName = file.name;
      mimeType = file.type || null;
      fileSize = file.size;

      const fileUuid = crypto.randomUUID();
      uploadedPath = `materials/${materialId}/${fileUuid}-${file.name}`;

      const { error: uploadErr } = await supabase.storage
        .from("materials")
        .upload(uploadedPath, file, {
          contentType: file.type || undefined,
          duplex: "half"
        });

      if (uploadErr) {
        console.error("Storage upload failed for material:", uploadErr);
        return { success: false, message: "Failed to upload file to storage: " + uploadErr.message };
      }
    }

    // 6. Insert material record into PostgreSQL
    const materialRow = {
      id: materialId,
      class_id: sanitized!.classId,
      title: sanitized!.title,
      description: sanitized!.description || null,
      material_type: sanitized!.materialType,
      file_name: fileName,
      file_path: uploadedPath,
      mime_type: mimeType,
      file_size: fileSize,
      external_url: sanitized!.sourceType === "url" ? sanitized!.externalUrl : null,
      is_downloadable: sanitized!.isDownloadable
    };

    const { error: insertErr } = await insertMaterial(supabase, materialRow);
    if (insertErr) {
      console.error("Database insert failed for material:", insertErr);
      
      // Rollback: delete uploaded file if it exists
      if (uploadedPath) {
        await supabase.storage.from("materials").remove([uploadedPath]);
      }

      return { 
        success: false, 
        message: "Failed to create material in database: " + translateMaterialsError(insertErr) 
      };
    }

    return {
      success: true,
      materialId,
      redirectTo: "/trainer/materials"
    };

  } catch (err: any) {
    console.error("Critical error in createMaterial action:", err);
    
    // Safety Rollback
    if (uploadedPath) {
      try {
        await supabase.storage.from("materials").remove([uploadedPath]);
      } catch (rollbackErr) {
        console.error("Rollback failed to remove file:", rollbackErr);
      }
    }

    return {
      success: false,
      message: translateMaterialsError(err)
    };
  }
}

export async function updateMaterial(
  formData: FormData
): Promise<CreateMaterialResult> {
  let uploadedPath: string | null = null;
  let deleteOldFile = false;
  let oldFilePathToDelete: string | null = null;
  const supabase = await createSupabaseServerClient();

  try {
    // 1. Authenticate trainer
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return { success: false, message: "Unauthorized access." };
    }

    // 2. Extract input fields
    const id = formData.get("id") as string;
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const classId = formData.get("classId") as string;
    const materialType = formData.get("materialType") as string;
    const sourceType = formData.get("sourceType") as string;
    const externalUrl = formData.get("externalUrl") as string;
    const isDownloadable = formData.get("isDownloadable") === "true";
    const isExistingFileRemoved = formData.get("isExistingFileRemoved") === "true";

    // 3. Validate UUID ID
    if (!id || !validateMaterialId(id)) {
      return { success: false, message: "Invalid material ID format." };
    }

    // 4. Validate fields schema inputs
    const { errors, sanitized } = validateCreateMaterialInput({
      title,
      description,
      classId,
      materialType,
      sourceType,
      externalUrl,
      isDownloadable
    });

    if (Object.keys(errors).length > 0) {
      return { success: false, validationErrors: errors, message: "Validation failed." };
    }

    // 5. Fetch current database record to verify authorization
    const { data: currentData, error: currentErr } = await buildMaterialDetailsQuery(supabase, id);
    if (currentErr || !currentData) {
      return { success: false, message: "Material not found." };
    }

    const currentClass = Array.isArray(currentData.classes) ? currentData.classes[0] : currentData.classes;
    const currentBatch = Array.isArray(currentClass?.batches) ? currentClass.batches[0] : currentClass?.batches;
    if (currentBatch?.trainer_user_id !== user.id) {
      return { success: false, message: "Access denied. You do not teach this material." };
    }

    // 6. Verify class authorization if updated class selection is different
    if (sanitized!.classId !== currentData.class_id) {
      const { data: classAuth, error: authCheckErr } = await verifyTrainerClassAccess(supabase, user.id, sanitized!.classId);
      if (authCheckErr || !classAuth) {
        return { success: false, message: "Access denied. You do not teach the new selected class." };
      }
    }

    let file_name = currentData.file_name;
    let file_path = currentData.file_path;
    let mime_type = currentData.mime_type;
    let file_size = currentData.file_size;
    let external_url = currentData.external_url;

    // 7. Process file uploads or links toggling states
    if (sanitized!.sourceType === "url") {
      if (currentData.file_path) {
        deleteOldFile = true;
        oldFilePathToDelete = currentData.file_path;
      }
      file_name = null;
      file_path = null;
      mime_type = null;
      file_size = null;
      external_url = sanitized!.externalUrl || null;
    } else {
      external_url = null;
      const newFile = formData.get("file") as File | null;

      if (newFile && newFile.name !== "" && newFile.size > 0) {
        // Validate new file
        if (newFile.size > 10 * 1024 * 1024) {
          return {
            success: false,
            validationErrors: { file: "File size exceeds the 10MB limit." },
            message: "Validation failed."
          };
        }

        const fileUuid = crypto.randomUUID();
        const newPath = `materials/${id}/${fileUuid}-${newFile.name}`;

        const { error: uploadErr } = await supabase.storage
          .from("materials")
          .upload(newPath, newFile, {
            contentType: newFile.type || undefined,
            duplex: "half"
          });

        if (uploadErr) {
          console.error("Storage upload failed for updated material:", uploadErr);
          return { success: false, message: "Failed to upload new file: " + uploadErr.message };
        }

        uploadedPath = newPath;
        if (currentData.file_path) {
          deleteOldFile = true;
          oldFilePathToDelete = currentData.file_path;
        }

        file_name = newFile.name;
        file_path = newPath;
        mime_type = newFile.type || null;
        file_size = newFile.size;
      } else if (isExistingFileRemoved) {
        if (currentData.file_path) {
          deleteOldFile = true;
          oldFilePathToDelete = currentData.file_path;
        }
        file_name = null;
        file_path = null;
        mime_type = null;
        file_size = null;
      }
    }

    // 8. Execute Database UPDATE
    const updateRow = {
      class_id: sanitized!.classId,
      title: sanitized!.title,
      description: sanitized!.description || null,
      material_type: sanitized!.materialType,
      file_name,
      file_path,
      mime_type,
      file_size,
      external_url,
      is_downloadable: sanitized!.isDownloadable,
      updated_at: new Date().toISOString()
    };

    const { error: updateErr } = await updateMaterialQuery(supabase, id, updateRow);
    if (updateErr) {
      console.error("Database update failed for material:", updateErr);
      
      // Rollback: remove newly uploaded file if any
      if (uploadedPath) {
        await supabase.storage.from("materials").remove([uploadedPath]);
      }
      return { 
        success: false, 
        message: "Failed to update material record in database: " + translateMaterialsError(updateErr) 
      };
    }

    // 9. Cleanup old storage file if replaced/deleted
    if (deleteOldFile && oldFilePathToDelete) {
      const { error: deleteErr } = await supabase.storage.from("materials").remove([oldFilePathToDelete]);
      if (deleteErr) {
        console.error("Failed to delete stale storage object:", oldFilePathToDelete, deleteErr);
      }
    }

    return {
      success: true,
      materialId: id,
      redirectTo: "/trainer/materials"
    };

  } catch (err: any) {
    console.error("Critical error in updateMaterial action:", err);
    
    // Safety Rollback
    if (uploadedPath) {
      try {
        await supabase.storage.from("materials").remove([uploadedPath]);
      } catch (rollbackErr) {
        console.error("Rollback failed to remove file:", rollbackErr);
      }
    }
    return {
      success: false,
      message: translateMaterialsError(err)
    };
  }
}

export async function deleteMaterial(
  materialId: string
): Promise<{ success: boolean; error?: string; redirectTo?: string }> {
  const supabase = await createSupabaseServerClient();

  try {
    // 1. Authenticate trainer
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return { success: false, error: "Unauthorized access." };
    }

    // 2. Validate UUID
    if (!validateMaterialId(materialId)) {
      return { success: false, error: "Invalid material ID format." };
    }

    // 3. Fetch current details to verify ownership
    const { data: currentData, error: currentErr } = await buildMaterialDetailsQuery(supabase, materialId);
    if (currentErr || !currentData) {
      return { success: false, error: "Material not found." };
    }

    const currentClass = Array.isArray(currentData.classes) ? currentData.classes[0] : currentData.classes;
    const currentBatch = Array.isArray(currentClass?.batches) ? currentClass.batches[0] : currentClass?.batches;
    if (currentBatch?.trainer_user_id !== user.id) {
      return { success: false, error: "Access denied. You do not teach this material." };
    }

    // 4. Delete attachment file from Supabase Storage if it exists
    if (currentData.file_path) {
      const { error: storageDeleteErr } = await supabase.storage
        .from("materials")
        .remove([currentData.file_path]);

      if (storageDeleteErr) {
        console.error("Failed to delete storage file during material deletion:", storageDeleteErr);
        return { success: false, error: "Failed to delete resource file from storage: " + storageDeleteErr.message };
      }
    }

    // 5. Execute database soft delete
    const { error: dbDeleteErr } = await softDeleteMaterial(supabase, materialId);
    if (dbDeleteErr) {
      console.error("Failed to database delete material:", dbDeleteErr);
      return { success: false, error: "Failed to delete material record from database: " + translateMaterialsError(dbDeleteErr) };
    }

    return {
      success: true,
      redirectTo: "/trainer/materials"
    };

  } catch (err: any) {
    console.error("Critical error in deleteMaterial action:", err);
    return {
      success: false,
      error: translateMaterialsError(err)
    };
  }
}
