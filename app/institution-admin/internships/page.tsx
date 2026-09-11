"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
    Briefcase,
    Search,
    ChevronLeft,
    ChevronRight,
    Building2,
    TrendingUp,
    Percent,
    Users,
    UserCheck,
    RefreshCw
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface InternshipRecord {
    id: number | string;
    company_name?: string;
    role?: string;
    type?: string;
    mode?: string;
    stipend?: string;
    stipend_amount?: string;
    duration?: string;
    last_date_apply?: string;
    days_left?: number | string;
    eligible_students?: number;
    applications?: number;
    status?: string;
    institute_id?: number | null;
}

export default function InternshipPage() {
    const [internships, setInternships] = useState<InternshipRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<"All" | "Active" | "Upcoming" | "Completed" | "Closed">("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    const fetchInternships = async () => {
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

            let query = supabase.from("internships").select("*").order("id", { ascending: false });
            if (userInstId) {
                query = query.or(`institute_id.eq.${userInstId},institute_id.is.null`);
            }

            const { data, error } = await query;
            if (error) {
                console.warn("Supabase fetch error for internships:", error);
                setInternships([]);
            } else if (data) {
                setInternships(data);
            }
        } catch (e) {
            console.warn("Fetch internships exception:", e);
            setInternships([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInternships();

        const channel = supabase
            .channel("inst-admin-internships")
            .on(
                "postgres_changes",
                { event: "*", schema: "public", table: "internships" },
                () => fetchInternships()
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    // Calculated KPIs from real data
    const kpis = useMemo(() => {
        const activeCount = internships.filter(i => (i.status || "Active").toLowerCase() === "active").length;
        const uniqueCompanies = new Set(internships.map(i => i.company_name).filter(Boolean)).size;
        const totalApplications = internships.reduce((sum, i) => sum + (Number(i.applications) || 0), 0);
        
        // Count selected status applications or calculate from records
        const selectedCount = internships.filter(i => (i.status || "").toLowerCase() === "selected" || (i.status || "").toLowerCase() === "completed").length;
        
        const totalCount = internships.length;
        const completionRate = totalCount > 0 ? ((internships.filter(i => (i.status || "").toLowerCase() === "completed").length / totalCount) * 100).toFixed(1) : "0.0";

        return {
            activeInternships: activeCount,
            partnerCompanies: uniqueCompanies,
            studentsApplied: totalApplications,
            studentsSelected: selectedCount,
            completionRate: `${completionRate}%`
        };
    }, [internships]);

    // Filtering Data
    const filteredInternships = useMemo(() => {
        return internships.filter((item) => {
            const itemStatus = item.status || "Active";
            const matchesTab = activeTab === "All" || itemStatus.toLowerCase() === activeTab.toLowerCase();
            const companyName = item.company_name || "";
            const roleName = item.role || "";
            const typeName = item.type || item.mode || "";
            const matchesSearch =
                companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                roleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                typeName.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesTab && matchesSearch;
        });
    }, [internships, activeTab, searchQuery]);

    // Pagination
    const totalPages = Math.ceil(filteredInternships.length / itemsPerPage) || 1;
    const paginatedInternships = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredInternships.slice(start, start + itemsPerPage);
    }, [filteredInternships, currentPage]);

    return (
        <div className="w-full flex flex-col space-y-4 pb-8 font-sans">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h1 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                        <span>Internship</span>
                    </h1>
                    <p className="text-xs text-slate-500 font-medium">
                        Manage internship opportunities, partners and student internships.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => fetchInternships()}
                        className="flex items-center gap-1.5 border border-slate-200 bg-slate-50 px-3 py-2 rounded-lg text-xs font-semibold hover:bg-slate-100 transition cursor-pointer"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                        <span>Sync</span>
                    </button>
                </div>
            </div>

            {/* Dynamic KPI Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {/* Active Internships */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-none transition-all duration-200 hover:border-purple-500 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
                        <Briefcase className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Active Internships</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">{kpis.activeInternships}</span>
                    </div>
                </div>

                {/* Partner Companies */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-none transition-all duration-200 hover:border-emerald-500 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Partner Companies</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">{kpis.partnerCompanies}</span>
                    </div>
                </div>

                {/* Students Applied */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-none transition-all duration-200 hover:border-blue-500 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                        <Users className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Students Applied</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">{kpis.studentsApplied}</span>
                    </div>
                </div>

                {/* Students Selected */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-none transition-all duration-200 hover:border-amber-500 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
                        <UserCheck className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Students Selected</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">{kpis.studentsSelected}</span>
                    </div>
                </div>

                {/* Completion Rate */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-none transition-all duration-200 hover:border-indigo-500 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
                        <Percent className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Completion Rate</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">{kpis.completionRate}</span>
                    </div>
                </div>
            </div>

            {/* Main Content Layout */}
            <div className="w-full">
                <div className="w-full bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-2xs flex flex-col">
                    {/* Controls Bar */}
                    <div className="p-3 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white">
                        {/* Tab Filter */}
                        <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-lg">
                            {(["All", "Active", "Upcoming", "Completed", "Closed"] as const).map((tab) => (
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

                        {/* Search Action */}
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

                    {/* Internships List Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                    <th className="py-2.5 px-3">Company / Role</th>
                                    <th className="py-2.5 px-3">Type</th>
                                    <th className="py-2.5 px-3">Stipend</th>
                                    <th className="py-2.5 px-3">Duration</th>
                                    <th className="py-2.5 px-3">Application Deadline</th>
                                    <th className="py-2.5 px-3 text-center">Eligible Students</th>
                                    <th className="py-2.5 px-3 text-center">Applications</th>
                                    <th className="py-2.5 px-3 text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                                {loading ? (
                                    <tr>
                                        <td colSpan={8} className="py-8 text-center text-slate-400">
                                            Loading internship records...
                                        </td>
                                    </tr>
                                ) : paginatedInternships.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} className="py-8 text-center text-slate-400">
                                            No internship opportunities found.
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedInternships.map((item) => {
                                        const typeVal = item.type || item.mode || "On-site";
                                        const stipendVal = item.stipend || item.stipend_amount || "N/A";
                                        const durationVal = item.duration || "N/A";
                                        const deadlineVal = item.last_date_apply || "N/A";
                                        const daysLeftVal = item.days_left ? `${item.days_left} days left` : "";
                                        const statusVal = item.status || "Active";

                                        return (
                                            <tr key={item.id} className="hover:bg-slate-50/50 transition">
                                                {/* Company Name & Role */}
                                                <td className="py-2.5 px-3">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className="w-7 h-7 rounded bg-indigo-50 border border-indigo-100 flex items-center justify-center font-bold text-indigo-600 text-xs flex-shrink-0">
                                                            {(item.company_name || "C").charAt(0)}
                                                        </div>
                                                        <div className="leading-tight">
                                                            <div className="font-bold text-slate-800 text-[11px]">{item.role || "N/A"}</div>
                                                            <div className="text-[10px] text-slate-400 font-medium">{item.company_name || "Unknown Company"}</div>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Mode Type Badge */}
                                                <td className="py-2.5 px-3">
                                                    <span
                                                        className={`inline-block px-2 py-0.5 rounded text-[9.5px] font-bold ${
                                                            typeVal === "On-site"
                                                                ? "bg-purple-50 text-purple-700 border border-purple-100"
                                                                : typeVal === "Hybrid"
                                                                ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                                                : "bg-blue-50 text-blue-700 border border-blue-100"
                                                        }`}
                                                    >
                                                        {typeVal}
                                                    </span>
                                                </td>

                                                {/* Stipend */}
                                                <td className="py-2.5 px-3 font-bold text-slate-800 text-[11px]">
                                                    {stipendVal}
                                                </td>

                                                {/* Duration */}
                                                <td className="py-2.5 px-3 text-slate-600 font-semibold text-[11px]">
                                                    {durationVal}
                                                </td>

                                                {/* Deadline */}
                                                <td className="py-2.5 px-3">
                                                    <div className="leading-tight">
                                                        <div className="font-bold text-slate-800 text-[11px]">{deadlineVal}</div>
                                                        {daysLeftVal && <div className="text-[9.5px] font-bold text-rose-500">{daysLeftVal}</div>}
                                                    </div>
                                                </td>

                                                {/* Eligible Count */}
                                                <td className="py-2.5 px-3 text-center font-bold text-slate-800">
                                                    {item.eligible_students ?? 0}
                                                </td>

                                                {/* Applications Count */}
                                                <td className="py-2.5 px-3 text-center font-bold text-slate-800">
                                                    {item.applications ?? 0}
                                                </td>

                                                {/* Status Badge */}
                                                <td className="py-2.5 px-3 text-center">
                                                    <span
                                                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                                            statusVal === "Active"
                                                                ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                                                                : statusVal === "Upcoming"
                                                                ? "bg-amber-50 text-amber-600 border border-amber-100"
                                                                : "bg-blue-50 text-blue-600 border border-blue-100"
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

                    {/* Table Pagination */}
                    <div className="p-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs font-semibold text-slate-500">
                        <span>
                            Showing {filteredInternships.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} to{" "}
                            {Math.min(currentPage * itemsPerPage, filteredInternships.length)} of {filteredInternships.length} internships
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