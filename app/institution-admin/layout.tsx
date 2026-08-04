"use client";

import React from "react";
import RoleLayout from "@/components/layout/RoleLayout";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RoleLayout>{children}</RoleLayout>;
}

