import React from "react";
import CreateAssignmentClient from "./CreateAssignmentClient";
import { getTrainerAssignmentFilters } from "../actions";

export default async function Page() {
  // Load dynamic class dropdown filters/options
  const filtersList = await getTrainerAssignmentFilters();

  return (
    <CreateAssignmentClient
      classes={filtersList.classes}
    />
  );
}
