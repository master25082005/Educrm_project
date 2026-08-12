import React from "react";
import Link from "next/link";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { getAssignmentDetails, getTrainerAssignmentFilters } from "../../actions";
import EditAssignmentClient from "./EditAssignmentClient";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;

  // Retrieve details
  const res = await getAssignmentDetails(id);
  
  // Load target class dropdown selections
  const filtersList = await getTrainerAssignmentFilters();

  if (!res.success || !res.data) {
    return (
      <div className="flex flex-col h-full w-full p-8 font-sans gap-6 text-[#1E293B]">
        <div className="flex items-center gap-4">
          <Link
            href="/trainer/assignments"
            className="p-2 rounded-lg bg-white border border-[#e2e8f0] text-[#64748B] hover:text-[#1E1B4B] hover:bg-slate-50 transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h2 className="text-[17px] font-extrabold text-[#07104d] tracking-tight">Edit Assignment</h2>
          </div>
        </div>

        <div className="bg-rose-50 border border-rose-100 rounded-xl p-8 flex flex-col items-center justify-center flex-1 max-w-lg mx-auto shadow-sm text-center">
          <AlertCircle className="w-12 h-12 text-rose-500 mb-3" />
          <h2 className="text-md font-bold text-[#9F1239] mb-1">Loading Failed</h2>
          <p className="text-[12px] font-semibold text-rose-700">
            {res.error || "The requested assignment could not be loaded. Verify your auth permissions."}
          </p>
          <Link
            href="/trainer/assignments"
            className="mt-6 px-4 py-2 bg-rose-600 text-white rounded-lg text-[11px] font-bold hover:bg-rose-700 transition-colors cursor-pointer"
          >
            Back to Assignments
          </Link>
        </div>
      </div>
    );
  }

  return (
    <EditAssignmentClient
      classes={filtersList.classes}
      initialData={res.data}
      assignmentId={id}
    />
  );
}
