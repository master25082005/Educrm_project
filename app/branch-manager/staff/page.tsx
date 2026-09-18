"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function StaffRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/branch-manager/trainers");
  }, [router]);

  return (
    <div className="p-8 text-center text-slate-500 font-semibold text-sm">
      Redirecting to Trainer Directory...
    </div>
  );
}
