"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
    Plus,
    Calendar,
    Eye,
    Trash2,
    ChevronDown,
    AlertCircle,
    Check,
    ArrowLeft
} from "lucide-react";

// Predefined items list matching the exact screenshot items
const PREDEFINED_ITEMS = [
    { name: "Annual Subscription Plan (Enterprise)", desc: "Yearly access to EduCRM AI Platform", price: 50000 },
    { name: "Extra Users Add-on", desc: "Additional 20 Users", price: 500 },
    { name: "LMS Module", desc: "Learning Management System Module", price: 15000 },
    { name: "Custom Item", desc: "Enter custom description", price: 0 }
];

export default function AddInvoicePage() {
    // Invoice details state
    const [invoiceNo, setInvoiceNo] = useState("INV-2025-00045");
    const [tenant, setTenant] = useState("Bright Future Institute");
    const [invoiceDate, setInvoiceDate] = useState("May 22, 2025");
    const [dueDate, setDueDate] = useState("June 05, 2025");
    const [currency, setCurrency] = useState("INR - Indian Rupee (₹)");
    const [billingAddress, setBillingAddress] = useState(
        "Bright Future Institute\n123 Education Street, Connaught Place,\nNew Delhi - 110001, India"
    );

    // Items list state
    const [items, setItems] = useState([
        {
            id: "1",
            description: "Annual Subscription Plan (Enterprise)",
            subDescription: "Yearly access to EduCRM AI Platform",
            quantity: 1,
            unitPrice: 50000,
            tax: 18
        },
        {
            id: "2",
            description: "Extra Users Add-on",
            subDescription: "Additional 20 Users",
            quantity: 20,
            unitPrice: 500,
            tax: 18
        },
        {
            id: "3",
            description: "LMS Module",
            subDescription: "Learning Management System Module",
            quantity: 1,
            unitPrice: 15000,
            tax: 18
        }
    ]);

    // Notes and Payment Terms
    const [notes, setNotes] = useState(
        "Thank you for your business. Payment is due within 14 days from the invoice date."
    );
    const [paymentTerms, setPaymentTerms] = useState("Net 14 Days");

    // Summary calculations
    const [discountValue, setDiscountValue] = useState(5);
    const [discountType, setDiscountType] = useState("%"); // "%" or "₹"

    // Additional options state
    const [sendEmail, setSendEmail] = useState(true);
    const [emailAddress, setEmailAddress] = useState("accounts@brightfuture.com");
    const [addPaymentLink, setAddPaymentLink] = useState(true);
    const [isRecurring, setIsRecurring] = useState(false);

    // Calculations
    const subtotal = items.reduce((acc, curr) => acc + (curr.quantity * curr.unitPrice), 0);
    const discountAmount = discountType === "%" ? (subtotal * discountValue) / 100 : discountValue;
    const taxableAmount = Math.max(0, subtotal - discountAmount);
    const taxAmount = taxableAmount * 0.18; // Default 18% tax from reference
    const totalAmount = taxableAmount + taxAmount;

    // Number to words converter helper (Indian Rupee format)
    const numberToWords = (num: number): string => {
        if (num === 0) return "Zero Rupees Only";
        
        const single = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
        const double = ["Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
        const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

        const formatHundreds = (n: number) => {
            let str = "";
            if (n >= 100) {
                str += single[Math.floor(n / 100)] + " Hundred ";
                n %= 100;
            }
            if (n >= 10 && n < 20) {
                str += double[n - 10] + " ";
            } else if (n >= 20) {
                str += tens[Math.floor(n / 10)] + " " + single[n % 10] + " ";
            } else if (n > 0) {
                str += single[n] + " ";
            }
            return str;
        };

        // Split standard decimals
        let integerPart = Math.floor(num);
        let paisaPart = Math.round((num - integerPart) * 100);

        let word = "";
        let crore = Math.floor(integerPart / 10000000);
        integerPart %= 10000000;
        let lakh = Math.floor(integerPart / 100000);
        integerPart %= 100000;
        let thousand = Math.floor(integerPart / 1000);
        integerPart %= 1000;
        let hundred = integerPart;

        if (crore > 0) word += formatHundreds(crore) + "Crore ";
        if (lakh > 0) word += formatHundreds(lakh) + "Lakh ";
        if (thousand > 0) word += formatHundreds(thousand) + "Thousand ";
        if (hundred > 0) word += formatHundreds(hundred);

        let finalStr = word.trim() ? word.trim() + " Rupees" : "";
        if (paisaPart > 0) {
            if (finalStr) finalStr += " and ";
            finalStr += formatHundreds(paisaPart) + "Paisa";
        }
        
        return finalStr ? finalStr + " Only" : "Zero Rupees Only";
    };

    // Item list helper functions
    const handleAddItem = () => {
        setItems([
            ...items,
            {
                id: Date.now().toString(),
                description: "Custom Item",
                subDescription: "Enter custom description",
                quantity: 1,
                unitPrice: 0,
                tax: 18
            }
        ]);
    };

    const handleItemChange = (id: string, field: string, value: any) => {
        setItems(
            items.map((item) => {
                if (item.id === id) {
                    const updatedItem = { ...item, [field]: value };
                    
                    // If description changes, autopopulate details if found in predefined items
                    if (field === "description") {
                        const matched = PREDEFINED_ITEMS.find(p => p.name === value);
                        if (matched) {
                            updatedItem.subDescription = matched.desc;
                            updatedItem.unitPrice = matched.price;
                        }
                    }
                    return updatedItem;
                }
                return item;
            })
        );
    };

    const handleDeleteItem = (id: string) => {
        if (items.length > 1) {
            setItems(items.filter((item) => item.id !== id));
        }
    };

    const handleCreateInvoice = (e: React.FormEvent) => {
        e.preventDefault();
        alert(`Invoice ${invoiceNo} Created Successfully!`);
        // In real system, this will redirect to /institution-admin/invoices
    };

    return (
        <div className="space-y-6 text-[#000000] font-sans antialiased pb-12">
            
            {/* Top Path / Action Row */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2 text-[12px] font-medium text-slate-400">
                        <Link href="/institution-admin/invoices" className="hover:text-indigo-600 transition-colors">Invoices</Link>
                        <span>&gt;</span>
                        <span className="text-slate-600 font-semibold">New Invoice</span>
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-1">New Invoice</h1>
                    <p className="text-[12px] font-medium text-slate-500 mt-0.5">Create a new invoice for tenant / organization.</p>
                </div>

                <Link
                    href="/institution-admin/invoices"
                    className="flex items-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-[#000000] rounded-lg px-4 py-2 text-[12px] font-semibold transition shadow-sm"
                >
                    <ArrowLeft className="w-4 h-4 text-slate-500" />
                    <span>Back to Invoices</span>
                </Link>
            </div>

            {/* Split Form Grid Framework */}
            <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 items-start">
                
                {/* Left Side: Detail Forms Area */}
                <div className="xl:col-span-3 space-y-6">
                    
                    {/* SECTION 1: Invoice Details */}
                    <div className="bg-white border border-slate-100 rounded-xl shadow-sm p-6 space-y-6">
                        <div>
                            <h3 className="text-[14px] font-bold text-indigo-700 tracking-tight mb-4 uppercase">1. Invoice Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                                
                                {/* Invoice Number */}
                                <div>
                                    <label className="block text-[12px] font-semibold text-slate-700 mb-1">Invoice Number <span className="text-rose-500">*</span></label>
                                    <input 
                                        type="text" 
                                        value={invoiceNo}
                                        onChange={(e) => setInvoiceNo(e.target.value)}
                                        className="w-full px-3.5 py-2 border border-slate-200 rounded-lg text-[12px] font-medium bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                    />
                                    <span className="text-[10px] text-slate-400 font-normal mt-0.5 block">Unique invoice number</span>
                                </div>

                                {/* Tenant / Organization */}
                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <label className="block text-[12px] font-semibold text-slate-700">Tenant / Organization <span className="text-rose-500">*</span></label>
                                        <button type="button" className="text-[11px] font-bold text-indigo-600 hover:underline">+ Add New Tenant</button>
                                    </div>
                                    <div className="relative">
                                        <select 
                                            value={tenant} 
                                            onChange={(e) => setTenant(e.target.value)}
                                            className="w-full pl-3.5 pr-10 py-2 border border-slate-200 rounded-lg text-[12px] font-medium bg-white appearance-none focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800"
                                        >
                                            <option value="Bright Future Institute">Bright Future Institute</option>
                                            <option value="Global Scholars Academy">Global Scholars Academy</option>
                                            <option value="Alpha Technical College">Alpha Technical College</option>
                                        </select>
                                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                    </div>
                                </div>

                                {/* Invoice Date */}
                                <div>
                                    <label className="block text-[12px] font-semibold text-slate-700 mb-1">Invoice Date <span className="text-rose-500">*</span></label>
                                    <div className="relative">
                                        <input 
                                            type="text" 
                                            value={invoiceDate}
                                            onChange={(e) => setInvoiceDate(e.target.value)}
                                            className="w-full pl-3.5 pr-10 py-2 border border-slate-200 rounded-lg text-[12px] font-medium bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                        />
                                        <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                    </div>
                                </div>

                                {/* Billing Address */}
                                <div className="md:row-span-2">
                                    <label className="block text-[12px] font-semibold text-slate-700 mb-1">Billing Address <span className="text-rose-500">*</span></label>
                                    <textarea 
                                        rows={5}
                                        value={billingAddress}
                                        onChange={(e) => setBillingAddress(e.target.value)}
                                        className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-[12px] font-medium bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none leading-relaxed"
                                    />
                                </div>

                                {/* Due Date */}
                                <div>
                                    <label className="block text-[12px] font-semibold text-slate-700 mb-1">Due Date <span className="text-rose-500">*</span></label>
                                    <div className="relative">
                                        <input 
                                            type="text" 
                                            value={dueDate}
                                            onChange={(e) => setDueDate(e.target.value)}
                                            className="w-full pl-3.5 pr-10 py-2 border border-slate-200 rounded-lg text-[12px] font-medium bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                        />
                                        <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                    </div>
                                    <span className="text-[10px] text-slate-400 font-normal mt-0.5 block">Payment due date</span>
                                </div>

                                {/* Currency */}
                                <div>
                                    <label className="block text-[12px] font-semibold text-slate-700 mb-1">Currency</label>
                                    <div className="relative">
                                        <select 
                                            value={currency} 
                                            onChange={(e) => setCurrency(e.target.value)}
                                            className="w-full pl-3.5 pr-10 py-2 border border-slate-200 rounded-lg text-[12px] font-medium bg-white appearance-none focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800"
                                        >
                                            <option value="INR - Indian Rupee (₹)">INR - Indian Rupee (₹)</option>
                                            <option value="USD - US Dollar ($)">USD - US Dollar ($)</option>
                                            <option value="EUR - Euro (€)">EUR - Euro (€)</option>
                                        </select>
                                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                    </div>
                                    <span className="text-[10px] text-slate-400 font-normal mt-0.5 block">Select invoice currency</span>
                                </div>

                            </div>
                        </div>
                    </div>

                    {/* SECTION 2: Invoice Items */}
                    <div className="bg-white border border-slate-100 rounded-xl shadow-sm p-6">
                        <h3 className="text-[14px] font-bold text-indigo-700 tracking-tight mb-4 uppercase">2. Invoice Items</h3>
                        
                        {/* Table Layout */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse min-w-[700px]">
                                <thead>
                                    <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                        <th className="py-2.5 pb-3">Item / Description</th>
                                        <th className="py-2.5 pb-3 w-20 text-center">Quantity</th>
                                        <th className="py-2.5 pb-3 w-32">Unit Price (₹)</th>
                                        <th className="py-2.5 pb-3 w-24">Tax (%)</th>
                                        <th className="py-2.5 pb-3 w-36">Amount (₹)</th>
                                        <th className="py-2.5 pb-3 w-16 text-center">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50 text-[12px]">
                                    {items.map((item, index) => (
                                        <tr key={item.id} className="align-top">
                                            
                                            {/* Item / Description Dropdown Input */}
                                            <td className="py-4 pr-4">
                                                <div className="relative">
                                                    <select 
                                                        value={item.description}
                                                        onChange={(e) => handleItemChange(item.id, "description", e.target.value)}
                                                        className="w-full pl-3 pr-8 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium bg-white appearance-none outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800"
                                                    >
                                                        {PREDEFINED_ITEMS.map((p, i) => (
                                                            <option key={i} value={p.name}>{p.name}</option>
                                                        ))}
                                                    </select>
                                                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                                                </div>
                                                <input 
                                                    type="text" 
                                                    value={item.subDescription}
                                                    onChange={(e) => handleItemChange(item.id, "subDescription", e.target.value)}
                                                    className="w-full mt-1.5 px-3 py-1 border border-slate-150 rounded-md text-[11px] font-normal text-slate-500 placeholder:text-slate-400 focus:outline-none"
                                                    placeholder="Enter description info"
                                                />
                                            </td>

                                            {/* Quantity input */}
                                            <td className="py-4 px-2 text-center">
                                                <input 
                                                    type="number" 
                                                    value={item.quantity}
                                                    min="1"
                                                    onChange={(e) => handleItemChange(item.id, "quantity", parseInt(e.target.value) || 1)}
                                                    className="w-16 px-2 py-1.5 border border-slate-200 rounded-lg text-[12px] font-semibold text-center outline-none focus:ring-1 focus:ring-indigo-500"
                                                />
                                            </td>

                                            {/* Unit Price input */}
                                            <td className="py-4 px-2">
                                                <input 
                                                    type="number" 
                                                    value={item.unitPrice}
                                                    onChange={(e) => handleItemChange(item.id, "unitPrice", parseFloat(e.target.value) || 0)}
                                                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-[12px] font-semibold text-slate-800 outline-none focus:ring-1 focus:ring-indigo-500"
                                                />
                                            </td>

                                            {/* Tax Dropdown input */}
                                            <td className="py-4 px-2">
                                                <div className="relative">
                                                    <select 
                                                        value={item.tax}
                                                        onChange={(e) => handleItemChange(item.id, "tax", parseInt(e.target.value) || 18)}
                                                        className="w-full pl-2.5 pr-7 py-1.5 border border-slate-200 rounded-lg text-[12px] font-semibold bg-white appearance-none outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800"
                                                    >
                                                        <option value="18">18</option>
                                                        <option value="12">12</option>
                                                        <option value="5">5</option>
                                                        <option value="0">0</option>
                                                    </select>
                                                    <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                                                </div>
                                            </td>

                                            {/* Amount display */}
                                            <td className="py-4 px-2 font-bold text-slate-800 flex items-center h-full pt-6">
                                                ₹{(item.quantity * item.unitPrice).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                            </td>

                                            {/* Delete action button */}
                                            <td className="py-4 text-center">
                                                <button 
                                                    type="button" 
                                                    onClick={() => handleDeleteItem(item.id)}
                                                    disabled={items.length <= 1}
                                                    className="p-2 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-colors disabled:opacity-40"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Add another item action button */}
                        <div className="pt-4 border-t border-slate-50">
                            <button 
                                type="button" 
                                onClick={handleAddItem}
                                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100/70 text-[12px] font-bold text-indigo-700 rounded-lg transition-colors"
                            >
                                <Plus className="w-3.5 h-3.5 text-indigo-700" />
                                <span>Add Another Item</span>
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        
                        {/* SECTION 3: Notes (Optional) */}
                        <div className="bg-white border border-slate-100 rounded-xl shadow-sm p-6 space-y-3">
                            <h3 className="text-[14px] font-bold text-indigo-700 tracking-tight uppercase">3. Notes (Optional)</h3>
                            <p className="text-[11px] font-medium text-slate-500 !mt-0.5">Add a note or terms for this invoice</p>
                            
                            <div className="relative">
                                <textarea 
                                    rows={4}
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    maxLength={500}
                                    placeholder="Enter additional terms or details..."
                                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-lg text-[12px] font-medium bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none leading-relaxed text-slate-800"
                                />
                                <span className="absolute right-3.5 bottom-3.5 text-[10px] text-slate-400 font-semibold">{notes.length}/500</span>
                            </div>
                        </div>

                        {/* SECTION 4: Payment Terms */}
                        <div className="bg-white border border-slate-100 rounded-xl shadow-sm p-6 space-y-3 flex flex-col justify-between">
                            <div>
                                <h3 className="text-[14px] font-bold text-indigo-700 tracking-tight uppercase">4. Payment Terms</h3>
                                <p className="text-[11px] font-medium text-slate-500 !mt-0.5">Select Payment Terms</p>
                                
                                <div className="relative mt-3">
                                    <select 
                                        value={paymentTerms} 
                                        onChange={(e) => setPaymentTerms(e.target.value)}
                                        className="w-full pl-3.5 pr-10 py-2 border border-slate-200 rounded-lg text-[12px] font-medium bg-white appearance-none focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800"
                                    >
                                        <option value="Net 14 Days">Net 14 Days</option>
                                        <option value="Net 30 Days">Net 30 Days</option>
                                        <option value="Due on Receipt">Due on Receipt</option>
                                    </select>
                                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                                </div>
                            </div>
                            <span className="text-[11px] text-slate-400 font-medium leading-relaxed block mt-3">
                                The payment is due within 14 days.
                            </span>
                        </div>

                    </div>
                </div>

                {/* Right Side: Invoice Summary Panel & Actions */}
                <div className="space-y-6">
                    
                    {/* Invoice Summary Card */}
                    <div className="bg-white border border-slate-100 rounded-xl shadow-sm p-5 space-y-4">
                        <h3 className="text-[14px] font-bold text-slate-900">Invoice Summary</h3>
                        
                        <div className="space-y-3 font-medium text-[12px] text-slate-600">
                            {/* Subtotal */}
                            <div className="flex justify-between items-center pb-2 border-b border-slate-50">
                                <span>Subtotal</span>
                                <span className="font-bold text-slate-900">
                                    ₹{subtotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                            </div>

                            {/* Discount Inputs & Value */}
                            <div className="flex justify-between items-center pb-2 border-b border-slate-50">
                                <div className="flex items-center gap-1">
                                    <span>Discount</span>
                                    <div className="flex items-center border border-slate-200 rounded-md bg-white overflow-hidden max-w-[80px]">
                                        <input 
                                            type="number"
                                            value={discountValue}
                                            onChange={(e) => setDiscountValue(Math.max(0, parseFloat(e.target.value) || 0))}
                                            className="w-10 px-1 py-0.5 text-center text-[11px] font-semibold outline-none"
                                        />
                                        <select 
                                            value={discountType}
                                            onChange={(e) => setDiscountType(e.target.value)}
                                            className="bg-slate-50 border-l border-slate-200 px-1 py-0.5 text-[10px] font-bold outline-none cursor-pointer text-slate-700"
                                        >
                                            <option value="%">%</option>
                                            <option value="₹">₹</option>
                                        </select>
                                    </div>
                                </div>
                                <span className="font-bold text-emerald-600">
                                    - ₹{discountAmount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                            </div>

                            {/* Taxable Amount */}
                            <div className="flex justify-between items-center pb-2 border-b border-slate-50">
                                <span>Taxable Amount</span>
                                <span className="font-bold text-slate-900">
                                    ₹{taxableAmount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                            </div>

                            {/* Tax (18%) */}
                            <div className="flex justify-between items-center pb-2 border-b border-slate-50">
                                <span>Tax (18%)</span>
                                <span className="font-bold text-slate-900">
                                    ₹{taxAmount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                            </div>

                            {/* Total Amount */}
                            <div className="flex justify-between items-center pt-2">
                                <span className="text-[13px] font-bold text-slate-900">Total Amount</span>
                                <span className="text-xl font-bold text-indigo-600">
                                    ₹{totalAmount.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </span>
                            </div>
                        </div>

                        {/* Amount In Words Section */}
                        <div className="bg-indigo-50/50 border border-indigo-50/50 rounded-xl p-3.5 space-y-1">
                            <div className="text-[11px] font-bold text-indigo-700 tracking-wide uppercase">Amount in Words</div>
                            <div className="text-[12px] font-semibold text-slate-700 leading-relaxed">
                                {numberToWords(totalAmount)}
                            </div>
                        </div>

                    </div>

                    {/* Additional Options */}
                    <div className="bg-white border border-slate-100 rounded-xl shadow-sm p-5 space-y-4">
                        <h3 className="text-[14px] font-bold text-slate-900">Additional Options</h3>
                        
                        <div className="space-y-4">
                            
                            {/* Checkbox: Send email */}
                            <div className="space-y-2">
                                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                                    <div className="relative flex items-center h-4 mt-0.5">
                                        <input 
                                            type="checkbox"
                                            checked={sendEmail}
                                            onChange={(e) => setSendEmail(e.target.checked)}
                                            className="rounded border-slate-300 accent-indigo-600 w-3.5 h-3.5 cursor-pointer"
                                        />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[12px] font-semibold text-slate-800">Send invoice email to the tenant</span>
                                    </div>
                                </label>
                                {sendEmail && (
                                    <input 
                                        type="email"
                                        value={emailAddress}
                                        onChange={(e) => setEmailAddress(e.target.value)}
                                        className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                                        placeholder="Enter email address"
                                    />
                                )}
                            </div>

                            {/* Checkbox: Payment link */}
                            <div className="space-y-1">
                                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                                    <div className="relative flex items-center h-4 mt-0.5">
                                        <input 
                                            type="checkbox"
                                            checked={addPaymentLink}
                                            onChange={(e) => setAddPaymentLink(e.target.checked)}
                                            className="rounded border-slate-300 accent-indigo-600 w-3.5 h-3.5 cursor-pointer"
                                        />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[12px] font-semibold text-slate-800">Add payment link to the invoice</span>
                                        <span className="text-[10px] text-slate-400 font-medium">Tenant will be able to pay online</span>
                                    </div>
                                </label>
                            </div>

                            {/* Checkbox: Recurring invoice */}
                            <div className="space-y-1">
                                <label className="flex items-start gap-2.5 cursor-pointer select-none">
                                    <div className="relative flex items-center h-4 mt-0.5">
                                        <input 
                                            type="checkbox"
                                            checked={isRecurring}
                                            onChange={(e) => setIsRecurring(e.target.checked)}
                                            className="rounded border-slate-300 accent-indigo-600 w-3.5 h-3.5 cursor-pointer"
                                        />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[12px] font-semibold text-slate-800">Make this a recurring invoice</span>
                                        <span className="text-[10px] text-slate-400 font-medium">Send this invoice automatically</span>
                                    </div>
                                </label>
                            </div>

                        </div>
                    </div>

                    {/* CTAs Action Buttons Stack */}
                    <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                            <Link 
                                href="/institution-admin/invoices"
                                className="border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 py-2.5 px-4 rounded-lg font-bold text-[12px] transition text-center shadow-sm"
                            >
                                Cancel
                            </Link>
                            <button 
                                type="button"
                                className="flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 px-4 rounded-lg font-bold text-[12px] transition shadow-sm"
                            >
                                <Eye className="w-4 h-4" />
                                <span>Preview Invoice</span>
                            </button>
                        </div>
                        
                        <button 
                            onClick={handleCreateInvoice}
                            className="w-full flex items-center justify-center gap-2 bg-indigo-700 hover:bg-indigo-800 text-white py-3 px-4 rounded-lg font-bold text-[12px] transition shadow-md"
                        >
                            <AlertCircle className="w-4 h-4" />
                            <div className="flex flex-col items-start leading-none text-left">
                                <span>Create Invoice</span>
                                <span className="text-[9px] font-medium text-indigo-200 mt-0.5">Save and send invoice</span>
                            </div>
                        </button>
                    </div>

                </div>

            </div>

        </div>
    );
}
