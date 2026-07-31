import ScheduleClient from "./ScheduleClient";
import { fetchSchedulePageData } from "./actions";

export default async function SchedulePage() {
  const data = await fetchSchedulePageData();
  return <ScheduleClient initialData={data} />;
}
