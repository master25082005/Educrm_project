"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    Calendar,
    RotateCcw,
    Save,
    X,
    FileText,
    HelpCircle,
    ExternalLink,
    CheckCircle2
} from "lucide-react";

export default function AddApplicationPage() {
    // State tracking for the form to populate the Application Preview card in real-time
    const [formData, setFormData] = useState({
        applicantName: "",
        phone: "",
        email: "",
        course: "",
        batch: "",
        branch: "",
        source: "",
        status: "",
        assignedTo: "",
        nextFollowUp: ""
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    return (
        <div className="font-sans text-[#000000] space-y-5 antialiased">

            {/* BREADCRUMBS & TOP BAR */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2 text-[12px] text-slate-400 font-medium">
                        <Link href="/institution-admin/applications" className="hover:text-indigo-600 transition-colors">Applications</Link>
                        <span>&gt;</span>
                        <span className="text-indigo-600 font-semibold">Add Application</span>
                    </div>
                    <h1 className="text-xl font-bold font-sans tracking-tight mt-1">Add New Application</h1>
                    <p className="text-[12px] font-medium text-slate-500 mt-0.5">Fill in the details below to add a new application to your pipeline.</p>
                </div>
                <Link href="/institution-admin/applications" className="flex items-center gap-1.5 self-start bg-white border border-slate-200 hover:bg-slate-50 text-[#000000] px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors shadow-sm">
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Back to Applications
                </Link>
            </div>

            {/* TWO COLUMN WORKSPACE LAYOUT */}
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-4 items-start">

                {/* LEFT WORKSPACE: COMPLEX FORM PANELS */}
                <div className="xl:col-span-3 space-y-4">

                    {/* SECTION 1: APPLICANT INFORMATION */}
                    <div className="bg-white border border-slate-100 shadow-sm rounded-xl p-4 space-y-4">
                        <h3 className="text-[14px] font-semibold border-b border-slate-50 pb-2 text-indigo-950">Applicant Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[12px] font-medium">

                            <div className="space-y-1">
                                <label className="block text-slate-600">Applicant Name <span className="text-rose-500">*</span></label>
                                <input type="text" name="applicantName" placeholder="Enter full name" onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                            </div>

                            <div className="space-y-1">
                                <label className="block text-slate-600">Email</label>
                                <input type="email" name="email" placeholder="Enter email address" onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                            </div>

                            <div className="space-y-1">
                                <label className="block text-slate-600">Phone Number <span className="text-rose-500">*</span></label>
                                <div className="flex gap-1.5">
                                    <select className="w-20 px-2 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none">
                                        <option>+91</option>
                                    </select>
                                    <input type="tel" name="phone" placeholder="Enter phone number" onChange={handleInputChange} className="flex-1 px-3 py-2 border border-slate-200 rounded-lg placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-slate-600">Date of Birth</label>
                                <div className="relative">
                                    <input type="date" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-500" />
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-slate-600">Gender</label>
                                <select className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-500">
                                    <option value="">Select gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-slate-600">Alternate Number</label>
                                <div className="flex gap-1.5">
                                    <select className="w-20 px-2 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none">
                                        <option>+91</option>
                                    </select>
                                    <input type="tel" placeholder="Enter alternate number" className="flex-1 px-3 py-2 border border-slate-200 rounded-lg placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                                </div>
                            </div>

                            <div className="md:col-span-1 space-y-1">
                                <label className="block text-slate-600">Address</label>
                                <div className="relative">
                                    <input type="text" placeholder="Enter complete address" className="w-full px-3 py-2 border border-slate-200 rounded-lg placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                                    <span className="absolute right-2.5 bottom-2 text-[10px] text-slate-400 font-normal">0/300</span>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-slate-600">City</label>
                                <input type="text" placeholder="Enter city" className="w-full px-3 py-2 border border-slate-200 rounded-lg placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                            </div>

                            <div className="space-y-1">
                                <label className="block text-slate-600">State</label>
                                <select className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-500">
                                    <option value="">Select state</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-slate-600">Country</label>
                                <select className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-500">
                                    <option value="">Select country</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-slate-600">Pincode</label>
                                <input type="text" placeholder="Enter pincode" className="w-full px-3 py-2 border border-slate-200 rounded-lg placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500" />
                            </div>

                        </div>
                    </div>

                    {/* SECTION 2: APPLICATION DETAILS */}
                    <div className="bg-white border border-slate-100 shadow-sm rounded-xl p-4 space-y-4">
                        <h3 className="text-[14px] font-semibold border-b border-slate-50 pb-2 text-indigo-950">Application Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[12px] font-medium">

                            <div className="space-y-1">
                                <label className="block text-slate-600">Course Interested In <span className="text-rose-500">*</span></label>
                                <select name="course" onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-500">
                                    <option value="">Select course</option>
                                    <option value="B.Tech (CSE)">B.Tech (CSE)</option>
                                    <option value="MBA">MBA</option>
                                    <option value="BBA">BBA</option>
                                    <option value="B.Sc (Data Science)">B.Sc (Data Science)</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-slate-600">Batch Interested In</label>
                                <select name="batch" onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-500">
                                    <option value="">Select batch</option>
                                    <option value="2025-2029">2025-2029</option>
                                    <option value="2025-2027">2025-2027</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-slate-600">Campus / Branch <span className="text-rose-500">*</span></label>
                                <select name="branch" onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-500">
                                    <option value="">Select branch</option>
                                    <option value="Main Campus">Main Campus</option>
                                    <option value="City Campus">City Campus</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-slate-600">Application Date <span className="text-rose-500">*</span></label>
                                <input type="date" className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-500" />
                            </div>

                            <div className="space-y-1">
                                <label className="block text-slate-600">Source <span className="text-rose-500">*</span></label>
                                <select name="source" onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-500">
                                    <option value="">Select source</option>
                                    <option value="Website">Website</option>
                                    <option value="Facebook">Facebook</option>
                                    <option value="Instagram">Instagram</option>
                                    <option value="Walk-in">Walk-in</option>
                                    <option value="Google Ads">Google Ads</option>
                                    <option value="Referral">Referral</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-slate-600">Assigned To <span className="text-rose-500">*</span></label>
                                <select name="assignedTo" onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-500">
                                    <option value="">Select staff / counselor</option>
                                    <option value="Neha Sharma">Neha Sharma</option>
                                    <option value="Rahul Verma">Rahul Verma</option>
                                    <option value="Pooja Mehta">Pooja Mehta</option>
                                    <option value="Vikram Patel">Vikram Patel</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-slate-600">Application No.</label>
                                <div className="relative">
                                    <input type="text" placeholder="Auto-generated" disabled className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-400 cursor-not-allowed" />
                                    <button type="button" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600">
                                        <RotateCcw className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-slate-600">Application Status <span className="text-rose-500">*</span></label>
                                <select name="status" onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-500">
                                    <option value="">Select status</option>
                                    <option value="New">New</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Shortlisted">Shortlisted</option>
                                    <option value="Rejected">Rejected</option>
                                    <option value="Admitted">Admitted</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-slate-600">Priority</label>
                                <select className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-500">
                                    <option value="">Select priority</option>
                                    <option value="High">High</option>
                                    <option value="Medium">Medium</option>
                                    <option value="Low">Low</option>
                                </select>
                            </div>

                        </div>
                    </div>

                    {/* SECTION 3: ADDITIONAL INFORMATION */}
                    <div className="bg-white border border-slate-100 shadow-sm rounded-xl p-4 space-y-4">
                        <h3 className="text-[14px] font-semibold border-b border-slate-50 pb-2 text-indigo-950">Additional Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[12px] font-medium">

                            <div className="space-y-1">
                                <label className="block text-slate-600">How did you hear about us?</label>
                                <select className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-500">
                                    <option value="">Select or enter</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-slate-600">Preferred Contact Time</label>
                                <select className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white focus:outline-none text-slate-500">
                                    <option value="">Select preferred time</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-slate-600">Next Follow Up Date</label>
                                <div className="relative">
                                    <input type="date" name="nextFollowUp" onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-500" />
                                </div>
                            </div>

                            <div className="md:col-span-3 space-y-1">
                                <label className="block text-slate-600">Notes</label>
                                <div className="relative">
                                    <textarea rows={2} placeholder="Enter any additional notes about this application" className="w-full px-3 py-2 border border-slate-200 rounded-lg placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none"></textarea>
                                    <span className="absolute right-2.5 bottom-2 text-[10px] text-slate-400 font-normal">0/500</span>
                                </div>
                            </div>

                        </div>

                        {/* ACTION TRIGGERS AREA */}
                        <div className="flex items-center gap-2 pt-2 border-t border-slate-50 text-[12px] font-semibold">
                            <Link href="/institution-admin/applications" className="flex items-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-[#000000] px-4 py-2 rounded-lg transition-colors">
                                <X className="w-3.5 h-3.5" />
                                Cancel
                            </Link>
                            <button type="submit" className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors shadow-sm">
                                <Save className="w-3.5 h-3.5" />
                                Save Application
                            </button>
                        </div>
                    </div>

                </div>

                {/* RIGHT WORKSPACE: HELP TIPS & DYNAMIC PREVIEW WIDGETS */}
                <div className="flex flex-col gap-4">

                    {/* Quick Tips Box */}
                    <div className="bg-amber-50/40 border border-amber-100 p-4 rounded-xl shadow-sm">
                        <h3 className="text-[14px] font-semibold text-amber-900 mb-3 flex items-center gap-2">
                            <span className="text-amber-500">💡</span> Quick Tips
                        </h3>
                        <ul className="space-y-2 text-[12px] font-medium text-amber-800">
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
                                <span>Add complete and accurate information.</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
                                <span>Select the correct course and source.</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
                                <span>Assign to the right counselor.</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
                                <span>Set next follow up for better tracking.</span>
                            </li>
                            <li className="flex items-start gap-2 font-semibold pt-1 text-amber-900">
                                <span>Fields marked with <span className="text-rose-500">*</span> are required.</span>
                            </li>
                        </ul>
                    </div>

                    {/* Dynamic Real-Time Application Preview Card */}
                    <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm flex flex-col items-center">
                        <h3 className="text-[14px] font-semibold self-start mb-4">Application Preview</h3>

                        <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-5 shadow-inner">
                            <FileText className="w-5 h-5" />
                        </div>

                        <div className="w-full space-y-2.5 text-[12px] font-medium border-t border-slate-50 pt-3">
                            <div className="flex justify-between"><span className="text-slate-400">Applicant Name:</span> <span className="text-slate-900 font-semibold">{formData.applicantName || "---"}</span></div>
                            <div className="flex justify-between"><span className="text-slate-400">Phone:</span> <span className="text-slate-700">{formData.phone || "---"}</span></div>
                            <div className="flex justify-between"><span className="text-slate-400">Email:</span> <span className="text-slate-700 truncate max-w-[150px]">{formData.email || "---"}</span></div>
                            <div className="flex justify-between"><span className="text-slate-400">Course:</span> <span className="text-slate-800 font-semibold">{formData.course || "---"}</span></div>
                            <div className="flex justify-between"><span className="text-slate-400">Batch:</span> <span className="text-slate-700">{formData.batch || "---"}</span></div>
                            <div className="flex justify-between"><span className="text-slate-400">Branch:</span> <span className="text-slate-700">{formData.branch || "---"}</span></div>
                            <div className="flex justify-between"><span className="text-slate-400">Source:</span> <span className="text-slate-700">{formData.source || "---"}</span></div>
                            <div className="flex justify-between"><span className="text-slate-400">Status:</span>
                                {formData.status ? (
                                    <span className="px-1.5 py-0.5 bg-indigo-50 text-indigo-600 rounded text-[11px] font-semibold">{formData.status}</span>
                                ) : (
                                    <span className="text-slate-700">---</span>
                                )}
                            </div>
                            <div className="flex justify-between"><span className="text-slate-400">Assigned To:</span> <span className="text-slate-700">{formData.assignedTo || "---"}</span></div>
                            <div className="flex justify-between"><span className="text-slate-400">Next Follow Up:</span> <span className="text-slate-700">{formData.nextFollowUp || "---"}</span></div>
                        </div>
                    </div>

                    {/* Need Help Box */}
                    <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm space-y-2">
                        <h3 className="text-[14px] font-semibold flex items-center gap-1.5">
                            <HelpCircle className="w-4 h-4 text-indigo-500" />
                            Need Help?
                        </h3>
                        <p className="text-[12px] text-slate-500 font-medium">Learn more about managing applications.</p>
                        <button className="w-full flex items-center justify-center gap-1.5 border border-slate-200 hover:bg-slate-50 rounded-lg py-1.5 text-[12px] font-semibold text-slate-700 transition-colors shadow-sm">
                            View Help Center
                            <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                        </button>
                    </div>

                </div>
            </div>

            {/* FOOTER METADATA MARKER */}
            <div className="pt-2 text-[11px] font-medium text-slate-400 flex justify-between items-center border-t border-slate-100">
                <span>© 2025 EduCRM AI. All rights reserved.</span>
                <span>Version 2.5.1</span>
            </div>

        </div>
    );
}