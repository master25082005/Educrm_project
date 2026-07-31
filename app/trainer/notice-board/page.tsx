import React from "react";
import NoticeBoardClient from "./NoticeBoardClient";
import { getTrainerNotices, getNoticeKPIs } from "./actions";

export default async function Page() {
  // Pre-load notices and KPI counters in parallel on the server
  const [noticesRes, kpisRes] = await Promise.all([
    getTrainerNotices({
      page: 1,
      limit: 6
    }),
    getNoticeKPIs()
  ]);

  const fallbackKPIs = {
    total: 0,
    published: 0,
    scheduled: 0,
    archived: 0
  };

  return (
    <NoticeBoardClient
      initialNotices={noticesRes.notices}
      initialTotalCount={noticesRes.totalCount}
      initialKPIs={kpisRes.success && kpisRes.data ? kpisRes.data : fallbackKPIs}
    />
  );
}
