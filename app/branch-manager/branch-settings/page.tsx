"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Home,
  ChevronRight,
  Save,
  Building,
  UploadCloud,
  CheckCircle2,
  Clock,
  Share2,
  Globe,
  CreditCard,
  Sliders,
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  Phone,
  Mail,
  MapPin,
  Calendar,
  AlertTriangle,
  GraduationCap
} from "lucide-react";

export default function BranchSettingsPage() {
  // Toast Alert State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // 1. Branch Information States
  const [branchName, setBranchName] = useState("New Delhi Branch");
  const [branchCode, setBranchCode] = useState("NDL001");
  const [establishedDate, setEstablishedDate] = useState("2022-01-01");
  const [branchEmail, setBranchEmail] = useState("delhi@educrm.ai");
  const [currency, setCurrency] = useState("INR (₹)");
  const [timeZone, setTimeZone] = useState("(GMT+05:30) Asia/Kolkata");
  const [phone, setPhone] = useState("+91 98765 43210");
  const [altPhone, setAltPhone] = useState("+91 98765 43211");
  const [defaultLanguage, setDefaultLanguage] = useState("English");
  const [address, setAddress] = useState("16, Connaught Place, New Delhi - 110001");
  const [state, setState] = useState("Delhi");
  const [city, setCity] = useState("New Delhi");
  const [pincode, setPincode] = useState("110001");
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoName, setLogoName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Clean up Object URL
  useEffect(() => {
    return () => {
      if (logoPreview) {
        URL.revokeObjectURL(logoPreview);
      }
    };
  }, [logoPreview]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        triggerToast("Error: Logo size should be less than 2MB");
        return;
      }
      if (logoPreview) {
        URL.revokeObjectURL(logoPreview);
      }
      const url = URL.createObjectURL(file);
      setLogoPreview(url);
      setLogoName(file.name);
      triggerToast("Branch logo updated successfully!");
    }
  };

  // 2. Branch Preferences Toggles States
  const [autoAssignEnquiry, setAutoAssignEnquiry] = useState(true);
  const [enableFollowUp, setEnableFollowUp] = useState(true);
  const [enableSms, setEnableSms] = useState(true);
  const [enableEmail, setEnableEmail] = useState(true);
  const [enableWhatsapp, setEnableWhatsapp] = useState(true);
  const [showInPublicWebsite, setShowInPublicWebsite] = useState(true);
  const [enableOnlineAdmissions, setEnableOnlineAdmissions] = useState(true);
  const [enableFeeReminders, setEnableFeeReminders] = useState(true);

  // 3. Working Hours State
  const [workingHours, setWorkingHours] = useState([
    { day: "Monday", status: "Open", start: "09:00 AM", end: "06:00 PM" },
    { day: "Tuesday", status: "Open", start: "09:00 AM", end: "06:00 PM" },
    { day: "Wednesday", status: "Open", start: "09:00 AM", end: "06:00 PM" },
    { day: "Thursday", status: "Open", start: "09:00 AM", end: "06:00 PM" },
    { day: "Friday", status: "Open", start: "09:00 AM", end: "06:00 PM" },
    { day: "Saturday", status: "Open", start: "09:00 AM", end: "04:00 PM" },
    { day: "Sunday", status: "Closed", start: "09:00 AM", end: "06:00 PM" },
  ]);

  const [editingDay, setEditingDay] = useState<any | null>(null);

  // 4. Social Media Links States
  const [websiteLink, setWebsiteLink] = useState("https://www.educrm.ai/delhi");
  const [facebookLink, setFacebookLink] = useState("https://facebook.com/educrm.delhi");
  const [instagramLink, setInstagramLink] = useState("https://instagram.com/educrm.delhi");
  const [linkedinLink, setLinkedInLink] = useState("https://linkedin.com/company/educrm-delhi");
  const [youtubeLink, setYoutubeLink] = useState("https://youtube.com/@educrm-delhi");

  // 5. Bank Details States
  const [bankName, setBankName] = useState("HDFC Bank");
  const [accountNumber, setAccountNumber] = useState("50200012345678");
  const [ifscCode, setIfscCode] = useState("HDFC0001234");
  const [accountHolder, setAccountHolder] = useState("EduCRM AI New Delhi Branch");
  const [accountType, setAccountType] = useState("Current Account");
  const [bankBranch, setBankBranch] = useState("Connaught Place, New Delhi");

  // 6. Other Settings States
  const [leadSource, setLeadSource] = useState("Website");
  const [course, setCourse] = useState("Full Stack Development");
  const [batchTiming, setBatchTiming] = useState("Weekdays - Morning");
  const [counsellor, setCounsellor] = useState("Rahul Sharma");
  const [paymentMode, setPaymentMode] = useState("Online");
  const [maxStudents, setMaxStudents] = useState("30");

  // 7. Branch Managers States
  const [managers, setManagers] = useState([
    {
      id: "1",
      name: "Vikram Singh",
      email: "vikram.singh@educrm.ai",
      phone: "+91 98765 43210",
      designation: "Branch Manager",
      role: "Primary Manager",
      status: "Active",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"
    },
    {
      id: "2",
      name: "Anjali Sharma",
      email: "anjali.sharma@educrm.ai",
      phone: "+91 98765 43222",
      designation: "Academic Lead",
      role: "Co-Manager",
      status: "Active",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
    },
    {
      id: "3",
      name: "Rohan Gupta",
      email: "rohan.gupta@educrm.ai",
      phone: "+91 98765 43233",
      designation: "Admissions Head",
      role: "Manager",
      status: "Active",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150"
    }
  ]);

  const [isManagerModalOpen, setIsManagerModalOpen] = useState(false);
  const [editingManager, setEditingManager] = useState<any | null>(null);
  const [managerForm, setManagerForm] = useState({
    name: "",
    email: "",
    phone: "",
    designation: "",
    role: "Manager",
    status: "Active"
  });

  const [deletingManagerId, setDeletingManagerId] = useState<string | null>(null);

  // Time options for Working Hours Scheduler
  const timeOptions = [
    "06:00 AM", "06:30 AM", "07:00 AM", "07:30 AM", "08:00 AM", "08:30 AM",
    "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
    "12:00 PM", "12:30 PM", "01:00 PM", "01:30 PM", "02:00 PM", "02:30 PM",
    "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM", "05:00 PM", "05:30 PM",
    "06:00 PM", "06:30 PM", "07:00 PM", "07:30 PM", "08:00 PM", "08:30 PM",
    "09:00 PM", "09:30 PM", "10:00 PM"
  ];

  // Save changes action
  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    triggerToast("Success: All branch configurations saved successfully!");
  };

  // Working hours edit save
  const handleSaveHours = () => {
    if (!editingDay) return;
    setWorkingHours(
      workingHours.map((item) =>
        item.day === editingDay.day ? { ...item, status: editingDay.status, start: editingDay.start, end: editingDay.end } : item
      )
    );
    triggerToast(`Working hours updated for ${editingDay.day}!`);
    setEditingDay(null);
  };

  // Managers handlers
  const handleOpenAddManager = () => {
    setEditingManager(null);
    setManagerForm({
      name: "",
      email: "",
      phone: "",
      designation: "",
      role: "Manager",
      status: "Active"
    });
    setIsManagerModalOpen(true);
  };

  const handleOpenEditManager = (mgr: any) => {
    setEditingManager(mgr);
    setManagerForm({
      name: mgr.name,
      email: mgr.email,
      phone: mgr.phone,
      designation: mgr.designation,
      role: mgr.role,
      status: mgr.status
    });
    setIsManagerModalOpen(true);
  };

  const handleSaveManager = () => {
    if (!managerForm.name || !managerForm.email || !managerForm.phone || !managerForm.designation) {
      triggerToast("Error: Please fill all required manager fields!");
      return;
    }

    if (editingManager) {
      setManagers(
        managers.map((m) =>
          m.id === editingManager.id ? { ...m, ...managerForm } : m
        )
      );
      triggerToast("Manager details updated successfully!");
    } else {
      const newId = String(managers.length + 1);
      setManagers([
        ...managers,
        {
          id: newId,
          ...managerForm,
          avatar: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150`
        }
      ]);
      triggerToast("New Branch Manager added successfully!");
    }
    setIsManagerModalOpen(false);
  };

  const handleDeleteManager = () => {
    if (!deletingManagerId) return;
    setManagers(managers.filter((m) => m.id !== deletingManagerId));
    triggerToast("Manager removed successfully.");
    setDeletingManagerId(null);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#f8fafc] p-6 space-y-6 scrollbar-thin select-none relative text-slate-850">
      {/* Toast popup */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-slate-900 text-white text-xs py-2.5 px-4 rounded-xl shadow-lg animate-bounce print:hidden">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Breadcrumbs Navigation */}
      <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium print:hidden">
        <Home className="h-3.5 w-3.5 text-slate-400" />
        <ChevronRight className="h-3 w-3 text-slate-350" />
        <span className="hover:text-slate-700 cursor-pointer">Settings</span>
        <ChevronRight className="h-3 w-3 text-slate-350" />
        <span className="text-[#5c24ff] font-semibold">Branch Settings</span>
      </div>

      <form onSubmit={handleSaveAll} className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-3xs">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-50 text-[#5c24ff] p-2.5 rounded-xl border border-indigo-100 shadow-2xs flex items-center justify-center flex-shrink-0">
              <Building className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-indigo-950 font-sora tracking-tight leading-tight">Branch Settings</h2>
              <p className="text-xs text-slate-450 font-medium mt-0.5">Manage and configure branch details and preferences.</p>
            </div>
          </div>

          <button
            type="submit"
            className="flex items-center gap-2 px-4 py-2 bg-[#5c24ff] hover:bg-[#4d1bd6] text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer print:hidden"
          >
            <Save className="h-4 w-4" />
            <span>Save Changes</span>
          </button>
        </div>

        {/* Top Section Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Column 1 & 2: Branch Information Form */}
          <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200/60 shadow-3xs space-y-5">
            <div className="flex items-center gap-2 pb-1.5 border-b border-slate-100">
              <Building className="h-4 w-4 text-[#5c24ff]" />
              <h3 className="text-[13px] font-bold text-slate-800 tracking-tight font-sora">
                Branch Information
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-semibold text-slate-650">
              <div>
                <label className="block text-slate-500 mb-1">Branch Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="Enter branch name"
                  value={branchName}
                  onChange={(e) => setBranchName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-slate-50/40 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Branch Code <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="Enter branch code"
                  value={branchCode}
                  onChange={(e) => setBranchCode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-slate-50/40 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Established Date</label>
                <div className="relative flex items-center">
                  <input
                    type="date"
                    value={establishedDate}
                    onChange={(e) => setEstablishedDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-slate-50/40 focus:bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-semibold text-slate-650">
              <div>
                <label className="block text-slate-500 mb-1">Branch Email <span className="text-red-500">*</span></label>
                <input
                  type="email"
                  required
                  placeholder="Enter branch email"
                  value={branchEmail}
                  onChange={(e) => setBranchEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-slate-50/40 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Currency</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-white"
                >
                  <option>INR (₹)</option>
                  <option>USD ($)</option>
                  <option>GBP (£)</option>
                  <option>EUR (€)</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Time Zone</label>
                <select
                  value={timeZone}
                  onChange={(e) => setTimeZone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-450 bg-white text-[11px]"
                >
                  <option>(GMT+05:30) Asia/Kolkata</option>
                  <option>(GMT+00:00) UTC</option>
                  <option>(GMT-05:00) Eastern Time</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-semibold text-slate-650">
              <div>
                <label className="block text-slate-500 mb-1">Phone <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-slate-50/40 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Alternate Phone</label>
                <input
                  type="text"
                  value={altPhone}
                  onChange={(e) => setAltPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-slate-50/40 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Default Language</label>
                <select
                  value={defaultLanguage}
                  onChange={(e) => setDefaultLanguage(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-450 bg-white"
                >
                  <option>English</option>
                  <option>Hindi</option>
                  <option>Spanish</option>
                </select>
              </div>
            </div>

            {/* Address & Logo Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-semibold text-slate-650">
              <div className="md:col-span-2">
                <label className="block text-slate-500 mb-1">Address <span className="text-red-500">*</span></label>
                <textarea
                  required
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter complete branch address"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-slate-50/40 focus:bg-white resize-none"
                />
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Branch Logo</label>
                <div className="flex items-center gap-3 mt-1.5">
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="relative group w-14 h-14 rounded-xl border-2 border-dashed border-slate-200 hover:border-[#5c24ff] bg-slate-50 flex items-center justify-center cursor-pointer transition-all overflow-hidden"
                  >
                    {logoPreview ? (
                      <>
                        <img src={logoPreview} alt="Logo Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <UploadCloud className="h-4 w-4 text-white" />
                        </div>
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center">
                        <GraduationCap className="h-6 w-6 text-[#5c24ff]" />
                      </div>
                    )}
                  </div>

                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleLogoChange}
                    accept="image/*"
                    className="hidden"
                  />

                  <div className="space-y-0.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-55 text-[10.5px] font-bold text-slate-700 transition-all cursor-pointer"
                    >
                      Change Logo
                    </button>
                    <p className="text-[8.5px] text-slate-400 font-semibold leading-tight mt-0.5">JPG, PNG up to 2MB</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-semibold text-slate-650">
              <div>
                <label className="block text-slate-500 mb-1">State <span className="text-red-500">*</span></label>
                <select
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-white"
                >
                  <option>Delhi</option>
                  <option>Maharashtra</option>
                  <option>Karnataka</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 mb-1">City <span className="text-red-500">*</span></label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-455 bg-white"
                >
                  <option>New Delhi</option>
                  <option>Mumbai</option>
                  <option>Bengaluru</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Pincode <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="110001"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-slate-50/40 focus:bg-white"
                />
              </div>
            </div>
          </div>

          {/* Column 3: Branch Preferences */}
          <div className="bg-white p-5 rounded-xl border border-slate-200/60 shadow-3xs space-y-5 h-full">
            <div className="flex items-center gap-2 pb-1.5 border-b border-slate-100">
              <Sliders className="h-4 w-4 text-[#5c24ff]" />
              <h3 className="text-[13px] font-bold text-slate-800 tracking-tight font-sora">
                Branch Preferences
              </h3>
            </div>

            <div className="space-y-4 pt-1">
              {/* Toggle 1 */}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-[11px] font-bold text-slate-850">Auto-assign Enquiry</h4>
                  <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Automatically assign new enquiries to counsellors</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAutoAssignEnquiry(!autoAssignEnquiry);
                    triggerToast(`Auto-assign enquiry ${!autoAssignEnquiry ? "enabled" : "disabled"}`);
                  }}
                  className={`relative w-8 h-4 rounded-full transition-colors cursor-pointer flex-shrink-0 ${
                    autoAssignEnquiry ? "bg-[#5c24ff]" : "bg-slate-200"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                      autoAssignEnquiry ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* Toggle 2 */}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-[11px] font-bold text-slate-850">Enable Follow Up Reminders</h4>
                  <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Receive reminders for follow ups and tasks</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEnableFollowUp(!enableFollowUp);
                    triggerToast(`Follow-up reminders ${!enableFollowUp ? "enabled" : "disabled"}`);
                  }}
                  className={`relative w-8 h-4 rounded-full transition-colors cursor-pointer flex-shrink-0 ${
                    enableFollowUp ? "bg-[#5c24ff]" : "bg-slate-200"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                      enableFollowUp ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* Toggle 3 */}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-[11px] font-bold text-slate-850">Enable SMS Notifications</h4>
                  <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Send SMS notifications to students and staff</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEnableSms(!enableSms);
                    triggerToast(`SMS notifications ${!enableSms ? "enabled" : "disabled"}`);
                  }}
                  className={`relative w-8 h-4 rounded-full transition-colors cursor-pointer flex-shrink-0 ${
                    enableSms ? "bg-[#5c24ff]" : "bg-slate-200"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                      enableSms ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* Toggle 4 */}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-[11px] font-bold text-slate-850">Enable Email Notifications</h4>
                  <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Send email notifications to students and staff</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEnableEmail(!enableEmail);
                    triggerToast(`Email notifications ${!enableEmail ? "enabled" : "disabled"}`);
                  }}
                  className={`relative w-8 h-4 rounded-full transition-colors cursor-pointer flex-shrink-0 ${
                    enableEmail ? "bg-[#5c24ff]" : "bg-slate-200"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                      enableEmail ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* Toggle 5 */}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-[11px] font-bold text-slate-850">Enable WhatsApp Integration</h4>
                  <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Send WhatsApp messages to leads and students</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEnableWhatsapp(!enableWhatsapp);
                    triggerToast(`WhatsApp integration ${!enableWhatsapp ? "enabled" : "disabled"}`);
                  }}
                  className={`relative w-8 h-4 rounded-full transition-colors cursor-pointer flex-shrink-0 ${
                    enableWhatsapp ? "bg-[#5c24ff]" : "bg-slate-200"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                      enableWhatsapp ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* Toggle 6 */}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-[11px] font-bold text-slate-850">Show Branch in Public Website</h4>
                  <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Display this branch in the public website</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowInPublicWebsite(!showInPublicWebsite);
                    triggerToast(`Public website status ${!showInPublicWebsite ? "enabled" : "disabled"}`);
                  }}
                  className={`relative w-8 h-4 rounded-full transition-colors cursor-pointer flex-shrink-0 ${
                    showInPublicWebsite ? "bg-[#5c24ff]" : "bg-slate-200"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                      showInPublicWebsite ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* Toggle 7 */}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-[11px] font-bold text-slate-850">Enable Online Admissions</h4>
                  <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Allow students to apply online for this branch</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEnableOnlineAdmissions(!enableOnlineAdmissions);
                    triggerToast(`Online admissions ${!enableOnlineAdmissions ? "enabled" : "disabled"}`);
                  }}
                  className={`relative w-8 h-4 rounded-full transition-colors cursor-pointer flex-shrink-0 ${
                    enableOnlineAdmissions ? "bg-[#5c24ff]" : "bg-slate-200"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                      enableOnlineAdmissions ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* Toggle 8 */}
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-[11px] font-bold text-slate-850">Enable Fee Reminders</h4>
                  <p className="text-[9px] text-slate-400 font-semibold mt-0.5">Send automatic fee reminder notifications</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEnableFeeReminders(!enableFeeReminders);
                    triggerToast(`Fee reminders ${!enableFeeReminders ? "enabled" : "disabled"}`);
                  }}
                  className={`relative w-8 h-4 rounded-full transition-colors cursor-pointer flex-shrink-0 ${
                    enableFeeReminders ? "bg-[#5c24ff]" : "bg-slate-200"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 left-0.5 w-3 h-3 rounded-full bg-white transition-transform ${
                      enableFeeReminders ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Row Layout Grid: 4 Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {/* Card 1: Working Hours */}
          <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-3xs space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 pb-1.5 border-b border-slate-100">
                <Clock className="h-4 w-4 text-[#5c24ff]" />
                <h3 className="text-[12px] font-bold text-slate-855 tracking-tight font-sora">
                  Working Hours
                </h3>
              </div>

              <div className="space-y-2 pt-2.5">
                {workingHours.map((wh) => (
                  <div key={wh.day} className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-500 w-16">{wh.day}</span>
                    {wh.status === "Open" ? (
                      <span className="text-slate-650 text-[11px]">
                        {wh.start} - {wh.end}
                      </span>
                    ) : (
                      <span className="text-red-500 font-bold text-[11.5px] tracking-wide">Closed</span>
                    )}
                    <button
                      type="button"
                      onClick={() => setEditingDay({ ...wh })}
                      className="p-1 rounded bg-slate-50 hover:bg-indigo-50 border border-slate-100 text-slate-400 hover:text-[#5c24ff] cursor-pointer"
                    >
                      <Edit2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Card 2: Social Media Links */}
          <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-3xs space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 pb-1.5 border-b border-slate-100">
                <Share2 className="h-4 w-4 text-[#5c24ff]" />
                <h3 className="text-[12px] font-bold text-slate-855 tracking-tight font-sora">
                  Social Media Links
                </h3>
              </div>

              <div className="space-y-2.5 pt-2.5 text-xs font-semibold text-slate-650">
                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-0.5">Website</label>
                  <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50/40 focus-within:bg-white focus-within:border-indigo-400">
                    <Globe className="h-3.5 w-3.5 text-slate-400 ml-2" />
                    <input
                      type="text"
                      value={websiteLink}
                      onChange={(e) => setWebsiteLink(e.target.value)}
                      className="w-full px-2 py-1.5 focus:outline-none bg-transparent text-[11px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-0.5">Facebook</label>
                  <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50/40 focus-within:bg-white focus-within:border-indigo-400">
                    <Share2 className="h-3.5 w-3.5 text-slate-400 ml-2" />
                    <input
                      type="text"
                      value={facebookLink}
                      onChange={(e) => setFacebookLink(e.target.value)}
                      className="w-full px-2 py-1.5 focus:outline-none bg-transparent text-[11px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-0.5">Instagram</label>
                  <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50/40 focus-within:bg-white focus-within:border-indigo-400">
                    <Share2 className="h-3.5 w-3.5 text-slate-400 ml-2" />
                    <input
                      type="text"
                      value={instagramLink}
                      onChange={(e) => setInstagramLink(e.target.value)}
                      className="w-full px-2 py-1.5 focus:outline-none bg-transparent text-[11px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-0.5">LinkedIn</label>
                  <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50/40 focus-within:bg-white focus-within:border-indigo-400">
                    <Share2 className="h-3.5 w-3.5 text-slate-400 ml-2" />
                    <input
                      type="text"
                      value={linkedinLink}
                      onChange={(e) => setLinkedInLink(e.target.value)}
                      className="w-full px-2 py-1.5 focus:outline-none bg-transparent text-[11px]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-0.5">YouTube</label>
                  <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50/40 focus-within:bg-white focus-within:border-indigo-400">
                    <Share2 className="h-3.5 w-3.5 text-slate-400 ml-2" />
                    <input
                      type="text"
                      value={youtubeLink}
                      onChange={(e) => setYoutubeLink(e.target.value)}
                      className="w-full px-2 py-1.5 focus:outline-none bg-transparent text-[11px]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Bank Details */}
          <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-3xs space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 pb-1.5 border-b border-slate-100">
                <CreditCard className="h-4 w-4 text-[#5c24ff]" />
                <h3 className="text-[12px] font-bold text-slate-855 tracking-tight font-sora">
                  Bank Details
                </h3>
              </div>

              <div className="space-y-2 pt-2.5 text-xs font-semibold text-slate-650">
                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-0.5">Bank Name</label>
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50/40 focus:bg-white focus:border-indigo-400 focus:outline-none text-[11px]"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-0.5">Account Number</label>
                  <input
                    type="text"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    className="w-full px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50/40 focus:bg-white focus:border-indigo-400 focus:outline-none text-[11px]"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-0.5">IFSC Code</label>
                  <input
                    type="text"
                    value={ifscCode}
                    onChange={(e) => setIfscCode(e.target.value)}
                    className="w-full px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50/40 focus:bg-white focus:border-indigo-400 focus:outline-none text-[11px]"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-0.5">Account Holder Name</label>
                  <input
                    type="text"
                    value={accountHolder}
                    onChange={(e) => setAccountHolder(e.target.value)}
                    className="w-full px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50/40 focus:bg-white focus:border-indigo-400 focus:outline-none text-[11px]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-400 text-[10px] uppercase font-bold mb-0.5">Account Type</label>
                    <select
                      value={accountType}
                      onChange={(e) => setAccountType(e.target.value)}
                      className="w-full px-2 py-1 rounded-lg border border-slate-200 bg-white focus:border-indigo-400 focus:outline-none text-[11px]"
                    >
                      <option>Current Account</option>
                      <option>Savings Account</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 text-[10px] uppercase font-bold mb-0.5">Branch</label>
                    <input
                      type="text"
                      value={bankBranch}
                      onChange={(e) => setBankBranch(e.target.value)}
                      className="w-full px-2 py-1 rounded-lg border border-slate-200 bg-slate-50/40 focus:bg-white focus:border-indigo-400 focus:outline-none text-[11px]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Card 4: Other Settings */}
          <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-3xs space-y-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 pb-1.5 border-b border-slate-100">
                <Sliders className="h-4 w-4 text-[#5c24ff]" />
                <h3 className="text-[12px] font-bold text-slate-855 tracking-tight font-sora">
                  Other Settings
                </h3>
              </div>

              <div className="space-y-2 pt-2.5 text-xs font-semibold text-slate-650">
                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-0.5">Default Lead Source</label>
                  <select
                    value={leadSource}
                    onChange={(e) => setLeadSource(e.target.value)}
                    className="w-full px-2 py-1 rounded-lg border border-slate-200 bg-white focus:border-indigo-400 focus:outline-none text-[11px]"
                  >
                    <option>Website</option>
                    <option>Google Ads</option>
                    <option>Facebook Leads</option>
                    <option>Referral</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-0.5">Default Course</label>
                  <select
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    className="w-full px-2 py-1 rounded-lg border border-slate-200 bg-white focus:border-indigo-400 focus:outline-none text-[11px]"
                  >
                    <option>Full Stack Development</option>
                    <option>Data Science</option>
                    <option>UI/UX Design</option>
                    <option>Digital Marketing</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-slate-400 text-[9.5px] uppercase font-bold mb-0.5">Default Batch</label>
                    <select
                      value={batchTiming}
                      onChange={(e) => setBatchTiming(e.target.value)}
                      className="w-full px-1.5 py-1 rounded-lg border border-slate-200 bg-white focus:border-indigo-400 focus:outline-none text-[10.5px]"
                    >
                      <option>Weekdays - Morning</option>
                      <option>Weekdays - Evening</option>
                      <option>Weekends - Morning</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 text-[9.5px] uppercase font-bold mb-0.5">Default Counselor</label>
                    <select
                      value={counsellor}
                      onChange={(e) => setCounsellor(e.target.value)}
                      className="w-full px-1.5 py-1 rounded-lg border border-slate-200 bg-white focus:border-indigo-400 focus:outline-none text-[10.5px]"
                    >
                      <option>Rahul Sharma</option>
                      <option>Priya Verma</option>
                      <option>Ankit Singh</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-0.5">Default Payment Mode</label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className="w-full px-2 py-1 rounded-lg border border-slate-200 bg-white focus:border-indigo-400 focus:outline-none text-[11px]"
                  >
                    <option>Online</option>
                    <option>Cash</option>
                    <option>Cheque</option>
                    <option>Bank Transfer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 text-[10px] uppercase font-bold mb-0.5">Max Students in Batch</label>
                  <input
                    type="number"
                    value={maxStudents}
                    onChange={(e) => setMaxStudents(e.target.value)}
                    className="w-full px-2 py-1 rounded-lg border border-slate-200 bg-slate-50/40 focus:bg-white focus:border-indigo-400 focus:outline-none text-[11px]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Full Width Block: Branch Managers Table */}
        <div className="bg-white p-5 rounded-xl border border-slate-200/60 shadow-3xs space-y-4">
          <div className="flex items-center justify-between gap-4 pb-2 border-b border-slate-100 flex-wrap">
            <div>
              <h3 className="text-[13px] font-bold text-slate-800 tracking-tight font-sora">
                Branch Managers
              </h3>
              <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Manage branch managers and primary contacts.</p>
            </div>

            <button
              type="button"
              onClick={handleOpenAddManager}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#5c24ff] hover:bg-[#4d1bd6] text-white text-[10.5px] font-bold rounded-lg shadow-2xs transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Manager</span>
            </button>
          </div>

          <div className="overflow-x-auto border border-slate-100 rounded-xl text-slate-800">
            <table className="w-full text-left text-xs font-semibold text-slate-650">
              <thead>
                <tr className="bg-[#f8fafc] border-b border-slate-100 text-slate-500 font-bold text-[10.5px]">
                  <th className="p-3 font-bold">Name</th>
                  <th className="p-3 font-bold">Email</th>
                  <th className="p-3 font-bold">Phone</th>
                  <th className="p-3 font-bold">Designation</th>
                  <th className="p-3 font-bold">Role</th>
                  <th className="p-3 font-bold">Status</th>
                  <th className="p-3 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-855">
                {managers.map((mgr) => (
                  <tr key={mgr.id} className="hover:bg-slate-50/30">
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full overflow-hidden border border-indigo-100 bg-indigo-50 flex items-center justify-center font-bold text-indigo-700 font-sans flex-shrink-0">
                          <img src={mgr.avatar} alt={mgr.name} className="h-full w-full object-cover" />
                        </div>
                        <span className="font-extrabold text-slate-900 font-sora text-[12px]">{mgr.name}</span>
                      </div>
                    </td>
                    <td className="p-3 text-slate-600 font-semibold">{mgr.email}</td>
                    <td className="p-3 text-slate-600 font-semibold">{mgr.phone}</td>
                    <td className="p-3 text-slate-600 font-semibold">{mgr.designation}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 text-[9.5px] font-black rounded-lg border ${
                        mgr.role === "Primary Manager"
                          ? "bg-indigo-50 text-[#5c24ff] border-indigo-100"
                          : mgr.role === "Co-Manager"
                          ? "bg-purple-50 text-purple-600 border-purple-100"
                          : "bg-slate-100 text-slate-650 border-slate-200"
                      }`}>
                        {mgr.role}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 text-[9.5px] font-black rounded-lg border ${
                        mgr.status === "Active"
                          ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                          : "bg-red-50 text-red-500 border-red-100"
                      }`}>
                        {mgr.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEditManager(mgr)}
                          className="p-1.5 rounded bg-slate-50 hover:bg-indigo-50 border border-slate-100 text-slate-450 hover:text-[#5c24ff] cursor-pointer"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingManagerId(mgr.id)}
                          className="p-1.5 rounded bg-slate-55 hover:bg-red-55 border border-slate-100 text-slate-455 hover:text-red-500 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </form>

      {/* WORKING HOURS DIALOG MODAL */}
      {editingDay && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-250 p-6 w-[340px] shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-150 text-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 font-sora">Edit Working Hours</h3>
              <button
                onClick={() => setEditingDay(null)}
                className="p-1 hover:bg-slate-150 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs font-semibold text-slate-650">
              <div>
                <label className="block text-slate-500 mb-1">Day</label>
                <input
                  type="text"
                  disabled
                  value={editingDay.day}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-100 text-slate-450 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Status</label>
                <select
                  value={editingDay.status}
                  onChange={(e) => setEditingDay({ ...editingDay, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none"
                >
                  <option>Open</option>
                  <option>Closed</option>
                </select>
              </div>

              {editingDay.status === "Open" && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-500 mb-1">Start Time</label>
                    <select
                      value={editingDay.start}
                      onChange={(e) => setEditingDay({ ...editingDay, start: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none text-[11px]"
                    >
                      {timeOptions.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-500 mb-1">End Time</label>
                    <select
                      value={editingDay.end}
                      onChange={(e) => setEditingDay({ ...editingDay, end: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none text-[11px]"
                    >
                      {timeOptions.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2.5 pt-2 text-xs font-bold">
              <button
                onClick={() => setEditingDay(null)}
                className="flex-1 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-650 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveHours}
                className="flex-1 py-2 bg-[#5c24ff] hover:bg-[#4d1bd6] text-white rounded-xl transition-colors cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MANAGER DIALOG MODAL (ADD / EDIT) */}
      {isManagerModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-250 p-6 w-[400px] shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-150 text-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 font-sora">
                {editingManager ? "Edit Manager" : "Add Manager"}
              </h3>
              <button
                onClick={() => setIsManagerModalOpen(false)}
                className="p-1 hover:bg-slate-150 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5 text-xs font-semibold text-slate-650">
              <div>
                <label className="block text-slate-500 mb-1">Full Name <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  placeholder="Enter manager name"
                  value={managerForm.name}
                  onChange={(e) => setManagerForm({ ...managerForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-slate-50/40 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Email Address <span className="text-red-500">*</span></label>
                <input
                  type="email"
                  placeholder="Enter email address"
                  value={managerForm.email}
                  onChange={(e) => setManagerForm({ ...managerForm, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-slate-50/40 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Phone Number <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  placeholder="Enter phone number"
                  value={managerForm.phone}
                  onChange={(e) => setManagerForm({ ...managerForm, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-slate-50/40 focus:bg-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 mb-1">Designation <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    placeholder="Branch Manager"
                    value={managerForm.designation}
                    onChange={(e) => setManagerForm({ ...managerForm, designation: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-slate-50/40 focus:bg-white text-[11px]"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Role <span className="text-red-500">*</span></label>
                  <select
                    value={managerForm.role}
                    onChange={(e) => setManagerForm({ ...managerForm, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none text-[11px]"
                  >
                    <option>Primary Manager</option>
                    <option>Co-Manager</option>
                    <option>Manager</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-500 mb-1">Status</label>
                <select
                  value={managerForm.status}
                  onChange={(e) => setManagerForm({ ...managerForm, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none"
                >
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2.5 pt-2 text-xs font-bold">
              <button
                onClick={() => setIsManagerModalOpen(false)}
                className="flex-1 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-650 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveManager}
                className="flex-1 py-2 bg-[#5c24ff] hover:bg-[#4d1bd6] text-white rounded-xl transition-colors cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION DIALOG MODAL */}
      {deletingManagerId && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 animate-fade-in">
          <div className="bg-white rounded-2xl border border-slate-250 p-6 w-[340px] shadow-xl space-y-4 animate-in fade-in zoom-in-95 duration-150 text-slate-800">
            <div className="flex items-start gap-3">
              <div className="bg-red-50 text-red-500 p-2 rounded-lg border border-red-100 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-900 font-sora">Remove Manager</h3>
                <p className="text-[10.5px] text-slate-450 font-medium leading-normal">
                  Are you sure you want to remove this manager from the branch roster? This action is immediate.
                </p>
              </div>
            </div>

            <div className="flex gap-2.5 text-xs font-bold pt-1">
              <button
                onClick={() => setDeletingManagerId(null)}
                className="flex-1 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-650 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteManager}
                className="flex-1 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-colors cursor-pointer"
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
