"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
    Briefcase,
    Search,
    ChevronLeft,
    ChevronRight,
    Building2,
    Percent,
    Users,
    UserCheck,
    CheckCircle2,
    RefreshCw
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface PlacementDriveRecord {
    id: number | string;
    company?: string;
    company_name?: string;
    role?: string;
    job_role?: string;
    location?: string;
    package?: string;
    package_lpa?: string;
    eligible_students?: number;
    placed_students?: number;
    last_date_apply?: string;
    drive_date?: string;
    status?: string;
    institute_id?: number | null;
}

export default function PlacementPage() {
    const [drives, setDrives] = useState<PlacementDriveRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<"All" | "Active" | "Upcoming" | "Closed">("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    const fetchPlacements = async () => {
        try {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            let userInstId: number | null = null;
            if (user) {
                const { data: profile } = await supabase
                    .from("users")
                    .select("institute_id")
                    .eq("id", user.id)
                    .single();
                if (profile?.institute_id) userInstId = profile.institute_id;
            }

            let query = supabase.from("placements").select("*").order("id", { ascending: false });
            if (userInstId) {
                query = query.or(`institute_id.eq.${userInstId},institute_id.is.null`);
            }

            const { data, error } = await query;
            if (error) {
                console.warn("Supabase fetch error for placements:", error);
                setDrives([]);
            } else if (data) {
                setDrives(data);
            }
        } catch (e) {
            console.warn("Fetch placements exception:", e);
            setDrives([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPlacements();

        const channel = supabase
            .channel("inst-admin-placements")
            .on(
                "postgres_changes",
                { event: "*", schema: "public", table: "placements" },
                () => fetchPlacements()
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    // Dynamic KPI calculations
    const kpis = useMemo(() => {
        const totalDrivesCount = drives.length;
        const activeDrivesCount = drives.filter(d => (d.status || "Active").toLowerCase() === "active").length;
        const uniqueCompanies = new Set(drives.map(d => d.company_name || d.company).filter(Boolean)).size;
        
        const totalEligible = drives.reduce((sum, d) => sum + (Number(d.eligible_students) || 0), 0);
        const totalPlaced = drives.reduce((sum, d) => sum + (Number(d.placed_students) || (d.status === "Placed" ? 1 : 0)), 0);
        
        const rate = totalEligible > 0 ? ((totalPlaced / totalEligible) * 100).toFixed(2) : "0.00";

        return {
            totalDrives: totalDrivesCount,
            activeDrives: activeDrivesCount,
            companies: uniqueCompanies,
            studentsEligible: totalEligible,
            studentsPlaced: totalPlaced,
            placementRate: `${rate}%`
        };
    }, [drives]);

    // Filtering Data
    const filteredDrives = useMemo(() => {
        return drives.filter((d) => {
            const dStatus = d.status || "Active";
            const matchesTab = activeTab === "All" || dStatus.toLowerCase() === activeTab.toLowerCase();
            const comp = d.company_name || d.company || "";
            const r = d.role || d.job_role || "";
            const loc = d.location || "";
            const matchesSearch =
                comp.toLowerCase().includes(searchQuery.toLowerCase()) ||
                r.toLowerCase().includes(searchQuery.toLowerCase()) ||
                loc.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesTab && matchesSearch;
        });
    }, [drives, activeTab, searchQuery]);

    // Pagination
    const totalPages = Math.ceil(filteredDrives.length / itemsPerPage) || 1;
    const paginatedDrives = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredDrives.slice(start, start + itemsPerPage);
    }, [filteredDrives, currentPage]);

    return (
        <div className="w-full flex flex-col space-y-4 pb-8 font-sans">
            {/* Page Title & Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h1 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                        <span>Placement</span>
                    </h1>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                        Manage placement drives, company opportunities and student placements.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => fetchPlacements()}
                        className="flex items-center gap-1.5 border border-slate-200 bg-slate-50 px-3 py-2 rounded-lg text-xs font-semibold hover:bg-slate-100 transition cursor-pointer"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                        <span>Sync</span>
                    </button>
                </div>
            </div>

            {/* Dynamic Overview Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {/* Total Drives */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-none transition-all duration-200 hover:border-purple-500 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
                        <Briefcase className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Total Drives</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">{kpis.totalDrives}</span>
                    </div>
                </div>

                {/* Active Drives */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-none transition-all duration-200 hover:border-emerald-500 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Active Drives</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">{kpis.activeDrives}</span>
                    </div>
                </div>

                {/* Companies */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-none transition-all duration-200 hover:border-blue-500 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Companies</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">{kpis.companies}</span>
                    </div>
                </div>

                {/* Students Eligible */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-none transition-all duration-200 hover:border-amber-500 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
                        <Users className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Students Eligible</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">{kpis.studentsEligible}</span>
                    </div>
                </div>

                {/* Students Placed */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-none transition-all duration-200 hover:border-rose-500 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center flex-shrink-0">
                        <UserCheck className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Students Placed</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">{kpis.studentsPlaced}</span>
                    </div>
                </div>

                {/* Placement Rate */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-none transition-all duration-200 hover:border-indigo-500 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
                        <Percent className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Placement Rate</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">{kpis.placementRate}</span>
                    </div>
                </div>
            </div>

            {/* Main Content Layout */}
            <div className="w-full">
                <div className="w-full bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-2xs flex flex-col">
                    {/* Tabs & Search Toolbar */}
                    <div className="p-3 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white">
                        {/* Tab Filter */}
                        <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-lg">
                            {(["All", "Active", "Upcoming", "Closed"] as const).map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => {
                                        setActiveTab(tab);
                                        setCurrentPage(1);
                                    }}
                                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                                        activeTab === tab
                                            ? "bg-white text-slate-900 shadow-2xs"
                                            : "text-slate-500 hover:text-slate-800"
                                    }`}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>

                        {/* Controls */}
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <div className="relative flex-1 sm:w-56">
                                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="Search by company, role..."
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="w-full pl-8 pr-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Drives Data Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                    <th className="py-2.5 px-3">Company / Role</th>
                                    <th className="py-2.5 px-3">Package (LPA)</th>
                                    <th className="py-2.5 px-3 text-center">Eligible Students</th>
                                    <th className="py-2.5 px-3">Last Date to Apply</th>
                                    <th className="py-2.5 px-3">Drive Date</th>
                                    <th className="py-2.5 px-3 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                                {loading ? (
                                    <tr>
                                        <td colSpan={6} className="py-8 text-center text-slate-400">
                                            Loading placement drives...
                                        </td>
                                    </tr>
                                ) : paginatedDrives.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-8 text-center text-slate-400">
                                            No placement drives found.
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedDrives.map((drive) => {
                                        const companyName = drive.company_name || drive.company || "Unknown Company";
                                        const roleName = drive.role || drive.job_role || "N/A";
                                        const packageVal = drive.package_lpa || drive.package || "N/A";
                                        const statusVal = drive.status || "Active";

                                        return (
                                            <tr key={drive.id} className="hover:bg-slate-50/50 transition">
                                                {/* Company & Role */}
                                                <td className="py-2.5 px-3">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className="w-7 h-7 rounded bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-indigo-600 text-xs flex-shrink-0">
                                                            {companyName.charAt(0)}
                                                        </div>
                                                        <div className="leading-tight">
                                                            <div className="font-bold text-slate-800 text-[11px]">{companyName}</div>
                                                            <div className="text-[10px] text-slate-800 font-semibold">{roleName}</div>
                                                            {drive.location && <div className="text-[9px] text-slate-400">{drive.location}</div>}
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Package */}
                                                <td className="py-2.5 px-3 font-bold text-slate-800 text-[11px]">
                                                    {packageVal}
                                                </td>

                                                {/* Eligible Students */}
                                                <td className="py-2.5 px-3 text-center font-bold text-slate-800">
                                                    {drive.eligible_students ?? 0}
                                                </td>

                                                {/* Last Date to Apply */}
                                                <td className="py-2.5 px-3">
                                                    <div className="leading-tight">
                                                        <div className="font-bold text-slate-800 text-[11px]">{drive.last_date_apply || "N/A"}</div>
                                                    </div>
                                                </td>

                                                {/* Drive Date */}
                                                <td className="py-2.5 px-3">
                                                    <div className="leading-tight">
                                                        <div className="font-bold text-slate-800 text-[11px]">{drive.drive_date || "N/A"}</div>
                                                    </div>
                                                </td>

                                                {/* Status Badge */}
                                                <td className="py-2.5 px-3 text-center">
                                                    <span
                                                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                                            statusVal === "Active"
                                                                ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                                                                : statusVal === "Upcoming"
                                                                ? "bg-amber-50 text-amber-600 border border-amber-100"
                                                                : "bg-rose-50 text-rose-600 border border-rose-100"
                                                        }`}
                                                    >
                                                        {statusVal}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Table Pagination Footer */}
                    <div className="p-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs font-semibold text-slate-500">
                        <span>
                            Showing {filteredDrives.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} to{" "}
                            {Math.min(currentPage * itemsPerPage, filteredDrives.length)} of {filteredDrives.length} drives
                        </span>

                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                                disabled={currentPage === 1}
                                className="w-6 h-6 border border-slate-200 rounded flex items-center justify-center bg-white disabled:opacity-40 hover:bg-slate-50 transition cursor-pointer"
                            >
                                <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                                <button
                                    key={num}
                                    onClick={() => setCurrentPage(num)}
                                    className={`w-6 h-6 border rounded flex items-center justify-center text-xs font-bold transition cursor-pointer ${
                                        currentPage === num
                                            ? "bg-indigo-600 text-white border-indigo-600"
                                            : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                                    }`}
                                >
                                    {num}
                                </button>
                            ))}
                            <button
                                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="w-6 h-6 border border-slate-200 rounded flex items-center justify-center bg-white disabled:opacity-40 hover:bg-slate-50 transition cursor-pointer"
                            >
                                <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}