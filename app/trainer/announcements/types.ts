export type AnnouncementType = "general" | "academic" | "event" | "emergency";

export type AnnouncementStatusFilter =
  | "All"
  | "Published"
  | "Scheduled"
  | "Drafts"
  | "Expired";

export interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  type: AnnouncementType;
  audience: string;
  status: "Draft" | "Published" | "Scheduled" | "Expired";
  date: string;
  time: string;
  views: string;
}

export interface AnnouncementsFilterOptions {
  search?: string;
  statusFilter?: AnnouncementStatusFilter;
  page?: number;
  limit?: number;
}

export interface AnnouncementKPIs {
  total: number;
  published: number;
  scheduled: number;
  drafts: number;
}

export interface AnnouncementsListResult {
  success: boolean;
  announcements: AnnouncementItem[];
  totalCount: number;
  message?: string;
}

export interface AnnouncementAttachment {
  name: string;
  sizeStr: string;
  signedUrl: string;
}

export interface AnnouncementDetails {
  id: string;
  title: string;
  content: string;
  type: AnnouncementType;
  audience: string;
  audienceType: "all" | "batches" | "classes" | "staff" | "individual";
  audienceIds: string[];
  status: "Draft" | "Published" | "Scheduled" | "Expired";
  date: string;
  time: string;
  createdAt: string;
  updatedAt: string;
  expiresAt: string | null;
  publishedAt: string | null;
  attachments: AnnouncementAttachment[];
}

export interface AnnouncementDetailsResult {
  success: boolean;
  data?: AnnouncementDetails;
  error?: string;
}

export interface CreateAnnouncementResult {
  success: boolean;
  message?: string;
  validationErrors?: Record<string, string>;
  announcementId?: string;
  redirectTo?: string;
}
