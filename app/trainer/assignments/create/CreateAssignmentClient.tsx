"use client";

import React from "react";
import AssignmentForm from "../components/AssignmentForm";

interface ClassOption {
  id: string;
  title: string;
}

interface CreateAssignmentClientProps {
  classes: ClassOption[];
}

export default function CreateAssignmentClient({
  classes
}: CreateAssignmentClientProps) {
  return (
    <AssignmentForm
      mode="create"
      classes={classes}
    />
  );
}
