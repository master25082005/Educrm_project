import type { SupabaseClient } from "@supabase/supabase-js";
import { StorageMetadataService } from "./StorageMetadataService";

export class StorageService {
  constructor(private supabase: SupabaseClient) {}

  /**
   * Generates a public URL for a file in the specified bucket.
   * Synchronous — Supabase SDK's getPublicUrl does not make a network request.
   */
  getPublicUrl(bucket: string, path: string): string {
    const { data } = this.supabase.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }

  /**
   * Uploads a file buffer to the bucket.
   */
  async uploadFile(
    bucket: string, 
    path: string, 
    file: File | Blob | Buffer,
    options?: { contentType?: string; upsert?: boolean }
  ): Promise<{ path: string; error: Error | null }> {
    try {
      const { data, error } = await this.supabase.storage
        .from(bucket)
        .upload(path, file, {
          upsert: options?.upsert || false,
          contentType: options?.contentType
        });

      if (error) return { path: "", error: new Error(error.message) };
      return { path: data.path, error: null };
    } catch (err: any) {
      return { path: "", error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  /**
   * Deletes one or more files from a bucket.
   */
  async deleteFiles(bucket: string, paths: string[]): Promise<{ error: Error | null }> {
    try {
      if (!paths || paths.length === 0) return { error: null };
      
      const { error } = await this.supabase.storage
        .from(bucket)
        .remove(paths);

      if (error) return { error: new Error(error.message) };
      return { error: null };
    } catch (err: any) {
      return { error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  /**
   * Moves a file within the same bucket.
   */
  async moveFile(bucket: string, fromPath: string, toPath: string): Promise<{ error: Error | null }> {
    try {
      const { error } = await this.supabase.storage
        .from(bucket)
        .move(fromPath, toPath);

      if (error) return { error: new Error(error.message) };
      return { error: null };
    } catch (err: any) {
      return { error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  /**
   * Copies a file within the same bucket.
   */
  async copyFile(bucket: string, fromPath: string, toPath: string): Promise<{ error: Error | null }> {
    try {
      const { error } = await this.supabase.storage
        .from(bucket)
        .copy(fromPath, toPath);

      if (error) return { error: new Error(error.message) };
      return { error: null };
    } catch (err: any) {
      return { error: err instanceof Error ? err : new Error(String(err)) };
    }
  }

  /**
   * Checks if a specific file exists in the storage bucket.
   * Supabase doesn't have a direct `exists` method, so we list files in the folder and match the name.
   */
  async exists(bucket: string, path: string): Promise<boolean> {
    try {
      const folderPath = path.substring(0, path.lastIndexOf('/')) || "";
      const fileName = path.substring(path.lastIndexOf('/') + 1);

      const { data, error } = await this.supabase.storage
        .from(bucket)
        .list(folderPath, { search: fileName });

      if (error || !data) return false;
      return data.some(file => file.name === fileName);
    } catch {
      return false;
    }
  }
}
