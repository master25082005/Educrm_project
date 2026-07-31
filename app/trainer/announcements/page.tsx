import React from "react";
import AnnouncementsClient from "./AnnouncementsClient";
import { getTrainerAnnouncements, getAnnouncementKPIs } from "./actions";

export default async function Page() {
  // Preload initial filtered index lists and KPI counts concurrently
  const [listRes, kpi] = await Promise.all([
    getTrainerAnnouncements({ page: 1, limit: 9 }),
    getAnnouncementKPIs()
  ]);

  return (
    <AnnouncementsClient
      initialData={listRes.announcements || []}
      initialTotal={listRes.totalCount || 0}
      initialKPIs={kpi}
    />
  );
}
