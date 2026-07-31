"use client";

import React, { useState } from "react";
import {
    Users,
    CheckCircle2,
    XCircle,
    Clock,
    UserMinus,
    Search,
    SlidersHorizontal,
    Download,
    MoreVertical,
    ChevronLeft,
    ChevronRight,
    UserCheck,
    RefreshCw,
    FileBarChart,
    Upload
} from "lucide-react";
import { ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

// ----------------------------------------------------------------------
// Mock Data (Replicated closely from image layout and optimized)
// ----------------------------------------------------------------------

const tabs = [
    { name: "All Classes", count: null },
    { name: "Python Basics", count: 28 },
    { name: "Data Types in Python", count: 25 },
    { name: "Control Flow", count: 25 },
    { name: "Functions in Python", count: 28 },
];

const extraClasses = [
    { name: "File Handling", count: 24 },
    { name: "OOP Concepts", count: 26 },
    { name: "Exception Handling", count: 22 },
];

const ALL_STUDENTS = [
    { id: "STU-001", name: "Ankit Verma", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-002", name: "Neha Singh", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-003", name: "Rahul Kumar", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-004", name: "Pooja Patel", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-005", name: "Karan Sharma", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-006", name: "Sneha Kapoor", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-007", name: "Vivek Tiwari", avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-008", name: "Aisha Khan", avatar: "https://images.unsplash.com/photo-1554151228-14d9def656e4?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-009", name: "Amit Sharma", avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-010", name: "Riya Sen", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-011", name: "Vikram Malhotra", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-012", name: "Divya Dutta", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-013", name: "Rohan Gupta", avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-014", name: "Shalini Iyer", avatar: "https://images.unsplash.com/photo-1554151228-14d9def656e4?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-015", name: "Aditya Roy", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-016", name: "Kriti Sanon", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-017", name: "Siddharth Malhotra", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-018", name: "Varun Dhawan", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-019", name: "Shraddha Kapoor", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-020", name: "Ranbir Kapoor", avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-021", name: "Alia Bhatt", avatar: "https://images.unsplash.com/photo-1554151228-14d9def656e4?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-022", name: "Deepika Padukone", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-023", name: "Ranveer Singh", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-024", name: "Katrina Kaif", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-025", name: "Vicky Kaushal", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-026", name: "Kiara Advani", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-027", name: "Kartik Aaryan", avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=100&auto=format&fit=crop" },
    { id: "STU-028", name: "Sara Ali Khan", avatar: "https://images.unsplash.com/photo-1554151228-14d9def656e4?q=80&w=100&auto=format&fit=crop" }
];

function getAttendanceDataForClass(className: string) {
    let total = 28;
    let present = 22;
    let absent = 4;
    let late = 2;
    let excused = 0;

    if (className === "Data Types in Python") {
        total = 25; present = 19; absent = 4; late = 2;
    } else if (className === "Control Flow") {
        total = 25; present = 22; absent = 2; late = 1;
    } else if (className === "Functions in Python") {
        total = 28; present = 20; absent = 5; late = 3;
    } else if (className === "File Handling") {
        total = 24; present = 18; absent = 4; late = 2;
    } else if (className === "OOP Concepts") {
        total = 26; present = 21; absent = 3; late = 2;
    } else if (className === "Exception Handling") {
        total = 22; present = 17; absent = 3; late = 2;
    }

    const statuses: string[] = [];
    for (let i = 0; i < present; i++) statuses.push("Present");
    for (let i = 0; i < absent; i++) statuses.push("Absent");
    for (let i = 0; i < late; i++) statuses.push("Late");
    for (let i = 0; i < excused; i++) statuses.push("Excused");

    let hash = 0;
    for (let i = 0; i < className.length; i++) {
        hash = className.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    const seededRandom = (seed: number) => {
        const x = Math.sin(seed++) * 10000;
        return x - Math.floor(x);
    };

    let seed = Math.abs(hash);
    for (let i = statuses.length - 1; i > 0; i--) {
        const r = seededRandom(seed);
        seed += 1;
        const j = Math.floor(r * (i + 1));
        const temp = statuses[i];
        statuses[i] = statuses[j];
        statuses[j] = temp;
    }

    const records = [];
    for (let i = 0; i < total; i++) {
        const student = ALL_STUDENTS[i % ALL_STUDENTS.length];
        const status = statuses[i] || "Present";
        
        let checkIn = "—";
        let duration = "—";
        let remarks = "—";
        
        if (status === "Present") {
            const minutes = 1 + (i % 12);
            checkIn = `09:${minutes < 10 ? "0" + minutes : minutes} AM`;
            duration = `1h ${30 - minutes}m`;
        } else if (status === "Late") {
            const minutes = 15 + (i % 10);
            checkIn = `09:${minutes} AM`;
            duration = `1h ${30 - minutes}m`;
            remarks = "Joined late";
        } else if (status === "Absent") {
            remarks = i % 2 === 0 ? "Medical Leave" : "Absent";
        }
        
        records.push({
            id: student.id,
            name: student.name,
            batch: "PY-2025-01",
            course: "Python Programming",
            status,
            checkIn,
            duration,
            remarks,
            avatar: student.avatar
        });
    }
    return {
        records,
        stats: { total, present, absent, late, excused }
    };
}

export default function AttendanceDashboard() {
    const [activeTab, setActiveTab] = useState("All Classes");
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [isMoreOpen, setIsMoreOpen] = useState(false);
    const [selectedStudents, setSelectedStudents] = useState<string[]>([]);

    // Calculate stats and records dynamically based on activeTab
    let currentClassData: { 
        records: any[]; 
        stats: { total: number; present: number; absent: number; late: number; excused: number } 
    };

    if (activeTab === "All Classes") {
        const allClassNames = [
            "Python Basics",
            "Data Types in Python",
            "Control Flow",
            "Functions in Python",
            "File Handling",
            "OOP Concepts",
            "Exception Handling"
        ];
        let sumTotal = 0, sumPresent = 0, sumAbsent = 0, sumLate = 0, sumExcused = 0;
        allClassNames.forEach(cName => {
            const d = getAttendanceDataForClass(cName);
            sumTotal += d.stats.total;
            sumPresent += d.stats.present;
            sumAbsent += d.stats.absent;
            sumLate += d.stats.late;
            sumExcused += d.stats.excused;
        });
        
        const numClasses = allClassNames.length;
        const total = Math.round(sumTotal / numClasses);
        const present = Math.round(sumPresent / numClasses);
        const absent = Math.round(sumAbsent / numClasses);
        const late = Math.round(sumLate / numClasses);
        const excused = Math.round(sumExcused / numClasses);

        const allRecords = ALL_STUDENTS.map(student => {
            let presentCount = 0;
            let absentCount = 0;
            let lateCount = 0;
            let excusedCount = 0;
            let totalClasses = 0;
            let checkInMinutesSum = 0;
            let checkInCount = 0;
            
            allClassNames.forEach(cName => {
                const data = getAttendanceDataForClass(cName);
                const rec = data.records.find(r => r.id === student.id);
                if (rec) {
                    totalClasses++;
                    if (rec.status === "Present") {
                        presentCount++;
                        const m = parseInt(rec.checkIn.split(":")[1]);
                        if (!isNaN(m)) {
                            checkInMinutesSum += m;
                            checkInCount++;
                        }
                    } else if (rec.status === "Late") {
                        lateCount++;
                        const m = parseInt(rec.checkIn.split(":")[1]);
                        if (!isNaN(m)) {
                            checkInMinutesSum += m;
                            checkInCount++;
                        }
                    } else if (rec.status === "Absent") {
                        absentCount++;
                    } else if (rec.status === "Excused") {
                        excusedCount++;
                    }
                }
            });
            
            const rate = totalClasses > 0 ? Math.round(((presentCount + lateCount) / totalClasses) * 100) : 100;
            
            let statusCategory = "Present";
            let statusLabel = `${rate}% Present`;
            if (rate < 60) {
                statusCategory = "Absent";
                statusLabel = `${rate}% Poor`;
            } else if (rate < 85) {
                statusCategory = "Late";
                statusLabel = `${rate}% Average`;
            }
            
            const avgMin = checkInCount > 0 ? Math.round(checkInMinutesSum / checkInCount) : 0;
            const checkIn = checkInCount > 0 ? `09:${avgMin < 10 ? "0" + avgMin : avgMin} AM` : "—";
            const duration = checkInCount > 0 ? `1h ${30 - avgMin}m` : "—";
            
            const remarksArr = [];
            if (presentCount > 0) remarksArr.push(`${presentCount} present`);
            if (lateCount > 0) remarksArr.push(`${lateCount} late`);
            if (absentCount > 0) remarksArr.push(`${absentCount} absent`);
            
            return {
                id: student.id,
                name: student.name,
                batch: "PY-2025-01",
                course: "Python Programming",
                status: statusLabel,
                statusCategory,
                checkIn,
                duration,
                remarks: remarksArr.join(", ") || "—",
                avatar: student.avatar
            };
        });

        currentClassData = {
            records: allRecords,
            stats: { total, present, absent, late, excused }
        };
    } else {
        currentClassData = getAttendanceDataForClass(activeTab);
    }

    const { records, stats } = currentClassData;

    // Filter by search query & status filters
    const filteredStudents = records.filter((student) => {
        const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              student.id.toLowerCase().includes(searchQuery.toLowerCase());
        
        if (!statusFilter) return matchesSearch;
        
        if (activeTab === "All Classes") {
            return matchesSearch && student.statusCategory === statusFilter;
        } else {
            return matchesSearch && student.status === statusFilter;
        }
    });

    // Pagination clamping
    const totalFiltered = filteredStudents.length;
    const totalPages = Math.ceil(totalFiltered / pageSize);
    const clampedPage = Math.max(1, Math.min(currentPage, totalPages || 1));
    const paginatedStudents = filteredStudents.slice((clampedPage - 1) * pageSize, clampedPage * pageSize);

    const startIndex = totalFiltered === 0 ? 0 : (clampedPage - 1) * pageSize + 1;
    const endIndex = Math.min(clampedPage * pageSize, totalFiltered);

    // KPI Metric Data
    const kpiData = [
        { title: "Total Students", value: stats.total.toString(), label: "0%", icon: Users, color: "text-indigo-600", bg: "bg-indigo-50", labelColor: "text-indigo-600", hoverClass: "hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-500/5 hover:-translate-y-0.5", type: "all" },
        { title: "Present", value: stats.present.toString(), label: stats.total > 0 ? ((stats.present / stats.total) * 100).toFixed(2) + "%" : "0%", icon: CheckCircle2, color: "text-emerald-600", bg: "bg-emerald-50", labelColor: "text-emerald-600", hoverClass: "hover:border-emerald-300 hover:shadow-md hover:shadow-emerald-500/5 hover:-translate-y-0.5", type: "Present" },
        { title: "Absent", value: stats.absent.toString(), label: stats.total > 0 ? ((stats.absent / stats.total) * 100).toFixed(2) + "%" : "0%", icon: XCircle, color: "text-orange-500", bg: "bg-orange-50", labelColor: "text-orange-500", hoverClass: "hover:border-orange-300 hover:shadow-md hover:shadow-orange-500/5 hover:-translate-y-0.5", type: "Absent" },
        { title: "Late", value: stats.late.toString(), label: stats.total > 0 ? ((stats.late / stats.total) * 100).toFixed(2) + "%" : "0%", icon: Clock, color: "text-rose-500", bg: "bg-rose-50", labelColor: "text-rose-500", hoverClass: "hover:border-rose-300 hover:shadow-md hover:shadow-rose-500/5 hover:-translate-y-0.5", type: "Late" },
        { title: "Excused", value: stats.excused.toString(), label: stats.total > 0 ? ((stats.excused / stats.total) * 100).toFixed(2) + "%" : "0%", icon: UserMinus, color: "text-slate-400", bg: "bg-slate-50", labelColor: "text-slate-400", hoverClass: "hover:border-slate-300 hover:shadow-md hover:shadow-slate-500/5 hover:-translate-y-0.5", type: "Excused" },
    ];

    const attendanceSummaryData = [
        { name: "Present", value: stats.present, color: "#10b981", pct: stats.total > 0 ? ((stats.present / stats.total) * 100).toFixed(2) + "%" : "0%" },
        { name: "Absent", value: stats.absent, color: "#ef4444", pct: stats.total > 0 ? ((stats.absent / stats.total) * 100).toFixed(2) + "%" : "0%" },
        { name: "Late", value: stats.late, color: "#f97316", pct: stats.total > 0 ? ((stats.late / stats.total) * 100).toFixed(2) + "%" : "0%" },
        { name: "Excused", value: stats.excused, color: "#94a3b8", pct: stats.total > 0 ? ((stats.excused / stats.total) * 100).toFixed(2) + "%" : "0%" },
    ];

    // Right Sidebar breakdown
    const allOverviewTopics = [
        { topic: "Python Basics", count: 28 },
        { topic: "Data Types in Python", count: 25 },
        { topic: "Control Flow", count: 25 },
        { topic: "Functions in Python", count: 28 },
    ];

    const classAttendanceOverview = allOverviewTopics.map(topicItem => {
        const d = getAttendanceDataForClass(topicItem.topic);
        const pctNum = d.stats.total > 0 ? Math.round((d.stats.present / d.stats.total) * 100) : 0;
        
        let barColor = "bg-emerald-500";
        if (pctNum < 75) {
            barColor = "bg-indigo-600";
        } else if (pctNum < 85) {
            barColor = "bg-orange-400";
        }

        return {
            topic: topicItem.topic,
            students: d.stats.total,
            pct: `${pctNum}%`,
            barColor,
            w: `w-[${pctNum}%]`,
            pctNum
        };
    });

    const handleKpiClick = (type: string) => {
        if (type === "all") {
            setStatusFilter(null);
        } else {
            setStatusFilter(statusFilter === type ? null : type);
        }
        setCurrentPage(1);
    };

    // Selection handlers
    const isAllSelected = paginatedStudents.length > 0 && paginatedStudents.every(student => selectedStudents.includes(student.id));
    const toggleSelectAll = () => {
        if (isAllSelected) {
            setSelectedStudents(prev => prev.filter(id => !paginatedStudents.some(student => student.id === id)));
        } else {
            setSelectedStudents(prev => {
                const newSelection = [...prev];
                paginatedStudents.forEach(student => {
                    if (!newSelection.includes(student.id)) {
                        newSelection.push(student.id);
                    }
                });
                return newSelection;
            });
        }
    };
    const toggleSelectStudent = (id: string) => {
        setSelectedStudents(prev => 
            prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
        );
    };

    // Page buttons calculation
    const pageNumbers = [];
    for (let i = 1; i <= totalPages; i++) {
        pageNumbers.push(i);
    }

    return (
        <div className="space-y-6 text-[#000000] font-sans antialiased">
            {/* Page Header Strings */}
            <div>
                <h1 className="text-xl font-bold font-sora flex items-center gap-2">Attendance</h1>
                <p className="text-[12px] text-slate-400">Track and manage student attendance for your classes.</p>
            </div>

            {/* Left Icon-aligned KPI Metric Slots block */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {kpiData.map((kpi, idx) => {
                    const Icon = kpi.icon;
                    const isActive = statusFilter === kpi.type;
                    return (
                        <div
                            key={idx}
                            onClick={() => handleKpiClick(kpi.type)}
                            className={`bg-white border shadow-xs rounded-xl p-4 flex items-start gap-4 transition-all duration-300 ease-out cursor-pointer ${
                                isActive 
                                    ? "border-indigo-500 ring-2 ring-indigo-500/20" 
                                    : `border-slate-100 ${kpi.hoverClass}`
                            }`}
                        >
                            <div className={`p-2.5 rounded-xl shrink-0 ${kpi.bg} ${kpi.color}`}>
                                <Icon size={20} strokeWidth={2.5} />
                            </div>
                            <div className="flex flex-col justify-between min-h-[60px] flex-1">
                                <div>
                                    <span className="block text-[11px] text-slate-400 font-semibold uppercase tracking-wider font-inter leading-none">{kpi.title}</span>
                                    <span className="block text-[22px] font-bold text-slate-800 mt-1.5 font-inter leading-none">{kpi.value}</span>
                                </div>
                                {kpi.label && (
                                    <div className="mt-2 text-[11px] font-inter">
                                        <span className={`font-bold ${kpi.labelColor || kpi.color}`}>{kpi.label}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Module Navigation Tabs */}
            <div className="flex items-center gap-1 border-b border-slate-200 overflow-x-auto whitespace-nowrap">
                {tabs.map((tab) => (
                    <button
                        key={tab.name}
                        onClick={() => {
                            setActiveTab(tab.name);
                            setStatusFilter(null);
                            setCurrentPage(1);
                        }}
                        className={`px-4 py-2 text-[12px] font-medium transition-all border-b-2 -mb-[2px] font-inter ${
                            activeTab === tab.name
                                ? "border-indigo-600 text-indigo-600 font-semibold"
                                : "border-transparent text-slate-500 hover:text-slate-800"
                        }`}
                    >
                        {tab.name} {tab.count !== null && <span className="text-[10px] text-slate-400 font-normal">({tab.count})</span>}
                    </button>
                ))}
                
                {/* More Dropdown Wrapper */}
                <div className="relative inline-block">
                    <button 
                        onClick={() => setIsMoreOpen(!isMoreOpen)}
                        className={`px-4 py-2 text-[12px] font-medium transition-all border-b-2 -mb-[2px] font-inter flex items-center gap-1 ${
                            extraClasses.some(c => c.name === activeTab)
                                ? "border-indigo-600 text-indigo-600 font-semibold"
                                : "border-transparent text-indigo-600 hover:text-indigo-700"
                        }`}
                    >
                        {extraClasses.some(c => c.name === activeTab) ? `${activeTab} ▾` : "More ▾"}
                    </button>
                    
                    {isMoreOpen && (
                        <>
                            {/* Backdrop for click outside */}
                            <div className="fixed inset-0 z-10" onClick={() => setIsMoreOpen(false)} />
                            <div className="absolute left-0 mt-1 w-48 bg-white border border-slate-200 rounded-lg shadow-lg py-1 z-20 transition-all duration-150 ease-out origin-top-right">
                                {extraClasses.map((item) => (
                                    <button
                                        key={item.name}
                                        onClick={() => {
                                            setActiveTab(item.name);
                                            setStatusFilter(null);
                                            setCurrentPage(1);
                                            setIsMoreOpen(false);
                                        }}
                                        className={`w-full text-left px-4 py-2 text-[12px] font-inter transition-colors flex justify-between items-center ${
                                            activeTab === item.name
                                                ? "bg-slate-50 text-indigo-600 font-semibold"
                                                : "text-slate-600 hover:bg-slate-50 hover:text-slate-800"
                                        }`}
                                    >
                                        <span>{item.name}</span>
                                        <span className="text-[10px] text-slate-400">({item.count})</span>
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Primary Context Container splitting Controls Table and Panels */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 items-start">
                {/* Left Side: Dynamic Controls & Attendance Log Table Layout */}
                <div className="lg:col-span-3 space-y-4">
                    {/* Action Filter Bars Row */}
                    <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
                        <div className="flex flex-wrap items-center gap-2">
                            <div className="relative">
                                <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Search students..."
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setCurrentPage(1);
                                    }}
                                    className="border border-slate-200 text-[11px] pl-8 pr-3 py-1.5 rounded-lg outline-none text-slate-700 w-44 bg-transparent focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                                />
                                {searchQuery && (
                                    <button 
                                        onClick={() => setSearchQuery("")} 
                                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-[10px] font-bold"
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>

                            {statusFilter && (
                                <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 text-[10px] px-2 py-1 rounded-lg font-semibold">
                                    Status: {statusFilter}
                                    <button onClick={() => setStatusFilter(null)} className="hover:text-indigo-900 font-bold ml-0.5">✕</button>
                                </span>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            <button className="flex items-center gap-1.5 bg-indigo-600 text-white text-[11px] font-semibold px-3 py-1.5 rounded-lg hover:bg-indigo-700 shadow-sm font-inter">
                                <Download size={12} /> Export
                            </button>
                        </div>
                    </div>

                    {/* Roster Log Sheet Layout Container */}
                    <div className="bg-white border border-slate-100 shadow-sm rounded-xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse text-[11px] font-medium">
                                <thead>
                                    <tr className="bg-slate-50/70 border-b border-slate-100 text-slate-400 uppercase tracking-wider text-[10px] font-inter">
                                        <th className="py-2.5 pl-4 w-10">
                                            <input 
                                                type="checkbox" 
                                                className="rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer" 
                                                checked={isAllSelected}
                                                onChange={toggleSelectAll}
                                            />
                                        </th>
                                        <th className="py-2.5 font-semibold">Student</th>
                                        <th className="py-2.5 font-semibold">Batch & Course</th>
                                        <th className="py-2.5 font-semibold">Status</th>
                                        <th className="py-2.5 font-semibold">Check-in Time</th>
                                        <th className="py-2.5 font-semibold">Duration</th>
                                        <th className="py-2.5 font-semibold">Remarks</th>
                                        <th className="py-2.5 pr-4 text-center font-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {paginatedStudents.length === 0 ? (
                                        <tr>
                                            <td colSpan={8} className="py-8 text-center text-slate-400 font-inter">
                                                No student records found matching the filters.
                                            </td>
                                        </tr>
                                    ) : (
                                        paginatedStudents.map((row, index) => {
                                            const statusVal = activeTab === "All Classes" ? row.statusCategory : row.status;
                                            return (
                                                <tr key={index} className="hover:bg-slate-50/40 transition-colors">
                                                    <td className="py-3 pl-4">
                                                        <input 
                                                            type="checkbox" 
                                                            className="rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer" 
                                                            checked={selectedStudents.includes(row.id)}
                                                            onChange={() => toggleSelectStudent(row.id)}
                                                        />
                                                    </td>
                                                    <td className="py-3">
                                                        <div className="flex items-center gap-2.5">
                                                            <img src={row.avatar} alt={row.name} className="w-7 h-7 rounded-full object-cover border border-slate-100" />
                                                            <div>
                                                                <span className="block font-semibold text-slate-800 text-[11px]">{row.name}</span>
                                                                <span className="block text-[10px] text-slate-400 mt-0.5">Enrollment: {row.id}</span>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="py-3">
                                                        <span className="block font-semibold text-slate-700">{row.batch}</span>
                                                        <span className="block text-[10px] text-slate-400 mt-0.5">{row.course}</span>
                                                    </td>
                                                    <td className="py-3">
                                                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                                                            statusVal === "Present" ? "bg-emerald-50 text-emerald-600" :
                                                            statusVal === "Absent" ? "bg-rose-50 text-rose-500" :
                                                            "bg-orange-50 text-orange-500"
                                                        }`}>
                                                            {row.status}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 text-slate-600">{row.checkIn}</td>
                                                    <td className="py-3 text-slate-500">{row.duration}</td>
                                                    <td className="py-3 text-slate-400 italic">{row.remarks}</td>
                                                    <td className="py-3 pr-4 text-center">
                                                        <button className="text-slate-400 hover:text-slate-600 p-1 rounded-md hover:bg-slate-50">
                                                            <MoreVertical size={14} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Controls Footer */}
                        <div className="p-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-medium text-slate-500">
                            <span>Showing {startIndex} to {endIndex} of {totalFiltered} students</span>
                            <div className="flex items-center gap-4">
                                <div className="flex items-center gap-1">
                                    <button 
                                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                        disabled={clampedPage === 1}
                                        className="p-1 rounded border border-slate-200 text-slate-400 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <ChevronLeft size={13} />
                                    </button>
                                    {pageNumbers.map(page => (
                                        <button 
                                            key={page}
                                            onClick={() => setCurrentPage(page)}
                                            className={`px-2.5 py-1 rounded ${
                                                clampedPage === page 
                                                    ? "bg-indigo-600 text-white font-semibold" 
                                                    : "border border-slate-200 hover:bg-slate-50"
                                            }`}
                                        >
                                            {page}
                                        </button>
                                    ))}
                                    <button 
                                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                        disabled={clampedPage === totalPages || totalPages === 0}
                                        className="p-1 rounded border border-slate-200 text-slate-400 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <ChevronRight size={13} />
                                    </button>
                                </div>
                                <select 
                                    value={`${pageSize} / page`}
                                    onChange={(e) => {
                                        const size = parseInt(e.target.value.split(" ")[0]);
                                        setPageSize(size);
                                        setCurrentPage(1);
                                    }}
                                    className="border border-slate-200 rounded px-1.5 py-1 text-slate-600 outline-none bg-transparent cursor-pointer"
                                >
                                    <option value="5 / page">5 / page</option>
                                    <option value="10 / page">10 / page</option>
                                    <option value="20 / page">20 / page</option>
                                    <option value="50 / page">50 / page</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side Column Panels Modules */}
                <div className="space-y-5">
                    {/* Attendance Overview Target Distribution Panel */}
                    <div className="bg-white border border-slate-100 shadow-sm rounded-xl p-4 flex flex-col">
                        <h3 className="text-[13px] font-semibold font-inter mb-3">Attendance Summary</h3>
                        <div className="flex items-center justify-center gap-4 flex-1 py-1">
                            <div className="w-[110px] h-[110px] relative shrink-0 flex items-center justify-center">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={attendanceSummaryData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={38}
                                            outerRadius={50}
                                            paddingAngle={3}
                                            dataKey="value"
                                        >
                                            {attendanceSummaryData.map((entry, idx) => (
                                                <Cell key={`cell-${idx}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute text-center">
                                    <span className="text-[16px] font-bold block leading-none">{stats.total}</span>
                                    <span className="text-[9px] text-slate-400 font-medium mt-0.5 block">Students</span>
                                </div>
                            </div>

                            <div className="flex-1 space-y-1">
                                {attendanceSummaryData.map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-center text-[11px] font-medium">
                                        <div className="flex items-center gap-1.5">
                                            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                                            <span className="text-slate-500 text-[10px]">{item.name}</span>
                                        </div>
                                        <span className="text-slate-800 text-[10px] font-semibold pl-1">
                                            {item.value} <span className="text-slate-400 font-normal">({item.pct})</span>
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Class Module Metric Breakdown Stack */}
                    <div className="bg-white border border-slate-100 shadow-sm rounded-xl p-4 flex flex-col">
                        <div className="flex justify-between items-center mb-3">
                            <h3 className="text-[13px] font-semibold font-inter">Class Attendance Overview</h3>
                            <button className="text-[11px] font-semibold text-indigo-600 hover:underline font-inter">View All</button>
                        </div>
                        <div className="space-y-3">
                            {classAttendanceOverview.map((item, idx) => (
                                <div 
                                    key={idx} 
                                    onClick={() => {
                                        setActiveTab(item.topic);
                                        setStatusFilter(null);
                                        setCurrentPage(1);
                                    }}
                                    className="space-y-1 cursor-pointer group"
                                >
                                    <div className="flex justify-between text-[11px] font-medium">
                                        <div>
                                            <span className="block text-slate-800 font-semibold group-hover:text-indigo-600 transition-colors">{item.topic}</span>
                                            <span className="block text-[9px] text-slate-400 font-normal">{item.students} Students</span>
                                        </div>
                                        <span className="text-slate-800 font-bold self-end group-hover:text-indigo-600 transition-colors">{item.pct}</span>
                                    </div>
                                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                        <div 
                                            className={`h-full ${item.barColor} rounded-full transition-all duration-500`} 
                                            style={{ width: item.pct }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Operations Shortcuts Actions Grid */}
                    <div className="bg-white border border-slate-100 shadow-sm rounded-xl p-4">
                        <h3 className="text-[14px] font-semibold text-[#000000] font-inter mb-3">Quick Actions</h3>

                        <div className="grid grid-cols-2 gap-2">
                            <button className="flex flex-col items-center justify-center p-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-[#000000] font-semibold font-inter transition-colors group text-center">
                                <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-md mb-1.5">
                                    <UserCheck size={14} />
                                </div>
                                <div>
                                    <span className="block text-[12px] font-medium text-[#000000] font-inter">Mark Attendance</span>
                                    <span className="block text-[12px] text-[#000000]/40 font-medium font-inter mt-0.5 leading-tight">Mark attendance for a class</span>
                                </div>
                            </button>

                            <button className="flex flex-col items-center justify-center p-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-[#000000] font-semibold font-inter transition-colors group text-center">
                                <div className="p-1.5 bg-blue-50 text-blue-600 rounded-md mb-1.5">
                                    <RefreshCw size={14} />
                                </div>
                                <div>
                                    <span className="block text-[12px] font-medium text-[#000000] font-inter">Bulk Update</span>
                                    <span className="block text-[12px] text-[#000000]/40 font-medium font-inter mt-0.5 leading-tight">Update attendance in bulk</span>
                                </div>
                            </button>

                            <button className="flex flex-col items-center justify-center p-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-[#000000] font-semibold font-inter transition-colors group text-center">
                                <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-md mb-1.5">
                                    <FileBarChart size={14} />
                                </div>
                                <div>
                                    <span className="block text-[12px] font-medium text-[#000000] font-inter">Attendance Report</span>
                                    <span className="block text-[12px] text-[#000000]/40 font-medium font-inter mt-0.5 leading-tight">View detailed report</span>
                                </div>
                            </button>

                            <button className="flex flex-col items-center justify-center p-3 rounded-lg bg-slate-50 hover:bg-slate-100 text-[#000000] font-semibold font-inter transition-colors group text-center">
                                <div className="p-1.5 bg-rose-50 text-rose-600 rounded-md mb-1.5">
                                    <Upload size={14} />
                                </div>
                                <div>
                                    <span className="block text-[12px] font-medium text-[#000000] font-inter">Import Data</span>
                                    <span className="block text-[12px] text-[#000000]/40 font-medium font-inter mt-0.5 leading-tight">Import from CSV / Excel</span>
                                </div>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}