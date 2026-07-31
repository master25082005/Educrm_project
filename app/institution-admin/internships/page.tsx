"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
    Briefcase,
    Plus,
    Search,
    Filter,
    Eye,
    Pencil,
    MoreVertical,
    ChevronLeft,
    ChevronRight,
    Building2,
    TrendingUp,
    Percent,
    Users,
    UserCheck,
    ArrowRight,
    Share2,
    ClipboardList,
    ChevronDown
} from "lucide-react";

interface InternshipOpportunity {
    id: string;
    companyName: string;
    role: string;
    logo: string;
    type: "On-site" | "Hybrid" | "Remote";
    stipend: string;
    duration: string;
    applicationDeadline: string;
    daysLeft: string;
    eligibleStudents: number;
    applications: number;
    status: "Active" | "Upcoming" | "Completed" | "Closed";
}

export default function InternshipPage() {
    const [activeTab, setActiveTab] = useState<"All" | "Active" | "Upcoming" | "Completed" | "Closed">("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    // Mock Internship Data matching screenshot exactly
    const internships: InternshipOpportunity[] = [
        {
            id: "1",
            companyName: "Google",
            role: "Software Development Intern",
            logo: "https://logo.clearbit.com/google.com",
            type: "On-site",
            stipend: "₹ 25,000 / month",
            duration: "2 Months",
            applicationDeadline: "25 May 2025",
            daysLeft: "5 days left",
            eligibleStudents: 212,
            applications: 128,
            status: "Active",
        },
        {
            id: "2",
            companyName: "Microsoft",
            role: "Data Science Intern",
            logo: "https://logo.clearbit.com/microsoft.com",
            type: "Hybrid",
            stipend: "₹ 30,000 / month",
            duration: "3 Months",
            applicationDeadline: "30 May 2025",
            daysLeft: "10 days left",
            eligibleStudents: 186,
            applications: 96,
            status: "Active",
        },
        {
            id: "3",
            companyName: "IBM",
            role: "AI/ML Intern",
            logo: "https://logo.clearbit.com/ibm.com",
            type: "Remote",
            stipend: "₹ 20,000 / month",
            duration: "2 Months",
            applicationDeadline: "05 Jun 2025",
            daysLeft: "16 days left",
            eligibleStudents: 142,
            applications: 73,
            status: "Active",
        },

    ];

    // Filtering Data
    const filteredInternships = useMemo(() => {
        return internships.filter((item) => {
            const matchesTab = activeTab === "All" || item.status === activeTab;
            const matchesSearch =
                item.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.type.toLowerCase().includes(searchQuery.toLowerCase());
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
        <div className="w-full flex flex-col space-y-4 pb-8">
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
            </div>

            {/* Top Metrics Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {/* Active Internships */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-purple-300 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
                        <Briefcase className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Active Internships</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">32</span>
                        <span className="text-[8.5px] text-emerald-600 font-bold flex items-center gap-0.5 mt-0.5">
                            <TrendingUp className="w-2.5 h-2.5" /> 18.2% <span className="text-slate-400 font-medium">vs last month</span>
                        </span>
                    </div>
                </div>

                {/* Partner Companies */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-emerald-300 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Partner Companies</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">24</span>
                        <span className="text-[8.5px] text-emerald-600 font-bold flex items-center gap-0.5 mt-0.5">
                            <TrendingUp className="w-2.5 h-2.5" /> 14.3% <span className="text-slate-400 font-medium">vs last month</span>
                        </span>
                    </div>
                </div>

                {/* Students Applied */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-blue-300 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                        <Users className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Students Applied</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">358</span>
                        <span className="text-[8.5px] text-emerald-600 font-bold flex items-center gap-0.5 mt-0.5">
                            <TrendingUp className="w-2.5 h-2.5" /> 12.7% <span className="text-slate-400 font-medium">vs last month</span>
                        </span>
                    </div>
                </div>

                {/* Students Selected */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-amber-300 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
                        <UserCheck className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Students Selected</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">146</span>
                        <span className="text-[8.5px] text-emerald-600 font-bold flex items-center gap-0.5 mt-0.5">
                            <TrendingUp className="w-2.5 h-2.5" /> 15.6% <span className="text-slate-400 font-medium">vs last month</span>
                        </span>
                    </div>
                </div>

                {/* Completion Rate */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-indigo-300 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
                        <Percent className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Completion Rate</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">78.45%</span>
                        <span className="text-[8.5px] text-emerald-600 font-bold flex items-center gap-0.5 mt-0.5">
                            <TrendingUp className="w-2.5 h-2.5" /> 8.9% <span className="text-slate-400 font-medium">vs last month</span>
                        </span>
                    </div>
                </div>
            </div>

            {/* Main Content Layout */}
            <div className="w-full">
                {/* Left Column: Table & Filters (Full Width) */}
                <div className="w-full bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-2xs flex flex-col">
                    {/* Controls Bar */}
                    <div className="p-3 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white">


                        {/* Search & Sort Actions */}
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <div className="relative flex-1 sm:w-40">
                                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    placeholder="Search by company, role..."
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="w-full pl-8 pr-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[11px] font-medium placeholder-slate-400 focus:outline-none focus:border-indigo-500"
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
                                {paginatedInternships.map((item) => (
                                    <tr key={item.id} className="hover:bg-slate-50/50 transition">
                                        {/* Company Name & Role */}
                                        <td className="py-2.5 px-3">
                                            <div className="flex items-center gap-2.5">
                                                <img
                                                    src={item.logo}
                                                    alt={item.companyName}
                                                    className="w-7 h-7 object-contain rounded border border-slate-100 p-0.5 flex-shrink-0"
                                                    onError={(e) => {
                                                        (e.target as HTMLElement).style.display = "none";
                                                    }}
                                                />
                                                <div className="leading-tight">
                                                    <div className="font-bold text-slate-800 text-[11px]">{item.role}</div>
                                                    <div className="text-[10px] text-slate-400 font-medium">{item.companyName}</div>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Mode Type Badge */}
                                        <td className="py-2.5 px-3">
                                            <span
                                                className={`inline-block px-2 py-0.5 rounded text-[9.5px] font-bold ${item.type === "On-site"
                                                    ? "bg-purple-50 text-purple-700 border border-purple-100"
                                                    : item.type === "Hybrid"
                                                        ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                                        : "bg-blue-50 text-blue-700 border border-blue-100"
                                                    }`}
                                            >
                                                {item.type}
                                            </span>
                                        </td>

                                        {/* Stipend */}
                                        <td className="py-2.5 px-3 font-bold text-slate-800 text-[11px]">
                                            {item.stipend}
                                        </td>

                                        {/* Duration */}
                                        <td className="py-2.5 px-3 text-slate-600 font-semibold text-[11px]">
                                            {item.duration}
                                        </td>

                                        {/* Deadline */}
                                        <td className="py-2.5 px-3">
                                            <div className="leading-tight">
                                                <div className="font-bold text-slate-800 text-[11px]">{item.applicationDeadline}</div>
                                                <div className="text-[9.5px] font-bold text-rose-500">{item.daysLeft}</div>
                                            </div>
                                        </td>

                                        {/* Eligible Count */}
                                        <td className="py-2.5 px-3 text-center font-bold text-slate-800">
                                            {item.eligibleStudents}
                                        </td>

                                        {/* Applications Count */}
                                        <td className="py-2.5 px-3 text-center font-bold text-slate-800">
                                            {item.applications}
                                        </td>

                                        {/* Status Badge */}
                                        <td className="py-2.5 px-3 text-center">
                                            <span
                                                className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${item.status === "Active"
                                                    ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                                                    : item.status === "Upcoming"
                                                        ? "bg-amber-50 text-amber-600 border border-amber-100"
                                                        : "bg-blue-50 text-blue-600 border border-blue-100"
                                                    }`}
                                            >
                                                {item.status}
                                            </span>
                                        </td>


                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Table Pagination */}
                    <div className="p-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs font-semibold text-slate-500">
                        <span>Showing 1 to 8 of 32 internships</span>

                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                                disabled={currentPage === 1}
                                className="w-6 h-6 border border-slate-200 rounded flex items-center justify-center bg-white disabled:opacity-40 hover:bg-slate-50 transition cursor-pointer"
                            >
                                <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                            {[1, 2, 3, 4].map((num) => (
                                <button
                                    key={num}
                                    onClick={() => setCurrentPage(num)}
                                    className={`w-6 h-6 border rounded flex items-center justify-center text-xs font-bold transition cursor-pointer ${currentPage === num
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

            {/* How it works Guide Footer */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-2xs space-y-3">
                <h3 className="text-xs font-bold text-slate-800">How it works?</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {/* Step 1 */}
                    <div className="flex items-center gap-3 p-2.5 bg-slate-50/70 border border-slate-100 rounded-xl">
                        <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
                            <Briefcase className="w-4 h-4" />
                        </div>
                        <div>
                            <span className="text-[9px] font-bold text-slate-400 block uppercase">Step 1</span>
                            <h4 className="text-[11px] font-bold text-slate-800">Add Opportunity</h4>
                            <p className="text-[9.5px] text-slate-400 font-medium leading-tight">
                                Add internship details like role, stipend, duration and eligibility.
                            </p>
                        </div>
                    </div>

                    {/* Step 2 */}
                    <div className="flex items-center gap-3 p-2.5 bg-slate-50/70 border border-slate-100 rounded-xl">
                        <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
                            <Share2 className="w-4 h-4" />
                        </div>
                        <div>
                            <span className="text-[9px] font-bold text-slate-400 block uppercase">Step 2</span>
                            <h4 className="text-[11px] font-bold text-slate-800">Share with Students</h4>
                            <p className="text-[9.5px] text-slate-400 font-medium leading-tight">
                                Publish the opportunity for eligible students to view and apply.
                            </p>
                        </div>
                    </div>

                    {/* Step 3 */}
                    <div className="flex items-center gap-3 p-2.5 bg-slate-50/70 border border-slate-100 rounded-xl">
                        <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                            <ClipboardList className="w-4 h-4" />
                        </div>
                        <div>
                            <span className="text-[9px] font-bold text-slate-400 block uppercase">Step 3</span>
                            <h4 className="text-[11px] font-bold text-slate-800">Track Applications</h4>
                            <p className="text-[9.5px] text-slate-400 font-medium leading-tight">
                                Review and shortlist student applications.
                            </p>
                        </div>
                    </div>

                    {/* Step 4 */}
                    <div className="flex items-center gap-3 p-2.5 bg-slate-50/70 border border-slate-100 rounded-xl">
                        <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                            <UserCheck className="w-4 h-4" />
                        </div>
                        <div>
                            <span className="text-[9px] font-bold text-slate-400 block uppercase">Step 4</span>
                            <h4 className="text-[11px] font-bold text-slate-800">Select & Onboard</h4>
                            <p className="text-[9.5px] text-slate-400 font-medium leading-tight">
                                Select students and share onboarding details.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}