export interface MaterialItem {
  id: string;
  name: string;
  size: string;
  course: string;
  batch: string;
  type: string;
  date: string;
  downloads: number;
  iconColor: string;
  bgColor: string;
  filePath: string | null;
}

export interface MaterialsFilterOptions {
  search?: string;
  typeFilter?: string;
  classId?: string;
  page?: number;
  limit?: number;
}

export interface ClassOption {
  id: string;
  title: string;
}

export interface TypeOption {
  value: string;
  label: string;
}

export interface DropdownFilters {
  classes: ClassOption[];
  types: TypeOption[];
}

export interface MaterialsListResult {
  success: boolean;
  materials: MaterialItem[];
  totalCount: number;
  message?: string;
}

export interface MaterialDetails {
  id: string;
  classId: string;
  title: string;
  description: string | null;
  materialType: string;
  fileName: string | null;
  filePath: string | null;
  fileSizeStr: string | null;
  externalUrl: string | null;
  isDownloadable: boolean;
  createdAt: string;
  courseName: string;
  batchName: string;
  className: string;
  downloadsCount: number;
  signedUrl?: string | null;
}

export interface MaterialDetailsResult {
  success: boolean;
  data?: MaterialDetails;
  error?: string;
}

export interface CreateMaterialResult {
  success: boolean;
  message?: string;
  validationErrors?: Record<string, string>;
  materialId?: string;
  redirectTo?: string;
}
