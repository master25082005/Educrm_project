import type { SupabaseClient } from "@supabase/supabase-js";

export function buildMaterialsListQuery(supabase: SupabaseClient, trainerId: string) {
  return supabase
    .from("materials")
    .select(`
      id,
      class_id,
      title,
      description,
      material_type,
      file_name,
      file_path,
      mime_type,
      file_size,
      external_url,
      is_downloadable,
      created_at,
      classes!inner (
        id,
        title,
        batches!inner (
          id,
          name,
          trainer_user_id,
          courses!inner (
            id,
            name
          )
        )
      )
    `, { count: "exact" })
    .is("deleted_at", null)
    .eq("classes.batches.trainer_user_id", trainerId)
    .order("created_at", { ascending: false });
}

export function buildMaterialsFiltersQuery(supabase: SupabaseClient, trainerId: string) {
  return supabase
    .from("classes")
    .select(`
      id,
      title,
      batches!inner (
        id,
        name,
        trainer_user_id
      )
    `)
    .eq("batches.trainer_user_id", trainerId)
    .is("deleted_at", null);
}

export function buildMaterialDetailsQuery(supabase: SupabaseClient, id: string) {
  return supabase
    .from("materials")
    .select(`
      id,
      class_id,
      title,
      description,
      material_type,
      file_name,
      file_path,
      mime_type,
      file_size,
      external_url,
      is_downloadable,
      created_at,
      classes!inner (
        id,
        title,
        batches!inner (
          id,
          name,
          trainer_user_id,
          courses!inner (
            id,
            name
          )
        )
      )
    `)
    .eq("id", id)
    .is("deleted_at", null)
    .single();
}

export function verifyTrainerClassAccess(supabase: SupabaseClient, trainerId: string, classId: string) {
  return supabase
    .from("classes")
    .select(`
      id,
      batches!inner (
        id,
        trainer_user_id
      )
    `)
    .eq("id", classId)
    .eq("batches.trainer_user_id", trainerId)
    .is("deleted_at", null)
    .maybeSingle();
}

export function insertMaterial(supabase: SupabaseClient, materialRow: any) {
  return supabase
    .from("materials")
    .insert(materialRow)
    .select("id")
    .single();
}

export function updateMaterialQuery(supabase: SupabaseClient, id: string, materialRow: any) {
  return supabase
    .from("materials")
    .update(materialRow)
    .eq("id", id)
    .select("id")
    .single();
}

export function softDeleteMaterial(supabase: SupabaseClient, id: string) {
  return supabase
    .from("materials")
    .update({
      deleted_at: new Date().toISOString(),
      file_name: null,
      file_path: null,
      mime_type: null,
      file_size: null,
      external_url: null
    })
    .eq("id", id)
    .select("id")
    .single();
}
