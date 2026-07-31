import React from "react";
import AssignmentsClient from "./AssignmentsClient";
import { getTrainerAssignments, getTrainerAssignmentFilters } from "./actions";

export default async function Page() {
  // Fetch independent datasets in parallel to minimize query waterfalls
  const [initialData, filtersList] = await Promise.all([
    getTrainerAssignments(),
    getTrainerAssignmentFilters()
  ]);

  return (
    <AssignmentsClient
      initialRecords={initialData.records}
      initialStats={initialData.stats}
      initialSubmissionStats={initialData.submissionStats}
      initialTotalCount={initialData.totalCount}
      filtersList={filtersList}
    />
  );
}
