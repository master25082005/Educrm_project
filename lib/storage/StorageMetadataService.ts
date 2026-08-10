export class StorageMetadataService {
  /**
   * Generates a safe, unique filename using a timestamp and random suffix to avoid collisions.
   */
  static generateUniqueFileName(originalName: string): string {
    const safeName = originalName.replace(/[^a-zA-Z0-9.\-_]/g, "_");
    const extIdx = safeName.lastIndexOf(".");
    const base = extIdx !== -1 ? safeName.substring(0, extIdx) : safeName;
    const ext = extIdx !== -1 ? safeName.substring(extIdx) : "";
    
    const timestamp = Date.now();
    const randomSuffix = Math.floor(Math.random() * 10000).toString().padStart(4, "0");
    
    return `${base}_${timestamp}_${randomSuffix}${ext}`;
  }

  /**
   * Formats a byte size into a human-readable string (KB, MB, etc.)
   */
  static formatFileSize(bytes: number): string {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  }

  /**
   * Extracts the file extension (lowercase).
   */
  static getExtension(fileName: string): string {
    const extIdx = fileName.lastIndexOf(".");
    if (extIdx === -1) return "";
    return fileName.substring(extIdx + 1).toLowerCase();
  }

  /**
   * Validates if the file size is within limits (e.g. 25MB max).
   */
  static validateFileSize(size: number, maxBytes = 26214400): boolean {
    return size > 0 && size <= maxBytes;
  }

  /**
   * Validates if the MIME type and extension are allowed.
   */
  static validateMimeType(fileName: string, mimeType: string): boolean {
    const allowedMimeTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "text/plain",
      "text/csv",
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/zip",
      "application/x-zip-compressed"
    ];

    const allowedExts = [
      "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx",
      "txt", "csv", "jpg", "jpeg", "png", "webp", "zip"
    ];

    const ext = this.getExtension(fileName);
    return allowedMimeTypes.includes(mimeType) || allowedExts.includes(ext);
  }

  /**
   * Returns true if the file type supports visual previewing.
   */
  static supportsPreview(fileName: string, mimeType: string): boolean {
    if (mimeType.startsWith("image/") || mimeType === "application/pdf") {
      return true;
    }
    const ext = this.getExtension(fileName);
    return ["pdf", "jpg", "jpeg", "png", "webp"].includes(ext);
  }
}
