export interface ClassInput {
  topic: string;
  description?: string;
  batchId: string;
  startsAt: string;
  endsAt: string;
  mode: "online" | "offline";
  meetingUrl: string | null;
  status: "Live" | "Upcoming" | "Completed" | "Cancelled";
}

export function validateClassInput(data: ClassInput): { success: true; data: ClassInput } | { success: false; error: string } {
  if (!data.topic || data.topic.trim().length < 3) {
    return { success: false, error: "Topic must be at least 3 characters" };
  }
  if (data.topic.length > 150) {
    return { success: false, error: "Topic cannot exceed 150 characters" };
  }
  if (!data.batchId) {
    return { success: false, error: "Batch is required" };
  }
  
  const start = Date.parse(data.startsAt);
  const end = Date.parse(data.endsAt);
  if (isNaN(start)) {
    return { success: false, error: "Invalid start date/time" };
  }
  if (isNaN(end)) {
    return { success: false, error: "Invalid end date/time" };
  }
  if (end <= start) {
    return { success: false, error: "End time must be after start time" };
  }
  
  if (data.mode === "online") {
    if (!data.meetingUrl || data.meetingUrl.trim().length === 0) {
      return { success: false, error: "Meeting URL is required for online classes" };
    }
    if (!data.meetingUrl.startsWith("http://") && !data.meetingUrl.startsWith("https://")) {
      return { success: false, error: "Invalid meeting URL format (must start with http:// or https://)" };
    }
  }
  
  return { success: true, data };
}
