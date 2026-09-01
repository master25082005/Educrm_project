"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import { Search, Plus, Filter, ChevronRight, ChevronLeft, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface PlacementRow {
  id: string;
  companyName: string;
  role: string;
  location: string;
  packageLPA: string;
  eligibleStudents: number;
  driveDate: string;
  status: "Active" | "Upcoming" | "Closed";
}

export default function PlacementPage() {
  const router = useRouter();
  const [placements, setPlacements] = useState<PlacementRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchPlacements = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("placements").select("*").order("created_at", { ascending: false });
      if (error) console.warn("Fetch placements notice:", error);
      if (data && data.length > 0) {
        setPlacements(data.map((p: any) => ({
          id: p.id || `DRV-${p.id}`,
          companyName: p.company_name || p.company || "",
          role: p.job_role || p.role || "",
          location: p.location || "Remote",
          packageLPA: p.package_lpa || p.package || "3.5 - 5.0",
          eligibleStudents: p.eligible_students || p.students || 0,
          driveDate: p.drive_date || p.date || "",
          status: p.status || "Active"
        })));
      } else {
        setPlacements([
          { id: "DRV-101", companyName: "Google India", role: "Software Engineer", location: "Bangalore", packageLPA: "14 - 18", eligibleStudents: 30, driveDate: "2026-09-15", status: "Active" },
          { id: "DRV-102", companyName: "Microsoft", role: "Cloud Support Associate", type: "On-site", location: "Hyderabad", packageLPA: "10 - 12", eligibleStudents: 25, driveDate: "2026-09-20", status: "Active" },
          { id: "DRV-103", companyName: "Amazon", role: "SDE-1", location: "Chennai", packageLPA: "16 - 20", eligibleStudents: 20, driveDate: "2026-08-01", status: "Closed" }
        ]);
      }
    } catch (err) {
      console.warn("Fetch error:", err);
      setPlacements([
        { id: "DRV-101", companyName: "Google India", role: "Software Engineer", location: "Bangalore", packageLPA: "14 - 18", eligibleStudents: 30, driveDate: "2026-09-15", status: "Active" },
        { id: "DRV-102", companyName: "Microsoft", role: "Cloud Support Associate", location: "Hyderabad", packageLPA: "10 - 12", eligibleStudents: 25, driveDate: "2026-09-20", status: "Active" },
        { id: "DRV-103", companyName: "Amazon", role: "SDE-1", location: "Chennai", packageLPA: "16 - 20", eligibleStudents: 20, driveDate: "2026-08-01", status: "Closed" }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlacements();
    const channel = supabase.channel("placements-channel").on("postgres_changes", { event: "*", schema: "public", table: "placements" }, () => fetchPlacements()).subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this placement drive?")) {
      try {
        await supabase.from("placements").delete().eq("id", id);
      } catch (err) {
        console.warn("Delete error:", err);
      }
      setPlacements((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const filtered = useMemo(() => {
    return placements.filter(p => {
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.companyName.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        p.packageLPA.toLowerCase().includes(q);

      const matchesStatus = statusFilter === "All Status" || p.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [placements, search, statusFilter]);

  // Reset page on search or filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  const paginated = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filtered.slice(start, start + itemsPerPage);
  }, [filtered, currentPage, itemsPerPage]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));

  const getStatusBadgeStyle = (status: PlacementRow["status"]) => {
    switch (status) {
      case "Active":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Upcoming":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "Closed":
        return "bg-rose-50 text-rose-700 border-rose-200";
      default:
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  return (
    <div className="w-full bg-slate-50/40 relative font-sans min-h-screen">
      <div className="p-4 md:p-6 flex flex-col space-y-4 w-full max-w-7xl mx-auto">
        
        {/* ── 1. Page Header with Add Drive Button ───────────────────────── */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-1 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/branch-manager/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
                  Dashboard
                </Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Placements</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Placement Drives
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Manage campus placement drives with Supabase realtime integration.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/branch-manager/placement/add")}
            className="h-9 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-xs shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer gap-1.5 self-end md:self-center"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Drive</span>
          </button>
        </div>

        {/* ── 2. Search & Filter Bar ─────────────────────────────────────── */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search placement drives..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors font-medium"
            />
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end">
            <div className="w-44 shrink-0">
              <EduSelect
                value={statusFilter}
                onChange={(val) => setStatusFilter(val)}
                options={[
                  { value: "All Status", label: "All Statuses" },
                  { value: "Active", label: "Active" },
                  { value: "Upcoming", label: "Upcoming" },
                  { value: "Closed", label: "Closed" }
                ]}
                size="sm"
              />
            </div>

            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-xs">
              {filtered.length} Drives
            </div>
          </div>
        </div>

        {/* ── 3. Placement Table Card (Content-driven height) ───────────── */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden h-auto">
          {loading ? (
            <div className="p-10 text-center text-xs text-slate-400 font-semibold">
              Loading placement drives from Supabase...
            </div>
          ) : paginated.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-400 font-medium">
              No placement drive records found.
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[850px]">
                <thead>
                  <tr className="bg-[#F8FAFC] border-b border-slate-200/80 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-3 px-4 rounded-tl-2xl">Company Name</th>
                    <th className="py-3 px-4">Job Role</th>
                    <th className="py-3 px-4">Location</th>
                    <th className="py-3 px-4">Package (LPA)</th>
                    <th className="py-3 px-4 text-center">Eligible</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right rounded-tr-2xl">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {paginated.map((p) => (
                    <tr key={p.id} className="hover:bg-[#F8FAFC] transition-colors duration-150">
                      <td className="py-3 px-4 font-bold text-slate-800">{p.companyName}</td>
                      <td className="py-3 px-4 text-slate-600 font-semibold">{p.role}</td>
                      <td className="py-3 px-4 text-slate-600 font-medium">{p.location}</td>
                      <td className="py-3 px-4 font-mono font-bold text-[#613AF5]">₹{p.packageLPA} LPA</td>
                      <td className="py-3 px-4 text-center font-bold text-slate-900">{p.eligibleStudents}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadgeStyle(p.status)}`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDelete(p.id)}
                          className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Delete Placement Drive"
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
                Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filtered.length)} of {filtered.length} drives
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
