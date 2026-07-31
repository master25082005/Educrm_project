import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { getAnnouncementDetails } from "../actions";
import AnnouncementDetailsClient from "./AnnouncementDetailsClient";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AnnouncementDetailsPage({ params }: PageProps) {
  const { id } = await params;

  const res = await getAnnouncementDetails(id);

  if (!res.success || !res.data) {
    // If not found return 404
    if (res.error?.toLowerCase().includes("not found")) {
      notFound();
    }

    return (
      <div className="flex flex-col h-full w-full p-8 font-inter gap-6 text-[#1E293B] bg-[#F8FAFC]">
        <div className="flex items-center gap-4">
          <Link
            href="/trainer/announcements"
            className="p-2 rounded-lg bg-white border border-[#e2e8f0] text-[#64748B] hover:text-[#1E1B4B] transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h2 className="text-[17px] font-extrabold text-[#1E1B4B] tracking-tight">
            Announcement Details
          </h2>
        </div>

        <div className="bg-rose-50 border border-rose-100 rounded-xl p-8 flex flex-col items-center justify-center flex-1 max-w-2xl mx-auto shadow-sm text-center">
          <AlertCircle className="w-12 h-12 text-rose-500 mb-3" />
          <h2 className="text-md font-bold text-[#9F1239] mb-1">
            Access Denied / Not Found
          </h2>
          <p className="text-[12px] font-semibold text-rose-700">
            {res.error || "An error occurred while fetching this announcement."}
          </p>
          <Link
            href="/trainer/announcements"
            className="mt-6 px-4 py-2 bg-rose-600 text-white rounded-lg text-[11px] font-bold hover:bg-rose-700 transition-colors cursor-pointer"
          >
            Back to Announcements
          </Link>
        </div>
      </div>
    );
  }

  return <AnnouncementDetailsClient announcement={res.data} />;
}
