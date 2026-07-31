export type NoticeStatus = "draft" | "published" | "archived";
export type NoticeDisplayStatus = "Draft" | "Published" | "Scheduled" | "Archived";
export type NoticeStatusFilter = "All" | "Published" | "Scheduled" | "Archived";

export interface NoticeListItem {
  id: string;
  title: string;
  description: string;
  category: string | null;
  audience: string;
  status: NoticeDisplayStatus;
  date: string;
  time: string;
  postedByName: string;
  postedByRole: string;
}

export interface NoticeKPIs {
  total: number;
  published: number;
  scheduled: number;
  archived: number;
}

export interface NoticeFilterOptions {
  search?: string;
  tab?: NoticeStatusFilter;
  page?: number;
  limit?: number;
}

export interface NoticesListResult {
  success: boolean;
  notices: NoticeListItem[];
  totalCount: number;
  error?: string;
}

// ─── Phase 2: Notice Details ─────────────────────────────────────────────────

export interface NoticeAudienceItem {
  type: "batch" | "course" | "department";
  id: string;
  name: string;
}

export interface NoticeDetails {
  id: string;
  title: string;
  content: string;          // Full rich-text content (not truncated)
  category: string | null;  // Always null — no category column in schema
  status: NoticeDisplayStatus;
  audience: NoticeAudienceItem[];
  audienceLabel: string;    // Pre-formatted display string for the view modal
  publishedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
  postedByName: string;
  postedByRole: string;
  // Attachments are intentionally empty: the notices schema has no attachment
  // table and the frontend does not expose any attachment UI.
  attachments: never[];
}

export interface NoticeDetailsResult {
  success: boolean;
  data?: NoticeDetails;
  error?: string;
}

// ─── Phase 3: Create Notice ───────────────────────────────────────────────────

export type NoticeAudienceType = "all" | "batches" | "courses";

export interface FormOption {
  id: string;
  title: string;
}

export interface CreateNoticeInput {
  title: string;
  content: string;
  status: NoticeStatus;
  publishDate?: string;   // ISO string or undefined
  expiresAt?: string;     // ISO string or undefined
  audienceType: NoticeAudienceType;
  audienceIds: string[];  // Empty when audienceType === "all"
}

export interface CreateNoticeResult {
  success: boolean;
  noticeId?: string;
  redirectTo?: string;
  message?: string;
  validationErrors?: Record<string, string>;
}

export interface NoticeFormOptionsResult {
  success: boolean;
  batches: FormOption[];
  courses: FormOption[];
}

// ─── Phase 4: Edit Notice ─────────────────────────────────────────────────────

/**
 * The notice data passed to the edit form as initial values.
 * Audience is a pre-formatted read-only label (not editable).
 * Attachments are omitted — the notices schema has no attachment table.
 */
export interface NoticeForEdit {
  id: string;
  title: string;
  content: string;
  status: "draft" | "published" | "archived";
  publishedAt: string | null;   // ISO string, used to pre-fill datetime-local input
  expiresAt: string | null;
  audienceLabel: string;        // Read-only display string
}

export interface NoticeForEditResult {
  success: boolean;
  data?: NoticeForEdit;
  error?: string;
}

export interface UpdateNoticeResult {
  success: boolean;
  noticeId?: string;
  redirectTo?: string;
  message?: string;
  validationErrors?: Record<string, string>;
}

export interface DeleteNoticeResult {
  success: boolean;
  message?: string;
  redirectTo?: string;
}

