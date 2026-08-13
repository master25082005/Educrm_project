"use client";

import React, { useState, useEffect, useMemo, useTransition } from "react";
import {
  Download,
  Search,
  Star,
  CornerUpRight,
  X,
  Send,
  MessageSquare,
  Eye,
} from "lucide-react";
import { FeedbackItem, FeedbackPageData } from "./types";
import { submitFeedbackReplyAction } from "./actions";

// Design System Components
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/card";
import Badge from "@/components/ui/badge";
import ActionMenu from "@/components/ui/ActionMenu";
import EmptyState from "@/components/ui/EmptyState";
import Pagination from "@/components/ui/Pagination";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import TrainerPageLayout from "@/components/ui/TrainerPageLayout";
import KpiCard from "@/components/ui/KpiCard";

interface FeedbackClientProps {
  initialData: FeedbackPageData;
}

export default function FeedbackClient({ initialData }: FeedbackClientProps) {
  const { feedback: initialFeedback, breakdown, averageRating, totalCount } = initialData;

  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>(initialFeedback);
  const [activeTab, setActiveTab] = useState("All Feedback");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [viewData, setViewData] = useState<FeedbackItem | null>(null);
  const [replyData, setReplyData] = useState<FeedbackItem | null>(null);
  const [replyText, setReplyText] = useState("");
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const itemsPerPage = 8;

  useEffect(() => {
    setFeedbackList(initialFeedback);
  }, [initialFeedback]);

  const filteredFeedback = useMemo(() => {
    return feedbackList.filter((fb) => {
      const searchLower = searchTerm.toLowerCase();
      const matchesSearch =
        fb.name.toLowerCase().includes(searchLower) ||
        fb.course.toLowerCase().includes(searchLower) ||
        fb.feedback.toLowerCase().includes(searchLower);

      if (!matchesSearch) return false;

      if (activeTab === "All Feedback") return true;
      if (activeTab === "Positive") return fb.type === "Positive";
      if (activeTab === "Suggestions") return fb.type === "Suggestion";
      if (activeTab === "Issues") return fb.type === "Issue";
      return true;
    });
  }, [feedbackList, searchTerm, activeTab]);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedFeedback = filteredFeedback.slice(startIndex, startIndex + itemsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, activeTab]);

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={cn(
              "w-3.5 h-3.5",
              star <= rating ? "fill-amber-400 text-amber-400" : "fill-slate-100 text-slate-200"
            )}
          />
        ))}
      </div>
    );
  };

  const handleExport = () => {
    const headers = ["Name", "Email", "Batch", "Course", "Feedback", "Rating", "Type", "Date", "Time"];
    const csvContent = [
      headers.join(","),
      ...feedbackList.map((fb) =>
        [
          `"${fb.name}"`,
          `"${fb.email}"`,
          `"${fb.batch}"`,
          `"${fb.course}"`,
          `"${fb.feedback.replace(/"/g, '""')}"`,
          `"${fb.rating}"`,
          `"${fb.type}"`,
          `"${fb.date}"`,
          `"${fb.time}"`,
        ].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "student_feedback_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyData || !replyText.trim()) return;

    setErrorMessage(null);
    startTransition(async () => {
      const res = await submitFeedbackReplyAction(replyData.id, replyText);
      if (res && !res.success) {
        setErrorMessage(res.error || "Failed to submit reply.");
      } else {
        setReplyText("");
        setReplyData(null);
        window.location.reload();
      }
    });
  };

  // Recharts fallback for empty state
  const isBreakdownEmpty = breakdown.every((b) => b.value === 0);
  const chartData = isBreakdownEmpty ? [{ name: "No feedback", value: 1, color: "#e2e8f0" }] : breakdown;

  const getTypeBadgeVariant = (type: string) => {
    switch (type) {
      case "Positive":
        return "active";
      case "Suggestion":
        return "scheduled";
      case "Issue":
        return "cancelled";
      default:
        return "default";
    }
  };

  return (
    <TrainerPageLayout scrollable={true} className="pb-8 pr-2">
      {/* Header section */}
      <PageHeader
        title="Student Feedback"
        description="Monitor ratings, read detailed student reviews and resolve issues."
        actions={
          <Button variant="outline" onClick={handleExport} leftIcon={<Download className="w-3.5 h-3.5 text-[#64748B]" />}>
            Export CSV
          </Button>
        }
      />

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 mb-6 w-full max-w-2xl flex-shrink-0">
        <KpiCard
          title="Average Rating"
          value={`${averageRating} / 5.0`}
          icon={Star}
          color="text-[#F59E0B]"
          bgColor="bg-[#FFF4E5]"
        />
        <KpiCard
          title="Total Reviews"
          value={totalCount}
          icon={MessageSquare}
          color="text-[#613AF5]"
          bgColor="bg-[#F5F2FF]"
        />
      </div>

      {/* Main Content Card Container */}
      <div className="flex flex-col gap-5 min-h-0 flex-1">
        {/* Outer Card Container */}
        <div className="bg-white border border-[#e2e8f0] rounded-2xl shadow-sm overflow-hidden select-none transition-all duration-300 w-full flex flex-col relative">
          {/* Tabs */}
          <div className="flex items-center border-b border-[#E2E8F0] flex-shrink-0 select-none px-6 pt-3.5 bg-slate-50/10 overflow-x-auto no-scrollbar">
            <div className="flex gap-6 w-max">
              {["All Feedback", "Positive", "Suggestions", "Issues"].map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={cn(
                      "pb-3 text-[11px] font-extrabold transition-all relative border-b-[3px] border-transparent cursor-pointer",
                      isActive ? "text-[#613AF5] border-[#613AF5]" : "text-[#64748B] hover:text-[#1E1B4B]"
                    )}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search */}
          <div className="p-4 border-b border-[#e2e8f0] bg-white flex-shrink-0">
            <div className="relative w-full sm:max-w-xs select-none">
              <input
                type="text"
                placeholder="Search feedback..."
                className="w-full text-[11px] h-10 font-semibold border border-[#E2E8F0] rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white transition-all shadow-xs"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
            </div>
          </div>

          {/* Table Container with scroll support */}
          <div className="overflow-x-auto w-full scroll-smooth no-scrollbar relative min-h-[140px] flex-grow">
            <table className="w-full min-w-max border-collapse text-left">
              <thead>
                <tr className="bg-[#F8FAFC] border-b border-[#e2e8f0] text-[10px] font-extrabold text-[#64748B]">
                  <th className="px-5 py-3 font-extrabold select-none text-left align-middle" style={{ minWidth: "200px", width: "200px" }}>
                    Student Details
                  </th>
                  <th className="px-5 py-3 font-extrabold select-none text-left align-middle" style={{ minWidth: "180px", width: "180px" }}>
                    Course & Batch
                  </th>
                  <th className="px-5 py-3 font-extrabold select-none text-left align-middle" style={{ minWidth: "260px" }}>
                    Feedback Comment
                  </th>
                  <th className="px-5 py-3 font-extrabold select-none text-center align-middle" style={{ minWidth: "150px", width: "150px" }}>
                    Rating & Type
                  </th>
                  <th className="px-5 py-3 font-extrabold select-none text-left align-middle" style={{ minWidth: "130px", width: "130px" }}>
                    Date & Time
                  </th>
                  <th className="px-5 py-3 font-extrabold select-none text-center align-middle" style={{ minWidth: "100px", width: "100px" }}>
                    Status
                  </th>
                  <th className="px-5 py-3 font-extrabold select-none text-center align-middle" style={{ minWidth: "80px", width: "80px" }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {paginatedFeedback.length > 0 ? (
                  paginatedFeedback.map((item) => {
                    const actionItems = [
                      {
                        label: "View Detail",
                        icon: Eye,
                        onClick: () => setViewData(item),
                      },
                      {
                        label: "Reply",
                        icon: CornerUpRight,
                        onClick: () => setReplyData(item),
                      },
                    ];

                    return (
                      <tr
                        key={item.id}
                        className="border-b border-[#f1f5f9] hover:bg-[#F8FAFC] transition-colors group cursor-pointer text-left"
                        onClick={() => setViewData(item)}
                      >
                        {/* Student Details */}
                        <td className="px-5 py-4 align-middle">
                          <div className="flex items-center gap-3 min-w-0 pr-2">
                            <img
                              src={item.avatar}
                              alt={item.name}
                              className="w-8 h-8 rounded-full border border-[#e2e8f0] object-cover flex-shrink-0"
                            />
                            <div className="min-w-0 text-left leading-none">
                              <div className="text-[11.5px] font-extrabold text-[#1E1B4B] line-clamp-2 break-words leading-tight group-hover:text-[#613AF5] transition-colors">
                                {item.name}
                              </div>
                              <div className="text-[9px] font-bold text-[#64748B] whitespace-nowrap mt-1">
                                {item.email}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Course & Batch */}
                        <td className="px-5 py-4 align-middle">
                          <div className="min-w-0 pr-2 text-left">
                            <div className="text-[10.5px] font-extrabold text-[#1E1B4B] line-clamp-2 break-words leading-tight">
                              {item.course}
                            </div>
                            <div className="text-[9px] font-bold text-[#64748B] whitespace-nowrap mt-1">
                              {item.batch}
                            </div>
                          </div>
                        </td>

                        {/* Feedback Comment */}
                        <td className="px-5 py-4 align-middle max-w-xs">
                          <p className="text-[11px] font-semibold text-[#475569] leading-relaxed line-clamp-2 break-words whitespace-pre-wrap">
                            {item.feedback}
                          </p>
                        </td>

                        {/* Rating & Type */}
                        <td className="px-5 py-4 align-middle text-center">
                          <div className="flex flex-col items-center gap-1.5 justify-center">
                            {renderStars(item.rating)}
                            <Badge variant={getTypeBadgeVariant(item.type)}>{item.type}</Badge>
                          </div>
                        </td>

                        {/* Date & Time */}
                        <td className="px-5 py-4 align-middle whitespace-nowrap text-left">
                          <div className="text-[10px] font-bold text-[#1E1B4B]">
                            {item.date}
                          </div>
                          <div className="text-[8.5px] font-semibold text-slate-400 mt-0.5">
                            {item.time}
                          </div>
                        </td>

                        {/* Status */}
                        <td className="px-5 py-4 align-middle text-center whitespace-nowrap">
                          {item.replies.length > 0 ? (
                            <Badge variant="active">Replied</Badge>
                          ) : (
                            <Badge variant="inactive">Pending</Badge>
                          )}
                        </td>

                        {/* Actions */}
                        <td
                          className="px-5 py-4 align-middle text-center whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <ActionMenu items={actionItems} align="end" side="bottom" />
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7}>
                      <div className="flex flex-col items-center justify-center py-12 text-center w-full min-h-[320px] select-none bg-white">
                        <div className="w-16 h-16 rounded-full bg-[#F5F2FF] border border-[#613AF5]/15 flex items-center justify-center mb-5">
                          <MessageSquare className="w-7 h-7 text-[#613AF5]" />
                        </div>
                        <h3 className="text-[14px] font-black text-[#1E1B4B] mb-2 leading-none">
                          No Feedback Found
                        </h3>
                        <p className="text-[11.5px] font-semibold text-[#64748B] leading-relaxed max-w-[320px]">
                          There are no student feedbacks matching the criteria.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <Pagination
            currentPage={currentPage}
            totalCount={filteredFeedback.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            isLoading={false}
          />
        </div>
      </div>

      {/* View Details Modal */}
      {viewData && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none animate-in fade-in duration-200">
          <div className="bg-white border border-[#E2E8F0] w-full max-w-[420px] rounded-2xl p-6 shadow-2xl relative select-none animate-in fade-in zoom-in-95 duration-200 text-left">
            <button
              onClick={() => setViewData(null)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-[16px] font-extrabold text-[#07104d] tracking-tight leading-none mb-4">Feedback Detail</h3>

            <div className="flex items-center gap-2.5 mb-5">
              <img src={viewData.avatar} alt={viewData.name} className="w-10 h-10 rounded-full border border-slate-200 object-cover" />
              <div className="leading-none">
                <span className="text-[12px] font-bold text-[#1E1B4B] block">{viewData.name}</span>
                <span className="text-[9.5px] font-semibold text-[#64748B] block mt-1">{viewData.email}</span>
              </div>
            </div>

            <div className="space-y-4 text-[11px] font-bold text-[#475569] mb-4 pb-4 border-b border-[#F1F5F9]">
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Course</span>
                  <span className="font-bold text-[#1E1B4B]">{viewData.course}</span>
                </div>
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Batch</span>
                  <span className="font-bold text-[#1E1B4B]">{viewData.batch}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Rating</span>
                  <div className="flex items-center gap-1 mt-0.5">{renderStars(viewData.rating)}</div>
                </div>
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Date & Time</span>
                  <span className="font-bold text-[#1E1B4B]">
                    {viewData.date} {viewData.time}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-1">Student Review</span>
                <span className="font-semibold text-[#1E293B] block leading-relaxed whitespace-pre-wrap">
                  {viewData.feedback}
                </span>
              </div>
            </div>

            {/* Replies List */}
            {viewData.replies.length > 0 && (
              <div className="mb-5 space-y-3">
                <h4 className="text-[9.5px] font-extrabold text-[#94A3B8] uppercase tracking-wider">Responses</h4>
                <div className="space-y-2 max-h-36 overflow-y-auto no-scrollbar">
                  {viewData.replies.map((reply) => (
                    <div key={reply.id} className="bg-slate-50 border border-slate-100 p-2.5 rounded-xl">
                      <div className="flex items-center justify-between text-[8.5px] font-bold text-slate-500 mb-1">
                        <span>{reply.repliedBy}</span>
                        <span>{reply.date}</span>
                      </div>
                      <p className="text-[10px] font-medium text-[#1E293B] leading-relaxed break-words">{reply.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setViewData(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setReplyData(viewData);
                  setViewData(null);
                }}
              >
                Reply
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Reply Modal */}
      {replyData && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none animate-in fade-in duration-200">
          <div className="bg-white border border-[#E2E8F0] w-full max-w-[440px] rounded-2xl p-6 shadow-2xl relative select-none animate-in fade-in zoom-in-95 duration-200 text-left">
            <button
              onClick={() => setReplyData(null)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-[16px] font-extrabold text-[#07104d] tracking-tight leading-none mb-4">Send Response</h3>

            <div className="mb-4 bg-[#FAFBFD] border border-slate-100 p-3.5 rounded-xl">
              <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase tracking-wider block mb-1">
                Feedback by {replyData.name}
              </span>
              <p className="text-[11px] font-semibold text-slate-600 leading-normal line-clamp-3 italic">
                &ldquo;{replyData.feedback}&rdquo;
              </p>
            </div>

            {errorMessage && (
              <div className="mb-4 p-2.5 bg-rose-50 border border-rose-100 rounded-xl text-[10px] text-rose-600 font-bold">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleReplySubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider block">
                  Response Message <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Type your response to clarify or resolve their feedback..."
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-[11px] font-semibold focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] bg-white text-[#1E293B] resize-none leading-relaxed"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#F1F5F9]">
                <Button variant="outline" type="button" onClick={() => setReplyData(null)}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit" isLoading={isPending} leftIcon={<Send className="w-3.5 h-3.5" />}>
                  Send Response
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </TrainerPageLayout>
  );
}
