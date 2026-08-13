'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Settings,
  Building2,
  Globe,
  SlidersHorizontal,
  HardDrive,
  Database,
  Palette,
  RotateCcw,
  Check,
  Info,
  Mail,
  Bell,
  Share2,
  Lock,
  CreditCard,
  Sliders,
  CheckCircle2,
  Save,
  Send,
  CloudLightning,
  ShieldCheck,
  RefreshCw,
  Plus,
  ChevronDown
} from 'lucide-react';

interface ToastState {
  show: boolean;
  message: string;
  type: 'success' | 'info';
}

export default function SystemSettingsPage() {
  const tabs = ["General", "Email", "Notifications", "Integrations", "Security", "Billing", "Advanced"];
  const [activeTab, setActiveTab] = useState("General");
  
  // Toast Notification State
  const [toast, setToast] = useState<ToastState>({ show: false, message: '', type: 'success' });

  const triggerToast = (message: string, type: 'success' | 'info' = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 3000);
  };

  // --- GENERAL TAB STATE ---
  // Platform Info
  const [platformName, setPlatformName] = useState("EduCRM AI");
  const [platformTagline, setPlatformTagline] = useState("Smart Education CRM");
  const [supportEmail, setSupportEmail] = useState("support@educrm.ai");
  const [supportPhoneCode, setSupportPhoneCode] = useState("+91");
  const [supportPhoneNum, setSupportPhoneNum] = useState("98765 43210");
  const [timezone, setTimezone] = useState("(UTC +05:30) Asia/Kolkata");
  const [dateFormat, setDateFormat] = useState("May 22, 2025");
  const [timeFormat, setTimeFormat] = useState("24 Hour");

  // Localization
  const [language, setLanguage] = useState("English");
  const [currency, setCurrency] = useState("INR (₹) - Indian Rupee");
  const [numberFormat, setNumberFormat] = useState("1,23,456.78");
  const [measurementUnit, setMeasurementUnit] = useState("Metric (kg, cm, km)");
  const [firstDayOfWeek, setFirstDayOfWeek] = useState("Monday");

  // System Preferences
  const [allowUserReg, setAllowUserReg] = useState(true);
  const [requireEmailVer, setRequireEmailVer] = useState(true);
  const [enable2FA, setEnable2FA] = useState(false);
  const [maintainAuditLogs, setMaintainAuditLogs] = useState(true);
  const [autoLogout, setAutoLogout] = useState("30 minutes");
  const [enableMaintenance, setEnableMaintenance] = useState(false);

  // File & Storage
  const [maxUploadSize, setMaxUploadSize] = useState("20 MB");
  const [allowedFileTypes, setAllowedFileTypes] = useState("jpg, png, pdf, doc, docx, xls, xlsx");
  const [storageProvider, setStorageProvider] = useState("Amazon S3");
  const [storageRegion, setStorageRegion] = useState("Asia Pacific (Mumbai)");
  const [publicAssetUrl, setPublicAssetUrl] = useState("https://cdn.educrm.ai");

  // Data & Performance
  const [backupFreq, setBackupFreq] = useState("Daily");
  const [retentionPeriod, setRetentionPeriod] = useState("365 days");
  const [cacheDuration, setCacheDuration] = useState("1 hour");
  const [paginationLimit, setPaginationLimit] = useState(20);
  const [backgroundRetries, setBackgroundRetries] = useState("3 attempts");

  // Appearance
  const [primaryColor, setPrimaryColor] = useState("#6366F1");
  const [secondaryColor, setSecondaryColor] = useState("#1E293B");
  const [sidebarStyle, setSidebarStyle] = useState("Light");
  const [compactMode, setCompactMode] = useState(false);
  const [showBreadcrumbs, setShowBreadcrumbs] = useState(true);

  // --- SMTP / EMAIL TAB STATE ---
  const [smtpHost, setSmtpHost] = useState("smtp.mailgun.org");
  const [smtpPort, setSmtpPort] = useState("587");
  const [smtpUser, setSmtpUser] = useState("postmaster@educrm.ai");
  const [smtpEnc, setSmtpEnc] = useState("STARTTLS");
  const [senderName, setSenderName] = useState("EduCRM System");
  const [senderEmail, setSenderEmail] = useState("noreply@educrm.ai");

  // --- SECURITY TAB STATE ---
  const [minPasswordLength, setMinPasswordLength] = useState(8);
  const [reqUppercase, setReqUppercase] = useState(true);
  const [reqNumbers, setReqNumbers] = useState(true);
  const [reqSpecialChars, setReqSpecialChars] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState("24 hours");

  // --- BILLING TAB STATE ---
  const [invoicePrefix, setInvoicePrefix] = useState("INV-");
  const [taxId, setTaxId] = useState("GSTIN-27AAACE1234F1Z5");
  const [stripeEnabled, setStripeEnabled] = useState(true);
  const [razorpayEnabled, setRazorpayEnabled] = useState(true);

  const handleSaveChanges = () => {
    triggerToast("Settings saved successfully!", "success");
  };

  const handleResetToDefaults = () => {
    if (confirm("Are you sure you want to reset settings to defaults? Any unsaved edits will be lost.")) {
      // General resets
      setPlatformName("EduCRM AI");
      setPlatformTagline("Smart Education CRM");
      setSupportEmail("support@educrm.ai");
      setSupportPhoneCode("+91");
      setSupportPhoneNum("98765 43210");
      setTimezone("(UTC +05:30) Asia/Kolkata");
      setDateFormat("May 22, 2025");
      setTimeFormat("24 Hour");
      setLanguage("English");
      setCurrency("INR (₹) - Indian Rupee");
      setNumberFormat("1,23,456.78");
      setMeasurementUnit("Metric (kg, cm, km)");
      setFirstDayOfWeek("Monday");
      setAllowUserReg(true);
      setRequireEmailVer(true);
      setEnable2FA(false);
      setMaintainAuditLogs(true);
      setAutoLogout("30 minutes");
      setEnableMaintenance(false);
      setMaxUploadSize("20 MB");
      setAllowedFileTypes("jpg, png, pdf, doc, docx, xls, xlsx");
      setStorageProvider("Amazon S3");
      setStorageRegion("Asia Pacific (Mumbai)");
      setPublicAssetUrl("https://cdn.educrm.ai");
      setBackupFreq("Daily");
      setRetentionPeriod("365 days");
      setCacheDuration("1 hour");
      setPaginationLimit(20);
      setBackgroundRetries("3 attempts");
      setPrimaryColor("#6366F1");
      setSecondaryColor("#1E293B");
      setSidebarStyle("Light");
      setCompactMode(false);
      setShowBreadcrumbs(true);

      triggerToast("Settings reset to defaults.", "info");
    }
  };

  // Custom Toggle Helper
  const RenderToggle = ({ label, subtext, checked, onChange }: { label: string, subtext?: string, checked: boolean, onChange: (v: boolean) => void }) => (
    <div className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
      <div className="min-w-0 pr-2">
        <span className="text-[10px] font-bold text-gray-800 block truncate">{label}</span>
        {subtext && <span className="text-[8px] text-gray-400 block leading-none mt-0.5">{subtext}</span>}
      </div>
      <label className="relative inline-flex items-center cursor-pointer select-none shrink-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only peer"
        />
        <div className="w-7 h-4.5 bg-gray-200 rounded-full peer peer-checked:after:translate-x-3 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-violet-600"></div>
      </label>
    </div>
  );

  return (
    <div className="settings-page flex-1 bg-slate-50 flex flex-col h-full overflow-hidden">
      
      {/* Toast Alert */}
      {toast.show && (
        <div className={`fixed bottom-4 right-4 z-50 flex items-center gap-2 text-white rounded-lg px-4 py-2.5 shadow-lg border transition-all duration-300 animate-slide-in text-xs font-semibold ${
          toast.type === 'success' ? 'bg-emerald-600 border-emerald-500' : 'bg-blue-600 border-blue-500'
        }`}>
          {toast.type === 'success' ? <Check className="h-4 w-4" /> : <Info className="h-4 w-4" />}
          {toast.message}
        </div>
      )}

      {/* Scrollable Viewport */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-3 space-y-3 max-w-[1360px] mx-auto w-full pb-8">
          
          {/* 1. HEADER SECTION */}
          <div className="flex items-center justify-between bg-white py-2 px-3 rounded-lg border border-gray-200 shadow-xs h-12">
            <div className="flex items-center gap-2 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600 border border-violet-100">
                <Settings className="h-4.5 w-4.5" strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm font-bold text-gray-900 leading-tight">Settings</h1>
                <p className="text-[10px] text-gray-400 leading-none mt-0.5 truncate">
                  Manage platform configuration and preferences.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleResetToDefaults}
                className="inline-flex items-center justify-center gap-1 h-7 rounded-md border border-gray-200 bg-white px-2.5 py-0 text-[10px] font-semibold text-gray-650 hover:bg-gray-50 hover:text-gray-900 transition shadow-xs cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 text-gray-450" />
                Reset to Defaults
              </button>
              <button
                type="button"
                onClick={handleSaveChanges}
                className="inline-flex items-center justify-center gap-1 h-7 rounded-md bg-[var(--color-primary)] px-2.5 py-0 text-[10px] font-semibold text-white hover:bg-[var(--color-primary-hover)] transition shadow-xs cursor-pointer border-0"
              >
                <Save className="h-3.5 w-3.5" strokeWidth={2.5} />
                Save Changes
              </button>
            </div>
          </div>

          {/* SYSTEM NAVIGATION BAR */}
          <div className="flex items-center gap-2 bg-indigo-50/50 p-1.5 rounded-lg border border-indigo-100/60 text-xs font-semibold overflow-x-auto">
            <Link href="/super-admin/system-settings" className="px-3 py-1 bg-white text-indigo-700 rounded-md shadow-xs border border-indigo-100 font-bold">
              System Settings
            </Link>
            <Link href="/super-admin/features" className="px-3 py-1 text-slate-600 hover:text-indigo-600 hover:bg-white/60 rounded-md transition font-medium">
              Features Flags
            </Link>
            <Link href="/super-admin/security" className="px-3 py-1 text-slate-600 hover:text-indigo-600 hover:bg-white/60 rounded-md transition font-medium">
              Security Config
            </Link>
            <Link href="/super-admin/system-logs" className="px-3 py-1 text-slate-600 hover:text-indigo-600 hover:bg-white/60 rounded-md transition font-medium">
              System Logs
            </Link>
          </div>

          {/* 2. TABS SECTION */}
          <div className="rounded-lg border border-gray-200 bg-white px-3 shadow-xs">
            <div className="flex items-center gap-4 h-9 text-[11px] font-bold text-gray-500 overflow-x-auto whitespace-nowrap scrollbar-hide">
              {tabs.map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-1 py-2 cursor-pointer transition border-b-2 h-full flex items-center -mb-[2px] ${
                      isActive
                        ? 'border-violet-600 text-violet-600 font-bold'
                        : 'border-transparent hover:text-gray-900 hover:border-gray-300'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. DYNAMIC CONTENT AREA */}
          {activeTab === "General" && (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              
              {/* --- COLUMN 1: PLATFORM INFO & FILE STORAGE --- */}
              <div className="flex flex-col gap-3">
                {/* A. Platform Information */}
                <section className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-650 border border-blue-100 shrink-0">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-[11px] font-bold text-gray-800">Platform Information</h2>
                      <p className="text-[8px] text-gray-400 leading-none mt-0.5">Update basic information about your platform.</p>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-[9px] text-gray-600">
                    <label className="block space-y-1">
                      <span className="font-semibold text-gray-700">Platform Name</span>
                      <input
                        type="text"
                        value={platformName}
                        onChange={(e) => setPlatformName(e.target.value)}
                        className="h-8 w-full rounded border border-gray-200 bg-white px-2.5 text-[10px] text-gray-800 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="font-semibold text-gray-700">Platform Tagline</span>
                      <input
                        type="text"
                        value={platformTagline}
                        onChange={(e) => setPlatformTagline(e.target.value)}
                        className="h-8 w-full rounded border border-gray-200 bg-white px-2.5 text-[10px] text-gray-800 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                      />
                    </label>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <label className="block space-y-1">
                        <span className="font-semibold text-gray-700">Support Email</span>
                        <input
                          type="email"
                          value={supportEmail}
                          onChange={(e) => setSupportEmail(e.target.value)}
                          className="h-8 w-full rounded border border-gray-200 bg-white px-2.5 text-[10px] text-gray-800 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                        />
                      </label>
                      
                      <div className="space-y-1">
                        <span className="font-semibold text-gray-700 block">Support Phone</span>
                        <div className="flex gap-1.5 h-8">
                          <div className="relative shrink-0 w-16">
                            <select
                              value={supportPhoneCode}
                              onChange={(e) => setSupportPhoneCode(e.target.value)}
                              className="appearance-none h-full w-full rounded border border-gray-200 bg-white pl-2 pr-5 text-[10px] font-semibold text-gray-700 outline-none focus:border-violet-500 cursor-pointer"
                            >
                              <option value="+91">🇮🇳 +91</option>
                              <option value="+1">🇺🇸 +1</option>
                              <option value="+44">🇬🇧 +44</option>
                            </select>
                            <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-2.5 w-2.5 text-gray-400" />
                          </div>
                          <input
                            type="text"
                            value={supportPhoneNum}
                            onChange={(e) => setSupportPhoneNum(e.target.value)}
                            className="h-full w-full min-w-0 rounded border border-gray-200 bg-white px-2 text-[10px] text-gray-800 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <div className="space-y-1">
                        <span className="font-semibold text-gray-700 block">Time Zone</span>
                        <div className="relative">
                          <select
                            value={timezone}
                            onChange={(e) => setTimezone(e.target.value)}
                            className="appearance-none h-8 w-full rounded border border-gray-200 bg-white pl-2 pr-6 text-[10px] text-gray-700 outline-none focus:border-violet-500 cursor-pointer"
                          >
                            <option value="(UTC +05:30) Asia/Kolkata">(UTC +05:30) Asia/Kolkata</option>
                            <option value="(UTC +00:00) UTC">(UTC +00:00) UTC</option>
                            <option value="(UTC -05:00) US/Eastern">(UTC -05:00) US/Eastern</option>
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="font-semibold text-gray-700 block">Date Format</span>
                        <div className="relative">
                          <select
                            value={dateFormat}
                            onChange={(e) => setDateFormat(e.target.value)}
                            className="appearance-none h-8 w-full rounded border border-gray-200 bg-white pl-2 pr-6 text-[10px] text-gray-700 outline-none focus:border-violet-500 cursor-pointer"
                          >
                            <option value="May 22, 2025">May 22, 2025 (MMM DD, YYYY)</option>
                            <option value="22/05/2025">22/05/2025 (DD/MM/YYYY)</option>
                            <option value="2025-05-22">2025-05-22 (YYYY-MM-DD)</option>
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="font-semibold text-gray-700 block">Time Format</span>
                      <div className="flex gap-3">
                        <label className="flex items-center gap-1.5 font-semibold text-gray-700 cursor-pointer">
                          <input
                            type="radio"
                            name="timeFormat"
                            checked={timeFormat === "12 Hour"}
                            onChange={() => setTimeFormat("12 Hour")}
                            className="text-violet-600 focus:ring-violet-500 cursor-pointer h-3.5 w-3.5"
                          />
                          12 Hour
                        </label>
                        <label className="flex items-center gap-1.5 font-semibold text-gray-700 cursor-pointer">
                          <input
                            type="radio"
                            name="timeFormat"
                            checked={timeFormat === "24 Hour"}
                            onChange={() => setTimeFormat("24 Hour")}
                            className="text-violet-600 focus:ring-violet-500 cursor-pointer h-3.5 w-3.5"
                          />
                          24 Hour
                        </label>
                      </div>
                    </div>
                  </div>
                </section>

                {/* B. File & Storage */}
                <section className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-650 border border-blue-100 shrink-0">
                      <HardDrive className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-[11px] font-bold text-gray-800">File & Storage</h2>
                      <p className="text-[8px] text-gray-400 leading-none mt-0.5">Manage file uploads and storage settings.</p>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-[9px] text-gray-600">
                    <div className="space-y-1">
                      <span className="font-semibold text-gray-700 block">Max File Upload Size</span>
                      <div className="relative">
                        <select
                          value={maxUploadSize}
                          onChange={(e) => setMaxUploadSize(e.target.value)}
                          className="appearance-none h-8 w-full rounded border border-gray-200 bg-white pl-2 pr-6 text-[10px] text-gray-700 outline-none focus:border-violet-500 cursor-pointer"
                        >
                          <option value="10 MB">10 MB</option>
                          <option value="20 MB">20 MB</option>
                          <option value="50 MB">50 MB</option>
                          <option value="100 MB">100 MB</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
                      </div>
                    </div>

                    <label className="block space-y-1">
                      <span className="font-semibold text-gray-700">Allowed File Types</span>
                      <input
                        type="text"
                        value={allowedFileTypes}
                        onChange={(e) => setAllowedFileTypes(e.target.value)}
                        className="h-8 w-full rounded border border-gray-200 bg-white px-2.5 text-[10px] text-gray-800 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                      />
                    </label>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <div className="space-y-1">
                        <span className="font-semibold text-gray-700 block">Storage Provider</span>
                        <div className="relative">
                          <select
                            value={storageProvider}
                            onChange={(e) => setStorageProvider(e.target.value)}
                            className="appearance-none h-8 w-full rounded border border-gray-200 bg-white pl-2 pr-6 text-[10px] text-gray-700 outline-none focus:border-violet-500 cursor-pointer"
                          >
                            <option value="Amazon S3">Amazon S3</option>
                            <option value="Google Cloud">Google Cloud</option>
                            <option value="Azure Blob">Microsoft Azure</option>
                            <option value="Local Disk">Local Disk</option>
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="font-semibold text-gray-700 block">Storage Region</span>
                        <div className="relative">
                          <select
                            value={storageRegion}
                            onChange={(e) => setStorageRegion(e.target.value)}
                            className="appearance-none h-8 w-full rounded border border-gray-200 bg-white pl-2 pr-6 text-[10px] text-gray-700 outline-none focus:border-violet-500 cursor-pointer"
                          >
                            <option value="Asia Pacific (Mumbai)">Asia Pacific (Mumbai)</option>
                            <option value="US East (N. Virginia)">US East (N. Virginia)</option>
                            <option value="EU (Frankfurt)">EU (Frankfurt)</option>
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
                        </div>
                      </div>
                    </div>

                    <label className="block space-y-1">
                      <span className="font-semibold text-gray-700">Public Asset URL</span>
                      <input
                        type="url"
                        value={publicAssetUrl}
                        onChange={(e) => setPublicAssetUrl(e.target.value)}
                        className="h-8 w-full rounded border border-gray-200 bg-white px-2.5 text-[10px] text-gray-800 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                      />
                    </label>
                  </div>
                </section>
              </div>

              {/* --- COLUMN 2: LOCALIZATION & DATA PERFORMANCE --- */}
              <div className="flex flex-col gap-3">
                {/* C. Localization */}
                <section className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-650 border border-blue-100 shrink-0">
                      <Globe className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-[11px] font-bold text-gray-800">Localization</h2>
                      <p className="text-[8px] text-gray-400 leading-none mt-0.5">Configure language and regional preferences.</p>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-[9px] text-gray-600">
                    <div className="space-y-1">
                      <span className="font-semibold text-gray-700 block">Default Language</span>
                      <div className="relative">
                        <select
                          value={language}
                          onChange={(e) => setLanguage(e.target.value)}
                          className="appearance-none h-8 w-full rounded border border-gray-200 bg-white pl-2 pr-6 text-[10px] text-gray-700 outline-none focus:border-violet-500 cursor-pointer"
                        >
                          <option value="English">English</option>
                          <option value="Spanish">Spanish (Español)</option>
                          <option value="Hindi">Hindi (हिन्दी)</option>
                          <option value="French">French (Français)</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="font-semibold text-gray-700 block">Currency</span>
                      <div className="relative">
                        <select
                          value={currency}
                          onChange={(e) => setCurrency(e.target.value)}
                          className="appearance-none h-8 w-full rounded border border-gray-200 bg-white pl-2 pr-6 text-[10px] text-gray-700 outline-none focus:border-violet-500 cursor-pointer"
                        >
                          <option value="INR (₹) - Indian Rupee">INR (₹) - Indian Rupee</option>
                          <option value="USD ($) - US Dollar">USD ($) - US Dollar</option>
                          <option value="EUR (€) - Euro">EUR (€) - Euro</option>
                          <option value="GBP (£) - British Pound">GBP (£) - British Pound</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="font-semibold text-gray-700 block">Number Format</span>
                      <div className="relative">
                        <select
                          value={numberFormat}
                          onChange={(e) => setNumberFormat(e.target.value)}
                          className="appearance-none h-8 w-full rounded border border-gray-200 bg-white pl-2 pr-6 text-[10px] text-gray-700 outline-none focus:border-violet-500 cursor-pointer"
                        >
                          <option value="1,23,456.78">1,23,456.78 (Indian System)</option>
                          <option value="123,456.78">123,456.78 (International System)</option>
                          <option value="123.456,78">123.456,78 (European System)</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="font-semibold text-gray-700 block">Measurement Unit</span>
                      <div className="relative">
                        <select
                          value={measurementUnit}
                          onChange={(e) => setMeasurementUnit(e.target.value)}
                          className="appearance-none h-8 w-full rounded border border-gray-200 bg-white pl-2 pr-6 text-[10px] text-gray-700 outline-none focus:border-violet-500 cursor-pointer"
                        >
                          <option value="Metric (kg, cm, km)">Metric (kg, cm, km)</option>
                          <option value="Imperial (lb, in, mi)">Imperial (lb, in, mi)</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="font-semibold text-gray-700 block">First Day of Week</span>
                      <div className="relative">
                        <select
                          value={firstDayOfWeek}
                          onChange={(e) => setFirstDayOfWeek(e.target.value)}
                          className="appearance-none h-8 w-full rounded border border-gray-200 bg-white pl-2 pr-6 text-[10px] text-gray-700 outline-none focus:border-violet-500 cursor-pointer"
                        >
                          <option value="Monday">Monday</option>
                          <option value="Sunday">Sunday</option>
                          <option value="Saturday">Saturday</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
                      </div>
                    </div>
                  </div>
                </section>

                {/* D. Data & Performance */}
                <section className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-650 border border-blue-100 shrink-0">
                      <Database className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-[11px] font-bold text-gray-800">Data & Performance</h2>
                      <p className="text-[8px] text-gray-400 leading-none mt-0.5">Optimize performance and data management.</p>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-[9px] text-gray-600">
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <div className="space-y-1">
                        <span className="font-semibold text-gray-700 block">Data Backup</span>
                        <div className="relative">
                          <select
                            value={backupFreq}
                            onChange={(e) => setBackupFreq(e.target.value)}
                            className="appearance-none h-8 w-full rounded border border-gray-200 bg-white pl-2 pr-6 text-[10px] text-gray-700 outline-none focus:border-violet-500 cursor-pointer"
                          >
                            <option value="Daily">Daily</option>
                            <option value="Weekly">Weekly</option>
                            <option value="Monthly">Monthly</option>
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="font-semibold text-gray-700 block">Data Retention</span>
                        <div className="relative">
                          <select
                            value={retentionPeriod}
                            onChange={(e) => setRetentionPeriod(e.target.value)}
                            className="appearance-none h-8 w-full rounded border border-gray-200 bg-white pl-2 pr-6 text-[10px] text-gray-700 outline-none focus:border-violet-500 cursor-pointer"
                          >
                            <option value="90 days">90 days</option>
                            <option value="180 days">180 days</option>
                            <option value="365 days">365 days</option>
                            <option value="730 days">730 days</option>
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <div className="space-y-1">
                        <span className="font-semibold text-gray-700 block">Cache Duration</span>
                        <div className="relative">
                          <select
                            value={cacheDuration}
                            onChange={(e) => setCacheDuration(e.target.value)}
                            className="appearance-none h-8 w-full rounded border border-gray-200 bg-white pl-2 pr-6 text-[10px] text-gray-700 outline-none focus:border-violet-500 cursor-pointer"
                          >
                            <option value="15 minutes">15 minutes</option>
                            <option value="1 hour">1 hour</option>
                            <option value="4 hours">4 hours</option>
                            <option value="24 hours">24 hours</option>
                          </select>
                          <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="font-semibold text-gray-700 block">Pagination Limit</span>
                        <div className="flex items-center gap-1.5 h-8">
                          <input
                            type="number"
                            value={paginationLimit}
                            onChange={(e) => setPaginationLimit(Number(e.target.value))}
                            className="h-full w-14 rounded border border-gray-200 bg-white px-2 text-[10px] text-gray-800 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                          />
                          <span className="text-[8px] text-gray-400 font-bold shrink-0">Records per page</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="font-semibold text-gray-700 block">Background Job Retry</span>
                      <div className="relative">
                        <select
                          value={backgroundRetries}
                          onChange={(e) => setBackgroundRetries(e.target.value)}
                          className="appearance-none h-8 w-full rounded border border-gray-200 bg-white pl-2 pr-6 text-[10px] text-gray-700 outline-none focus:border-violet-500 cursor-pointer"
                        >
                          <option value="1 attempt">1 attempt</option>
                          <option value="3 attempts">3 attempts</option>
                          <option value="5 attempts">5 attempts</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
                      </div>
                    </div>
                  </div>
                </section>
              </div>

              {/* --- COLUMN 3: SYSTEM PREFERENCES & APPEARANCE --- */}
              <div className="flex flex-col gap-3">
                {/* E. System Preferences */}
                <section className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-650 border border-blue-100 shrink-0">
                      <SlidersHorizontal className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-[11px] font-bold text-gray-800">System Preferences</h2>
                      <p className="text-[8px] text-gray-400 leading-none mt-0.5">Configure general system behavior.</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <RenderToggle
                      label="Allow User Registration"
                      subtext="Allow new users to register on the platform"
                      checked={allowUserReg}
                      onChange={setAllowUserReg}
                    />

                    <RenderToggle
                      label="Require Email Verification"
                      subtext="Require email verification for new users"
                      checked={requireEmailVer}
                      onChange={setRequireEmailVer}
                    />

                    <RenderToggle
                      label="Enable Two-Factor Authentication"
                      subtext="Require 2FA for admin users"
                      checked={enable2FA}
                      onChange={setEnable2FA}
                    />

                    <RenderToggle
                      label="Maintain Audit Logs"
                      subtext="Track and log important user actions"
                      checked={maintainAuditLogs}
                      onChange={setMaintainAuditLogs}
                    />

                    <div className="flex items-center justify-between py-1.5 border-b border-gray-50">
                      <div>
                        <span className="text-[10px] font-bold text-gray-800 block">Auto Logout</span>
                        <span className="text-[8px] text-gray-400 block leading-none mt-0.5">Automatically logout inactive users</span>
                      </div>
                      <div className="relative shrink-0 w-24">
                        <select
                          value={autoLogout}
                          onChange={(e) => setAutoLogout(e.target.value)}
                          className="appearance-none h-7 w-full rounded border border-gray-200 bg-white pl-2 pr-6 py-0.5 text-[9px] font-semibold text-gray-700 outline-none focus:border-violet-500 cursor-pointer"
                        >
                          <option value="15 minutes">15 minutes</option>
                          <option value="30 minutes">30 minutes</option>
                          <option value="60 minutes">60 minutes</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-2.5 w-2.5 text-gray-400" />
                      </div>
                    </div>

                    <RenderToggle
                      label="Enable Maintenance Mode"
                      subtext="Put platform in maintenance mode"
                      checked={enableMaintenance}
                      onChange={setEnableMaintenance}
                    />
                  </div>
                </section>

                {/* F. Appearance */}
                <section className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-650 border border-blue-100 shrink-0">
                      <Palette className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-[11px] font-bold text-gray-800">Appearance</h2>
                      <p className="text-[8px] text-gray-400 leading-none mt-0.5">Customize the look and feel of the platform.</p>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-[9px] text-gray-600">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="space-y-1">
                        <span className="font-semibold text-gray-700 block">Primary Color</span>
                        <div className="flex items-center gap-1.5 h-8 rounded border border-gray-200 bg-white px-1.5">
                          <input
                            type="color"
                            value={primaryColor}
                            onChange={(e) => setPrimaryColor(e.target.value)}
                            className="h-5 w-5 rounded border-0 cursor-pointer p-0 shrink-0"
                          />
                          <input
                            type="text"
                            value={primaryColor}
                            onChange={(e) => setPrimaryColor(e.target.value)}
                            className="w-full text-[9px] text-gray-800 outline-none border-0 p-0 font-mono"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="font-semibold text-gray-700 block">Secondary Color</span>
                        <div className="flex items-center gap-1.5 h-8 rounded border border-gray-200 bg-white px-1.5">
                          <input
                            type="color"
                            value={secondaryColor}
                            onChange={(e) => setSecondaryColor(e.target.value)}
                            className="h-5 w-5 rounded border-0 cursor-pointer p-0 shrink-0"
                          />
                          <input
                            type="text"
                            value={secondaryColor}
                            onChange={(e) => setSecondaryColor(e.target.value)}
                            className="w-full text-[9px] text-gray-800 outline-none border-0 p-0 font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <span className="font-semibold text-gray-700 block">Sidebar Style</span>
                      <div className="flex gap-3">
                        <label className="flex items-center gap-1.5 font-semibold text-gray-700 cursor-pointer">
                          <input
                            type="radio"
                            name="sidebarStyle"
                            checked={sidebarStyle === "Light"}
                            onChange={() => setSidebarStyle("Light")}
                            className="text-violet-600 focus:ring-violet-500 cursor-pointer h-3.5 w-3.5"
                          />
                          Light
                        </label>
                        <label className="flex items-center gap-1.5 font-semibold text-gray-700 cursor-pointer">
                          <input
                            type="radio"
                            name="sidebarStyle"
                            checked={sidebarStyle === "Dark"}
                            onChange={() => setSidebarStyle("Dark")}
                            className="text-violet-600 focus:ring-violet-500 cursor-pointer h-3.5 w-3.5"
                          />
                          Dark
                        </label>
                      </div>
                    </div>

                    <div className="space-y-1 pt-1">
                      <RenderToggle
                        label="Compact Mode"
                        subtext="Reduce spacing and padding"
                        checked={compactMode}
                        onChange={setCompactMode}
                      />

                      <RenderToggle
                        label="Show Breadcrumbs"
                        subtext="Show navigation breadcrumbs"
                        checked={showBreadcrumbs}
                        onChange={setShowBreadcrumbs}
                      />
                    </div>
                  </div>
                </section>
              </div>

            </div>
          )}

          {/* EMAIL TAB CONTENT */}
          {activeTab === "Email" && (
            <div className="grid gap-3 md:grid-cols-2">
              <section className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-650 border border-blue-100 shrink-0">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[11px] font-bold text-gray-800">SMTP Configuration</h2>
                    <p className="text-[8px] text-gray-400 leading-none mt-0.5">Configure host details for outbound SMTP mail server.</p>
                  </div>
                </div>

                <div className="space-y-2.5 text-[9px] text-gray-600">
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    <label className="block space-y-1 sm:col-span-2">
                      <span className="font-semibold text-gray-700">SMTP Host Server</span>
                      <input
                        type="text"
                        value={smtpHost}
                        onChange={(e) => setSmtpHost(e.target.value)}
                        className="h-8 w-full rounded border border-gray-200 bg-white px-2.5 text-[10px] text-gray-800 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold text-gray-700">SMTP Port</span>
                      <input
                        type="text"
                        value={smtpPort}
                        onChange={(e) => setSmtpPort(e.target.value)}
                        className="h-8 w-full rounded border border-gray-200 bg-white px-2.5 text-[10px] text-gray-800 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                      />
                    </label>
                  </div>

                  <label className="block space-y-1">
                    <span className="font-semibold text-gray-700">SMTP Username</span>
                    <input
                      type="text"
                      value={smtpUser}
                      onChange={(e) => setSmtpUser(e.target.value)}
                      className="h-8 w-full rounded border border-gray-200 bg-white px-2.5 text-[10px] text-gray-800 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="font-semibold text-gray-700">SMTP Password</span>
                    <input
                      type="password"
                      defaultValue="••••••••••••••••••••"
                      className="h-8 w-full rounded border border-gray-200 bg-white px-2.5 text-[10px] text-gray-800 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                    />
                  </label>

                  <div className="space-y-1">
                    <span className="font-semibold text-gray-700 block">Encryption Type</span>
                    <div className="relative">
                      <select
                        value={smtpEnc}
                        onChange={(e) => setSmtpEnc(e.target.value)}
                        className="appearance-none h-8 w-full rounded border border-gray-200 bg-white pl-2 pr-6 text-[10px] text-gray-700 outline-none focus:border-violet-500 cursor-pointer"
                      >
                        <option value="STARTTLS">STARTTLS (Port 587)</option>
                        <option value="SSL/TLS">SSL / TLS (Port 465)</option>
                        <option value="None">None (Unencrypted, Port 25)</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => triggerToast("Test email sent to super-admin account!", "info")}
                    className="inline-flex items-center justify-center gap-1.5 h-8 rounded border border-violet-200 text-violet-750 font-bold bg-violet-50/50 hover:bg-violet-50 px-3 cursor-pointer text-[10px]"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send Test Connection Email
                  </button>
                </div>
              </section>

              <section className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-650 border border-blue-100 shrink-0">
                    <Settings className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[11px] font-bold text-gray-800">Sender Identities</h2>
                    <p className="text-[8px] text-gray-400 leading-none mt-0.5">Customize global outgoing sender display names.</p>
                  </div>
                </div>

                <div className="space-y-2.5 text-[9px] text-gray-600">
                  <label className="block space-y-1">
                    <span className="font-semibold text-gray-700">Default Sender Name</span>
                    <input
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      className="h-8 w-full rounded border border-gray-200 bg-white px-2.5 text-[10px] text-gray-800 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="font-semibold text-gray-700">Default Sender Email</span>
                    <input
                      type="email"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      className="h-8 w-full rounded border border-gray-200 bg-white px-2.5 text-[10px] text-gray-800 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                    />
                  </label>

                  <div className="bg-amber-50 border border-amber-100 rounded-lg p-2.5 text-amber-700 flex items-start gap-2">
                    <Info className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block">DKIM / SPF Verified Status</span>
                      <p className="mt-0.5 leading-normal">
                        Your sender domain <code>educrm.ai</code> is fully authenticated. Deliverability settings are working optimally.
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* NOTIFICATIONS TAB CONTENT */}
          {activeTab === "Notifications" && (
            <div className="grid gap-3 md:grid-cols-2">
              <section className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-650 border border-blue-100 shrink-0">
                    <Bell className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[11px] font-bold text-gray-800">Notification Channels</h2>
                    <p className="text-[8px] text-gray-400 leading-none mt-0.5">Toggle global system broadcast channels.</p>
                  </div>
                </div>

                <div className="space-y-1">
                  <RenderToggle label="System Push Alerts" subtext="In-app browser push banners" checked={true} onChange={() => {}} />
                  <RenderToggle label="Outbound SMS Notices" subtext="Send dynamic text alerts to students/parents" checked={true} onChange={() => {}} />
                  <RenderToggle label="Email Summaries" subtext="Automated digest emails" checked={false} onChange={() => {}} />
                  <RenderToggle label="Slack Integrations" subtext="Send error notifications to developer logs" checked={true} onChange={() => {}} />
                </div>
              </section>

              <section className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-650 border border-blue-100 shrink-0">
                    <CloudLightning className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[11px] font-bold text-gray-800">SMS Gateway Configuration</h2>
                    <p className="text-[8px] text-gray-400 leading-none mt-0.5">Wired SMS gateway providers credentials.</p>
                  </div>
                </div>

                <div className="space-y-2.5 text-[9px] text-gray-600">
                  <div className="space-y-1">
                    <span className="font-semibold text-gray-700 block">SMS Gateway Provider</span>
                    <div className="relative">
                      <select className="appearance-none h-8 w-full rounded border border-gray-200 bg-white pl-2 pr-6 text-[10px] text-gray-700 outline-none focus:border-violet-500 cursor-pointer">
                        <option>Twilio SMS Gateway</option>
                        <option>MessageBird</option>
                        <option>Plivo</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
                    </div>
                  </div>

                  <label className="block space-y-1">
                    <span className="font-semibold text-gray-700">Account SID</span>
                    <input
                      type="text"
                      defaultValue="AC739281a8b1937cead9e3381a82f3ef8a"
                      className="h-8 w-full rounded border border-gray-200 bg-white px-2.5 text-[10px] text-gray-800 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 font-mono"
                    />
                  </label>

                  <label className="block space-y-1">
                    <span className="font-semibold text-gray-700">Auth Token</span>
                    <input
                      type="password"
                      defaultValue="••••••••••••••••••••••••••••••••"
                      className="h-8 w-full rounded border border-gray-200 bg-white px-2.5 text-[10px] text-gray-800 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                    />
                  </label>
                </div>
              </section>
            </div>
          )}

          {/* INTEGRATIONS TAB CONTENT */}
          {activeTab === "Integrations" && (
            <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
              {[
                { name: "Google Calendar", desc: "Sync class schedules and exams to student Google calendars.", status: "Connected", icon: Globe, color: "text-blue-500" },
                { name: "Zoom Meetings", desc: "Automate Zoom link generation for virtual classrooms.", status: "Connected", icon: Share2, color: "text-sky-500" },
                { name: "Stripe", desc: "Collect subscription fees and recurring parent payments.", status: "Connected", icon: CreditCard, color: "text-indigo-500" },
                { name: "Razorpay", desc: "Local Indian payment gateway integration.", status: "Connected", icon: CreditCard, color: "text-teal-500" },
                { name: "Twilio", desc: "Outbound SMS notifications and lead voice dialer.", status: "Connected", icon: CloudLightning, color: "text-red-500" },
                { name: "Slack Developer", desc: "Post audit errors and backend failures directly to a channel.", status: "Disconnected", icon: Sliders, color: "text-amber-500" }
              ].map((item, idx) => (
                <div key={idx} className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm space-y-2.5 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <item.icon className={`h-4.5 w-4.5 ${item.color}`} />
                        <h3 className="text-[10px] font-bold text-gray-800">{item.name}</h3>
                      </div>
                      <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full ${
                        item.status === 'Connected' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-gray-100 text-gray-500 border border-gray-200'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                    <p className="text-[9px] text-gray-400 leading-normal">{item.desc}</p>
                  </div>

                  <div className="flex gap-1.5 mt-1 border-t border-gray-50 pt-2">
                    <button
                      type="button"
                      onClick={() => triggerToast(`${item.name} connection test: OK`)}
                      className="text-[9px] font-bold text-gray-500 hover:text-gray-900 px-2 py-1 rounded border border-gray-200 bg-white hover:bg-gray-50 cursor-pointer flex-1"
                    >
                      Test
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerToast(`${item.name} settings loaded`)}
                      className="text-[9px] font-bold text-violet-700 hover:text-violet-900 px-2 py-1 rounded border border-violet-100 bg-violet-50/50 hover:bg-violet-50 cursor-pointer flex-1"
                    >
                      Configure
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* SECURITY TAB CONTENT */}
          {activeTab === "Security" && (
            <div className="grid gap-3 md:grid-cols-2">
              <section className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-650 border border-blue-100 shrink-0">
                    <Lock className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[11px] font-bold text-gray-800">Password Policy</h2>
                    <p className="text-[8px] text-gray-400 leading-none mt-0.5">Control system password requirements for users.</p>
                  </div>
                </div>

                <div className="space-y-2.5 text-[9px] text-gray-600">
                  <div className="space-y-1">
                    <span className="font-semibold text-gray-700 block">Minimum Password Length</span>
                    <div className="relative">
                      <select
                        value={minPasswordLength}
                        onChange={(e) => setMinPasswordLength(Number(e.target.value))}
                        className="appearance-none h-8 w-full rounded border border-gray-200 bg-white pl-2 pr-6 text-[10px] text-gray-700 outline-none focus:border-violet-500 cursor-pointer"
                      >
                        <option value={6}>6 characters</option>
                        <option value={8}>8 characters</option>
                        <option value={10}>10 characters</option>
                        <option value={12}>12 characters</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
                    </div>
                  </div>

                  <div className="space-y-1 pt-1">
                    <RenderToggle label="Require Uppercase Letter" checked={reqUppercase} onChange={setReqUppercase} />
                    <RenderToggle label="Require Numbers" checked={reqNumbers} onChange={setReqNumbers} />
                    <RenderToggle label="Require Special Character" checked={reqSpecialChars} onChange={setReqSpecialChars} />
                  </div>
                </div>
              </section>

              <section className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-b-gray-100">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-650 border border-blue-100 shrink-0">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[11px] font-bold text-gray-800">Session Controls</h2>
                    <p className="text-[8px] text-gray-400 leading-none mt-0.5">Configure authentication token lifetimes.</p>
                  </div>
                </div>

                <div className="space-y-2.5 text-[9px] text-gray-600">
                  <div className="space-y-1">
                    <span className="font-semibold text-gray-700 block">Session Expiration</span>
                    <div className="relative">
                      <select
                        value={sessionTimeout}
                        onChange={(e) => setSessionTimeout(e.target.value)}
                        className="appearance-none h-8 w-full rounded border border-gray-200 bg-white pl-2 pr-6 text-[10px] text-gray-700 outline-none focus:border-violet-500 cursor-pointer"
                      >
                        <option value="12 hours">12 hours</option>
                        <option value="24 hours">24 hours</option>
                        <option value="7 days">7 days</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
                    </div>
                  </div>

                  <div className="bg-blue-50 border border-blue-100 rounded-lg p-2.5 text-blue-750 flex items-start gap-2">
                    <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block">Security Audit Status</span>
                      <p className="mt-0.5 leading-normal">
                        Your system password and session controls comply with ISO-27001 recommendations. Logins are encrypted end-to-end.
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* BILLING TAB CONTENT */}
          {activeTab === "Billing" && (
            <div className="grid gap-3 md:grid-cols-2">
              <section className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-650 border border-blue-100 shrink-0">
                    <CreditCard className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[11px] font-bold text-gray-800">Billing details</h2>
                    <p className="text-[8px] text-gray-400 leading-none mt-0.5">Configure system invoice triggers and taxes.</p>
                  </div>
                </div>

                <div className="space-y-2.5 text-[9px] text-gray-600">
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <label className="block space-y-1">
                      <span className="font-semibold text-gray-700">Invoice Number Prefix</span>
                      <input
                        type="text"
                        value={invoicePrefix}
                        onChange={(e) => setInvoicePrefix(e.target.value)}
                        className="h-8 w-full rounded border border-gray-200 bg-white px-2.5 text-[10px] text-gray-800 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="font-semibold text-gray-700">Tax ID / GSTIN</span>
                      <input
                        type="text"
                        value={taxId}
                        onChange={(e) => setTaxId(e.target.value)}
                        className="h-8 w-full rounded border border-gray-200 bg-white px-2.5 text-[10px] text-gray-800 outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                      />
                    </label>
                  </div>
                </div>
              </section>

              <section className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-650 border border-blue-100 shrink-0">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[11px] font-bold text-gray-800">Payment Processors</h2>
                    <p className="text-[8px] text-gray-400 leading-none mt-0.5">Toggle gateway integrations for parent billing.</p>
                  </div>
                </div>

                <div className="space-y-1">
                  <RenderToggle label="Stripe Integration" subtext="Collect card payments internationally" checked={stripeEnabled} onChange={setStripeEnabled} />
                  <RenderToggle label="Razorpay Payments" subtext="Collect UPI, local cards, Netbanking in India" checked={razorpayEnabled} onChange={setRazorpayEnabled} />
                </div>
              </section>
            </div>
          )}

          {/* ADVANCED TAB CONTENT */}
          {activeTab === "Advanced" && (
            <div className="grid gap-3 md:grid-cols-2">
              <section className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-650 border border-blue-100 shrink-0">
                    <RefreshCw className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[11px] font-bold text-gray-800">System Utilities</h2>
                    <p className="text-[8px] text-gray-400 leading-none mt-0.5">Developer operations commands to clean cache.</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 text-[9px]">
                  <button
                    type="button"
                    onClick={() => triggerToast("System redis cache purged!", "info")}
                    className="inline-flex items-center justify-center gap-1.5 h-8 rounded border border-gray-200 bg-white px-3 text-[10px] font-bold text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    Clear Redis Cache
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerToast("Old audit logs purged!", "info")}
                    className="inline-flex items-center justify-center gap-1.5 h-8 rounded border border-gray-200 bg-white px-3 text-[10px] font-bold text-gray-700 hover:bg-gray-50 cursor-pointer"
                  >
                    Purge Logs (&gt; 90d)
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerToast("Database index optimization completed!", "success")}
                    className="inline-flex items-center justify-center gap-1.5 h-8 rounded border border-violet-200 text-violet-750 bg-violet-50/50 hover:bg-violet-50 px-3 text-[10px] font-bold cursor-pointer"
                  >
                    Optimize Database Indices
                  </button>
                </div>
              </section>

              <section className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b border-gray-100">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-650 border border-blue-100 shrink-0">
                    <Info className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[11px] font-bold text-gray-800">Platform Environment</h2>
                    <p className="text-[8px] text-gray-400 leading-none mt-0.5">Platform runtime settings and node versioning.</p>
                  </div>
                </div>

                <div className="bg-slate-50 border border-gray-150 rounded-lg p-3 text-[9px] text-gray-650 grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-gray-400 block text-[7.5px] uppercase font-bold">Node.js Version</span>
                    <span className="font-semibold text-gray-805">v18.20.2</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[7.5px] uppercase font-bold">Next.js Version</span>
                    <span className="font-semibold text-gray-805">v14.2.3</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[7.5px] uppercase font-bold">Environment</span>
                    <span className="font-bold text-emerald-600">Production (Live)</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[7.5px] uppercase font-bold">GraphQL Host</span>
                    <span className="font-mono text-gray-805">api-gateway.educrm.ai</span>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* 4. FOOTER INFO BOX */}
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-2.5 flex items-center gap-2 text-[10px] text-blue-750 font-medium">
            <Info className="h-4 w-4 text-blue-500 shrink-0" />
            <span>
              Changes made here will apply to the entire platform. Some settings may require users to log in again to take effect.
            </span>
          </div>

        </div>
      </div>

    </div>
  );
}
