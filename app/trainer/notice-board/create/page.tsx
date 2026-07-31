import React from "react";
import CreateNoticeClient from "./CreateNoticeClient";
import { getNoticeFormOptions } from "../actions";

export default async function Page() {
  // Pre-load batches and courses for the audience selectors
  const { batches, courses } = await getNoticeFormOptions();

  return (
    <CreateNoticeClient
      batches={batches}
      courses={courses}
    />
  );
}
