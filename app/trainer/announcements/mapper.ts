import { AnnouncementItem, AnnouncementKPIs, AnnouncementType, AnnouncementDetails, AnnouncementAttachment } from "./types";

export function mapAnnouncementListItem(row: any): AnnouncementItem {
  // Derive publishing status
  const now = new Date();
  let status: "Draft" | "Published" | "Scheduled" | "Expired" = "Published";

  if (row.status === "draft") {
    status = "Draft";
  } else if (row.expires_at && new Date(row.expires_at) < now) {
    status = "Expired";
  } else if (row.published_at && new Date(row.published_at) > now) {
    status = "Scheduled";
  } else {
    status = "Published";
  }

  // Derive target audience names
  let audience = "All Students";
  const audienceRows = row.announcement_audience || [];
  if (Array.isArray(audienceRows) && audienceRows.length > 0) {
    const list = audienceRows.map((aud: any) => {
      if (aud.batches?.name) return `${aud.batches.name}\nBatch`;
      if (aud.courses?.name) return `${aud.courses.name}\nCourse`;
      if (aud.department_id) return "Department";
      return "Specific Target";
    });
    audience = list.join(", ");
  }

  // Formatting dates and times
  const dateSource = row.published_at || row.created_at;
  const dateObj = dateSource ? new Date(dateSource) : new Date();
  
  const date = dateObj.toLocaleDateString("en-US", { 
    month: "short", 
    day: "numeric", 
    year: "numeric" 
  });
  
  const time = dateObj.toLocaleTimeString("en-US", { 
    hour: "2-digit", 
    minute: "2-digit" 
  });

  // Safe mapping of AnnouncementType
  let type: AnnouncementType = "general";
  if (["general", "academic", "event", "emergency"].includes(row.announcement_type)) {
    type = row.announcement_type as AnnouncementType;
  }

  return {
    id: row.id,
    title: row.title || "Untitled Announcement",
    content: row.content || "",
    type,
    audience,
    status,
    date,
    time: row.published_at ? time : "—",
    views: "—" // UI-agnostic views placeholder
  };
}

export function mapAnnouncementKPIs(rows: any[]): AnnouncementKPIs {
  const now = new Date();
  let total = 0;
  let published = 0;
  let scheduled = 0;
  let drafts = 0;

  (rows || []).forEach(row => {
    total++;
    if (row.status === "draft") {
      drafts++;
    } else if (row.published_at && new Date(row.published_at) > now) {
      scheduled++;
    } else {
      published++;
    }
  });

  return {
    total,
    published,
    scheduled,
    drafts
  };
}

export function mapAnnouncementDetails(
  row: any,
  audienceRows: any[],
  attachments: AnnouncementAttachment[]
): AnnouncementDetails {
  // Derive status
  const now = new Date();
  let status: "Draft" | "Published" | "Scheduled" | "Expired" = "Published";

  if (row.status === "draft") {
    status = "Draft";
  } else if (row.expires_at && new Date(row.expires_at) < now) {
    status = "Expired";
  } else if (row.published_at && new Date(row.published_at) > now) {
    status = "Scheduled";
  } else {
    status = "Published";
  }

  // Derive target audience names & types
  let audience = "All Students";
  let audienceType: "all" | "batches" | "classes" | "staff" | "individual" = "all";
  const audienceIds: string[] = [];

  if (Array.isArray(audienceRows) && audienceRows.length > 0) {
    const list = audienceRows.map((aud: any) => {
      if (aud.batches?.name) return `${aud.batches.name}\nBatch`;
      if (aud.courses?.name) return `${aud.courses.name}\nCourse`;
      if (aud.department_id) return "Department";
      return "Specific Target";
    });
    audience = list.join(", ");

    if (audienceRows[0].batch_id) {
      audienceType = "batches";
    } else if (audienceRows[0].course_id) {
      audienceType = "classes";
    }

    audienceRows.forEach((aud: any) => {
      const targetId = aud.batch_id || aud.course_id || aud.department_id;
      if (targetId) audienceIds.push(targetId);
    });
  }

  const dateSource = row.published_at || row.created_at;
  const dateObj = dateSource ? new Date(dateSource) : new Date();
  
  const date = dateObj.toLocaleDateString("en-US", { 
    month: "short", 
    day: "numeric", 
    year: "numeric" 
  });
  
  const time = dateObj.toLocaleTimeString("en-US", { 
    hour: "2-digit", 
    minute: "2-digit" 
  });

  let type: AnnouncementType = "general";
  if (["general", "academic", "event", "emergency"].includes(row.announcement_type)) {
    type = row.announcement_type as AnnouncementType;
  }

  return {
    id: row.id,
    title: row.title || "Untitled Announcement",
    content: row.content || "",
    type,
    audience,
    audienceType,
    audienceIds,
    status,
    date,
    time: row.published_at ? time : "—",
    createdAt: row.created_at ? new Date(row.created_at).toLocaleString() : "—",
    updatedAt: row.updated_at ? new Date(row.updated_at).toLocaleString() : "—",
    expiresAt: row.expires_at ? new Date(row.expires_at).toLocaleString() : null,
    publishedAt: row.published_at ? new Date(row.published_at).toLocaleString() : null,
    attachments
  };
}
