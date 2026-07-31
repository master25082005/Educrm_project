"use client";

import React from "react";
import NoticeForm from "../components/NoticeForm";
import { FormOption } from "../types";

interface CreateNoticeClientProps {
  batches: FormOption[];
  courses: FormOption[];
}

export default function CreateNoticeClient({ batches, courses }: CreateNoticeClientProps) {
  return (
    <div className="w-full h-full">
      <NoticeForm mode="create" batches={batches} courses={courses} />
    </div>
  );
}
