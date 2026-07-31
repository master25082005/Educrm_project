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
    Upload,
    FileSpreadsheet,
    BarChart3,
    UserCheck,
    Building2,
    TrendingUp,
    Percent,
    Users,
    CheckCircle2,
    Share2,
    ClipboardList,
    Award,
    ArrowRight
} from "lucide-react";

interface PlacementDrive {
    id: string;
    companyName: string;
    role: string;
    location: string;
    logo: string;
    logoBg?: string;
    packageLpa: string;
    eligibleStudents: number;
    lastDateToApply: string;
    daysLeft: string;
    driveDate: string;
    driveDay: string;
    status: "Active" | "Upcoming" | "Closed";
}

export default function PlacementPage() {
    const [activeTab, setActiveTab] = useState<"All" | "Active" | "Upcoming" | "Closed">("All");
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    // Mock Placement Drives Data
    const drives: PlacementDrive[] = [
        {
            id: "1",
            companyName: "TCS",
            role: "Software Developer",
            location: "Remote / Hyderabad",
            logo: "https://logo.clearbit.com/tcs.com",
            packageLpa: "3.5 - 7.0",
            eligibleStudents: 120,
            lastDateToApply: "25 May 2025",
            daysLeft: "5 days left",
            driveDate: "30 May 2025",
            driveDay: "Friday",
            status: "Active",
        },
        {
            id: "2",
            companyName: "Infosys",
            role: "System Engineer",
            location: "Bangalore",
            logo: "https://logo.clearbit.com/infosys.com",
            packageLpa: "4.0 - 6.0",
            eligibleStudents: 95,
            lastDateToApply: "30 May 2025",
            daysLeft: "10 days left",
            driveDate: "05 Jun 2025",
            driveDay: "Thursday",
            status: "Active",
        },
        {
            id: "3",
            companyName: "Wipro",
            role: "Project Engineer",
            location: "Pune",
            logo: "https://logo.clearbit.com/wipro.com",
            packageLpa: "3.0 - 5.0",
            eligibleStudents: 80,
            lastDateToApply: "05 Jun 2025",
            daysLeft: "16 days left",
            driveDate: "12 Jun 2025",
            driveDay: "Thursday",
            status: "Active",
        },

    ];

    // Filtering Data
    const filteredDrives = useMemo(() => {
        return drives.filter((d) => {
            const matchesTab = activeTab === "All" || d.status === activeTab;
            const matchesSearch =
                d.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                d.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
                d.location.toLowerCase().includes(searchQuery.toLowerCase());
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
        <div className="w-full flex flex-col space-y-4 pb-8">
            {/* Page Title & Action Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h1 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                        <span>Placement</span>
                    </h1>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                        Manage placement drives, company opportunities and student placements.
                    </p>
                </div>
            </div>

            {/* Top Overview Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {/* Total Drives */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-purple-300 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
                        <Briefcase className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Total Drives</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">28</span>
                        <span className="text-[8.5px] text-emerald-600 font-bold flex items-center gap-0.5 mt-0.5">
                            <TrendingUp className="w-2.5 h-2.5" /> 16.7% <span className="text-slate-400 font-medium">vs last month</span>
                        </span>
                    </div>
                </div>

                {/* Active Drives */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-emerald-300 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                        <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Active Drives</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">16</span>
                        <span className="text-[8.5px] text-emerald-600 font-bold flex items-center gap-0.5 mt-0.5">
                            <TrendingUp className="w-2.5 h-2.5" /> 14.3% <span className="text-slate-400 font-medium">vs last month</span>
                        </span>
                    </div>
                </div>

                {/* Companies */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-blue-300 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Companies</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">24</span>
                        <span className="text-[8.5px] text-emerald-600 font-bold flex items-center gap-0.5 mt-0.5">
                            <TrendingUp className="w-2.5 h-2.5" /> 9.5% <span className="text-slate-400 font-medium">vs last month</span>
                        </span>
                    </div>
                </div>

                {/* Students Eligible */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-amber-300 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
                        <Users className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Students Eligible</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">1,248</span>
                        <span className="text-[8.5px] text-emerald-600 font-bold flex items-center gap-0.5 mt-0.5">
                            <TrendingUp className="w-2.5 h-2.5" /> 8.2% <span className="text-slate-400 font-medium">vs last month</span>
                        </span>
                    </div>
                </div>

                {/* Students Placed */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-rose-300 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center flex-shrink-0">
                        <UserCheck className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Students Placed</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">236</span>
                        <span className="text-[8.5px] text-emerald-600 font-bold flex items-center gap-0.5 mt-0.5">
                            <TrendingUp className="w-2.5 h-2.5" /> 12.8% <span className="text-slate-400 font-medium">vs last month</span>
                        </span>
                    </div>
                </div>

                {/* Placement Rate */}
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 flex items-center gap-3 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-indigo-300 cursor-pointer">
                    <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
                        <Percent className="w-4 h-4" />
                    </div>
                    <div>
                        <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">Placement Rate</span>
                        <span className="text-base font-black text-slate-800 block leading-tight mt-0.5">18.91%</span>
                        <span className="text-[8.5px] text-emerald-600 font-bold flex items-center gap-0.5 mt-0.5">
                            <TrendingUp className="w-2.5 h-2.5" /> 12.8% <span className="text-slate-400 font-medium">vs last month</span>
                        </span>
                    </div>
                </div>
            </div>

            {/* Main Content Layout */}
            <div className="w-full">
                {/* Left Column: Drives Table & Tabs (Full Width) */}
                <div className="w-full bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-2xs flex flex-col">
                    {/* Tabs & Search Toolbar */}
                    <div className="p-3 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 bg-white">


                        {/* Controls */}
                        <div className="flex items-center gap-2 w-full sm:w-auto">
                            <div className="relative flex-1 sm:w-48">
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
                                {paginatedDrives.map((drive) => (
                                    <tr key={drive.id} className="hover:bg-slate-50/50 transition">
                                        {/* Company & Role */}
                                        <td className="py-2.5 px-3">
                                            <div className="flex items-center gap-2.5">
                                                <img
                                                    src={drive.logo}
                                                    alt={drive.companyName}
                                                    className="w-7 h-7 object-contain rounded border border-slate-100 p-0.5 flex-shrink-0"
                                                    onError={(e) => {
                                                        (e.target as HTMLElement).style.display = "none";
                                                    }}
                                                />
                                                <div className="leading-tight">
                                                    <div className="font-bold text-slate-800 text-[11px]">{drive.companyName}</div>
                                                    <div className="text-[10px] text-slate-800 font-semibold">{drive.role}</div>
                                                    <div className="text-[9px] text-slate-400">{drive.location}</div>
                                                </div>
                                            </div>
                                        </td>

                                        {/* Package */}
                                        <td className="py-2.5 px-3 font-bold text-slate-800 text-[11px]">
                                            {drive.packageLpa}
                                        </td>

                                        {/* Eligible Students */}
                                        <td className="py-2.5 px-3 text-center font-bold text-slate-800">
                                            {drive.eligibleStudents}
                                        </td>

                                        {/* Last Date to Apply */}
                                        <td className="py-2.5 px-3">
                                            <div className="leading-tight">
                                                <div className="font-bold text-slate-800 text-[11px]">{drive.lastDateToApply}</div>
                                                <div className="text-[9.5px] font-bold text-rose-500">{drive.daysLeft}</div>
                                            </div>
                                        </td>

                                        {/* Drive Date */}
                                        <td className="py-2.5 px-3">
                                            <div className="leading-tight">
                                                <div className="font-bold text-slate-800 text-[11px]">{drive.driveDate}</div>
                                                <div className="text-[9.5px] text-slate-400 font-medium">{drive.driveDay}</div>
                                            </div>
                                        </td>

                                        {/* Status Badge */}
                                        <td className="py-2.5 px-3 text-center">
                                            <span
                                                className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${drive.status === "Active"
                                                    ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                                                    : drive.status === "Upcoming"
                                                        ? "bg-amber-50 text-amber-600 border border-amber-100"
                                                        : "bg-rose-50 text-rose-600 border border-rose-100"
                                                    }`}
                                            >
                                                {drive.status}
                                            </span>
                                        </td>


                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Table Pagination Footer */}
                    <div className="p-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between text-xs font-semibold text-slate-500">
                        <span>Showing 1 to 8 of 28 drives</span>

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

            {/* Bottom Footer "How it works?" Workflow Step Bar */}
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
                            <h4 className="text-[11px] font-bold text-slate-800">Add Placement Drive</h4>
                            <p className="text-[9.5px] text-slate-400 font-medium leading-tight">
                                Add company details, role, package, eligibility and other information.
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
                                Publish the drive so eligible students can view and apply.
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
                                Monitor student applications and shortlisting status.
                            </p>
                        </div>
                    </div>

                    {/* Step 4 */}
                    <div className="flex items-center gap-3 p-2.5 bg-slate-50/70 border border-slate-100 rounded-xl">
                        <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                            <Award className="w-4 h-4" />
                        </div>
                        <div>
                            <span className="text-[9px] font-bold text-slate-400 block uppercase">Step 4</span>
                            <h4 className="text-[11px] font-bold text-slate-800">Placement Results</h4>
                            <p className="text-[9.5px] text-slate-400 font-medium leading-tight">
                                Update results and track placed students.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}