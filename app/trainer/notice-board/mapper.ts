import { NoticeListItem, NoticeDisplayStatus, NoticeKPIs, NoticeAudienceItem, NoticeDetails, NoticeForEdit } from "./types";

export function formatNoticeDate(dateStr: string): string {
  if (!dateStr) return "—";
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

export function formatNoticeTime(dateStr: string): string {
  if (!dateStr) return "-";
  const date = new Date(dateStr);
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function mapNoticeDisplayStatus(
  dbStatus: string,
  publishedAt: string | null,
  expiresAt: string | null
): NoticeDisplayStatus {
  const now = new Date();

  if (dbStatus === "archived") {
    return "Archived";
  }

  if (dbStatus === "draft") {
    return "Draft";
  }

  if (dbStatus === "published") {
    // If published date is in the future, it is Scheduled
    if (publishedAt && new Date(publishedAt) > now) {
      return "Scheduled";
    }
    // If expired date is in the past, it is Archived
    if (expiresAt && new Date(expiresAt) < now) {
      return "Archived";
    }
    return "Published";
  }

  return "Draft";
}

export function mapNoticeListItem(row: any): NoticeListItem {
  const displayStatus = mapNoticeDisplayStatus(
    row?.status || "draft",
    row?.published_at ?? null,
    row?.expires_at ?? null
  );

  // Map target audiences from joined rows
  const audiences = row?.notice_audience || [];
  const audienceParts: string[] = [];
  for (const aud of audiences) {
    if (aud?.batches?.name) {
      audienceParts.push(`${aud.batches.name}\nBatch`);
    } else if (aud?.courses?.name) {
      audienceParts.push(`${aud.courses.name}\nCourse`);
    } else if (aud?.departments?.name) {
      audienceParts.push(`${aud.departments.name}\nDept`);
    }
  }

  const audienceLabel = audienceParts.length > 0 
    ? audienceParts.join("\n") 
    : "All Students\nAll Batches";

  const postedUser = row?.users || {};
  const datePosted = row?.published_at || row?.created_at;

  const postedByName = postedUser?.full_name ?? "Unknown User";
  const rawRole = postedUser?.roles?.name ?? "";
  const postedByRole = rawRole === "trainer" ? "Python Trainer" : "Staff";

  return {
    id: row?.id,
    title: row?.title || "Untitled Notice",
    description: row?.content || "",
    category: null, // Separating presentation from mapper output as requested
    audience: audienceLabel,
    status: displayStatus,
    date: formatNoticeDate(datePosted),
    time: formatNoticeTime(datePosted),
    postedByName,
    postedByRole
  };
}

export function mapNoticeKPIs(rows: any[]): NoticeKPIs {
  const now = new Date();
  let total = rows.length;
  let published = 0;
  let scheduled = 0;
  let archived = 0;

  for (const r of rows) {
    const status = r.status;
    const pubAt = r.published_at ? new Date(r.published_at) : null;
    const expAt = r.expires_at ? new Date(r.expires_at) : null;

    if (status === "archived") {
      archived++;
    } else if (status === "draft") {
      // Drafts aren't aggregated as published or scheduled
    } else if (status === "published") {
      if (pubAt && pubAt > now) {
        scheduled++;
      } else if (expAt && expAt < now) {
        archived++;
      } else {
        published++;
      }
    }
  }

  return {
    total,
    published,
    scheduled,
    archived
  };
}

// ─── Phase 2: Notice Details ──────────────────────────────────────────────────

/**
 * Maps a raw notice_audience row (with joined batch/course/department) into
 * a strongly typed NoticeAudienceItem. Only one of the three FK columns will
 * be populated per row (enforced by chk_notice_target).
 */
export function mapNoticeAudience(row: any): NoticeAudienceItem | null {
  if (row.batch_id && row.batches?.name) {
    return { type: "batch", id: row.batch_id, name: row.batches.name };
  }
  if (row.course_id && row.courses?.name) {
    return { type: "course", id: row.course_id, name: row.courses.name };
  }
  if (row.department_id && row.departments?.name) {
    return { type: "department", id: row.department_id, name: row.departments.name };
  }
  return null;
}

/**
 * Formats a list of NoticeAudienceItems into a human-readable label
 * for display in the view modal.
 */
export function formatAudienceLabel(items: NoticeAudienceItem[]): string {
  if (items.length === 0) return "All Students";

  return items
    .map((item) => {
      const suffix =
        item.type === "batch" ? "Batch" :
        item.type === "course" ? "Course" : "Dept";
      return `${item.name} (${suffix})`;
    })
    .join(", ");
}

/**
 * Maps a raw notices row + audience rows into a complete NoticeDetails object.
 *
 * Rules:
 * - category is always null (no column in schema)
 * - attachments is always [] (no attachment table in schema)
 * - Scheduled is derived from published_at > NOW() when status = 'published'
 */
export function mapNoticeDetails(
  row: any,
  audienceRows: any[]
): NoticeDetails {
  const displayStatus = mapNoticeDisplayStatus(
    row?.status || "draft",
    row?.published_at ?? null,
    row?.expires_at ?? null
  );

  const audience = (audienceRows || [])
    .map(mapNoticeAudience)
    .filter((item): item is NoticeAudienceItem => item !== null);

  const postedUser = row?.users ?? {};

  const postedByName = postedUser?.full_name ?? "Unknown User";
  const rawRole = postedUser?.roles?.name ?? "";
  const postedByRole = rawRole === "trainer" ? "Trainer" : "Staff";

  return {
    id: row?.id,
    title: row?.title ?? "",
    content: row?.content ?? "",
    category: null,
    status: displayStatus,
    audience,
    audienceLabel: formatAudienceLabel(audience),
    publishedAt: row?.published_at ?? null,
    expiresAt: row?.expires_at ?? null,
    createdAt: row?.created_at,
    updatedAt: row?.updated_at,
    postedByName,
    postedByRole,
    attachments: [],
  };
}

// ─── Phase 4: Edit Notice ─────────────────────────────────────────────────────

/**
 * Maps a raw notices row (from buildNoticeForEditQuery) into
 * the NoticeForEdit shape used to pre-populate the edit form.
 *
 * Audience is resolved into a read-only display label using the existing
 * mapNoticeAudience / formatAudienceLabel helpers.
 * Status is narrowed to the DB-level enum (draft | published | archived).
 */
export function mapNoticeForEdit(row: any): NoticeForEdit {
  const audienceRows: any[] = row?.notice_audience ?? [];
  const audienceItems = audienceRows
    .map(mapNoticeAudience)
    .filter((item): item is NoticeAudienceItem => item !== null);

  const rawStatus = (row?.status as string) || "draft";
  const status: "draft" | "published" | "archived" =
    rawStatus === "draft" || rawStatus === "archived" ? rawStatus : "published";

  return {
    id: row?.id,
    title: row?.title ?? "",
    content: row?.content ?? "",
    status,
    publishedAt: row?.published_at ?? null,
    expiresAt: row?.expires_at ?? null,
    audienceLabel: formatAudienceLabel(audienceItems),
  };
}
