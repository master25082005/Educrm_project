"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import {
  Search,
  Filter,
  ChevronRight,
  ChevronLeft,
  Pin,
  Trash2
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface Announcement {
  id: string;
  title: string;
  subtitle: string;
  type: string;
  audience: string;
  status: string;
  publishedDate: string;
  content: string;
  pinned: boolean;
}

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All Category");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("announcements").select("*").order("created_at", { ascending: false });
      if (error) console.warn("Fetch announcements notice:", error);
      if (data && data.length > 0) {
        setAnnouncements(data.map((item: any) => ({
          id: item.id || `ANN-${item.id}`,
          title: item.title || "",
          subtitle: item.subtitle || "",
          type: item.type || "General",
          audience: item.audience || "All Users",
          status: item.status || "Published",
          publishedDate: item.published_date || (item.created_at ? new Date(item.created_at).toLocaleDateString() : ""),
          content: item.content || "",
          pinned: item.pinned || false
        })));
      } else {
        setAnnouncements([
          { id: "ANN-101", title: "Mid-Term Examinations Schedule", subtitle: "All Batches", type: "Notice", audience: "All Students", status: "Published", publishedDate: "2026-08-25", content: "The mid-term examinations for all diploma and degree batches will commence from Sept 10th.", pinned: true },
          { id: "ANN-102", title: "Annual Tech Symposium Registration", subtitle: "Events", type: "Event", audience: "All Users", status: "Published", publishedDate: "2026-08-28", content: "Registrations are now open for the Annual Tech Innovation Symposium 2026.", pinned: false },
          { id: "ANN-103", title: "Campus Placement Drive Update", subtitle: "Placements", type: "General", audience: "Final Year", status: "Published", publishedDate: "2026-09-01", content: "Top tech companies including Google & Microsoft will be visiting our campus next month.", pinned: false }
        ]);
      }
    } catch (err) {
      console.warn("Fetch error:", err);
      setAnnouncements([
        { id: "ANN-101", title: "Mid-Term Examinations Schedule", subtitle: "All Batches", type: "Notice", audience: "All Students", status: "Published", publishedDate: "2026-08-25", content: "The mid-term examinations for all diploma and degree batches will commence from Sept 10th.", pinned: true },
        { id: "ANN-102", title: "Annual Tech Symposium Registration", subtitle: "Events", type: "Event", audience: "All Users", status: "Published", publishedDate: "2026-08-28", content: "Registrations are now open for the Annual Tech Innovation Symposium 2026.", pinned: false },
        { id: "ANN-103", title: "Campus Placement Drive Update", subtitle: "Placements", type: "General", audience: "Final Year", status: "Published", publishedDate: "2026-09-01", content: "Top tech companies including Google & Microsoft will be visiting our campus next month.", pinned: false }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
    const channel = supabase.channel("announcements-channel").on("postgres_changes", { event: "*", schema: "public", table: "announcements" }, () => fetchAnnouncements()).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this announcement?")) {
      try {
        await supabase.from("announcements").delete().eq("id", id);
      } catch (err) {
        console.warn("Delete error:", err);
      }
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    }
  };

  const filtered = useMemo(() => {
    return announcements.filter(a => {
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.content.toLowerCase().includes(q) ||
        a.type.toLowerCase().includes(q) ||
        a.audience.toLowerCase().includes(q);

      const matchesCategory = categoryFilter === "All Category" || a.type.toLowerCase() === categoryFilter.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [announcements, search, categoryFilter]);

  // Reset page when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search, categoryFilter]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filtered.slice(start, start + itemsPerPage);
  }, [filtered, currentPage, itemsPerPage]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));

  return (
    <div className="w-full bg-slate-50/40 relative font-sans min-h-screen">
      <div className="p-4 md:p-6 flex flex-col space-y-4 w-full max-w-7xl mx-auto">
        
        {/* ── 1. Page Header (No background card) ───────────────────────── */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-1 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/branch-manager/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
                  Dashboard
                </Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Announcements</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Announcements
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Broadcast updates with Supabase realtime integration.
            </p>
          </div>
        </div>

        {/* ── 2. Search & Filter Bar ─────────────────────────────────────── */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search announcements..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors font-medium"
            />
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end">
            <div className="w-44 shrink-0">
              <EduSelect
                value={categoryFilter}
                onChange={(val) => setCategoryFilter(val)}
                options={[
                  { value: "All Category", label: "All Categories" },
                  { value: "Notice", label: "Notice" },
                  { value: "Event", label: "Event" },
                  { value: "General", label: "General" }
                ]}
                size="sm"
              />
            </div>

            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-xs">
              {filtered.length} Announcements
            </div>
          </div>
        </div>

        {/* ── 3. Announcements Table Card (Replaces individual cards) ────── */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden h-auto">
          {loading ? (
            <div className="p-10 text-center text-xs text-slate-400 font-semibold">
              Loading announcements from Supabase...
            </div>
          ) : paginated.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400 font-medium">
              No announcements found.
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[850px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4 rounded-tl-2xl">Title</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Description</th>
                    <th className="py-3 px-4">Audience</th>
                    <th className="py-3 px-4">Published Date</th>
                    <th className="py-3 px-4 text-right rounded-tr-2xl">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {paginated.map((ann) => (
                    <tr key={ann.id} className="hover:bg-[#F8FAFC] transition-colors duration-150">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-slate-800 leading-tight">{ann.title}</span>
                          {ann.pinned && <Pin className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0" />}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-violet-50 text-[#613AF5] border border-violet-100">
                          {ann.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-medium max-w-xs truncate" title={ann.content}>
                        {ann.content}
                      </td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{ann.audience}</td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{ann.publishedDate}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(ann.id)}
                          className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Delete Announcement"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Footer */}
          {!loading && paginated.length > 0 && (
            <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0 flex-wrap gap-2 text-xs font-medium text-slate-500">
              <span>
                Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filtered.length)} of {filtered.length} announcements
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  className="p-1.5 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-600" />
                </button>

                <span className="px-3 py-1 bg-[#613AF5] text-white rounded-lg text-xs font-bold shadow-xs">
                  {currentPage} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  className="p-1.5 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                >
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
