import React, { Suspense } from "react";
import AnnouncementsClient from "./AnnouncementsClient";
import { getTrainerAnnouncements, getAnnouncementKPIs } from "./actions";

export const dynamic = "force-dynamic";

export default async function Page() {
  // Preload initial filtered index lists and KPI counts concurrently
  const [listRes, kpi] = await Promise.all([
    getTrainerAnnouncements({ page: 1, limit: 9 }),
    getAnnouncementKPIs()
  ]);

  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-400">Loading announcements...</div>}>
      <AnnouncementsClient
        initialData={listRes.announcements || []}
        initialTotal={listRes.totalCount || 0}
        initialKPIs={kpi}
      />
    </Suspense>
  );
}
