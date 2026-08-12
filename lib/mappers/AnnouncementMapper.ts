import type { DBAnnouncement } from "../types/database.types";
import type { UIAnnouncement } from "../types/ui.types";
import type { AnnouncementItem, AnnouncementDetails, AnnouncementAttachment, AnnouncementType } from "../../app/trainer/announcements/types";

export class AnnouncementMapper {
  /**
   * Standard Task 3 mapping: ERP row -> UIAnnouncement ViewModel with safe defaults
   */
  static toUIAnnouncement(db: DBAnnouncement): UIAnnouncement {
    const pubDate = db.publish_date || "";
    const pubTime = db.publish_time || "";
    const publishDateTime = pubDate && pubTime ? `${pubDate} ${pubTime}`.trim() : pubDate || pubTime || null;

    return {
      id: db.id,
      title: db.title || "Untitled Announcement",
      content: db.content || "",
      type: db.type || "General",
      targetAudience: db.target_audience || "All Students",
      status: db.status || "Draft",
      publishDateTime,
      pinned: db.pin_to_top || false,
      priority: db.priority || "Standard",
      sender: db.sender || "Admin",
      isNew: db.is_new || false,
    };
  }

  /**
   * Maps ERP row -> AnnouncementItem expected by AnnouncementsClient.tsx
   */
  static toAnnouncementItem(db: DBAnnouncement): AnnouncementItem {
    const now = new Date();
    let status: "Draft" | "Published" | "Scheduled" | "Expired" = "Published";

    const dbStatus = (db.status || "").toLowerCase();
    
    // Parse publishing datetime
    let publishTimeObj: Date | null = null;
    if (db.publish_date) {
      try {
        const timePart = db.publish_time || "00:00:00";
        // Attempt ISO parsing or fallback string parse
        publishTimeObj = new Date(`${db.publish_date}T${timePart}`);
      } catch (e) {}
    }

    if (dbStatus === "draft") {
      status = "Draft";
    } else if (publishTimeObj && publishTimeObj > now) {
      status = "Scheduled";
    } else {
      status = "Published";
    }

    // Format Date & Time for UI list view
    let formattedDate = "—";
    let formattedTime = "—";

    if (publishTimeObj && !isNaN(publishTimeObj.getTime())) {
      formattedDate = publishTimeObj.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      });
      formattedTime = publishTimeObj.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit"
      });
    } else if (db.created_at) {
      try {
        const d = new Date(db.created_at);
        formattedDate = d.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric"
        });
      } catch (e) {}
    }

    // Safe type cast
    let type: AnnouncementType = "general";
    const dbType = (db.type || "").toLowerCase();
    if (["general", "academic", "event", "emergency"].includes(dbType)) {
      type = dbType as AnnouncementType;
    }

    return {
      id: String(db.id),
      title: db.title || "Untitled Announcement",
      content: db.content || "",
      type,
      audience: db.target_audience || "All Students",
      status,
      date: formattedDate,
      time: formattedTime,
      views: "—"
    };
  }

  /**
   * Maps ERP row -> AnnouncementDetails expected by detail cards
   */
  static toAnnouncementDetails(
    db: DBAnnouncement,
    attachments: AnnouncementAttachment[] = []
  ): AnnouncementDetails {
    const now = new Date();
    let status: "Draft" | "Published" | "Scheduled" | "Expired" = "Published";

    const dbStatus = (db.status || "").toLowerCase();
    let publishTimeObj: Date | null = null;
    if (db.publish_date) {
      try {
        const timePart = db.publish_time || "00:00:00";
        publishTimeObj = new Date(`${db.publish_date}T${timePart}`);
      } catch (e) {}
    }

    if (dbStatus === "draft") {
      status = "Draft";
    } else if (publishTimeObj && publishTimeObj > now) {
      status = "Scheduled";
    } else {
      status = "Published";
    }

    let formattedDate = "—";
    let formattedTime = "—";

    if (publishTimeObj && !isNaN(publishTimeObj.getTime())) {
      formattedDate = publishTimeObj.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      });
      formattedTime = publishTimeObj.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit"
      });
    }

    let type: AnnouncementType = "general";
    const dbType = (db.type || "").toLowerCase();
    if (["general", "academic", "event", "emergency"].includes(dbType)) {
      type = dbType as AnnouncementType;
    }

    // Determine target audience type
    let audienceType: AnnouncementDetails["audienceType"] = "all";
    if (db.target_audience && db.target_audience.toLowerCase() !== "all students") {
      if (db.target_audience.toLowerCase().includes("batch")) {
        audienceType = "batches";
      } else if (db.target_audience.toLowerCase().includes("course") || db.target_audience.toLowerCase().includes("class")) {
        audienceType = "classes";
      } else {
        audienceType = "individual";
      }
    }

    return {
      id: String(db.id),
      title: db.title || "Untitled Announcement",
      content: db.content || "",
      type,
      audience: db.target_audience || "All Students",
      audienceType,
      audienceIds: [], // Resolved dynamically if needed
      status,
      date: formattedDate,
      time: formattedTime,
      createdAt: db.created_at ? new Date(db.created_at).toLocaleString() : "—",
      updatedAt: db.created_at ? new Date(db.created_at).toLocaleString() : "—",
      expiresAt: null,
      publishedAt: db.publish_date ? `${db.publish_date} ${db.publish_time || ""}`.trim() : null,
      attachments
    };
  }

  /**
   * Reverse mapper: Maps UI input back to DB payload fields
   */
  static toDBAnnouncement(ui: Partial<UIAnnouncement>): Partial<DBAnnouncement> {
    const db: Partial<DBAnnouncement> = {};
    if (ui.id !== undefined) db.id = ui.id;
    if (ui.title !== undefined) db.title = ui.title;
    if (ui.content !== undefined) db.content = ui.content;
    if (ui.type !== undefined) db.type = ui.type;
    if (ui.targetAudience !== undefined) db.target_audience = ui.targetAudience;
    if (ui.status !== undefined) db.status = ui.status;
    
    if (ui.publishDateTime !== undefined) {
      if (ui.publishDateTime) {
        const parts = ui.publishDateTime.split(" ");
        db.publish_date = parts[0] || null;
        db.publish_time = parts[1] || null;
      } else {
        db.publish_date = null;
        db.publish_time = null;
      }
    }
    
    if (ui.pinned !== undefined) db.pin_to_top = ui.pinned;
    if (ui.priority !== undefined) db.priority = ui.priority;
    if (ui.sender !== undefined) db.sender = ui.sender;
    if (ui.isNew !== undefined) db.is_new = ui.isNew;
    return db;
  }
}
