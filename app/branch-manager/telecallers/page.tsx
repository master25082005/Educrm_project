"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { Search, Filter, ChevronRight, ChevronLeft, RotateCcw, X } from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import DetailsModal, { DetailField } from "@/components/ui/DetailsModal";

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
  const [statusFilter, setStatusFilter] = useState("all");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTelecaller, setSelectedTelecaller] = useState<Telecaller | null>(null);
  const itemsPerPage = 10;

  const filterPanelRef = useRef<HTMLDivElement>(null);
  const filterButtonRef = useRef<HTMLButtonElement>(null);

  const fetchTelecallers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("telecallers").select("*");
      if (error) {
        console.error("Error fetching telecallers:", error.message || error);
      }
      if (data && data.length > 0) {
        setTelecallers(
          data.map((t: any) => ({
            id: t.id || String(t.telecaller_id),
            name: t.name || t.full_name || "Telecaller",
            enquiries: t.enquiries || t.leads || 0,
            applications: t.applications || t.connected_calls || 0,
            admissions: t.admissions || (t.conversion_rate ? Math.round((t.conversion_rate * (t.leads || 0)) / 100) : 0),
            rate: t.conversion_rate !== undefined ? `${t.conversion_rate}%` : (t.enquiries ? `${((t.admissions / t.enquiries) * 100).toFixed(1)}%` : "0%"),
            raw: t
          }))
        );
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
    const channel = supabase
      .channel("bm-telecallers-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "telecallers" }, () => fetchTelecallers())
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Click outside and Escape key dismissal for filter panel
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        filterPanelRef.current &&
        !filterPanelRef.current.contains(e.target as Node) &&
        filterButtonRef.current &&
        !filterButtonRef.current.contains(e.target as Node)
      ) {
        setIsFilterOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsFilterOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const filtered = useMemo(() => {
    return telecallers.filter((t) => {
      const query = search.toLowerCase().trim();
      const matchesSearch =
        !query ||
        t.name.toLowerCase().includes(query) ||
        (t.raw?.email && t.raw.email.toLowerCase().includes(query)) ||
        (t.raw?.phone && t.raw.phone.toLowerCase().includes(query));

      const rawStatus = (t.raw?.status || "Active").toLowerCase();
      const matchesStatus =
        statusFilter === "all" ||
        rawStatus === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [telecallers, search, statusFilter]);

  // Reset page when search or filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  const activeFilterCount = statusFilter !== "all" ? 1 : 0;

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filtered.slice(start, start + itemsPerPage);
  }, [filtered, currentPage, itemsPerPage]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));

  const getTelecallerFields = (t: Telecaller): DetailField[] => {
    if (!t) return [];
    return [
      { label: "Telecaller ID", value: String(t.id) },
      { label: "Full Name", value: t.name },
      { label: "Email Address", value: t.raw?.email || "N/A" },
      { label: "Phone Number", value: t.raw?.phone || "N/A" },
      { label: "Enquiries / Leads", value: t.enquiries },
      { label: "Applications Processed", value: t.applications },
      { label: "Admissions Secured", value: t.admissions },
      { label: "Conversion Rate", value: t.rate },
      { label: "Zone / Team", value: t.raw?.zone ? `${t.raw.zone} (${t.raw?.team || "General"})` : "N/A" },
      { label: "Work Location", value: t.raw?.work_location || "Main Campus" },
      { label: "Account Status", value: t.raw?.status || "Active" }
    ].filter((f) => f.value !== undefined && f.value !== null && f.value !== "");
  };

  return (
    <div className="w-full bg-slate-50/40 relative font-sans min-h-screen">
      <div className="p-4 md:p-6 flex flex-col space-y-4 w-full max-w-7xl mx-auto">
        {/* Page Header */}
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
              Real-time telecaller performance metrics derived from Supabase.
            </p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search telecallers by name, email, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors font-medium"
            />
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end relative">
            {/* Filter Button */}
            <div className="relative">
              <button
                ref={filterButtonRef}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsFilterOpen((prev) => !prev);
                }}
                className={`h-9 px-3.5 border rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer shadow-xs transition-colors ${
                  isFilterOpen || activeFilterCount > 0
                    ? "bg-[#613AF5]/10 border-[#613AF5] text-[#613AF5]"
                    : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
                }`}
              >
                <Filter className={`w-3.5 h-3.5 ${activeFilterCount > 0 ? "text-[#613AF5]" : "text-slate-400"}`} />
                <span>Filter</span>
                {activeFilterCount > 0 && (
                  <span className="w-5 h-5 rounded-full bg-[#613AF5] text-white text-[10px] font-bold flex items-center justify-center ml-0.5">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Filter Popover Panel */}
              {isFilterOpen && (
                <div
                  ref={filterPanelRef}
                  onClick={(e) => e.stopPropagation()}
                  className="absolute right-0 top-11 z-50 w-72 bg-white border border-slate-200 rounded-2xl shadow-xl p-4 text-left space-y-4 animate-in fade-in zoom-in-95 duration-150"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <Filter className="w-3.5 h-3.5 text-[#613AF5]" />
                      <span>Filter Telecallers</span>
                    </div>
                    {activeFilterCount > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setStatusFilter("all");
                        }}
                        className="text-[11px] font-bold text-[#613AF5] hover:underline cursor-pointer flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Reset</span>
                      </button>
                    )}
                  </div>

                  {/* Status Options */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Account Status
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { id: "all", label: "All Statuses" },
                        { id: "active", label: "Active" },
                        { id: "inactive", label: "Inactive" }
                      ].map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setStatusFilter(s.id)}
                          className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer text-center ${
                            statusFilter === s.id
                              ? "bg-[#613AF5] text-white border-[#613AF5]"
                              : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200"
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => setIsFilterOpen(false)}
                      className="w-full py-2 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer text-center"
                    >
                      Apply Filters
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Dynamic Telecaller Count Badge */}
            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-xs">
              {filtered.length} Telecallers
            </div>
          </div>
        </div>

        {/* Telecallers Table Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden h-auto">
          {loading ? (
            <div className="p-10 text-center text-xs text-slate-400 font-semibold">
              Loading telecallers from Supabase...
            </div>
          ) : paginated.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400 font-medium">
              No telecallers match your current filters.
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
                      tabIndex={0}
                      role="button"
                      aria-label={`View details for telecaller ${t.name}`}
                      onClick={() => setSelectedTelecaller(t)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedTelecaller(t);
                        }
                      }}
                      className="hover:bg-violet-50/40 cursor-pointer transition-colors duration-150 focus:outline-none"
                    >
                      <td className="py-3.5 px-4 font-bold text-slate-800">{t.name}</td>
                      <td className="py-3.5 px-4 text-center font-semibold text-slate-700">{t.enquiries}</td>
                      <td className="py-3.5 px-4 text-center font-semibold text-slate-700">{t.applications}</td>
                      <td className="py-3.5 px-4 text-center font-bold text-slate-900">{t.admissions}</td>
                      <td className="py-3.5 px-4 text-right font-black text-[#613AF5]">{t.rate}</td>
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
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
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
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  className="p-1.5 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                >
                  <ChevronRight className="w-4 h-4 text-slate-600" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Telecaller Details Modal */}
      {selectedTelecaller && (
        <DetailsModal
          isOpen={!!selectedTelecaller}
          onClose={() => setSelectedTelecaller(null)}
          title="Telecaller Details"
          subtitle={`Telecaller ID: ${selectedTelecaller.id}`}
          badge={{
            text: selectedTelecaller.raw?.status || "Active",
            variant: selectedTelecaller.raw?.status === "Inactive" ? "warning" : "success"
          }}
          fields={getTelecallerFields(selectedTelecaller)}
        />
      )}
    </div>
  );
}
