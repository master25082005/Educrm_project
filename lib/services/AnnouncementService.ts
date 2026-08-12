import { AnnouncementRepository } from "../repositories/AnnouncementRepository";
import { AnnouncementMapper } from "../mappers/AnnouncementMapper";
import { normalizeName } from "../utils/string";
import type { AnnouncementItem, AnnouncementDetails, AnnouncementKPIs } from "../../app/trainer/announcements/types";
import type { DBAnnouncement } from "../types/database.types";

export class AnnouncementService {
  constructor(private announcementRepo: AnnouncementRepository) {}

  /**
   * Gets list of announcements mapping directly to the client VM AnnouncementItem.
   * Excludes notice records and sorts chronologically with newest first.
   */
  async getAnnouncements(filters?: {
    sender?: string;
    targetAudience?: string;
    status?: string;
    type?: string;
    priority?: string;
  }): Promise<AnnouncementItem[]> {
    const res = await this.announcementRepo.findMany(filters);
    if (res.error) throw res.error;
    
    // Exclude Notice Board items (type: Notice, Circular, Alert, etc.) unless a specific type is requested
    const items = (res.data || [])
      .filter((db) => {
        if (filters?.type) return true;
        const t = (db.type || "").toLowerCase();
        return !t.includes("notice") && !t.includes("circular") && !t.includes("alert") && !t.includes("holiday");
      })
      .map(AnnouncementMapper.toAnnouncementItem);

    // Sort chronologically: newest published first
    items.sort((a, b) => {
      const timeA = new Date(a.date && a.date !== "—" ? (a.time && a.time !== "—" ? `${a.date} ${a.time}` : a.date) : 0).getTime();
      const timeB = new Date(b.date && b.date !== "—" ? (b.time && b.time !== "—" ? `${b.date} ${b.time}` : b.date) : 0).getTime();
      return timeB - timeA;
    });

    return items;
  }

  /**
   * Fetches announcement details by ID, validating ownership in the service layer.
   */
  async getAnnouncementDetails(id: string, trainerName: string): Promise<AnnouncementDetails | null> {
    const res = await this.announcementRepo.findById(id);
    if (res.error) throw res.error;
    if (!res.data) return null;

    // Verify ownership on service layer before returning details
    const isOwner = normalizeName(res.data.sender || "") === normalizeName(trainerName);
    const isGlobal = (res.data.target_audience || "").toLowerCase() === "all students" || (res.data.target_audience || "").toLowerCase() === "all users" || (res.data.sender || "").toLowerCase() === "admin";
    if (!isOwner && !isGlobal) {
      throw new Error("Access denied. You do not have permission to view this announcement.");
    }

    return AnnouncementMapper.toAnnouncementDetails(res.data);
  }

  /**
   * Helper to derive status based on inputs and dates.
   */
  private deriveStatus(statusInput: string, publishDateStr?: string | null): string {
    const statusLower = (statusInput || "").toLowerCase();
    if (statusLower === "draft") return "Draft";
    
    // If it's a published state, check if date is future -> Scheduled
    if (publishDateStr) {
      try {
        const now = new Date();
        const pubDate = new Date(publishDateStr);
        if (pubDate > now) {
          return "Scheduled";
        }
      } catch (e) {}
    }
    return "Published";
  }

