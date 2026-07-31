import MyClassesClient from "./MyClassesClient";
import { fetchClassesPageData } from "./actions";

export default async function MyClassesPage() {
  const data = await fetchClassesPageData();
  return <MyClassesClient initialData={data} />;
}
