"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ProfileSettingsRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/telecaller/settings");
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-[50vh]">
      <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
