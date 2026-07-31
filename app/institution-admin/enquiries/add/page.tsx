"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
    UserPlus,
    X,
    Save,
    ChevronRight,
    BookOpen,
    Compass,
    User,
    Info,
    Calendar,
    Flag,
    Upload,
    CheckCircle
} from "lucide-react";

export default function AddEnquiryPage() {
    // Form preview status variables mirroring the side panel state
    const [status, setStatus] = useState("New");
    const [priority, setPriority] = useState("Medium");

    return (
        <div className="space-y-6 text-[#000000] font-sans antialiased flex flex-col">

            {/* 1. Page Breadcrumbs & Action Headers */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">

                    <div>
                        <div className="text-[11px] text-slate-400 font-medium font-inter flex items-center gap-1.5">
                            <Link href="/institution-admin/enquiries" className="hover:text-indigo-600 transition-colors">
                                <span>Enquiries</span>
                            </Link>
                            <ChevronRight size={10} />
                            <span className="text-slate-600">Add Enquiry</span>
                        </div>
                        <h1 className="text-xl font-bold font-sora flex items-center gap-2 mt-0.5">Add Enquiry</h1>
                        <p className="text-[12px] font-medium font-inter text-slate-400">Capture new student enquiry details.</p>
                    </div>
                </div>

                {/* Header Action Buttons */}
                <div className="flex items-center gap-2 self-end sm:self-center">
                    <Link href="/institution-admin/enquiries">
                        <button className="flex items-center gap-1.5 border border-slate-200 text-[12px] font-semibold font-inter text-slate-700 px-4 py-1.5 rounded-lg hover:bg-slate-50 transition-colors">
                            <X size={14} /> Cancel
                        </button>
                    </Link>
                    <button className="flex items-center gap-1.5 bg-indigo-600 text-white text-[12px] font-semibold font-inter px-4 py-1.5 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
                        <Save size={14} /> Save Enquiry
                    </button>
                </div>
            </div>

            {/* 2. Main Two-Column Input Workspace Layout */}
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-4 items-start">

                {/* Left Side: Form Categories Sheet Container (ColSpan 3) */}
                <div className="xl:col-span-3 bg-white border border-slate-100 shadow-sm rounded-xl p-5 space-y-6">

                    {/* Section 1: Personal Information */}
                    <div className="space-y-3.5">
                        <h3 className="text-[14px] font-semibold font-inter text-indigo-700 border-b border-indigo-50 pb-1">1. Personal Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
                            <div className="space-y-1">
                                <label className="block text-[12px] font-medium text-slate-700">Student Name <span className="text-red-500">*</span></label>
                                <input type="text" placeholder="Enter student full name" className="w-full border border-slate-200 text-[12px] font-medium px-3 py-1.5 rounded-lg outline-none focus:border-indigo-500 bg-transparent" />
                            </div>
                            <div className="space-y-1">
                                <label className="block text-[12px] font-medium text-slate-700">Date of Birth</label>
                                <input type="date" className="w-full border border-slate-200 text-[12px] font-medium px-3 py-1.5 rounded-lg outline-none focus:border-indigo-500 bg-transparent text-slate-500" />
                            </div>
                            <div className="space-y-1">
                                <label className="block text-[12px] font-medium text-slate-700">Gender</label>
                                <select className="w-full border border-slate-200 text-[12px] font-medium px-3 py-1.5 rounded-lg outline-none focus:border-indigo-500 bg-transparent text-slate-500">
                                    <option>Select gender</option>
                                    <option>Male</option>
                                    <option>Female</option>
                                    <option>Other</option>
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="block text-[12px] font-medium text-slate-700">Contact Number <span className="text-red-500">*</span></label>
                                <div className="flex rounded-lg border border-slate-200 overflow-hidden focus-within:border-indigo-500">
                                    <select className="border-r border-slate-200 text-[12px] font-medium px-1.5 py-1.5 bg-slate-50 outline-none text-slate-600">
                                        <option>+91</option>
                                        <option>+1</option>
                                    </select>
                                    <input type="text" placeholder="Enter mobile number" className="w-full text-[12px] font-medium px-3 py-1.5 outline-none bg-transparent" />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3.5 pt-1">
                            <div className="md:col-span-2 space-y-1">
                                <label className="block text-[12px] font-medium text-slate-700">Email Address</label>
                                <input type="email" placeholder="Enter email address" className="w-full border border-slate-200 text-[12px] font-medium px-3 py-1.5 rounded-lg outline-none focus:border-indigo-500 bg-transparent" />
                            </div>
                            <div className="space-y-1">
                                <label className="block text-[12px] font-medium text-slate-700">Alternate Number</label>
                                <div className="flex rounded-lg border border-slate-200 overflow-hidden focus-within:border-indigo-500">
                                    <select className="border-r border-slate-200 text-[12px] font-medium px-1.5 py-1.5 bg-slate-50 outline-none text-slate-600">
                                        <option>+91</option>
                                    </select>
                                    <input type="text" placeholder="Enter alternate number" className="w-full text-[12px] font-medium px-3 py-1.5 outline-none bg-transparent" />
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 pt-1">
                            <div className="md:col-span-2 space-y-1">
                                <label className="block text-[12px] font-medium text-slate-700">Address</label>
                                <textarea rows={1} placeholder="Enter address" className="w-full border border-slate-200 text-[12px] font-medium px-3 py-1.5 rounded-lg outline-none focus:border-indigo-500 bg-transparent resize-none h-[34px]" />
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="space-y-1">
                                    <label className="block text-[12px] font-medium text-slate-700">City</label>
                                    <input type="text" placeholder="Enter city" className="w-full border border-slate-200 text-[12px] font-medium px-3 py-1.5 rounded-lg outline-none focus:border-indigo-500 bg-transparent" />
                                </div>
                                <div className="space-y-1">
                                    <label className="block text-[12px] font-medium text-slate-700">State</label>
                                    <select className="w-full border border-slate-200 text-[12px] font-medium px-3 py-1.5 rounded-lg outline-none focus:border-indigo-500 bg-transparent text-slate-500">
                                        <option>Select state</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3.5 pt-1">
                            <div className="space-y-1">
                                <label className="block text-[12px] font-medium text-slate-700">Pin Code</label>
                                <input type="text" placeholder="Enter pin code" className="w-full border border-slate-200 text-[12px] font-medium px-3 py-1.5 rounded-lg outline-none focus:border-indigo-500 bg-transparent" />
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Course Information */}
                    <div className="space-y-3.5">
                        <h3 className="text-[14px] font-semibold font-inter text-indigo-700 border-b border-indigo-50 pb-1">2. Course Information</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                            <div className="space-y-1">
                                <label className="block text-[12px] font-medium text-slate-700">Course Interested In <span className="text-red-500">*</span></label>
                                <select className="w-full border border-slate-200 text-[12px] font-medium px-3 py-1.5 rounded-lg outline-none focus:border-indigo-500 bg-transparent text-slate-500">
                                    <option>Select course</option>
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="block text-[12px] font-medium text-slate-700">Preferred Batch / Session</label>
                                <select className="w-full border border-slate-200 text-[12px] font-medium px-3 py-1.5 rounded-lg outline-none focus:border-indigo-500 bg-transparent text-slate-500">
                                    <option>Select batch or session</option>
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="block text-[12px] font-medium text-slate-700">Admission Year <span className="text-red-500">*</span></label>
                                <select className="w-full border border-slate-200 text-[12px] font-medium px-3 py-1.5 rounded-lg outline-none focus:border-indigo-500 bg-transparent text-slate-800">
                                    <option>2025-26</option>
                                    <option>2026-27</option>
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="block text-[12px] font-medium text-slate-700">Mode of Study</label>
                                <select className="w-full border border-slate-200 text-[12px] font-medium px-3 py-1.5 rounded-lg outline-none focus:border-indigo-500 bg-transparent text-slate-500">
                                    <option>Select mode</option>
                                    <option>On-Campus</option>
                                    <option>Online</option>
                                    <option>Hybrid</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Section 3: Source Information */}
                    <div className="space-y-3.5">
                        <h3 className="text-[14px] font-semibold font-inter text-indigo-700 border-b border-indigo-50 pb-1">3. Source Information</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                            <div className="space-y-1">
                                <label className="block text-[12px] font-medium text-slate-700">Source <span className="text-red-500">*</span></label>
                                <select className="w-full border border-slate-200 text-[12px] font-medium px-3 py-1.5 rounded-lg outline-none focus:border-indigo-500 bg-transparent text-slate-500">
                                    <option>Select source</option>
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="block text-[12px] font-medium text-slate-700">Sub Source</label>
                                <select className="w-full border border-slate-200 text-[12px] font-medium px-3 py-1.5 rounded-lg outline-none focus:border-indigo-500 bg-transparent text-slate-500">
                                    <option>Select sub source</option>
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="block text-[12px] font-medium text-slate-700">Campaign (Optional)</label>
                                <select className="w-full border border-slate-200 text-[12px] font-medium px-3 py-1.5 rounded-lg outline-none focus:border-indigo-500 bg-transparent text-slate-500">
                                    <option>Select campaign</option>
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="block text-[12px] font-medium text-slate-700">Referred By (Optional)</label>
                                <input type="text" placeholder="Enter name or contact number" className="w-full border border-slate-200 text-[12px] font-medium px-3 py-1.5 rounded-lg outline-none focus:border-indigo-500 bg-transparent" />
                            </div>
                        </div>
                    </div>

                    {/* Section 4: Enquiry Details */}
                    <div className="space-y-3.5">
                        <h3 className="text-[14px] font-semibold font-inter text-indigo-700 border-b border-indigo-50 pb-1">4. Enquiry Details</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                            <div className="space-y-1">
                                <label className="block text-[12px] font-medium text-slate-700">Enquiry Date <span className="text-red-500">*</span></label>
                                <input type="text" defaultValue="22 May 2025" className="w-full border border-slate-200 text-[12px] font-medium px-3 py-1.5 rounded-lg outline-none focus:border-indigo-500 bg-transparent text-slate-800" />
                            </div>
                            <div className="space-y-1">
                                <label className="block text-[12px] font-medium text-slate-700">Counsellor <span className="text-red-500">*</span></label>
                                <select className="w-full border border-slate-200 text-[12px] font-medium px-3 py-1.5 rounded-lg outline-none focus:border-indigo-500 bg-transparent text-slate-500">
                                    <option>Select counsellor</option>
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="block text-[12px] font-medium text-slate-700">Priority</label>
                                <select
                                    value={priority}
                                    onChange={(e) => setPriority(e.target.value)}
                                    className="w-full border border-slate-200 text-[12px] font-medium px-3 py-1.5 rounded-lg outline-none focus:border-indigo-500 bg-transparent text-slate-800"
                                >
                                    <option value="High">🔴 High</option>
                                    <option value="Medium">🟠 Medium</option>
                                    <option value="Low">🟢 Low</option>
                                </select>
                            </div>
                            <div className="space-y-1">
                                <label className="block text-[12px] font-medium text-slate-700">Follow-up Date</label>
                                <input type="date" className="w-full border border-slate-200 text-[12px] font-medium px-3 py-1.5 rounded-lg outline-none focus:border-indigo-500 bg-transparent text-slate-400" />
                            </div>
                        </div>

                        <div className="space-y-1 pt-1">
                            <label className="block text-[12px] font-medium text-slate-700">Enquiry Notes</label>
                            <textarea rows={3} placeholder="Enter enquiry details, requirements or any additional notes..." className="w-full border border-slate-200 text-[12px] font-medium px-3 py-2 rounded-lg outline-none focus:border-indigo-500 bg-transparent resize-none" />
                        </div>
                    </div>

                    {/* Section 5: Documents */}
                    <div className="space-y-3.5">
                        <h3 className="text-[14px] font-semibold font-inter text-indigo-700 border-b border-indigo-50 pb-1">5. Documents (Optional)</h3>
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                            <div>
                                <span className="block text-[12px] font-semibold text-slate-800">Upload Documents</span>
                                <span className="block text-[11px] text-slate-400 mt-0.5">Upload brochures, documents or screenshots (Max 5 files, 10MB each)</span>
                            </div>
                            <div className="flex items-center justify-center border border-dashed border-slate-300 rounded-lg bg-white p-4 cursor-pointer hover:bg-slate-50 transition-colors w-full md:w-auto min-w-[260px]">
                                <div className="text-center space-y-1.5">
                                    <div className="inline-flex p-1.5 bg-indigo-50 text-indigo-600 rounded-md">
                                        <Upload size={14} />
                                    </div>
                                    <p className="text-[11px] font-medium text-slate-600">
                                        <span className="text-indigo-600 font-semibold hover:underline">Click to upload</span> or drag and drop
                                    </p>
                                    <p className="text-[10px] text-slate-400">PDF, JPG, PNG up to 10MB each</p>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                {/* Right Side: Panel Sideboards (ColSpan 1) */}
                <div className="space-y-4 font-inter">

                    {/* Summary Box Panel */}
                    <div className="bg-white border border-slate-100 shadow-sm rounded-xl p-4 space-y-3.5">
                        <h3 className="text-[14px] font-semibold font-inter text-slate-900 border-b border-slate-50 pb-2">Enquiry Summary</h3>

                        <div className="space-y-2.5">
                            <div className="flex items-center gap-3 text-[12px] font-medium font-inter">
                                <BookOpen size={14} className="text-slate-400 shrink-0" />
                                <div className="flex-1 flex justify-between">
                                    <span className="text-slate-400">Course</span>
                                    <span className="text-slate-800">—</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 text-[12px] font-medium font-inter">
                                <Compass size={14} className="text-slate-400 shrink-0" />
                                <div className="flex-1 flex justify-between">
                                    <span className="text-slate-400">Source</span>
                                    <span className="text-slate-800">—</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 text-[12px] font-medium font-inter">
                                <User size={14} className="text-slate-400 shrink-0" />
                                <div className="flex-1 flex justify-between">
                                    <span className="text-slate-400">Counsellor</span>
                                    <span className="text-slate-800">—</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 text-[12px] font-medium font-inter">
                                <Info size={14} className="text-slate-400 shrink-0" />
                                <div className="flex-1 flex justify-between items-center">
                                    <span className="text-slate-400">Status</span>
                                    <span className="px-1.5 py-0.5 bg-blue-50 text-blue-600 rounded text-[10px] font-semibold">{status}</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 text-[12px] font-medium font-inter">
                                <Flag size={14} className="text-slate-400 shrink-0" />
                                <div className="flex-1 flex justify-between items-center">
                                    <span className="text-slate-400">Priority</span>
                                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${priority === "High" ? "bg-rose-50 text-rose-600" :
                                        priority === "Medium" ? "bg-amber-50 text-amber-600" :
                                            "bg-emerald-50 text-emerald-600"
                                        }`}>{priority}</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 text-[12px] font-medium font-inter">
                                <Calendar size={14} className="text-slate-400 shrink-0" />
                                <div className="flex-1 flex justify-between">
                                    <span className="text-slate-400">Follow-up Date</span>
                                    <span className="text-slate-800">—</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Meta Prompt Context Panel Box */}
                    <div className="bg-indigo-50/50 border border-indigo-100/50 rounded-xl p-4 flex gap-3 text-[12px] font-medium font-inter text-indigo-800">
                        <Info size={15} className="text-indigo-600 shrink-0 mt-0.5" />
                        <p className="leading-tight text-slate-600">
                            After saving, you can send follow-up reminders, assign tasks and convert enquiry to application.
                        </p>
                    </div>

                    {/* Process Check Steps Road-log */}
                    <div className="bg-white border border-slate-100 shadow-sm rounded-xl p-4 space-y-3.5">
                        <h3 className="text-[14px] font-semibold font-inter text-slate-900 border-b border-slate-50 pb-2">Next Steps</h3>

                        <div className="relative pl-5 space-y-4 text-[12px] font-medium font-inter">
                            {/* Connected Line vertical path trace */}
                            <div className="absolute left-[5px] top-1.5 bottom-1.5 w-[1px] border-l border-dashed border-slate-200" />

                            <div className="relative flex items-center justify-between">
                                <span className="absolute -left-[19px] w-2.5 h-2.5 rounded-full bg-indigo-600 border border-white" />
                                <span className="text-indigo-700 font-semibold font-inter">Add enquiry details</span>
                                <span className="w-3.5 h-3.5 rounded-full border border-indigo-600 flex items-center justify-center text-[8px] p-0.5 text-indigo-600 font-bold">✓</span>
                            </div>

                            <div className="relative flex items-center justify-between">
                                <span className="absolute -left-[19px] w-2.5 h-2.5 rounded-full bg-slate-200 border border-white" />
                                <span className="text-slate-500 font-inter">Schedule follow-up</span>
                                <span className="w-3.5 h-3.5 rounded-full border border-slate-300" />
                            </div>

                            <div className="relative flex items-center justify-between">
                                <span className="absolute -left-[19px] w-2.5 h-2.5 rounded-full bg-slate-200 border border-white" />
                                <span className="text-slate-500 font-inter">Contact student</span>
                                <span className="w-3.5 h-3.5 rounded-full border border-slate-300" />
                            </div>

                            <div className="relative flex items-center justify-between">
                                <span className="absolute -left-[19px] w-2.5 h-2.5 rounded-full bg-slate-200 border border-white" />
                                <span className="text-slate-500 font-inter">Convert to application</span>
                                <span className="w-3.5 h-3.5 rounded-full border border-slate-300" />
                            </div>
                        </div>
                    </div>

                </div>

            </div>

            {/* Required Parameters Disclaimer Hint */}
            <div className="flex items-center gap-1.5 text-[12px] font-medium font-inter text-slate-400 pt-1 pl-1">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-600 shrink-0" />
                <p>Fields marked with <span className="text-red-500 font-bold">*</span> are required.</p>
            </div>

        </div>
    );
}