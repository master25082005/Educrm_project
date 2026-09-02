"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    Calendar,
    Search,
    ChevronDown,
    Upload,
    CheckCircle2,
    Info,
    User,
    CreditCard
} from "lucide-react";

export default function CollectFeePage() {
    // State to handle basic preview mutations interactively
    const [formData, setFormData] = useState({
        studentSearch: "",
        admissionNo: "",
        courseBatch: "",
        invoicePlan: "",
        paymentMode: "",
        paymentDate: "31 May 2025",
        amountReceived: "",
        referenceNo: "",
        bankAccount: "",
        remarks: "",
        applyToRule: "oldest"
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
                        <Link href="/accountant/fee-collection" className="hover:text-indigo-600 transition-colors">Fee Collection</Link>
                        <span>&gt;</span>
                        <span className="text-indigo-600">Collect Fee</span>
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-[#000000] font-sans mt-1">Collect Fee</h1>
                    <p className="text-[12px] font-medium text-slate-500 mt-0.5">Collect a fee payment from a student.</p>
                </div>

                <Link href="/accountant/fee-collection" className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[12px] font-semibold text-[#000000] hover:bg-slate-50 transition shadow-sm">
                    <ArrowLeft className="w-3.5 h-3.5 text-slate-500" />
                    Back to Fee Collection
                </Link>
            </div>

            {/* --- MAIN SPLIT CONTAINER --- */}
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start">

                {/* LEFT / CENTER CONTENT: Collect Fee Form Fields */}
                <div className="xl:col-span-3 space-y-6">
                    <div className="bg-white border border-slate-100 rounded-xl shadow-sm p-6 space-y-6">

                        {/* SECTION 1: Student & Invoice Details */}
                        <div>
                            <h2 className="text-[14px] font-semibold text-[#000000] border-b border-slate-50 pb-2 mb-4">Student &amp; Invoice Details</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Student <span className="text-rose-500">*</span></label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            name="studentSearch"
                                            onChange={handleInputChange}
                                            placeholder="Search by student name, admission no., or phone..."
                                            className="w-full pl-3 pr-9 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                                        />
                                        <Search className="absolute right-3 top-2.5 w-3.5 h-3.5 text-slate-400" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Admission / Registration No.</label>
                                    <div className="relative">
                                        <select name="admissionNo" onChange={handleInputChange} className="w-full pl-3 pr-8 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium bg-slate-50/50 appearance-none outline-none">
                                            <option value="">Select admission / registration no.</option>
                                        </select>
                                        <ChevronDown className="absolute right-2.5 top-2.5 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Course / Batch</label>
                                    <div className="relative">
                                        <select name="courseBatch" onChange={handleInputChange} className="w-full pl-3 pr-8 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium bg-white appearance-none outline-none focus:ring-1 focus:ring-indigo-500">
                                            <option value="">Select course / batch</option>
                                        </select>
                                        <ChevronDown className="absolute right-2.5 top-2.5 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Invoice / Fee Plan <span className="text-rose-500">*</span></label>
                                    <div className="relative">
                                        <select name="invoicePlan" onChange={handleInputChange} className="w-full pl-3 pr-8 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium bg-white appearance-none outline-none focus:ring-1 focus:ring-indigo-500">
                                            <option value="">Select invoice / fee plan</option>
                                        </select>
                                        <ChevronDown className="absolute right-2.5 top-2.5 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                                    </div>
                                </div>
                            </div>

                            {/* Sub-Invoice dynamic display grid */}
                            <div className="mt-4 bg-slate-50/70 border border-slate-100 rounded-xl p-3 sm:p-4 grid grid-cols-2 min-[480px]:grid-cols-3 sm:grid-cols-5 gap-3 text-center">
                                <div>
                                    <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Invoice No.</div>
                                    <div className="text-[12px] font-semibold text-slate-600 mt-1">—</div>
                                </div>
                                <div>
                                    <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Invoice Date</div>
                                    <div className="text-[12px] font-semibold text-slate-600 mt-1">—</div>
                                </div>
                                <div>
                                    <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Amount</div>
                                    <div className="text-[12px] font-semibold text-slate-600 mt-1">—</div>
                                </div>
                                <div>
                                    <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Paid Amount</div>
                                    <div className="text-[12px] font-semibold text-slate-600 mt-1">—</div>
                                </div>
                                <div>
                                    <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Due Amount</div>
                                    <div className="text-[12px] font-semibold text-slate-600 mt-1">—</div>
                                </div>
                            </div>
                        </div>

                        {/* SECTION 2: Payment Details */}
                        <div>
                            <h2 className="text-[14px] font-semibold text-[#000000] border-b border-slate-50 pb-2 mb-4">Payment Details</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Payment Mode <span className="text-rose-500">*</span></label>
                                    <div className="relative">
                                        <select name="paymentMode" onChange={handleInputChange} className="w-full pl-3 pr-8 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium bg-white appearance-none outline-none focus:ring-1 focus:ring-indigo-500">
                                            <option value="">Select payment mode</option>
                                            <option value="UPI">UPI</option>
                                            <option value="Cash">Cash</option>
                                            <option value="Net Banking">Net Banking</option>
                                            <option value="Credit Card">Credit Card</option>
                                        </select>
                                        <ChevronDown className="absolute right-2.5 top-2.5 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Payment Date <span className="text-rose-500">*</span></label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            name="paymentDate"
                                            value={formData.paymentDate}
                                            onChange={handleInputChange}
                                            className="w-full pl-3 pr-9 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                        />
                                        <Calendar className="absolute right-3 top-2.5 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Amount Received <span className="text-rose-500">*</span></label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-2 text-[12px] text-slate-400 font-semibold">₹</span>
                                        <input
                                            type="text"
                                            name="amountReceived"
                                            onChange={handleInputChange}
                                            placeholder="Enter amount"
                                            className="w-full pl-7 pr-3 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Reference No.</label>
                                    <input
                                        type="text"
                                        name="referenceNo"
                                        onChange={handleInputChange}
                                        placeholder="Enter reference / transaction no."
                                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Bank / Account (if applicable)</label>
                                    <div className="relative">
                                        <select name="bankAccount" onChange={handleInputChange} className="w-full pl-3 pr-8 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium bg-white appearance-none outline-none focus:ring-1 focus:ring-indigo-500">
                                            <option value="">Select bank / account</option>
                                        </select>
                                        <ChevronDown className="absolute right-2.5 top-2.5 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[12px] font-medium text-slate-700 mb-1">Remarks</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            name="remarks"
                                            onChange={handleInputChange}
                                            placeholder="Enter remarks (optional)"
                                            className="w-full pl-3 pr-14 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                        />
                                        <span className="absolute right-2.5 top-2 text-[10px] text-slate-400 font-semibold">0/200</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* SECTION 3: Additional Options & Receipt File Upload Dropzone */}
                        <div>
                            <h2 className="text-[14px] font-semibold text-[#000000] border-b border-slate-50 pb-2 mb-4">Additional Options</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <span className="block text-[12px] font-medium text-slate-700">Apply to</span>

                                    <label className="flex items-start gap-3 cursor-pointer select-none">
                                        <input
                                            type="radio"
                                            name="applyToRule"
                                            checked={formData.applyToRule === "oldest"}
                                            onChange={() => setFormData(p => ({ ...p, applyToRule: "oldest" }))}
                                            className="mt-0.5 border-slate-300 accent-indigo-600 w-3.5 h-3.5"
                                        />
                                        <div className="flex flex-col">
                                            <span className="text-[12px] font-semibold text-slate-900">Oldest Due First</span>
                                            <span className="text-[11px] text-slate-400 font-medium">Automatically adjust to oldest pending invoices</span>
                                        </div>
                                    </label>

                                    <label className="flex items-start gap-3 cursor-pointer select-none">
                                        <input
                                            type="radio"
                                            name="applyToRule"
                                            checked={formData.applyToRule === "manual"}
                                            onChange={() => setFormData(p => ({ ...p, applyToRule: "manual" }))}
                                            className="mt-0.5 border-slate-300 accent-indigo-600 w-3.5 h-3.5"
                                        />
                                        <div className="flex flex-col">
                                            <span className="text-[12px] font-semibold text-slate-900">Select Invoices Manually</span>
                                            <span className="text-[11px] text-slate-400 font-medium">Choose specific invoices to settle</span>
                                        </div>
                                    </label>
                                </div>

                                <div>
                                    <span className="block text-[12px] font-medium text-slate-700 mb-1">Upload Receipt (optional)</span>
                                    <div className="border border-dashed border-slate-200 rounded-xl p-6 bg-slate-50/40 text-center hover:bg-slate-50 transition cursor-pointer group">
                                        <div className="flex flex-col items-center justify-center">
                                            <Upload className="w-5 h-5 text-indigo-600 mb-2 group-hover:translate-y-[-1px] transition-transform" />
                                            <div className="text-[12px] font-semibold text-slate-800">
                                                <span className="text-indigo-600">Click to upload</span> or drag and drop
                                            </div>
                                            <div className="text-[10px] text-slate-400 font-medium mt-1">JPG, PNG, PDF (Max 5MB)</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Action Triggers Footer */}
                        <div className="flex items-center gap-2 pt-4 border-t border-slate-100">
                            <Link href="/accountant/fee-collection" className="px-4 py-1.5 bg-white border border-slate-200 rounded-lg text-[12px] font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm text-center">
                                Cancel
                            </Link>
                            <button type="submit" className="px-4 py-1.5 bg-indigo-600 rounded-lg text-[12px] font-semibold text-white hover:bg-indigo-700 transition shadow-sm">
                                Collect Fee
                            </button>
                        </div>

                    </div>
                </div>

                {/* RIGHT SIDEBAR: Live Metadata Status Cards & Guidelines */}
                <div className="space-y-6">

                    {/* Card 1: Live Profile Student Summary View */}
                    <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm space-y-4">
                        <h3 className="text-[14px] font-semibold text-slate-900">Student Summary</h3>
                        <div className="flex justify-center py-1">
                            <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600">
                                <User className="w-5 h-5" />
                            </div>
                        </div>
                        <div className="space-y-2.5 border-t border-slate-50 pt-3">
                            <div className="flex justify-between text-[12px] font-medium">
                                <span className="text-slate-400">Student Name:</span>
                                <span className="text-slate-900 font-semibold truncate max-w-[140px]">{formData.studentSearch || "—"}</span>
                            </div>
                            <div className="flex justify-between text-[12px] font-medium">
                                <span className="text-slate-400">Admission No.:</span>
                                <span className="text-slate-900 font-semibold">—</span>
                            </div>
                            <div className="flex justify-between text-[12px] font-medium">
                                <span className="text-slate-400">Course / Batch:</span>
                                <span className="text-slate-900 font-semibold">—</span>
                            </div>
                            <div className="flex justify-between text-[12px] font-medium">
                                <span className="text-slate-400">Phone:</span>
                                <span className="text-slate-900 font-semibold">—</span>
                            </div>
                            <div className="flex justify-between text-[12px] font-medium">
                                <span className="text-slate-400">Email:</span>
                                <span className="text-slate-900 font-semibold">—</span>
                            </div>
                        </div>
                    </div>

                    {/* Card 2: Interactive Live Fee Summary Financial Ledger */}
                    <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm space-y-2.5">
                        <h3 className="text-[14px] font-semibold text-slate-900 mb-1">Fee Summary</h3>
                        <div className="flex justify-between text-[12px] font-medium">
                            <span className="text-slate-400">Total Amount</span>
                            <span className="text-slate-900 font-semibold">—</span>
                        </div>
                        <div className="flex justify-between text-[12px] font-medium">
                            <span className="text-slate-400">Paid Amount</span>
                            <span className="text-slate-900 font-semibold">—</span>
                        </div>
                        <div className="flex justify-between text-[12px] font-medium">
                            <span className="text-slate-400">Due Amount</span>
                            <span className="text-rose-500 font-semibold">—</span>
                        </div>
                        <div className="flex justify-between text-[12px] font-medium border-t border-slate-50 pt-2">
                            <span className="text-slate-400">This Payment</span>
                            <span className="text-emerald-600 font-bold">
                                {formData.amountReceived ? `₹${formData.amountReceived}` : "—"}
                            </span>
                        </div>
                        <div className="flex justify-between text-[12px] font-medium">
                            <span className="text-slate-400">Remaining Due</span>
                            <span className="text-indigo-600 font-semibold">—</span>
                        </div>
                    </div>

                    {/* Card 3: Form Operational System Warnings */}
                    <div className="bg-white border border-slate-100 p-4 rounded-xl shadow-sm">
                        <h3 className="text-[13px] font-semibold text-slate-900 mb-3 flex items-center gap-1.5">
                            <Info className="w-4 h-4 text-indigo-600" /> Important Notes
                        </h3>
                        <ul className="space-y-3 pl-1">
                            <li className="flex items-start gap-2.5 text-[11px] font-medium text-slate-600 leading-normal">
                                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                                Payments will be recorded against the selected invoice(s).
                            </li>
                            <li className="flex items-start gap-2.5 text-[11px] font-medium text-slate-600 leading-normal">
                                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                                You can view the receipt after collecting the fee.
                            </li>
                            <li className="flex items-start gap-2.5 text-[11px] font-medium text-slate-600 leading-normal">
                                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                                Make sure to upload the payment receipt for reference.
                            </li>
                        </ul>
                    </div>

                </div>

            </div>

        </div>
    );
}