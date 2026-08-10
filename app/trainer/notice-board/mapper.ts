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
  publishDate: string | null,
  publishTime: string | null
): NoticeDisplayStatus {
  const now = new Date();
  const statusLower = (dbStatus || "").toLowerCase();

  if (statusLower === "archived") {
    return "Archived";
  }

  if (statusLower === "draft") {
    return "Draft";
  }

  // If status is published, check if it is scheduled for the future
  if (statusLower === "published" || statusLower === "scheduled") {
    if (publishDate) {
      try {
        const timePart = publishTime || "00:00:00";
        const pubDateTime = new Date(`${publishDate.split("T")[0]}T${timePart}`);
        if (pubDateTime > now) {
          return "Scheduled";
        }
      } catch (e) {}
    }
    return "Published";
  }

  return "Draft";
}

export function mapNoticeListItem(row: any): NoticeListItem {
  const displayStatus = mapNoticeDisplayStatus(
    row?.status || "Draft",
    row?.publish_date ?? null,
    row?.publish_time ?? null
  );

  const audienceLabel = row?.target_audience || "All Students";

  const postedByName = row?.sender || "Trainer";
  const postedByRole = "Trainer";

  const datePosted = row?.publish_date || row?.created_at;

  return {
    id: String(row?.id),
    title: row?.title || "Untitled Announcement",
    description: row?.content || "",
    category: null,
    audience: audienceLabel,
    status: displayStatus,
    date: formatNoticeDate(datePosted),
    time: row?.publish_time ? row.publish_time.substring(0, 5) : formatNoticeTime(datePosted),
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
    const statusLower = (r.status || "").toLowerCase();
    
    let publishDateTime: Date | null = null;
    if (r.publish_date) {
      try {
        const timePart = r.publish_time || "00:00:00";
        publishDateTime = new Date(`${r.publish_date.split("T")[0]}T${timePart}`);
      } catch (e) {}
    }

    if (statusLower === "archived") {
      archived++;
    } else if (statusLower === "draft") {
      // Drafts aren't counted as published/scheduled
    } else {
      if (publishDateTime && publishDateTime > now) {
        scheduled++;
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

export function mapNoticeDetails(
  row: any,
  audienceRows: any[]
): NoticeDetails {
  const displayStatus = mapNoticeDisplayStatus(
    row?.status || "Draft",
    row?.publish_date ?? null,
    row?.publish_time ?? null
  );

  const audience: NoticeAudienceItem[] = [];
  if (row?.target_audience && row.target_audience !== "All Students") {
    const isBatch = row.target_audience.toLowerCase().includes("batch");
    const isCourse = row.target_audience.toLowerCase().includes("course");
    audience.push({
      type: isBatch ? "batch" : (isCourse ? "course" : "department"),
      id: "target",
      name: row.target_audience
    });
  }

  const postedByName = row?.sender || "Trainer";
  const postedByRole = "Trainer";

  return {
    id: String(row?.id),
    title: row?.title ?? "",
    content: row?.content ?? "",
    category: null,
    status: displayStatus,
    audience,
    audienceLabel: row?.target_audience || "All Students",
    publishedAt: row?.publish_date ?? null,
    expiresAt: null,
    createdAt: row?.created_at,
    updatedAt: row?.created_at,
    postedByName,
    postedByRole,
    attachments: [],
  };
}

// ─── Phase 4: Edit Notice ─────────────────────────────────────────────────────

export function mapNoticeForEdit(row: any): NoticeForEdit {
  const rawStatus = (row?.status as string) || "Draft";
  const statusLower = rawStatus.toLowerCase();
  
  const status: "draft" | "published" | "archived" =
    statusLower === "draft" ? "draft" : (statusLower === "archived" ? "archived" : "published");

  return {
    id: String(row?.id),
    title: row?.title ?? "",
    content: row?.content ?? "",
    status,
    publishedAt: row?.publish_date ?? null,
    expiresAt: null,
    audienceLabel: row?.target_audience || "All Students",
  };
}
