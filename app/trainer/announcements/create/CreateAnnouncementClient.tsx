"use client";

import React from "react";
import AnnouncementForm from "../components/AnnouncementForm";

interface OptionItem {
  id: string;
  title: string;
}

interface CreateAnnouncementClientProps {
  classes: OptionItem[];
  batches: OptionItem[];
}

export default function CreateAnnouncementClient({
  classes,
  batches
}: CreateAnnouncementClientProps) {
  return (
    <div className="w-full h-full">
      <AnnouncementForm
        mode="create"
        classes={classes}
        batches={batches}
      />
    </div>
  );
}
