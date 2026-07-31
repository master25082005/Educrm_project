"use client";

import React from "react";
import MaterialForm from "../components/MaterialForm";

interface ClassOption {
  id: string;
  title: string;
}

interface CreateMaterialClientProps {
  classes: ClassOption[];
}

export default function CreateMaterialClient({ classes }: CreateMaterialClientProps) {
  return (
    <div className="w-full h-full max-w-4xl mx-auto py-2">
      <MaterialForm mode="create" classes={classes} />
    </div>
  );
}
