"use client";

import React from "react";
import "./trainer.css";
import RoleLayout from "@/components/layout/RoleLayout";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="role-trainer-container min-h-screen w-full flex flex-col">
      <RoleLayout>{children}</RoleLayout>
    </div>
  );
}
