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

  /**
   * Uploads a file to storage and creates a corresponding database record.
   * Employs compensating transactions to avoid orphaned files.
   */
  async uploadMaterial(
    file: File,
    metadata: { title: string; subject?: string; course?: string; batch?: string; uploadedBy: string }
  ): Promise<{ data: DBStudyMaterial | null; error: Error | null }> {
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
    const uploadRes = await this.storageService.uploadFile(this.defaultBucket, storagePath, file, {
      contentType: file.type
    });

    if (uploadRes.error) {
      return { data: null, error: uploadRes.error };
    }

    // 4. Insert Database Row
    const ext = StorageMetadataService.getExtension(file.name).toUpperCase();
    const typeEnum = ["PDF", "PPT", "DOC", "ZIP", "VIDEO"].includes(ext) ? ext : "DOC";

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
      size: file.size
    };

    const dbRes = await this.materialRepo.insert(insertPayload);

    // 5. Compensating Transaction: If DB insert fails, delete the uploaded file
    if (dbRes.error) {
      console.error("Database insert failed. Rolling back storage upload.", dbRes.error);
      const rollbackRes = await this.storageService.deleteFiles(this.defaultBucket, [storagePath]);
      if (rollbackRes.error) {
        console.error(`CRITICAL: Orphaned file in storage at ${this.defaultBucket}/${storagePath}`);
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
    const res = await this.materialRepo.findMany({ uploadedBy: trainerId });
    if (res.error) throw res.error;
    
    const records = res.data || [];
    
    // Inject dynamic URLs
    const enriched = await Promise.all(records.map(async (record) => {
      let url = "";
      if (record.bucket && record.path) {
        url = await this.storageService.getPublicUrl(record.bucket, record.path);
      }
      return { ...record, url };
    }));

    return enriched;
  }
}
