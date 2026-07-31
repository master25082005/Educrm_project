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
      <div className="grid grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-4 min-[1440px]:grid-cols-5 gap-5 mb-6 flex-shrink-0">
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

      {/* Main Dual-Column Content */}
      <div className="flex flex-col lg:flex-row gap-5 min-h-0 flex-1">
        {/* Left Column (Feed) */}
        <div className="flex-grow flex flex-col min-h-0 bg-white border border-[#e2e8f0] rounded-2xl shadow-sm overflow-hidden select-none transition-all duration-300 hover:border-[#613AF5] hover:shadow-md">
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

          {/* List feed */}
          <div className="flex-grow overflow-y-auto p-4 space-y-3 bg-[#FAFBFD] no-scrollbar">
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
                  <div
                    key={item.id}
                    className="bg-white border border-[#E2E8F0] hover:border-[#613AF5] rounded-2xl p-4 shadow-xs transition hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={item.avatar}
                          alt={item.name}
                          className="w-8 h-8 rounded-full border border-slate-200 flex-shrink-0 object-cover"
                        />
                        <div className="min-w-0 leading-none text-left">
                          <span className="text-[12px] font-extrabold text-[#1E1B4B] block truncate">{item.name}</span>
                          <span className="text-[9px] font-semibold text-[#64748B] block mt-1">{item.email}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        {renderStars(item.rating)}
                        <Badge variant={getTypeBadgeVariant(item.type)}>{item.type}</Badge>
                      </div>
                    </div>

                    <p className="text-[11.5px] font-medium text-[#475569] leading-relaxed mb-3 break-words whitespace-pre-wrap text-left">
                      {item.feedback}
                    </p>

                    <div className="flex items-center justify-between border-t border-[#F1F5F9] pt-2.5 text-[9.5px] font-extrabold text-slate-400">
                      <div className="flex items-center gap-2">
                        <span className="text-[#613AF5]">{item.course}</span>
                        <span>•</span>
                        <span>{item.batch}</span>
                        <span>•</span>
                        <span>
                          {item.date} {item.time}
                        </span>
                      </div>

                      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        {item.replies.length > 0 && <Badge variant="active">Replied</Badge>}
                        <ActionMenu items={actionItems} align="end" side="bottom" />
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <EmptyState
                title="No Feedback Found"
                description="There are no student feedbacks matching the criteria."
                icon={MessageSquare}
              />
            )}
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
