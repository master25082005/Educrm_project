"use client";

import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import Sidebar from "@/components/layout/Sidebar";
import TopNav from "@/components/navigation/TopNav";

export default function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [scale, setScale] = useState(1);
  const [containerWidth, setContainerWidth] = useState(1536);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleResize = () => {
      const targetHeight = 1024;
      const newScale = window.innerHeight > 0 ? window.innerHeight / targetHeight : 1;
      setScale(newScale);
      setContainerWidth(newScale > 0 ? window.innerWidth / newScale : 1536);
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Bypass the parent layout for the students dashboard to allow custom pixel-perfect viewport lock
  if (
    pathname === "/institution-owner/students" ||
    pathname.startsWith("/institution-owner/marketing-campaigns") ||
    pathname.startsWith("/institution-owner/finance-overview") ||
    pathname.startsWith("/institution-owner/fee-collection") ||
    pathname.startsWith("/institution-owner/expenses") ||
    pathname.startsWith("/institution-owner/reports") ||
    pathname.startsWith("/institution-owner/analytics-dashboard") ||
    pathname.startsWith("/institution-owner/performance-reports") ||
    pathname.startsWith("/institution-owner/users-roles") ||
    pathname.startsWith("/institution-owner/general-settings") ||
    pathname.startsWith("/institution-owner/placement") ||
    pathname.startsWith("/institution-owner/internship") ||
    pathname.startsWith("/institution-owner/institutes")
  ) {
    return children;
  }

  return (
    <div className="w-screen h-screen overflow-hidden bg-slate-100 flex items-center justify-center">
      <div
        style={
          mounted
            ? {
                width: `${containerWidth}px`,
                height: "1024px",
                transform: `scale(${scale})`,
                transformOrigin: "center center",
                flexShrink: 0,
              }
            : {
                width: "100%",
                height: "100%",
              }
        }
        className="flex box-border overflow-hidden bg-[#FAFBFF]"
      >
        {/* Left Sidebar Navigation (Starts at top) */}
        <Sidebar />

        {/* Right workspace area */}
        <div className="flex-grow flex flex-col min-w-0 overflow-hidden h-full">
          {/* TopNav (Starts to the right of sidebar) */}
          <TopNav />

          {/* Dynamic Route Content */}
          <main className="flex-grow overflow-hidden p-4 flex flex-col min-w-0 bg-[#FAFBFF]">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
