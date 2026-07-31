import StudentsClient from "./StudentsClient";
import { fetchStudentsPageData } from "./actions";

export default async function Page() {
  const data = await fetchStudentsPageData();

  return (
    <StudentsClient 
      initialStudents={data.students}
      courses={data.courses}
      batches={data.batches}
      stats={data.stats}
    />
  );
}
