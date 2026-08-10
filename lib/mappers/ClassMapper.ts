import type { DBBatch } from "../types/database.types";
import type { ClassViewModel } from "../types/ui.types";

export class ClassMapper {
  static toUIClass(
    dbBatch: DBBatch,
    sessionDate: Date,
    options: {
      studentsEnrolled: number;
      status: 'Live' | 'Upcoming' | 'Completed' | 'Cancelled';
      courseName: string;
    }
  ): ClassViewModel {
    const dateString = sessionDate.toISOString().split("T")[0]; // YYYY-MM-DD
    const displayDate = sessionDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });

    // Extract schedule time
    const timeRange = dbBatch.schedule_time || "09:00 AM - 10:30 AM";
    const duration = dbBatch.duration || "1.5 hrs";

    // Combine date + start/end times for startsAt/endsAt ISO strings
    let startsAt = `${dateString}T09:00:00`;
    let endsAt = `${dateString}T10:30:00`;

    if (dbBatch.schedule_time) {
      const parts = dbBatch.schedule_time.split(/[\-\–]/);
      if (parts.length >= 1) {
        const startTimeStr = parts[0].trim();
        const startIso = this.convertTimeToISO(dateString, startTimeStr);
        if (startIso) startsAt = startIso;
      }
      if (parts.length >= 2) {
        const endTimeStr = parts[1].trim();
        const endIso = this.convertTimeToISO(dateString, endTimeStr);
        if (endIso) endsAt = endIso;
      }
    }

    // Unique session ID can combine batch ID and date
    const sessionId = `${dbBatch.id}-${dateString}`;

    return {
      id: sessionId,
      topic: `${dbBatch.title} - Session`,
      description: `Daily schedule log for ${dbBatch.title} on ${displayDate}.`,
      batchId: dbBatch.id,
      batchName: dbBatch.title || "Unnamed Batch",
      batchCode: dbBatch.code || "NO-CODE",
      courseName: options.courseName,
      date: displayDate,
      time: timeRange,
      duration,
      studentsEnrolled: options.studentsEnrolled,
      studentsCapacity: 30,
      status: options.status,
      startsAt,
      endsAt,
      mode: "offline", // default mode
      meetingUrl: null
    };
  }

  private static convertTimeToISO(dateStr: string, timeStr: string): string | null {
    try {
      // timeStr is like "09:00 AM" or "9:00 AM"
      const match = timeStr.match(/^(\d+):(\d+)\s*(AM|PM)$/i);
      if (!match) return null;
      let hours = parseInt(match[1]);
      const minutes = parseInt(match[2]);
      const ampm = match[3].toUpperCase();

      if (ampm === "PM" && hours < 12) hours += 12;
      if (ampm === "AM" && hours === 12) hours = 0;

      const hrStr = String(hours).padStart(2, "0");
      const minStr = String(minutes).padStart(2, "0");
      return `${dateStr}T${hrStr}:${minStr}:00`;
    } catch {
      return null;
    }
  }
}
