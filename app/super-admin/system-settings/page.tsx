'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import EduSelect from '@/components/ui/EduSelect';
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
  ChevronRight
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

  // --- NOTIFICATIONS STATE ---
  const [smsGateway, setSmsGateway] = useState("Twilio SMS Gateway");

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
    <div className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
      <div className="min-w-0 pr-2">
        <span className="text-[12px] font-semibold text-slate-800 block truncate">{label}</span>
        {subtext && <span className="text-[10px] text-slate-400 block leading-tight mt-0.5">{subtext}</span>}
      </div>
      <label className="relative inline-flex items-center cursor-pointer select-none shrink-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only peer"
        />
        <div className="w-8 h-4.5 bg-slate-200 rounded-full peer peer-checked:after:translate-x-3.5 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:bg-[#613AF5]"></div>
      </label>
    </div>
  );

  return (
    <div className="settings-page flex-1 bg-slate-50/40 flex flex-col h-full overflow-hidden font-sans">
      
      {/* Toast Alert */}
      {toast.show && (
        <div className={`fixed bottom-5 right-5 z-[100] flex items-center gap-2.5 text-white rounded-xl px-4 py-3 shadow-lg border transition-all duration-300 animate-slide-in text-[13px] font-medium ${
          toast.type === 'success' ? 'bg-emerald-600 border-emerald-500' : 'bg-blue-600 border-blue-500'
        }`}>
          {toast.type === 'success' ? <Check className="h-4 w-4 shrink-0" /> : <Info className="h-4 w-4 shrink-0" />}
          {toast.message}
        </div>
      )}

      {/* Scrollable Viewport */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 md:p-6 space-y-4 max-w-7xl mx-auto w-full pb-8">
          
          {/* 1. HEADER SECTION (No outer card container) */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-1 text-left mb-1">
            <div>
              <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
                <div className="flex items-center text-[10px] font-bold">
                  <Link href="/super-admin/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
                    Dashboard
                  </Link>
                </div>
                <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
                <span className="text-[10px] font-bold text-[#64748B]">System Settings</span>
              </nav>
              <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
                Settings
              </h1>
              <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
                Manage platform configuration and preferences.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 self-end md:self-center">
              <button
                type="button"
                onClick={handleResetToDefaults}
                className="h-9 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                Reset to Defaults
              </button>
              <button
                type="button"
                onClick={handleSaveChanges}
                className="h-9 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[12px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                Save Changes
              </button>
            </div>
          </div>


          {/* 2. TABS SECTION (Clean horizontal bar, scrollbar arrows removed) */}
          <div className="bg-white border border-slate-200/80 rounded-2xl px-4 shadow-sm">
            <div className="flex items-center gap-6 h-11 text-[13px] font-semibold text-slate-500 overflow-x-auto whitespace-nowrap [ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {tabs.map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`px-1 py-2.5 cursor-pointer transition border-b-2 h-full flex items-center -mb-[2px] ${
                      isActive
                        ? 'border-[#613AF5] text-[#613AF5] font-bold'
                        : 'border-transparent hover:text-slate-900 hover:border-slate-300'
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
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              
              {/* --- COLUMN 1: PLATFORM INFO & FILE STORAGE --- */}
              <div className="flex flex-col gap-4">
                {/* A. Platform Information */}
                <section className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-3.5 text-left">
                  <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-[#613AF5] border border-violet-100 shrink-0">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-[13px] font-bold text-slate-800">Platform Information</h2>
                      <p className="text-[10px] text-slate-400 font-medium mt-0.5">Update basic information about your platform.</p>
                    </div>
                  </div>

                  <div className="space-y-3 text-[12px]">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Platform Name</label>
                      <input
                        type="text"
                        value={platformName}
                        onChange={(e) => setPlatformName(e.target.value)}
                        className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-[#613AF5] focus:ring-2 focus:ring-[#613AF5]/15 transition-colors font-semibold"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Platform Tagline</label>
                      <input
                        type="text"
                        value={platformTagline}
                        onChange={(e) => setPlatformTagline(e.target.value)}
                        className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-[#613AF5] focus:ring-2 focus:ring-[#613AF5]/15 transition-colors font-semibold"
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Support Email</label>
                        <input
                          type="email"
                          value={supportEmail}
                          onChange={(e) => setSupportEmail(e.target.value)}
                          className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-[#613AF5] focus:ring-2 focus:ring-[#613AF5]/15 transition-colors font-semibold"
                        />
                      </div>
                      
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Support Phone</label>
                        <div className="flex gap-2 h-9">
                          <div className="w-20 shrink-0">
                            <EduSelect
                              value={supportPhoneCode}
                              onChange={(val) => setSupportPhoneCode(val)}
                              options={[
                                { value: "+91", label: "🇮🇳 +91" },
                                { value: "+1", label: "🇺🇸 +1" },
                                { value: "+44", label: "🇬🇧 +44" }
                              ]}
                              size="sm"
                              className="h-9"
                            />
                          </div>
                          <input
                            type="text"
                            value={supportPhoneNum}
                            onChange={(e) => setSupportPhoneNum(e.target.value)}
                            className="h-9 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-[#613AF5] focus:ring-2 focus:ring-[#613AF5]/15 transition-colors font-semibold"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <EduSelect
                        label="Time Zone"
                        value={timezone}
                        onChange={(val) => setTimezone(val)}
                        options={[
                          { value: "(UTC +05:30) Asia/Kolkata", label: "(UTC +05:30) Asia/Kolkata" },
                          { value: "(UTC +00:00) UTC", label: "(UTC +00:00) UTC" },
                          { value: "(UTC -05:00) US/Eastern", label: "(UTC -05:00) US/Eastern" }
                        ]}
                        size="sm"
                      />

                      <EduSelect
                        label="Date Format"
                        value={dateFormat}
                        onChange={(val) => setDateFormat(val)}
                        options={[
                          { value: "May 22, 2025", label: "May 22, 2025 (MMM DD, YYYY)" },
                          { value: "22/05/2025", label: "22/05/2025 (DD/MM/YYYY)" },
                          { value: "2025-05-22", label: "2025-05-22 (YYYY-MM-DD)" }
                        ]}
                        size="sm"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Time Format</label>
                      <div className="flex gap-4 pt-1">
                        <label className="flex items-center gap-2 text-[12px] font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="radio"
                            name="timeFormat"
                            checked={timeFormat === "12 Hour"}
                            onChange={() => setTimeFormat("12 Hour")}
                            className="text-[#613AF5] focus:ring-[#613AF5] cursor-pointer h-4 w-4"
                          />
                          12 Hour
                        </label>
                        <label className="flex items-center gap-2 text-[12px] font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="radio"
                            name="timeFormat"
                            checked={timeFormat === "24 Hour"}
                            onChange={() => setTimeFormat("24 Hour")}
                            className="text-[#613AF5] focus:ring-[#613AF5] cursor-pointer h-4 w-4"
                          />
                          24 Hour
                        </label>
                      </div>
                    </div>
                  </div>
                </section>

                {/* B. File & Storage */}
                <section className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-3.5 text-left">
                  <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-[#613AF5] border border-violet-100 shrink-0">
                      <HardDrive className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-[13px] font-bold text-slate-800">File &amp; Storage</h2>
                      <p className="text-[10px] text-slate-400 font-medium mt-0.5">Manage file uploads and storage settings.</p>
                    </div>
                  </div>

                  <div className="space-y-3 text-[12px]">
                    <EduSelect
                      label="Max File Upload Size"
                      value={maxUploadSize}
                      onChange={(val) => setMaxUploadSize(val)}
                      options={[
                        { value: "10 MB", label: "10 MB" },
                        { value: "20 MB", label: "20 MB" },
                        { value: "50 MB", label: "50 MB" },
                        { value: "100 MB", label: "100 MB" }
                      ]}
                      size="sm"
                    />

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Allowed File Types</label>
                      <input
                        type="text"
                        value={allowedFileTypes}
                        onChange={(e) => setAllowedFileTypes(e.target.value)}
                        className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-[#613AF5] focus:ring-2 focus:ring-[#613AF5]/15 transition-colors font-semibold"
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <EduSelect
                        label="Storage Provider"
                        value={storageProvider}
                        onChange={(val) => setStorageProvider(val)}
                        options={[
                          { value: "Amazon S3", label: "Amazon S3" },
                          { value: "Google Cloud", label: "Google Cloud" },
                          { value: "Azure Blob", label: "Microsoft Azure" },
                          { value: "Local Disk", label: "Local Disk" }
                        ]}
                        size="sm"
                      />

                      <EduSelect
                        label="Storage Region"
                        value={storageRegion}
                        onChange={(val) => setStorageRegion(val)}
                        options={[
                          { value: "Asia Pacific (Mumbai)", label: "Asia Pacific (Mumbai)" },
                          { value: "US East (N. Virginia)", label: "US East (N. Virginia)" },
                          { value: "EU (Frankfurt)", label: "EU (Frankfurt)" }
                        ]}
                        size="sm"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Public Asset URL</label>
                      <input
                        type="url"
                        value={publicAssetUrl}
                        onChange={(e) => setPublicAssetUrl(e.target.value)}
                        className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-[#613AF5] focus:ring-2 focus:ring-[#613AF5]/15 transition-colors font-semibold font-mono"
                      />
                    </div>
                  </div>
                </section>
              </div>

              {/* --- COLUMN 2: LOCALIZATION & DATA PERFORMANCE --- */}
              <div className="flex flex-col gap-4">
                {/* C. Localization */}
                <section className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-3.5 text-left">
                  <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-[#613AF5] border border-violet-100 shrink-0">
                      <Globe className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-[13px] font-bold text-slate-800">Localization</h2>
                      <p className="text-[10px] text-slate-400 font-medium mt-0.5">Configure language and regional preferences.</p>
                    </div>
                  </div>

                  <div className="space-y-3 text-[12px]">
                    <EduSelect
                      label="Default Language"
                      value={language}
                      onChange={(val) => setLanguage(val)}
                      options={[
                        { value: "English", label: "English" },
                        { value: "Spanish", label: "Spanish (Español)" },
                        { value: "Hindi", label: "Hindi (हिन्दी)" },
                        { value: "French", label: "French (Français)" }
                      ]}
                      size="sm"
                    />

                    <EduSelect
                      label="Currency"
                      value={currency}
                      onChange={(val) => setCurrency(val)}
                      options={[
                        { value: "INR (₹) - Indian Rupee", label: "INR (₹) - Indian Rupee" },
                        { value: "USD ($) - US Dollar", label: "USD ($) - US Dollar" },
                        { value: "EUR (€) - Euro", label: "EUR (€) - Euro" },
                        { value: "GBP (£) - British Pound", label: "GBP (£) - British Pound" }
                      ]}
                      size="sm"
                    />

                    <EduSelect
                      label="Number Format"
                      value={numberFormat}
                      onChange={(val) => setNumberFormat(val)}
                      options={[
                        { value: "1,23,456.78", label: "1,23,456.78 (Indian System)" },
                        { value: "123,456.78", label: "123,456.78 (International System)" },
                        { value: "123.456,78", label: "123.456,78 (European System)" }
                      ]}
                      size="sm"
                    />

                    <EduSelect
                      label="Measurement Unit"
                      value={measurementUnit}
                      onChange={(val) => setMeasurementUnit(val)}
                      options={[
                        { value: "Metric (kg, cm, km)", label: "Metric (kg, cm, km)" },
                        { value: "Imperial (lb, in, mi)", label: "Imperial (lb, in, mi)" }
                      ]}
                      size="sm"
                    />

                    <EduSelect
                      label="First Day of Week"
                      value={firstDayOfWeek}
                      onChange={(val) => setFirstDayOfWeek(val)}
                      options={[
                        { value: "Monday", label: "Monday" },
                        { value: "Sunday", label: "Sunday" },
                        { value: "Saturday", label: "Saturday" }
                      ]}
                      size="sm"
                    />
                  </div>
                </section>

                {/* D. Data & Performance */}
                <section className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-3.5 text-left">
                  <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-[#613AF5] border border-violet-100 shrink-0">
                      <Database className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-[13px] font-bold text-slate-800">Data &amp; Performance</h2>
                      <p className="text-[10px] text-slate-400 font-medium mt-0.5">Optimize performance and data management.</p>
                    </div>
                  </div>

                  <div className="space-y-3 text-[12px]">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <EduSelect
                        label="Data Backup"
                        value={backupFreq}
                        onChange={(val) => setBackupFreq(val)}
                        options={[
                          { value: "Daily", label: "Daily" },
                          { value: "Weekly", label: "Weekly" },
                          { value: "Monthly", label: "Monthly" }
                        ]}
                        size="sm"
                      />

                      <EduSelect
                        label="Data Retention"
                        value={retentionPeriod}
                        onChange={(val) => setRetentionPeriod(val)}
                        options={[
                          { value: "90 days", label: "90 days" },
                          { value: "180 days", label: "180 days" },
                          { value: "365 days", label: "365 days" },
                          { value: "730 days", label: "730 days" }
                        ]}
                        size="sm"
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <EduSelect
                        label="Cache Duration"
                        value={cacheDuration}
                        onChange={(val) => setCacheDuration(val)}
                        options={[
                          { value: "15 minutes", label: "15 minutes" },
                          { value: "1 hour", label: "1 hour" },
                          { value: "4 hours", label: "4 hours" },
                          { value: "24 hours", label: "24 hours" }
                        ]}
                        size="sm"
                      />

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pagination Limit</label>
                        <div className="flex items-center gap-2 h-9">
                          <input
                            type="number"
                            value={paginationLimit}
                            onChange={(e) => setPaginationLimit(Number(e.target.value))}
                            className="h-9 w-20 rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-[#613AF5] focus:ring-2 focus:ring-[#613AF5]/15 transition-colors font-semibold"
                          />
                          <span className="text-[11px] text-slate-400 font-medium shrink-0">Records / page</span>
                        </div>
                      </div>
                    </div>

                    <EduSelect
                      label="Background Job Retry"
                      value={backgroundRetries}
                      onChange={(val) => setBackgroundRetries(val)}
                      options={[
                        { value: "1 attempt", label: "1 attempt" },
                        { value: "3 attempts", label: "3 attempts" },
                        { value: "5 attempts", label: "5 attempts" }
                      ]}
                      size="sm"
                    />
                  </div>
                </section>
              </div>

              {/* --- COLUMN 3: SYSTEM PREFERENCES & APPEARANCE --- */}
              <div className="flex flex-col gap-4">
                {/* E. System Preferences */}
                <section className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-3.5 text-left">
                  <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-[#613AF5] border border-violet-100 shrink-0">
                      <SlidersHorizontal className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-[13px] font-bold text-slate-800">System Preferences</h2>
                      <p className="text-[10px] text-slate-400 font-medium mt-0.5">Configure general system behavior.</p>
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

                    <div className="py-2 border-b border-slate-100">
                      <EduSelect
                        label="Auto Logout"
                        value={autoLogout}
                        onChange={(val) => setAutoLogout(val)}
                        options={[
                          { value: "15 minutes", label: "15 minutes" },
                          { value: "30 minutes", label: "30 minutes" },
                          { value: "60 minutes", label: "60 minutes" }
                        ]}
                        size="sm"
                        helperText="Automatically logout inactive users"
                      />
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
                <section className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-3.5 text-left">
                  <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-[#613AF5] border border-violet-100 shrink-0">
                      <Palette className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-[13px] font-bold text-slate-800">Appearance</h2>
                      <p className="text-[10px] text-slate-400 font-medium mt-0.5">Customize the look and feel of the platform.</p>
                    </div>
                  </div>

                  <div className="space-y-3 text-[12px]">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Primary Color</label>
                        <div className="flex items-center gap-2 h-9 rounded-xl border border-slate-200 bg-white px-2">
                          <input
                            type="color"
                            value={primaryColor}
                            onChange={(e) => setPrimaryColor(e.target.value)}
                            className="h-6 w-6 rounded-lg border-0 cursor-pointer p-0 shrink-0"
                          />
                          <input
                            type="text"
                            value={primaryColor}
                            onChange={(e) => setPrimaryColor(e.target.value)}
                            className="w-full text-[12px] text-slate-800 outline-none border-0 p-0 font-mono font-semibold"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Secondary Color</label>
                        <div className="flex items-center gap-2 h-9 rounded-xl border border-slate-200 bg-white px-2">
                          <input
                            type="color"
                            value={secondaryColor}
                            onChange={(e) => setSecondaryColor(e.target.value)}
                            className="h-6 w-6 rounded-lg border-0 cursor-pointer p-0 shrink-0"
                          />
                          <input
                            type="text"
                            value={secondaryColor}
                            onChange={(e) => setSecondaryColor(e.target.value)}
                            className="w-full text-[12px] text-slate-800 outline-none border-0 p-0 font-mono font-semibold"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sidebar Style</label>
                      <div className="flex gap-4 pt-1">
                        <label className="flex items-center gap-2 text-[12px] font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="radio"
                            name="sidebarStyle"
                            checked={sidebarStyle === "Light"}
                            onChange={() => setSidebarStyle("Light")}
                            className="text-[#613AF5] focus:ring-[#613AF5] cursor-pointer h-4 w-4"
                          />
                          Light
                        </label>
                        <label className="flex items-center gap-2 text-[12px] font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="radio"
                            name="sidebarStyle"
                            checked={sidebarStyle === "Dark"}
                            onChange={() => setSidebarStyle("Dark")}
                            className="text-[#613AF5] focus:ring-[#613AF5] cursor-pointer h-4 w-4"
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
            <div className="grid gap-4 md:grid-cols-2 text-left">
              <section className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-3.5">
                <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-[#613AF5] border border-violet-100 shrink-0">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[13px] font-bold text-slate-800">SMTP Configuration</h2>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">Configure host details for outbound SMTP mail server.</p>
                  </div>
                </div>

                <div className="space-y-3 text-[12px]">
                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="flex flex-col gap-1.5 sm:col-span-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">SMTP Host Server</label>
                      <input
                        type="text"
                        value={smtpHost}
                        onChange={(e) => setSmtpHost(e.target.value)}
                        className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-[#613AF5] focus:ring-2 focus:ring-[#613AF5]/15 transition-colors font-semibold"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">SMTP Port</label>
                      <input
                        type="text"
                        value={smtpPort}
                        onChange={(e) => setSmtpPort(e.target.value)}
                        className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-[#613AF5] focus:ring-2 focus:ring-[#613AF5]/15 transition-colors font-semibold"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">SMTP Username</label>
                    <input
                      type="text"
                      value={smtpUser}
                      onChange={(e) => setSmtpUser(e.target.value)}
                      className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-[#613AF5] focus:ring-2 focus:ring-[#613AF5]/15 transition-colors font-semibold"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">SMTP Password</label>
                    <input
                      type="password"
                      defaultValue="••••••••••••••••••••"
                      className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-[#613AF5] focus:ring-2 focus:ring-[#613AF5]/15 transition-colors font-semibold"
                    />
                  </div>

                  <EduSelect
                    label="Encryption Type"
                    value={smtpEnc}
                    onChange={(val) => setSmtpEnc(val)}
                    options={[
                      { value: "STARTTLS", label: "STARTTLS (Port 587)" },
                      { value: "SSL/TLS", label: "SSL / TLS (Port 465)" },
                      { value: "None", label: "None (Unencrypted, Port 25)" }
                    ]}
                    size="sm"
                  />

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => triggerToast("Test email sent to super-admin account!", "info")}
                      className="inline-flex items-center justify-center gap-1.5 h-9 rounded-xl border border-violet-200 text-[#613AF5] font-semibold bg-violet-50 hover:bg-violet-100 px-4 cursor-pointer text-[12px] shadow-xs transition-colors"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Send Test Connection Email
                    </button>
                  </div>
                </div>
              </section>

              <section className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-3.5">
                <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-[#613AF5] border border-violet-100 shrink-0">
                    <Settings className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[13px] font-bold text-slate-800">Sender Identities</h2>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">Customize global outgoing sender display names.</p>
                  </div>
                </div>

                <div className="space-y-3 text-[12px]">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Default Sender Name</label>
                    <input
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-[#613AF5] focus:ring-2 focus:ring-[#613AF5]/15 transition-colors font-semibold"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Default Sender Email</label>
                    <input
                      type="email"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-[#613AF5] focus:ring-2 focus:ring-[#613AF5]/15 transition-colors font-semibold"
                    />
                  </div>

                  <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-amber-700 flex items-start gap-2.5 text-[11px] font-medium">
                    <Info className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block">DKIM / SPF Verified Status</span>
                      <p className="mt-0.5 leading-normal">
                        Your sender domain <code className="bg-amber-100/60 px-1 py-0.5 rounded text-amber-800">educrm.ai</code> is fully authenticated. Deliverability settings are working optimally.
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* NOTIFICATIONS TAB CONTENT */}
          {activeTab === "Notifications" && (
            <div className="grid gap-4 md:grid-cols-2 text-left">
              <section className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-3.5">
                <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-[#613AF5] border border-violet-100 shrink-0">
                    <Bell className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[13px] font-bold text-slate-800">Notification Channels</h2>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">Toggle global system broadcast channels.</p>
                  </div>
                </div>

                <div className="space-y-1">
                  <RenderToggle label="System Push Alerts" subtext="In-app browser push banners" checked={true} onChange={() => {}} />
                  <RenderToggle label="Outbound SMS Notices" subtext="Send dynamic text alerts to students/parents" checked={true} onChange={() => {}} />
                  <RenderToggle label="Email Summaries" subtext="Automated digest emails" checked={false} onChange={() => {}} />
                  <RenderToggle label="Slack Integrations" subtext="Send error notifications to developer logs" checked={true} onChange={() => {}} />
                </div>
              </section>

              <section className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-3.5">
                <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-[#613AF5] border border-violet-100 shrink-0">
                    <CloudLightning className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[13px] font-bold text-slate-800">SMS Gateway Configuration</h2>
                    <p className="text-[8px] text-slate-400 font-medium mt-0.5">Wired SMS gateway providers credentials.</p>
                  </div>
                </div>

                <div className="space-y-3 text-[12px]">
                  <EduSelect
                    label="SMS Gateway Provider"
                    value={smsGateway}
                    onChange={(val) => setSmsGateway(val)}
                    options={[
                      { value: "Twilio SMS Gateway", label: "Twilio SMS Gateway" },
                      { value: "MessageBird", label: "MessageBird" },
                      { value: "Plivo", label: "Plivo" }
                    ]}
                    size="sm"
                  />

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Account SID</label>
                    <input
                      type="text"
                      defaultValue="AC739281a8b1937cead9e3381a82f3ef8a"
                      className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-[#613AF5] focus:ring-2 focus:ring-[#613AF5]/15 transition-colors font-semibold font-mono"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Auth Token</label>
                    <input
                      type="password"
                      defaultValue="••••••••••••••••••••••••••••••••"
                      className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-[#613AF5] focus:ring-2 focus:ring-[#613AF5]/15 transition-colors font-semibold"
                    />
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* INTEGRATIONS TAB CONTENT */}
          {activeTab === "Integrations" && (
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 text-left">
              {[
                { name: "Google Calendar", desc: "Sync class schedules and exams to student Google calendars.", status: "Connected", icon: Globe, color: "text-blue-500" },
                { name: "Zoom Meetings", desc: "Automate Zoom link generation for virtual classrooms.", status: "Connected", icon: Share2, color: "text-sky-500" },
                { name: "Stripe", desc: "Collect subscription fees and recurring parent payments.", status: "Connected", icon: CreditCard, color: "text-indigo-500" },
                { name: "Razorpay", desc: "Local Indian payment gateway integration.", status: "Connected", icon: CreditCard, color: "text-teal-500" },
                { name: "Twilio", desc: "Outbound SMS notifications and lead voice dialer.", status: "Connected", icon: CloudLightning, color: "text-rose-500" },
                { name: "Slack Developer", desc: "Post audit errors and backend failures directly to a channel.", status: "Disconnected", icon: Sliders, color: "text-amber-500" }
              ].map((item, idx) => (
                <div key={idx} className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-3 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <item.icon className={`h-5 w-5 ${item.color}`} />
                        <h3 className="text-[13px] font-bold text-slate-800">{item.name}</h3>
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        item.status === 'Connected' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-slate-100 text-slate-500 border border-slate-200'
                      }`}>
                        {item.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-medium leading-normal">{item.desc}</p>
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => triggerToast(`${item.name} connection test: OK`)}
                      className="text-[11px] font-semibold text-slate-700 hover:bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 bg-white cursor-pointer flex-1 transition-colors shadow-xs"
                    >
                      Test
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerToast(`${item.name} settings loaded`)}
                      className="text-[11px] font-semibold text-[#613AF5] hover:bg-violet-100 px-3 py-1.5 rounded-xl border border-violet-200 bg-violet-50 cursor-pointer flex-1 transition-colors shadow-xs"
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
            <div className="grid gap-4 md:grid-cols-2 text-left">
              <section className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-3.5">
                <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-[#613AF5] border border-violet-100 shrink-0">
                    <Lock className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[13px] font-bold text-slate-800">Password Policy</h2>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">Control system password requirements for users.</p>
                  </div>
                </div>

                <div className="space-y-3 text-[12px]">
                  <EduSelect
                    label="Minimum Password Length"
                    value={String(minPasswordLength)}
                    onChange={(val) => setMinPasswordLength(Number(val))}
                    options={[
                      { value: "6", label: "6 characters" },
                      { value: "8", label: "8 characters" },
                      { value: "10", label: "10 characters" },
                      { value: "12", label: "12 characters" }
                    ]}
                    size="sm"
                  />

                  <div className="space-y-1 pt-1">
                    <RenderToggle label="Require Uppercase Letter" checked={reqUppercase} onChange={setReqUppercase} />
                    <RenderToggle label="Require Numbers" checked={reqNumbers} onChange={setReqNumbers} />
                    <RenderToggle label="Require Special Character" checked={reqSpecialChars} onChange={setReqSpecialChars} />
                  </div>
                </div>
              </section>

              <section className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-3.5">
                <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-[#613AF5] border border-violet-100 shrink-0">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[13px] font-bold text-slate-800">Session Controls</h2>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">Configure authentication token lifetimes.</p>
                  </div>
                </div>

                <div className="space-y-3 text-[12px]">
                  <EduSelect
                    label="Session Expiration"
                    value={sessionTimeout}
                    onChange={(val) => setSessionTimeout(val)}
                    options={[
                      { value: "12 hours", label: "12 hours" },
                      { value: "24 hours", label: "24 hours" },
                      { value: "7 days", label: "7 days" }
                    ]}
                    size="sm"
                  />

                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-blue-750 flex items-start gap-2.5 text-[11px] font-medium">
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
            <div className="grid gap-4 md:grid-cols-2 text-left">
              <section className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-3.5">
                <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-[#613AF5] border border-violet-100 shrink-0">
                    <CreditCard className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[13px] font-bold text-slate-800">Billing details</h2>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">Configure system invoice triggers and taxes.</p>
                  </div>
                </div>

                <div className="space-y-3 text-[12px]">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Invoice Number Prefix</label>
                      <input
                        type="text"
                        value={invoicePrefix}
                        onChange={(e) => setInvoicePrefix(e.target.value)}
                        className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-[#613AF5] focus:ring-2 focus:ring-[#613AF5]/15 transition-colors font-semibold"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Tax ID / GSTIN</label>
                      <input
                        type="text"
                        value={taxId}
                        onChange={(e) => setTaxId(e.target.value)}
                        className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-[13px] text-slate-800 outline-none focus:border-[#613AF5] focus:ring-2 focus:ring-[#613AF5]/15 transition-colors font-semibold font-mono"
                      />
                    </div>
                  </div>
                </div>
              </section>

              <section className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-3.5">
                <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-[#613AF5] border border-violet-100 shrink-0">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[13px] font-bold text-slate-800">Payment Processors</h2>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">Toggle gateway integrations for parent billing.</p>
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
            <div className="grid gap-4 md:grid-cols-2 text-left">
              <section className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-3.5">
                <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-[#613AF5] border border-violet-100 shrink-0">
                    <RefreshCw className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[13px] font-bold text-slate-800">System Utilities</h2>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">Developer operations commands to clean cache.</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5 text-[12px]">
                  <button
                    type="button"
                    onClick={() => triggerToast("System redis cache purged!", "info")}
                    className="inline-flex items-center justify-center gap-1.5 h-9 rounded-xl border border-slate-200 bg-white px-3.5 text-[12px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer shadow-xs transition-colors"
                  >
                    Clear Redis Cache
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerToast("Old audit logs purged!", "info")}
                    className="inline-flex items-center justify-center gap-1.5 h-9 rounded-xl border border-slate-200 bg-white px-3.5 text-[12px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer shadow-xs transition-colors"
                  >
                    Purge Logs (&gt; 90d)
                  </button>
                  <button
                    type="button"
                    onClick={() => triggerToast("Database index optimization completed!", "success")}
                    className="inline-flex items-center justify-center gap-1.5 h-9 rounded-xl border border-violet-200 text-[#613AF5] bg-violet-50 hover:bg-violet-100 px-3.5 text-[12px] font-semibold cursor-pointer shadow-xs transition-colors"
                  >
                    Optimize Database Indices
                  </button>
                </div>
              </section>

              <section className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm space-y-3.5">
                <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-50 text-[#613AF5] border border-violet-100 shrink-0">
                    <Info className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-[13px] font-bold text-slate-800">Platform Environment</h2>
                    <p className="text-[10px] text-slate-400 font-medium mt-0.5">Platform runtime settings and node versioning.</p>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-[12px] text-slate-600 grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-slate-400 block text-[9px] uppercase font-bold tracking-wider">Node.js Version</span>
                    <span className="font-semibold text-slate-800">v18.20.2</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[9px] uppercase font-bold tracking-wider">Next.js Version</span>
                    <span className="font-semibold text-slate-800">v14.2.3</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[9px] uppercase font-bold tracking-wider">Environment</span>
                    <span className="font-bold text-emerald-600">Production (Live)</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[9px] uppercase font-bold tracking-wider">GraphQL Host</span>
                    <span className="font-mono font-semibold text-slate-800 text-[11px]">api-gateway.educrm.ai</span>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* 4. FOOTER INFO BOX */}
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 flex items-center gap-2.5 text-[12px] text-blue-800 font-medium text-left">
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
