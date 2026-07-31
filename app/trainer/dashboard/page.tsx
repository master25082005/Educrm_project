import DashboardClient from "./DashboardClient";
import { fetchDashboardPageData } from "./actions";

export default async function DashboardPage() {
  const data = await fetchDashboardPageData();
  return <DashboardClient initialData={data} />;
}
