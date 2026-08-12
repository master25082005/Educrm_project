import { MaterialRepository } from "../repositories/MaterialRepository";
import { StorageService } from "../storage/StorageService";
import { StorageMetadataService } from "../storage/StorageMetadataService";
import type { DBStudyMaterial } from "../types/database.types";

export class MaterialService {
  constructor(
    private materialRepo: MaterialRepository,
    private storageService: StorageService,
    private defaultBucket: string = "materials"
  ) {}

  private getDBType(materialType: string | undefined, fileName: string | null): "PDF" | "PPT" | "Video" | "DOC" | "ZIP" {
    if (materialType) {
      const t = materialType.toLowerCase();
      if (t === "presentation") return "PPT";
      if (t === "video") return "Video";
      if (t === "archive") return "ZIP";
      if (t === "document") {
        if (fileName && fileName.toLowerCase().endsWith(".pdf")) return "PDF";
        return "DOC";
      }
    }
    if (fileName) {
      const ext = fileName.split('.').pop()?.toLowerCase();
      if (ext === "pdf") return "PDF";
      if (ext === "ppt" || ext === "pptx") return "PPT";
      if (ext === "zip" || ext === "rar") return "ZIP";
      if (["mp4", "avi", "mov", "webm"].includes(ext || "")) return "Video";
    }
    return "DOC";
  }

  /**
   * Uploads a file to storage and creates a corresponding database record.
   * Employs compensating transactions to avoid orphaned files.
   */
  async uploadMaterial(
    file: File | null,
    metadata: { 
      title: string; 
      subject?: string; 
      course?: string; 
      batch?: string; 
      uploadedBy: string;
      sourceType?: string;
      externalUrl?: string;
      isDownloadable?: boolean;
      materialType?: string;
    }
  ): Promise<{ data: DBStudyMaterial | null; error: Error | null }> {
    const isUrl = metadata.sourceType === "url";

    if (isUrl) {
      if (!metadata.externalUrl) {
        return { data: null, error: new Error("External URL is required for URL resources.") };
      }

      const insertPayload: Omit<DBStudyMaterial, "id" | "created_at"> = {
        title: metadata.title,
        subject: metadata.subject || null,
        course: metadata.course || null,
        batch: metadata.batch || null,
        type: this.getDBType(metadata.materialType, null),
        uploaded_by: metadata.uploadedBy,
        upload_date: new Date().toISOString().split("T")[0],
        bucket: null,
        path: null,
        file_name: null,
        mime_type: "text/html",
        size: 0,
        external_url: metadata.externalUrl,
        is_downloadable: metadata.isDownloadable ?? false
      };

      const dbRes = await this.materialRepo.insert(insertPayload);
      if (dbRes.error) {
        console.error("[MaterialService] URL INSERT failed:", dbRes.error.message);
        return { data: null, error: dbRes.error };
      }
      return { data: dbRes.data, error: null };
    }

    // File upload workflow
    if (!file) {
      return { data: null, error: new Error("File attachment is required.") };
    }

    // 1. Validation
    if (!StorageMetadataService.validateFileSize(file.size)) {
      return { data: null, error: new Error(`File "${file.name}" exceeds the size limit.`) };
    }
    
    if (!StorageMetadataService.validateMimeType(file.name, file.type)) {
      return { data: null, error: new Error(`File "${file.name}" has an unsupported format.`) };
    }

    // 2. Generate unique storage path
    const safeName = StorageMetadataService.generateUniqueFileName(file.name);
    // Organize by batch or course if available, else root
    const folder = metadata.batch ? metadata.batch : (metadata.course ? metadata.course : "general");
    const storagePath = `${folder}/${safeName}`;

    // 3. Upload to Storage
    const tStorage = Date.now();
    const uploadRes = await this.storageService.uploadFile(this.defaultBucket, storagePath, file, {
      contentType: file.type
    });
    console.log(`[Material Perf] storage upload: ${Date.now() - tStorage}ms (${Math.round(file.size / 1024)}KB)`);

    if (uploadRes.error) {
      console.error("[MaterialService] Storage upload failed:", uploadRes.error.message);
      return { data: null, error: uploadRes.error };
    }

    // 4. Insert Database Row
    const typeEnum = this.getDBType(metadata.materialType, file.name);

    const insertPayload: Omit<DBStudyMaterial, "id" | "created_at"> = {
      title: metadata.title,
      subject: metadata.subject || null,
      course: metadata.course || null,
      batch: metadata.batch || null,
      type: typeEnum,
      uploaded_by: metadata.uploadedBy,
      upload_date: new Date().toISOString().split("T")[0],
      bucket: this.defaultBucket,
      path: storagePath,
      file_name: file.name,
      mime_type: file.type,
      size: file.size,
      external_url: null,
      is_downloadable: metadata.isDownloadable ?? true
    };

    const tDB = Date.now();
    const dbRes = await this.materialRepo.insert(insertPayload);
    console.log(`[Material Perf] database insert: ${Date.now() - tDB}ms`);

    // 5. Compensating Transaction: If DB insert fails, delete the uploaded file
    if (dbRes.error) {
      console.error("[MaterialService] DB INSERT failed:", dbRes.error.message);
      console.error("[MaterialService] Rolling back storage upload:", storagePath);
      const rollbackRes = await this.storageService.deleteFiles(this.defaultBucket, [storagePath]);
      if (rollbackRes.error) {
        console.error(`[MaterialService] CRITICAL: Orphaned file at ${this.defaultBucket}/${storagePath}:`, rollbackRes.error.message);
      }
      return { data: null, error: dbRes.error };
    }

    return { data: dbRes.data, error: null };
  }

  /**
   * Deletes a material from the database and removes the associated file from storage.
   */
  async deleteMaterial(id: number): Promise<{ error: Error | null }> {
    // 1. Fetch material metadata
    const fetchRes = await this.materialRepo.findById(id);
    if (fetchRes.error) return { error: fetchRes.error };
    if (!fetchRes.data) return { error: new Error("Material not found.") };

    const material = fetchRes.data;

    // 2. Delete Database Row First (Fail fast on DB errors)
    const dbRes = await this.materialRepo.delete(id);
    if (dbRes.error) return { error: dbRes.error };

    // 3. Delete File from Storage
    if (material.bucket && material.path) {
      const storageRes = await this.storageService.deleteFiles(material.bucket, [material.path]);
      if (storageRes.error) {
        // Log warning for orphaned file but don't fail the overall deletion request
        console.warn(`WARNING: Failed to delete file ${material.path} from bucket ${material.bucket}. File may be orphaned.`, storageRes.error);
      }
    }

    return { error: null };
  }

  /**
   * Retrieves materials for a trainer and injects short-lived signed/public URLs dynamically.
   */
  async getTrainerMaterials(trainerId: string) {
    const t0 = Date.now();
    const res = await this.materialRepo.findMany({ uploadedBy: trainerId });
    if (res.error) throw res.error;
    
    const records = res.data || [];
    console.log(`[Material Perf] materials DB fetch: ${Date.now() - t0}ms (${records.length} records)`);

    // Inject public URLs — getPublicUrl is synchronous (no network round-trip)
    const enriched = records.map((record) => {
      let url = "";
      if (record.bucket && record.path) {
        url = this.storageService.getPublicUrl(record.bucket, record.path);
      }
      return { ...record, url };
    });

    return enriched;
  }
}
