"use client";

import React from "react";
import NoticeForm from "../../components/NoticeForm";
import { NoticeForEdit, FormOption } from "../../types";

interface EditNoticeClientProps {
  notice: NoticeForEdit;
  batches: FormOption[];
  courses: FormOption[];
}

export default function EditNoticeClient({ notice, batches, courses }: EditNoticeClientProps) {
  return (
    <div className="w-full h-full">
      <NoticeForm
        mode="edit"
        batches={batches}
        courses={courses}
        initialValues={notice}
      />
    </div>
  );
}
