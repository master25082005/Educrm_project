"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    Calendar,
    Clock,
    Search,
    Save,
    FileText,
    HelpCircle,
    ExternalLink,
    CheckCircle2,
    Upload
} from "lucide-react";

export default function AddFollowUpPage() {
    // State initialization to drive real-time updates in the Follow Up Preview panel
    const [formData, setFormData] = useState({
        studentLead: "",
        followUpType: "",
        followUpDate: "",
        followUpTime: "",
        assignedTo: "",
        mode: "",
        notes: "",
        status: "",
        nextFollowUpDate: "",
        nextFollowUpTime: ""
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    return (
        <div className="space-y-6 text-[#000000] font-sans">

            {/* --- BREADCRUMBS & TOP BAR --- */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <div className="flex items-center gap-2 text-[12px] font-medium text-slate-400">
                        <Link href="/institution-admin/follow-ups" className="hover:text-indigo-600 transition-colors">Follow Ups</Link>
                        <span>&gt;</span>
                        <span className="text-indigo-600">Add Follow Up</span>
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-[#000000] font-sans mt-1">Add New Follow Up</h1>
                    <p className="text-[12px] font-medium text-slate-500 mt-0.5">Fill in the details below to create a new follow up.</p>
                </div>

                <Link href="/institution-admin/follow-ups" className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[12px] font-semibold text-[#000000] hover:bg-slate-50 transition shadow-sm">
                    <ArrowLeft className="w-3.5 h-3.5 text-slate-500" />
                    Back to Follow Ups
                </Link>
            </div>

            {/* --- MAIN SPLIT CONTAINER --- */}
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start">

                {/* LEFT/CENTER STACK: Follow Up Multi-Section Form */}
                <div className="xl:col-span-3 space-y-6">
                    <div className="bg-white border border-slate-100 rounded-xl shadow-sm p-6 space-y-6">

                        {/* SECTION 1: Follow Up Information */}
                        <div>
                            <h2 className="text-[14px] font-semibold text-[#000000] border-b border-slate-100 pb-2 mb-4">Follow Up Information</h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Student / Lead <span className="text-rose-500">*</span></label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            name="studentLead"
                                            onChange={handleInputChange}
                                            placeholder="Search by name, email or phone..."
                                            className="w-full pl-3 pr-9 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                        />
                                        <Search className="absolute right-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Related To <span className="text-rose-500">*</span></label>
                                    <select className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium bg-white outline-none">
                                        <option value="">Select related type</option>
                                        <option value="Admission">Admission</option>
                                        <option value="Lead">Lead Inquiry</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Related ID <span className="text-rose-500">*</span></label>
                                    <input type="text" placeholder="Enter ID" className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Follow Up Type <span className="text-rose-500">*</span></label>
                                    <select name="followUpType" onChange={handleInputChange} className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium bg-white outline-none">
                                        <option value="">Select follow up type</option>
                                        <option value="Hot">Hot (High Intent)</option>
                                        <option value="Warm">Warm (Interested)</option>
                                        <option value="Cold">Cold (Nurturing)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Follow Up Date <span className="text-rose-500">*</span></label>
                                    <div className="relative">
                                        <input type="text" name="followUpDate" onChange={handleInputChange} placeholder="Select date" className="w-full pl-3 pr-9 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none" />
                                        <Calendar className="absolute right-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Follow Up Time</label>
                                    <div className="relative">
                                        <input type="text" name="followUpTime" onChange={handleInputChange} placeholder="Select time" className="w-full pl-3 pr-9 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none" />
                                        <Clock className="absolute right-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Assigned To <span className="text-rose-500">*</span></label>
                                    <select name="assignedTo" onChange={handleInputChange} className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium bg-white outline-none">
                                        <option value="">Select staff / counselor</option>
                                        <option value="Neha Sharma">Neha Sharma</option>
                                        <option value="Rahul Verma">Rahul Verma</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Priority</label>
                                    <select className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium bg-white outline-none">
                                        <option value="">Select priority</option>
                                        <option value="High">High</option>
                                        <option value="Medium">Medium</option>
                                        <option value="Low">Low</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Status <span className="text-rose-500">*</span></label>
                                    <select name="status" onChange={handleInputChange} className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium bg-white outline-none">
                                        <option value="">Select status</option>
                                        <option value="Pending">Pending</option>
                                        <option value="Completed">Completed</option>
                                        <option value="No Response">No Response</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* SECTION 2: Communication Details */}
                        <div>
                            <h2 className="text-[14px] font-semibold text-[#000000] border-b border-slate-100 pb-2 mb-4">Communication Details</h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Mode of Communication <span className="text-rose-500">*</span></label>
                                    <select name="mode" onChange={handleInputChange} className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium bg-white outline-none">
                                        <option value="">Select mode</option>
                                        <option value="Call">Phone Call</option>
                                        <option value="WhatsApp">WhatsApp</option>
                                        <option value="Email">Email</option>
                                        <option value="In Person">In Person Meeting</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Subject / Purpose <span className="text-rose-500">*</span></label>
                                    <input type="text" placeholder="Enter subject or purpose" className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Contact Number</label>
                                    <input type="tel" placeholder="Enter contact number" className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                                </div>
                            </div>
                            <div>
                                <label className="block text-[12px] font-medium text-slate-700 mb-1">Notes / Conversation <span className="text-rose-500">*</span></label>
                                <div className="relative">
                                    <textarea
                                        name="notes"
                                        onChange={handleInputChange}
                                        rows={3}
                                        placeholder="Enter notes or conversation details"
                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"
                                    />
                                    <span className="absolute right-3 bottom-2 text-[10px] text-slate-400 font-medium">0/2000</span>
                                </div>
                            </div>
                        </div>

                        {/* SECTION 3: Next Follow Up */}
                        <div>
                            <h2 className="text-[14px] font-semibold text-[#000000] border-b border-slate-100 pb-2 mb-4">Next Follow Up</h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Next Follow Up Date</label>
                                    <div className="relative">
                                        <input type="text" name="nextFollowUpDate" onChange={handleInputChange} placeholder="Select date" className="w-full pl-3 pr-9 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none" />
                                        <Calendar className="absolute right-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Next Follow Up Time</label>
                                    <div className="relative">
                                        <input type="text" name="nextFollowUpTime" onChange={handleInputChange} placeholder="Select time" className="w-full pl-3 pr-9 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none" />
                                        <Clock className="absolute right-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Reminder</label>
                                    <select className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium bg-white outline-none">
                                        <option value="">Select reminder</option>
                                        <option value="15m">15 minutes before</option>
                                        <option value="1h">1 hour before</option>
                                        <option value="1d">1 day before</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* SECTION 4: Additional Information */}
                        <div>
                            <h2 className="text-[14px] font-semibold text-[#000000] border-b border-slate-100 pb-2 mb-4">Additional Information</h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Outcome</label>
                                    <select className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium bg-white outline-none">
                                        <option value="">Select outcome</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Tags</label>
                                    <input type="text" placeholder="Enter tags (e.g., interested, scholarship)" className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Attachment</label>
                                    <div className="flex items-center gap-3">
                                        <button type="button" className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-[12px] font-semibold text-slate-700 hover:bg-slate-100 transition shadow-sm">
                                            <Upload className="w-3.5 h-3.5 text-slate-500" />
                                            Upload File
                                        </button>
                                        <span className="text-[11px] text-slate-400 font-medium whitespace-nowrap">JPG, PNG, PDF (Max 5MB)</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Form Button Action Bar */}
                        <div className="flex items-center gap-2 pt-4 border-t border-slate-100">
                            <Link href="/institution-admin/follow-ups" className="px-4 py-1.5 bg-white border border-slate-200 rounded-lg text-[12px] font-semibold text-slate-700 hover:bg-slate-50 transition flex items-center justify-center">
                                Cancel
                            </Link>
                            <button type="submit" className="flex items-center gap-1.5 px-4 py-1.5 bg-indigo-600 rounded-lg text-[12px] font-semibold text-white hover:bg-indigo-700 transition shadow-sm">
                                <Save className="w-3.5 h-3.5" />
                                Save Follow Up
                            </button>
                        </div>

                    </div>
                </div>

                {/* RIGHT SIDEBAR: Guidelines & Interactive Live Preview Panels */}
                <div className="space-y-6">

                    {/* Quick Tips */}
                    <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm">
                        <h3 className="text-[14px] font-semibold text-slate-900 mb-3 flex items-center gap-1.5">
                            <span className="text-amber-500">💡</span> Quick Tips
                        </h3>
                        <ul className="space-y-2">
                            <li className="flex items-start gap-2 text-[12px] font-medium text-slate-600">
                                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                                Select the correct follow up type.
                            </li>
                            <li className="flex items-start gap-2 text-[12px] font-medium text-slate-600">
                                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                                Add clear notes for better tracking.
                            </li>
                            <li className="flex items-start gap-2 text-[12px] font-medium text-slate-600">
                                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                                Set next follow up to stay organized.
                            </li>
                            <li className="flex items-start gap-2 text-[12px] font-medium text-slate-600">
                                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                                Use reminders to never miss a follow up.
                            </li>
                            <li className="flex items-start gap-2 text-[12px] font-medium text-slate-400 italic">
                                Fields marked with <span className="text-rose-500">*</span> are required.
                            </li>
                        </ul>
                    </div>

                    {/* Interactive Live Follow Up Preview Card */}
                    <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm space-y-4">
                        <h3 className="text-[14px] font-semibold text-slate-900">Follow Up Preview</h3>

                        <div className="flex justify-center py-2">
                            <div className="p-3 bg-indigo-50 rounded-full text-indigo-600">
                                <FileText className="w-6 h-6" />
                            </div>
                        </div>

                        <div className="space-y-2.5 border-t border-slate-50 pt-3">
                            <div className="flex justify-between text-[12px] font-medium">
                                <span className="text-slate-400">Student / Lead:</span>
                                <span className="text-slate-900 font-semibold truncate max-w-[150px]">{formData.studentLead || "---"}</span>
                            </div>
                            <div className="flex justify-between text-[12px] font-medium">
                                <span className="text-slate-400">Type:</span>
                                <span className="text-slate-900 font-semibold">{formData.followUpType || "---"}</span>
                            </div>
                            <div className="flex justify-between text-[12px] font-medium">
                                <span className="text-slate-400">Date &amp; Time:</span>
                                <span className="text-slate-900 font-semibold">
                                    {formData.followUpDate || formData.followUpTime
                                        ? `${formData.followUpDate} ${formData.followUpTime}`.trim()
                                        : "---"}
                                </span>
                            </div>
                            <div className="flex justify-between text-[12px] font-medium">
                                <span className="text-slate-400">Assigned To:</span>
                                <span className="text-slate-900 font-semibold">{formData.assignedTo || "---"}</span>
                            </div>
                            <div className="flex justify-between text-[12px] font-medium">
                                <span className="text-slate-400">Mode:</span>
                                <span className="text-slate-900 font-semibold">{formData.mode || "---"}</span>
                            </div>
                            <div className="flex justify-between text-[12px] font-medium">
                                <span className="text-slate-400">Notes:</span>
                                <span className="text-slate-900 font-semibold truncate max-w-[150px]">{formData.notes || "---"}</span>
                            </div>
                            <div className="flex justify-between text-[12px] font-medium">
                                <span className="text-slate-400">Status:</span>
                                <span className="text-slate-900 font-semibold">{formData.status || "---"}</span>
                            </div>
                            <div className="flex justify-between text-[12px] font-medium">
                                <span className="text-slate-400">Next Follow Up:</span>
                                <span className="text-indigo-600 font-semibold">
                                    {formData.nextFollowUpDate || formData.nextFollowUpTime
                                        ? `${formData.nextFollowUpDate} ${formData.nextFollowUpTime}`.trim()
                                        : "---"}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Contextual Need Help Widget */}
                    <div className="bg-gradient-to-tr from-slate-50 to-indigo-50/30 border border-slate-100 p-4 rounded-xl text-center">
                        <h4 className="text-[13px] font-semibold text-slate-900 flex items-center justify-center gap-1.5">
                            <HelpCircle className="w-4 h-4 text-slate-500" /> Need Help?
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-1 mb-3">Learn more about managing follow ups.</p>
                        <button className="w-full py-1.5 bg-white border border-slate-200 text-indigo-600 hover:text-indigo-700 rounded-lg text-[11px] font-semibold shadow-sm transition flex items-center justify-center gap-1">
                            View Help Center
                            <ExternalLink className="w-3 h-3" />
                        </button>
                    </div>

                </div>

            </div>

        </div>
    );
}