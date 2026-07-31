"use client";

import React, { useState, useEffect } from "react";
import {
    Search,
    SlidersHorizontal,
    Plus,
    Eye,
    Pencil,
    MoreHorizontal,
    ChevronLeft,
    ChevronRight,
    Download,
    Users,
    UserCheck,
    BookOpen,
    Layers,
    Star,
    Trash2,
    X,
    Mail
} from "lucide-react";

// Mock Data representing the metric layouts from the image
const kpiData = [
    { label: "Total Trainers", value: "28", subtext: "↑ 12% vs last month", icon: Users, color: "bg-indigo-50 text-indigo-600", trendColor: "text-emerald-600", hoverClass: "hover:border-indigo-300 hover:bg-indigo-50/10 hover:shadow-md hover:shadow-indigo-500/5 transition-all duration-300 cursor-pointer" },
    { label: "Active Trainers", value: "24", subtext: "↑ 9% vs last month", icon: UserCheck, color: "bg-emerald-50 text-emerald-600", trendColor: "text-emerald-600", hoverClass: "hover:border-emerald-300 hover:bg-emerald-50/10 hover:shadow-md hover:shadow-emerald-500/5 transition-all duration-300 cursor-pointer" },
    { label: "Courses Assigned", value: "65", subtext: "↑ 15% vs last month", icon: BookOpen, color: "bg-blue-50 text-blue-600", trendColor: "text-emerald-600", hoverClass: "hover:border-blue-300 hover:bg-blue-50/10 hover:shadow-md hover:shadow-blue-500/5 transition-all duration-300 cursor-pointer" },
    { label: "Batches Handled", value: "42", subtext: "↑ 18% vs last month", icon: Layers, color: "bg-amber-50 text-amber-600", trendColor: "text-emerald-600", hoverClass: "hover:border-amber-300 hover:bg-amber-50/10 hover:shadow-md hover:shadow-amber-500/5 transition-all duration-300 cursor-pointer" },
    { label: "Avg. Rating", value: "4.6 / 5", subtext: "↑ 6% vs last month", icon: Star, color: "bg-purple-50 text-purple-600", trendColor: "text-emerald-600", hoverClass: "hover:border-purple-300 hover:bg-purple-50/10 hover:shadow-md hover:shadow-purple-500/5 transition-all duration-300 cursor-pointer" },
];

const trainersList = [
    { name: "Neha Sharma", email: "neha.sharma@educrm.com", dept: "Web Development", courses: 4, batches: 6, students: 128, exp: "5+ Years", rating: 4.8, status: "Active", activeText: "2 hours ago" },
    { name: "Amit Kumar", email: "amit.kumar@educrm.com", dept: "Data Science", courses: 3, batches: 4, students: 96, exp: "4+ Years", rating: 4.5, status: "Active", activeText: "1 day ago" },
    { name: "Pooja Patel", email: "pooja.patel@educrm.com", dept: "UI/UX Design", courses: 3, batches: 3, students: 72, exp: "3+ Years", rating: 4.7, status: "Active", activeText: "3 hours ago" },
    { name: "Vivek Singh", email: "vivek.singh@educrm.com", dept: "Python Programming", courses: 5, batches: 7, students: 156, exp: "6+ Years", rating: 4.9, status: "Active", activeText: "30 mins ago" },
    { name: "Sneha Kapoor", email: "sneha.kapoor@educrm.com", dept: "Digital Marketing", courses: 2, batches: 2, students: 48, exp: "2+ Years", rating: 4.3, status: "Inactive", activeText: "5 days ago" },
    { name: "Rahul Mehta", email: "rahul.mehta@educrm.com", dept: "Web Development", courses: 4, batches: 5, students: 104, exp: "4+ Years", rating: 4.6, status: "Active", activeText: "1 hour ago" },
    { name: "Anjali Verma", email: "anjali.verma@educrm.com", dept: "Data Science", courses: 3, batches: 3, students: 68, exp: "3+ Years", rating: 4.4, status: "Active", activeText: "2 hours ago" },
    { name: "Karan Malhotra", email: "karan.malhotra@educrm.com", dept: "Cloud Computing", courses: 2, batches: 2, students: 36, exp: "5+ Years", rating: 4.2, status: "Inactive", activeText: "1 week ago" },
];