  /**
   * Creates a new announcement with validation.
   */
  async createAnnouncement(payload: {
    title: string;
    content: string;
    type?: string;
    targetAudience?: string;
    sender: string;
    priority?: string;
    pinToTop?: boolean;
    publishDate?: string | null;
    publishTime?: string | null;
    status?: string;
  }): Promise<AnnouncementItem> {
    // Validation Checks
    if (!payload.title || payload.title.trim().length === 0) {
      throw new Error("Announcement Title is required.");
    }
    if (!payload.content || payload.content.trim().length === 0) {
      throw new Error("Announcement Content is required.");
    }

    const status = this.deriveStatus(payload.status || "Published", payload.publishDate);

    const dbPayload: Omit<DBAnnouncement, "id" | "created_at"> = {
      title: payload.title.trim(),
      content: payload.content.trim(),
      type: payload.type || "General",
      target_audience: payload.targetAudience || "All Students",
      status: status,
      publish_date: payload.publishDate || new Date().toISOString().split("T")[0],
      publish_time: payload.publishTime || new Date().toTimeString().split(" ")[0].substring(0, 5),
      pin_to_top: payload.pinToTop || false,
      priority: payload.priority || "Standard",
      sender: payload.sender,
      is_new: true
    };

    const res = await this.announcementRepo.create(dbPayload);
    if (res.error) throw res.error;
    if (!res.data) throw new Error("Failed to insert announcement into database.");

    return AnnouncementMapper.toAnnouncementItem(res.data);
  }

  /**
   * Updates an existing announcement.
   */
  async updateAnnouncement(
    id: string,
    updates: {
      title?: string;
      content?: string;
      type?: string;
      targetAudience?: string;
      sender?: string;
      priority?: string;
      pinToTop?: boolean;
      publishDate?: string | null;
      publishTime?: string | null;
      status?: string;
    }
  ): Promise<AnnouncementItem> {
    const dbUpdates: Partial<Omit<DBAnnouncement, "id" | "created_at">> = {};
    
    if (updates.title !== undefined) dbUpdates.title = updates.title;
    if (updates.content !== undefined) dbUpdates.content = updates.content;
    if (updates.type !== undefined) dbUpdates.type = updates.type;
    if (updates.targetAudience !== undefined) dbUpdates.target_audience = updates.targetAudience;
    if (updates.sender !== undefined) dbUpdates.sender = updates.sender;
    if (updates.priority !== undefined) dbUpdates.priority = updates.priority;
    if (updates.pinToTop !== undefined) dbUpdates.pin_to_top = updates.pinToTop;
    if (updates.publishDate !== undefined) dbUpdates.publish_date = updates.publishDate;
    if (updates.publishTime !== undefined) dbUpdates.publish_time = updates.publishTime;
    
    if (updates.status !== undefined || updates.publishDate !== undefined) {
      const targetStatus = updates.status || "Published";
      const targetDate = updates.publishDate !== undefined ? updates.publishDate : null;
      dbUpdates.status = this.deriveStatus(targetStatus, targetDate);
    }

    const res = await this.announcementRepo.update(id, dbUpdates);
    if (res.error) throw res.error;
    if (!res.data) throw new Error("Announcement to update was not found.");

    return AnnouncementMapper.toAnnouncementItem(res.data);
  }

  /**
   * Pins or unpins an announcement.
   */
  async pinAnnouncement(id: string, pin: boolean): Promise<AnnouncementItem> {
    return this.updateAnnouncement(id, { pinToTop: pin });
  }

  /**
   * Deletes an announcement.
   */
  async deleteAnnouncement(id: string): Promise<void> {
    const res = await this.announcementRepo.delete(id);
    if (res.error) throw res.error;
  }

  /**
   * Calculates KPI stats dynamically.
   */
  async getAnnouncementStats(trainerName: string): Promise<AnnouncementKPIs> {
    // Fetch all active announcements
    const res = await this.announcementRepo.findMany();
    if (res.error) throw res.error;

    const normalizedTrainer = normalizeName(trainerName);
    const all = (res.data || []).filter(a => normalizeName(a.sender || "") === normalizedTrainer);

    const now = new Date();
    let total = 0;
    let published = 0;
    let scheduled = 0;
    let drafts = 0;

    all.forEach(a => {
      total++;
      const dbStatus = (a.status || "").toLowerCase();

      let publishTimeObj: Date | null = null;
      if (a.publish_date) {
        try {
          const timePart = a.publish_time || "00:00:00";
          publishTimeObj = new Date(`${a.publish_date}T${timePart}`);
        } catch (e) {}
      }

      if (dbStatus === "draft") {
        drafts++;
      } else if (publishTimeObj && publishTimeObj > now) {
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
}
