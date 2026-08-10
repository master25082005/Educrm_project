import React from "react";
import CreateAnnouncementClient from "./CreateAnnouncementClient";
import { getTrainerAnnouncementsFormOptions } from "../actions";

export const dynamic = "force-dynamic";

export default async function Page() {
  // Pre-load batches and course classes targets matching trainer context
  const { classes, batches } = await getTrainerAnnouncementsFormOptions();

  return (
    <CreateAnnouncementClient
      classes={classes}
      batches={batches}
    />
  );
}
