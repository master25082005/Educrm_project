import FeedbackClient from "./FeedbackClient";
import { fetchFeedbackPageData } from "./actions";

export default async function StudentFeedbackPage() {
  const data = await fetchFeedbackPageData();
  return <FeedbackClient initialData={data} />;
}
