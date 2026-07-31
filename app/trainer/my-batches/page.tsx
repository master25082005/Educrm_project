import BatchesClient from "./BatchesClient";
import { fetchBatchesPageData } from "./actions";

export default async function MyBatchesPage() {
  const data = await fetchBatchesPageData();
  return <BatchesClient initialData={data} />;
}
