"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Search, Filter, ChevronRight, ChevronLeft } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { DetailsModal } from "@/components/ui/DetailsModal";

interface Telecaller {
  id: string;
  name: string;
  enquiries: number;
  applications: number;
  admissions: number;
  rate: string;
  raw: any;
}

export default function TelecallersPage() {
  const [telecallers, setTelecallers] = useState<Telecaller[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTelecaller, setSelectedTelecaller] = useState<Telecaller | null>(null);
  const itemsPerPage = 10;

  const fetchTelecallers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("telecallers").select("*");
      if (error) {
        console.error("Error fetching telecallers:", error.message || error);
      }
      if (data && data.length > 0) {
        setTelecallers(data.map((t: any) => ({
          id: t.id || String(t.telecaller_id),
          name: t.name || t.full_name || "",
          enquiries: t.enquiries || 0,
          applications: t.applications || 0,
          admissions: t.admissions || 0,
          rate: t.enquiries ? `${((t.admissions / t.enquiries) * 100).toFixed(1)}%` : "0%",
          raw: t
        })));
      } else {
        setTelecallers([]);
      }
    } catch (err: any) {
      console.error("Fetch telecallers exception:", err?.message || err);
      setTelecallers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTelecallers();
    const channel = supabase.channel("telecallers-channel").on("postgres_changes", { event: "*", schema: "public", table: "telecallers" }, () => fetchTelecallers()).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const filtered = useMemo(() => {
    return telecallers.filter(t => t.name.toLowerCase().includes(search.toLowerCase().trim()));
  }, [telecallers, search]);

  // Reset page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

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
              <span className="text-[10px] font-bold text-[#64748B]">Telecallers</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Telecallers Directory
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Realtime telecaller performance metrics fetched from Supabase.
            </p>
          </div>
        </div>

        {/* ── 2. Search & Filter Bar ─────────────────────────────────────── */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search telecallers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors font-medium"
            />
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end">
            <button
              type="button"
              className="h-9 px-3 bg-white hover:bg-slate-50 text-[#613AF5] border border-slate-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span>Filter</span>
            </button>

            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-xs">
              {filtered.length} Telecallers
            </div>
          </div>
        </div>

        {/* ── 3. Telecallers Table Card (Content-driven height) ──────────── */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden h-auto">
          {loading ? (
            <div className="p-10 text-center text-xs text-slate-400 font-semibold">
              Loading telecallers from Supabase...
            </div>
          ) : paginated.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400 font-medium">
              No telecallers found.
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[750px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4 rounded-tl-2xl">Telecaller Name</th>
                    <th className="py-3 px-4 text-center">Enquiries</th>
                    <th className="py-3 px-4 text-center">Applications</th>
                    <th className="py-3 px-4 text-center">Admissions</th>
                    <th className="py-3 px-4 text-right rounded-tr-2xl">Conversion Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {paginated.map((t) => (
                    <tr
                      key={t.id}
                      onClick={() => setSelectedTelecaller(t)}
                      className="hover:bg-violet-50/40 cursor-pointer transition-colors duration-150"
                    >
                      <td className="py-3 px-4 font-bold text-slate-800">{t.name}</td>
                      <td className="py-3 px-4 text-center font-semibold text-slate-700">{t.enquiries}</td>
                      <td className="py-3 px-4 text-center font-semibold text-slate-700">{t.applications}</td>
                      <td className="py-3 px-4 text-center font-bold text-slate-900">{t.admissions}</td>
                      <td className="py-3 px-4 text-right font-black text-[#613AF5]">{t.rate}</td>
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
                Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filtered.length)} of {filtered.length} telecallers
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

      <DetailsModal
        isOpen={!!selectedTelecaller}
        onClose={() => setSelectedTelecaller(null)}
        title="Telecaller Details"
        details={
          selectedTelecaller
            ? [
                { label: "Telecaller ID", value: selectedTelecaller.id },
                { label: "Name", value: selectedTelecaller.name },
                { label: "Enquiries Handled", value: selectedTelecaller.enquiries },
                { label: "Applications Processed", value: selectedTelecaller.applications },
                { label: "Admissions Secured", value: selectedTelecaller.admissions },
                { label: "Conversion Rate", value: selectedTelecaller.rate },
                { label: "Email", value: selectedTelecaller.raw?.email || "N/A" },
                { label: "Phone", value: selectedTelecaller.raw?.phone || "N/A font-medium" },
                { label: "Status", value: selectedTelecaller.raw?.status || "Active" }
              ]
            : []
        }
      />
    </div>
  );
}