export default function TrainersPage() {
    const [activeTab, setActiveTab] = useState("All Trainers");
    const [trainers, setTrainers] = useState(trainersList);
    const [activeDropdownIdx, setActiveDropdownIdx] = useState<number | null>(null);
    const [viewingTrainer, setViewingTrainer] = useState<any | null>(null);
    const [editingTrainer, setEditingTrainer] = useState<any | null>(null);
    const [editTrainerIndex, setEditTrainerIndex] = useState<number | null>(null);

    // Edit Form State
    const [editName, setEditName] = useState("");
    const [editEmail, setEditEmail] = useState("");
    const [editDept, setEditDept] = useState("");
    const [editCourses, setEditCourses] = useState(0);
    const [editBatches, setEditBatches] = useState(0);
    const [editStudents, setEditStudents] = useState(0);
    const [editExp, setEditExp] = useState("");
    const [editRating, setEditRating] = useState(0);
    const [editStatus, setEditStatus] = useState("Active");

    useEffect(() => {
        const handleClickOutside = () => {
            setActiveDropdownIdx(null);
        };
        window.addEventListener("click", handleClickOutside);
        return () => {
            window.removeEventListener("click", handleClickOutside);
        };
    }, []);

    const handleDownloadTrainer = (trainer: any) => {
        const content = `Trainer Name: ${trainer.name}\nEmail: ${trainer.email}\nDepartment: ${trainer.dept}\nCourses: ${trainer.courses}\nBatches: ${trainer.batches}\nStudents: ${trainer.students}\nExperience: ${trainer.exp}\nRating: ${trainer.rating}\nStatus: ${trainer.status}\nLast Active: ${trainer.activeText}`;
        const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `${trainer.name.replace(/\s+/g, "_")}_trainer_info.txt`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setActiveDropdownIdx(null);
    };

    const handleDeleteTrainer = (idx: number) => {
        const target = trainers[idx];
        if (target && confirm(`Are you sure you want to delete trainer ${target.name}?`)) {
            setTrainers(trainers.filter((_, i) => i !== idx));
        }
        setActiveDropdownIdx(null);
    };

    const handleSaveEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (editTrainerIndex !== null) {
            const updated = [...trainers];
            updated[editTrainerIndex] = {
                ...updated[editTrainerIndex],
                name: editName,
                email: editEmail,
                dept: editDept,
                courses: Number(editCourses),
                batches: Number(editBatches),
                students: Number(editStudents),
                exp: editExp,
                rating: Number(editRating),
                status: editStatus,
            };
            setTrainers(updated);
            setEditingTrainer(null);
        }
    };

    const filteredTrainers = trainers.filter((trainer) => {
        if (activeTab === "Active") return trainer.status === "Active";
        if (activeTab === "Inactive") return trainer.status === "Inactive";
        return true;
    });

    const getDeptBadgeClass = (dept: string) => {
        switch (dept) {
            case "Web Development": return "bg-blue-50 text-blue-600 border-blue-100";
            case "Data Science": return "bg-emerald-50 text-emerald-600 border-emerald-100";
            case "UI/UX Design": return "bg-purple-50 text-purple-600 border-purple-100";
            case "Python Programming": return "bg-amber-50 text-amber-600 border-amber-100";
            case "Digital Marketing": return "bg-rose-50 text-rose-600 border-rose-100";
            default: return "bg-cyan-50 text-cyan-600 border-cyan-100";
        }
    };

    return (
        <div className="space-y-6 text-[#000000] font-sans">

            {/* --- TOP HEADER ROW --- */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[#000000] font-sans flex items-center gap-2">
                        Trainers

                    </h1>
                    <p className="text-[12px] font-medium text-slate-500 mt-1">Manage all trainers and their information, courses, and performance.</p>
                </div>

            </div>

            {/* --- FIVE KPI METRICS ROW --- */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {kpiData.map((kpi, idx) => {
                    const IconComponent = kpi.icon;
                    return (
                        <div key={idx} className={`bg-white border border-slate-100 p-4 rounded-xl shadow-sm flex items-center gap-4 ${kpi.hoverClass}`}>
                            <div className={`p-2.5 rounded-lg shrink-0 ${kpi.color}`}>
                                <IconComponent className="w-5 h-5" />
                            </div>
                            <div className="flex flex-col min-w-0">
                                <div className="text-[13px] font-medium text-slate-500 truncate">{kpi.label}</div>
                                <div className="text-xl font-semibold tracking-tight text-[#000000] mt-0.5">{kpi.value}</div>
                                <div className={`text-[11px] font-semibold mt-0.5 truncate ${kpi.trendColor}`}>{kpi.subtext}</div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* --- MAIN DATA CONTAINER AND CONTROLS --- */}
            <div className="bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden">

                {/* Sub-Tabs View Filter Row */}
                <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-4 items-center justify-between">

                    {/* Tabs Block */}
                    <div className="flex items-center border-b border-slate-100 sm:border-0 w-full sm:w-auto">
                        {["All Trainers (28)", "Active (24)", "Inactive (4)"].map((tab) => {
                            const tabName = tab.split(" (")[0];
                            const isSelected = activeTab === tabName;
                            return (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tabName)}
                                    className={`pb-2.5 px-4 text-[12px] font-semibold transition-colors border-b-2 relative -mb-[1px] sm:mb-0 ${isSelected ? "border-indigo-600 text-indigo-600" : "border-transparent text-slate-400 hover:text-slate-600"
                                        }`}
                                >
                                    {tab}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Search Bar & Action Button Box */}
                <div className="p-4 border-b border-slate-100 flex flex-row items-center justify-between gap-4">
                    <div className="relative w-64">
                        <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search trainer..."
                            className="w-full pl-9 pr-4 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-slate-50/50"
                        />
                    </div>
                    <button className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 rounded-lg text-[12px] font-semibold text-white hover:bg-indigo-700 transition shadow-sm">
                        <Plus className="w-3.5 h-3.5" />
                        Add New Trainer
                    </button>
                </div>

                {/* --- DATATABLE GRID VIEWPORT --- */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/70 border-b border-slate-100 text-[12px] font-semibold text-slate-500">
                                <th className="p-4 pl-6">Trainer</th>
                                <th className="p-4">Department</th>
                                <th className="p-4 text-center">Courses</th>
                                <th className="p-4 text-center">Batches</th>
                                <th className="p-4 text-center">Students</th>
                                <th className="p-4">Experience</th>
                                <th className="p-4">Rating</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Last Active</th>
                                <th className="p-4 text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-[12px]">
                            {filteredTrainers.map((row, idx) => (
                                <tr key={idx} className="hover:bg-slate-50/40 transition-colors">

                                    {/* Avatar Profile Grid cell */}
                                    <td className="p-4 pl-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden flex items-center justify-center font-bold text-slate-600 shrink-0">
                                                {row.name[0]}
                                            </div>
                                            <div className="flex flex-col min-w-0">
                                                <span className="font-semibold text-slate-900 truncate">{row.name}</span>
                                                <span className="text-[11px] text-slate-400 truncate">{row.email}</span>
                                            </div>
                                        </div>
                                    </td>

                                    {/* Department Custom Badge cell */}
                                    <td className="p-4">
                                        <span className={`px-2 py-0.5 rounded-md border text-[11px] font-medium ${getDeptBadgeClass(row.dept)}`}>
                                            {row.dept}
                                        </span>
                                    </td>

                                    {/* Operational numerical metrics */}
                                    <td className="p-4 text-center font-medium text-slate-700">{row.courses}</td>
                                    <td className="p-4 text-center font-medium text-slate-700">{row.batches}</td>
                                    <td className="p-4 text-center font-medium text-slate-700">{row.students}</td>
                                    <td className="p-4 font-medium text-slate-600">{row.exp}</td>

                                    {/* Star Rating Layout Block */}
                                    <td className="p-4">
                                        <div className="flex items-center gap-1">
                                            <div className="flex items-center text-amber-400">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star key={i} className={`w-3.5 h-3.5 ${i < Math.floor(row.rating) ? "fill-amber-400" : "text-slate-200"}`} />
                                                ))}
                                            </div>
                                            <span className="font-semibold text-slate-800 ml-0.5">{row.rating}</span>
                                        </div>
                                    </td>

                                    {/* Inline Status Badge dynamic configurations */}
                                    <td className="p-4">
                                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${row.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                                            }`}>
                                            {row.status}
                                        </span>
                                    </td>

                                    <td className="p-4 font-medium text-slate-500">{row.activeText}</td>

                                    {/* Action Navigation triggers */}
                                    <td className="p-4 relative text-center">
                                        <div className="inline-flex items-center justify-center">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setActiveDropdownIdx(activeDropdownIdx === idx ? null : idx);
                                                }}
                                                className="text-slate-400 hover:text-slate-700 p-1 rounded hover:bg-slate-100 transition"
                                                title="Actions"
                                            >
                                                <MoreHorizontal className="w-4 h-4" />
                                            </button>

                                            {activeDropdownIdx === idx && (
                                                <div className="absolute right-4 top-8 bg-white border border-slate-200 rounded-lg shadow-lg py-1.5 w-36 z-50 text-[11px] font-medium text-slate-700 text-left">
                                                    <button
                                                        onClick={() => {
                                                            setViewingTrainer(row);
                                                            setActiveDropdownIdx(null);
                                                        }}
                                                        className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-slate-50 text-left transition hover:text-indigo-600 group"
                                                    >
                                                        <Eye className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600" />
                                                        <span>Lead Information</span>
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setEditingTrainer(row);
                                                            setEditTrainerIndex(idx);
                                                            setEditName(row.name);
                                                            setEditEmail(row.email);
                                                            setEditDept(row.dept);
                                                            setEditCourses(row.courses);
                                                            setEditBatches(row.batches);
                                                            setEditStudents(row.students);
                                                            setEditExp(row.exp);
                                                            setEditRating(row.rating);
                                                            setEditStatus(row.status);
                                                            setActiveDropdownIdx(null);
                                                        }}
                                                        className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-slate-50 text-left transition hover:text-amber-600 group"
                                                    >
                                                        <Pencil className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-600" />
                                                        <span>Edit</span>
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            handleDeleteTrainer(idx);
                                                            setActiveDropdownIdx(null);
                                                        }}
                                                        className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-slate-50 text-left transition hover:text-rose-600 group"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5 text-slate-400 group-hover:text-rose-600" />
                                                        <span>Delete</span>
                                                    </button>
                                                    <button
                                                        onClick={() => handleDownloadTrainer(row)}
                                                        className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-slate-50 text-left transition hover:text-emerald-600 group"
                                                    >
                                                        <Download className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600" />
                                                        <span>Download</span>
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </td>

                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* --- CUSTOM COMPACT PAGINATION FOOTER PANEL --- */}
                <div className="p-4 border-t border-slate-100 flex items-center justify-between flex-wrap gap-3">
                    <div className="text-[12px] font-medium text-slate-500">
                        Showing <span className="font-semibold text-slate-800">1 to {filteredTrainers.length}</span> of {filteredTrainers.length} trainers
                    </div>
                    <div className="flex items-center gap-1">
                        <button className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-400">
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button className="px-3 py-1 bg-indigo-600 text-white rounded-lg text-[12px] font-semibold">1</button>
                        <button className="px-3 py-1 border border-slate-200 text-slate-600 rounded-lg text-[12px] font-medium hover:bg-slate-50">2</button>
                        <button className="px-3 py-1 border border-slate-200 text-slate-600 rounded-lg text-[12px] font-medium hover:bg-slate-50">3</button>
                        <button className="px-3 py-1 border border-slate-200 text-slate-600 rounded-lg text-[12px] font-medium hover:bg-slate-50">4</button>
                        <button className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-400">
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>

            </div>

            {/* --- VIEW MODAL --- */}
            {viewingTrainer && (
                <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                    <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        {/* Header Panel */}
                        <div className="p-6 bg-slate-900 text-white relative">
                            <button
                                onClick={() => setViewingTrainer(null)}
                                className="absolute right-4 top-4 p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition"
                            >
                                <X className="w-4 h-4" />
                            </button>
                            <span className="text-[10px] font-bold text-indigo-400 tracking-widest uppercase">Trainer Profile</span>
                            <div className="flex items-center gap-4 mt-2">
                                <div className="w-14 h-14 rounded-full bg-indigo-500 text-white flex items-center justify-center font-bold text-xl flex-shrink-0">
                                    {viewingTrainer.name[0]}
                                </div>
                                <div className="min-w-0">
                                    <h3 className="text-lg font-bold tracking-tight truncate text-white">{viewingTrainer.name}</h3>
                                    <p className="text-xs text-slate-400 font-medium truncate mt-0.5 flex items-center gap-1">
                                        <Mail className="w-3 h-3" /> {viewingTrainer.email}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Details */}
                        <div className="p-6 space-y-4 text-xs font-semibold text-slate-600">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl">
                                    <span className="text-[9px] text-slate-400 font-bold block mb-1">Department</span>
                                    <span className="text-slate-800 font-bold">{viewingTrainer.dept}</span>
                                </div>
                                <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl">
                                    <span className="text-[9px] text-slate-400 font-bold block mb-1">Status</span>
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] inline-block ${viewingTrainer.status === "Active" ? "bg-emerald-50 text-emerald-700 font-bold" : "bg-rose-50 text-rose-700 font-bold"}`}>
                                        {viewingTrainer.status}
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 text-center bg-slate-50/50 border border-slate-100 rounded-xl p-3">
                                <div>
                                    <span className="text-[9px] text-slate-400 font-bold block">Courses</span>
                                    <span className="text-slate-800 font-extrabold text-sm">{viewingTrainer.courses}</span>
                                </div>
                                <div>
                                    <span className="text-[9px] text-slate-400 font-bold block">Batches</span>
                                    <span className="text-slate-800 font-extrabold text-sm">{viewingTrainer.batches}</span>
                                </div>
                                <div>
                                    <span className="text-[9px] text-slate-400 font-bold block">Students</span>
                                    <span className="text-slate-800 font-extrabold text-sm">{viewingTrainer.students}</span>
                                </div>
                            </div>

                            <div className="space-y-2 bg-slate-50/50 border border-slate-100 rounded-xl p-3.5">
                                <div className="flex justify-between py-1 border-b border-slate-100">
                                    <span className="text-slate-400 font-medium">Experience</span>
                                    <span className="text-slate-800 font-bold">{viewingTrainer.exp}</span>
                                </div>
                                <div className="flex justify-between py-1 border-b border-slate-100">
                                    <span className="text-slate-400 font-medium">Avg Rating</span>
                                    <span className="text-slate-800 font-bold">{viewingTrainer.rating} / 5.0</span>
                                </div>
                                <div className="flex justify-between py-1">
                                    <span className="text-slate-400 font-medium">Last Active</span>
                                    <span className="text-slate-800 font-bold">{viewingTrainer.activeText}</span>
                                </div>
                            </div>
                        </div>

                        {/* Footer */}
                        <div className="bg-slate-50 p-4 border-t border-slate-100 flex justify-end">
                            <button
                                onClick={() => setViewingTrainer(null)}
                                className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg transition"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* --- EDIT MODAL --- */}
            {editingTrainer && (
                <div className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs z-50 flex items-center justify-center p-4">
                    <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                        {/* Header Panel */}
                        <div className="p-6 bg-slate-900 text-white relative">
                            <button
                                onClick={() => setEditingTrainer(null)}
                                className="absolute right-4 top-4 p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition"
                            >
                                <X className="w-4 h-4" />
                            </button>
                            <span className="text-[10px] font-bold text-indigo-400 tracking-widest uppercase">Modify Trainer Parameters</span>
                            <h3 className="text-lg font-bold mt-1 text-white">Edit Trainer Information</h3>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSaveEdit} className="p-6 space-y-4 text-xs font-semibold text-slate-600">
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 mb-1">Full Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={editName}
                                        onChange={(e) => setEditName(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 mb-1">Email Address</label>
                                    <input
                                        type="email"
                                        required
                                        value={editEmail}
                                        onChange={(e) => setEditEmail(e.target.value)}
                                        className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 mb-1">Department</label>
                                        <select
                                            value={editDept}
                                            onChange={(e) => setEditDept(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-200 px-2 py-2 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500"
                                        >
                                            <option value="Web Development">Web Development</option>
                                            <option value="Data Science">Data Science</option>
                                            <option value="UI/UX Design">UI/UX Design</option>
                                            <option value="Python Programming">Python Programming</option>
                                            <option value="Digital Marketing">Digital Marketing</option>
                                            <option value="Cloud Computing">Cloud Computing</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 mb-1">Status</label>
                                        <select
                                            value={editStatus}
                                            onChange={(e) => setEditStatus(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-200 px-2 py-2 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500"
                                        >
                                            <option value="Active">Active</option>
                                            <option value="Inactive">Inactive</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-3 gap-2">
                                    <div>
                                        <label className="block text-[9px] font-bold text-slate-400 mb-1">Courses</label>
                                        <input
                                            type="number"
                                            value={editCourses}
                                            onChange={(e) => setEditCourses(Number(e.target.value))}
                                            className="w-full bg-slate-50 border border-slate-200 px-2 py-2 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[9px] font-bold text-slate-400 mb-1">Batches</label>
                                        <input
                                            type="number"
                                            value={editBatches}
                                            onChange={(e) => setEditBatches(Number(e.target.value))}
                                            className="w-full bg-slate-50 border border-slate-200 px-2 py-2 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[9px] font-bold text-slate-400 mb-1">Students</label>
                                        <input
                                            type="number"
                                            value={editStudents}
                                            onChange={(e) => setEditStudents(Number(e.target.value))}
                                            className="w-full bg-slate-50 border border-slate-200 px-2 py-2 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 mb-1">Experience</label>
                                        <input
                                            type="text"
                                            value={editExp}
                                            onChange={(e) => setEditExp(e.target.value)}
                                            className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 mb-1">Rating</label>
                                        <input
                                            type="number"
                                            step="0.1"
                                            max="5"
                                            min="0"
                                            value={editRating}
                                            onChange={(e) => setEditRating(Number(e.target.value))}
                                            className="w-full bg-slate-50 border border-slate-200 px-3 py-2 rounded-lg text-slate-800 focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Footer Buttons */}
                            <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                                <button
                                    type="button"
                                    onClick={() => setEditingTrainer(null)}
                                    className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}