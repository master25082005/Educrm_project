"use client";

import React from "react";
import AssignmentForm from "../../components/AssignmentForm";
import { AssignmentDetailsResult, DropdownFilters } from "../../types";

interface EditAssignmentClientProps {
  classes: DropdownFilters["classes"];
  initialData: AssignmentDetailsResult;
  assignmentId: string;
}

export default function EditAssignmentClient({
  classes,
  initialData,
  assignmentId
}: EditAssignmentClientProps) {
  const { details, attachments } = initialData;

  // Convert raw dueAt ISO string to YYYY-MM-DD and HH:MM format
  let initialDueDate = "";
  let initialDueTime = "";
  if (details.dueAt) {
    try {
      const d = new Date(details.dueAt);
      initialDueDate = d.toISOString().split("T")[0];
      initialDueTime = d.toTimeString().split(" ")[0].slice(0, 5); // "HH:MM"
    } catch (e) {
      console.error("Failed to parse due date in edit component:", e);
    }
  }

  // Pre-fill fields
  const initialValues = {
    id: assignmentId,
    title: details.title,
    description: details.description ?? "",
    classId: details.classId,
    totalMarks: details.totalMarks ? String(details.totalMarks) : "",
    dueDate: initialDueDate,
    dueTime: initialDueTime,
    attachments: attachments.map(att => ({
      id: att.id,
      fileName: att.fileName,
      fileSizeStr: att.fileSizeStr,
      downloadUrl: att.downloadUrl
    }))
  };

  return (
    <AssignmentForm
      mode="edit"
      classes={classes}
      initialValues={initialValues}
    />
  );
}
