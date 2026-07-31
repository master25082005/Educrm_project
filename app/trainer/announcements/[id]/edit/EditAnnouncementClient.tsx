"use client";

import React from "react";
import EditAnnouncementForm from "./EditAnnouncementForm";
import { AnnouncementDetails } from "../../types";

interface EditAnnouncementClientProps {
  announcement: AnnouncementDetails;
}

export default function EditAnnouncementClient({
  announcement,
}: EditAnnouncementClientProps) {
  return (
    <div className="w-full h-full">
      <EditAnnouncementForm announcement={announcement} />
    </div>
  );
}
