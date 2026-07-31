"use client";

import React, { useState, useEffect } from "react";
import * as Icons from "lucide-react";

interface Toast {
  id: string;
  message: string;
  type: "success" | "info";
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("General");
  const [toasts, setToasts] = useState<Toast[]>([]);
  
  // Settings Form States
  const [platformName, setPlatformName] = useState("EduCRM AI");
  const [platformTagline, setPlatformTagline] = useState("Smart Education CRM");
  const [supportEmail, setSupportEmail] = useState("support@educrm.ai");
  const [supportPhone, setSupportPhone] = useState("98765 43210");
  const [timeZone, setTimeZone] = useState("(UTC +05:30) Asia/Kolkata");
  const [dateFormat, setDateFormat] = useState("May 22, 2025");
  const [timeFormat, setTimeFormat] = useState("24h");

  // Localization States
  const [language, setLanguage] = useState("English");
  const [currency, setCurrency] = useState("INR (₹) - Indian Rupee");
  const [numberFormat, setNumberFormat] = useState("1,23,456.78");
  const [measurement, setMeasurement] = useState("Metric (kg, cm, km)");
  const [firstDay, setFirstDay] = useState("Monday");

  // System Preferences States
  const [userRegistration, setUserRegistration] = useState(true);
  const [emailVerification, setEmailVerification] = useState(true);
  const [twoFactor, setTwoFactor] = useState(false);
  const [auditLogs, setAuditLogs] = useState(true);
  const [autoLogout, setAutoLogout] = useState("30 minutes");
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  // File & Storage States
  const [maxUpload, setMaxUpload] = useState("20 MB");
  const [allowedTypes, setAllowedTypes] = useState("jpg, png, pdf, doc, docx, xls, xlsx");
  const [storageProvider, setStorageProvider] = useState("Amazon S3");
  const [storageRegion, setStorageRegion] = useState("Asia Pacific (Mumbai)");
  const [publicAssetUrl, setPublicAssetUrl] = useState("https://cdn.educrm.ai");

  // Data & Performance States
  const [backupFreq, setBackupFreq] = useState("Daily");
  const [retentionPeriod, setRetentionPeriod] = useState("365 days");
  const [cacheDuration, setCacheDuration] = useState("1 hour");
  const [paginationLimit, setPaginationLimit] = useState(20);
  const [backgroundRetries, setBackgroundRetries] = useState("3 attempts");

  // Appearance States
  const [primaryColor, setPrimaryColor] = useState("#6366F1");
  const [secondaryColor, setSecondaryColor] = useState("#1E293B");
  const [sidebarStyle, setSidebarStyle] = useState<"light" | "dark">("light");
  const [compactMode, setCompactMode] = useState(false);
  const [showBreadcrumbs, setShowBreadcrumbs] = useState(true);

  // Helper to add a toast
  const addToast = (message: string, type: "success" | "info" = "success") => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  // Inject sidebar dark mode styles dynamically on mount
  useEffect(() => {
    let styleTag = document.getElementById("sidebar-style-overrides");
    if (!styleTag) {
      styleTag = document.createElement("style");
      styleTag.id = "sidebar-style-overrides";
      styleTag.innerHTML = `
        .dark-sidebar {
          background-color: #0f172a !important;
          border-color: #1e293b !important;
        }
        .dark-sidebar span, .dark-sidebar h3 {
          color: #94a3b8 !important;
        }
        .dark-sidebar a {
          color: #cbd5e1 !important;
        }
        .dark-sidebar a:hover {
          background-color: rgba(255,255,255,0.08) !important;
          color: #ffffff !important;
        }
        .dark-sidebar a.bg-indigo-600 {
          background-color: #6366f1 !important;
          color: #ffffff !important;
        }
        .dark-sidebar .bg-white {
          background-color: #0f172a !important;
          border-color: #1e293b !important;
        }
        .dark-sidebar .bg-slate-50 {
          background-color: #1e293b !important;
          border-color: #334155 !important;
        }
        .dark-sidebar .text-slate-700 {
          color: #cbd5e1 !important;
        }
        .dark-sidebar .text-emerald-600 {
          color: #34d399 !important;
        }
      `;
      document.head.appendChild(styleTag);
    }
  }, []);

  // Update Sidebar Style directly on sidebar element
  useEffect(() => {
    const sidebarElement = document.querySelector("aside");
    if (sidebarElement) {
      if (sidebarStyle === "dark") {
        sidebarElement.classList.add("dark-sidebar");
      } else {
        sidebarElement.classList.remove("dark-sidebar");
      }
    }
  }, [sidebarStyle]);

  // Update Dynamic Color Variables
  useEffect(() => {
    document.documentElement.style.setProperty("--primary-color", primaryColor);
    document.documentElement.style.setProperty("--secondary-color", secondaryColor);
  }, [primaryColor, secondaryColor]);

  // Save Settings handler
  const handleSave = () => {
    addToast("All platform settings saved successfully!", "success");
  };

  // Reset to defaults handler
  const handleReset = () => {
    if (confirm("Are you sure you want to reset all settings to defaults?")) {
      setPlatformName("EduCRM AI");
      setPlatformTagline("Smart Education CRM");
      setSupportEmail("support@educrm.ai");
      setSupportPhone("98765 43210");
      setTimeZone("(UTC +05:30) Asia/Kolkata");
      setDateFormat("May 22, 2025");
      setTimeFormat("24h");
      setLanguage("English");
      setCurrency("INR (₹) - Indian Rupee");
      setNumberFormat("1,23,456.78");
      setMeasurement("Metric (kg, cm, km)");
      setFirstDay("Monday");
      setUserRegistration(true);
      setEmailVerification(true);
      setTwoFactor(false);
      setAuditLogs(true);
      setAutoLogout("30 minutes");
      setMaintenanceMode(false);
      setMaxUpload("20 MB");
      setAllowedTypes("jpg, png, pdf, doc, docx, xls, xlsx");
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
      setSidebarStyle("light");
      setCompactMode(false);
      setShowBreadcrumbs(true);
      addToast("Settings reset to defaults", "info");
    }
  };

  return (
    <div className={`flex flex-col flex-1 min-h-0 ${compactMode ? "text-[11px]" : "text-xs"} select-none`}>
      
      {/* Title & Action Buttons Row */}
      <div className="flex items-center justify-between flex-shrink-0 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
            <Icons.Settings className="w-5 h-5 animate-spin-slow" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-lg font-bold text-slate-800 tracking-tight leading-none">Settings</h1>
            <p className="text-slate-400 font-medium text-[11px] mt-1">Manage platform configuration and preferences.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleReset}
            className="h-8 px-3.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-lg transition-all flex items-center gap-1.5 shadow-sm"
          >
            <Icons.RotateCcw className="w-3.5 h-3.5" />
            Reset to Defaults
          </button>
          <button 
            onClick={handleSave}
            className="h-8 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg transition-all flex items-center gap-1.5 shadow-md shadow-indigo-100"
          >
            <Icons.Check className="w-4 h-4" />
            Save Changes
          </button>
        </div>
      </div>



      {/* Grid container (Scroll-free 3x2 on desktop) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">

        {/* 1. Platform Information Card */}
        <div className="bg-white border border-slate-100 rounded-xl p-3.5 flex flex-col shadow-sm">
          <div className="flex items-center gap-2 border-b border-dashed border-slate-100 pb-2 mb-2.5 flex-shrink-0">
            <div className="w-7 h-7 rounded-md bg-slate-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Icons.Building className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-slate-800 text-[11px] leading-tight">Platform Information</h2>
              <p className="text-[9.5px] text-slate-400">Update basic information about your platform.</p>
            </div>
          </div>
          
          <div className="space-y-2.5">
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-500 text-[9.5px]">Platform Name</label>
              <input 
                type="text" 
                value={platformName} 
                onChange={(e) => setPlatformName(e.target.value)}
                className="h-8 border border-slate-200 rounded-md px-2.5 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all outline-none font-medium"
              />
            </div>
            
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-500 text-[9.5px]">Platform Tagline</label>
              <input 
                type="text" 
                value={platformTagline} 
                onChange={(e) => setPlatformTagline(e.target.value)}
                className="h-8 border border-slate-200 rounded-md px-2.5 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all outline-none font-medium"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-500 text-[9.5px]">Support Email</label>
                <input 
                  type="email" 
                  value={supportEmail} 
                  onChange={(e) => setSupportEmail(e.target.value)}
                  className="h-8 border border-slate-200 rounded-md px-2 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all outline-none font-medium"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-500 text-[9.5px]">Support Phone</label>
                <div className="grid grid-cols-[50px_1fr] gap-1">
                  <div className="flex items-center justify-center gap-1 bg-slate-50 border border-slate-200 rounded-md h-8 text-[9px] font-bold">
                    <span>🇮🇳</span>
                    <span>+91</span>
                  </div>
                  <input 
                    type="text" 
                    value={supportPhone} 
                    onChange={(e) => setSupportPhone(e.target.value)}
                    className="h-8 border border-slate-200 rounded-md px-2 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all outline-none font-medium w-full"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-500 text-[9.5px]">Time Zone</label>
                <select 
                  value={timeZone} 
                  onChange={(e) => setTimeZone(e.target.value)}
                  className="h-8 border border-slate-200 rounded-md px-2 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all outline-none font-medium cursor-pointer"
                >
                  <option>(UTC +05:30) Asia/Kolkata</option>
                  <option>(UTC +00:00) UTC / GMT</option>
                  <option>(UTC -05:00) Eastern Time (US)</option>
                  <option>(UTC +08:00) Singapore / Beijing</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-500 text-[9.5px]">Date Format</label>
                <select 
                  value={dateFormat} 
                  onChange={(e) => setDateFormat(e.target.value)}
                  className="h-8 border border-slate-200 rounded-md px-2 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all outline-none font-medium cursor-pointer"
                >
                  <option>May 22, 2025</option>
                  <option>22/05/2025</option>
                  <option>2025-05-22</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-500 text-[9.5px]">Time Format</label>
              <div className="flex gap-4 items-center h-8">
                <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-slate-700">
                  <input 
                    type="radio" 
                    name="timeFormat" 
                    value="12h" 
                    checked={timeFormat === "12h"} 
                    onChange={() => setTimeFormat("12h")}
                    className="w-3.5 h-3.5 text-indigo-600 border-slate-300 focus:ring-indigo-500"
                  />
                  12 Hour
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-slate-700">
                  <input 
                    type="radio" 
                    name="timeFormat" 
                    value="24h" 
                    checked={timeFormat === "24h"} 
                    onChange={() => setTimeFormat("24h")}
                    className="w-3.5 h-3.5 text-indigo-600 border-slate-300 focus:ring-indigo-500"
                  />
                  24 Hour
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Localization Card */}
        <div className="bg-white border border-slate-100 rounded-xl p-3.5 flex flex-col shadow-sm">
          <div className="flex items-center gap-2 border-b border-dashed border-slate-100 pb-2 mb-2.5 flex-shrink-0">
            <div className="w-7 h-7 rounded-md bg-slate-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Icons.Globe className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-slate-800 text-[11px] leading-tight">Localization</h2>
              <p className="text-[9.5px] text-slate-400">Configure language and regional preferences.</p>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-500 text-[9.5px]">Default Language</label>
              <select 
                value={language} 
                onChange={(e) => setLanguage(e.target.value)}
                className="h-8 border border-slate-200 rounded-md px-2 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all outline-none font-medium cursor-pointer"
              >
                <option>English</option>
                <option>Hindi</option>
                <option>Spanish</option>
                <option>French</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-500 text-[9.5px]">Currency</label>
              <select 
                value={currency} 
                onChange={(e) => setCurrency(e.target.value)}
                className="h-8 border border-slate-200 rounded-md px-2.5 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all outline-none font-medium cursor-pointer"
              >
                <option>INR (₹) - Indian Rupee</option>
                <option>USD ($) - US Dollar</option>
                <option>EUR (€) - Euro</option>
                <option>GBP (£) - British Pound</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-500 text-[9.5px]">Number Format</label>
              <select 
                value={numberFormat} 
                onChange={(e) => setNumberFormat(e.target.value)}
                className="h-8 border border-slate-200 rounded-md px-2 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all outline-none font-medium cursor-pointer"
              >
                <option>1,23,456.78</option>
                <option>123,456.78</option>
                <option>123.456,78</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-500 text-[9.5px]">Measurement Unit</label>
              <select 
                value={measurement} 
                onChange={(e) => setMeasurement(e.target.value)}
                className="h-8 border border-slate-200 rounded-md px-2 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all outline-none font-medium cursor-pointer"
              >
                <option>Metric (kg, cm, km)</option>
                <option>Imperial (lbs, inches, miles)</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-500 text-[9.5px]">First Day of Week</label>
              <select 
                value={firstDay} 
                onChange={(e) => setFirstDay(e.target.value)}
                className="h-8 border border-slate-200 rounded-md px-2 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all outline-none font-medium cursor-pointer"
              >
                <option>Monday</option>
                <option>Sunday</option>
                <option>Saturday</option>
              </select>
            </div>
          </div>
        </div>

        {/* 3. System Preferences Card */}
        <div className="bg-white border border-slate-100 rounded-xl p-3.5 flex flex-col shadow-sm">
          <div className="flex items-center gap-2 border-b border-dashed border-slate-100 pb-2 mb-2.5 flex-shrink-0">
            <div className="w-7 h-7 rounded-md bg-slate-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Icons.Sliders className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-slate-800 text-[11px] leading-tight">System Preferences</h2>
              <p className="text-[9.5px] text-slate-400">Configure general system behavior.</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {/* Toggle 1 */}
            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <div className="flex flex-col max-w-[75%]">
                <span className="font-bold text-slate-700 text-[10px]">Allow User Registration</span>
                <span className="text-[9px] text-slate-400">Allow new users to register on the platform</span>
              </div>
              <button 
                onClick={() => setUserRegistration(!userRegistration)}
                className={`relative w-8 h-4.5 rounded-full transition-colors shrink-0 outline-none ${
                  userRegistration ? "bg-indigo-600" : "bg-slate-300"
                }`}
              >
                <span className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-white transition-all shadow-sm ${
                  userRegistration ? "translate-x-3.5" : "translate-x-0"
                }`} />
              </button>
            </div>

            {/* Toggle 2 */}
            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <div className="flex flex-col max-w-[75%]">
                <span className="font-bold text-slate-700 text-[10px]">Require Email Verification</span>
                <span className="text-[9px] text-slate-400">Require email verification for new users</span>
              </div>
              <button 
                onClick={() => setEmailVerification(!emailVerification)}
                className={`relative w-8 h-4.5 rounded-full transition-colors shrink-0 outline-none ${
                  emailVerification ? "bg-indigo-600" : "bg-slate-300"
                }`}
              >
                <span className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-white transition-all shadow-sm ${
                  emailVerification ? "translate-x-3.5" : "translate-x-0"
                }`} />
              </button>
            </div>

            {/* Toggle 3 */}
            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <div className="flex flex-col max-w-[75%]">
                <span className="font-bold text-slate-700 text-[10px]">Enable Two-Factor Authentication</span>
                <span className="text-[9px] text-slate-400">Require 2FA for admin users</span>
              </div>
              <button 
                onClick={() => setTwoFactor(!twoFactor)}
                className={`relative w-8 h-4.5 rounded-full transition-colors shrink-0 outline-none ${
                  twoFactor ? "bg-indigo-600" : "bg-slate-300"
                }`}
              >
                <span className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-white transition-all shadow-sm ${
                  twoFactor ? "translate-x-3.5" : "translate-x-0"
                }`} />
              </button>
            </div>

            {/* Toggle 4 */}
            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <div className="flex flex-col max-w-[75%]">
                <span className="font-bold text-slate-700 text-[10px]">Maintain Audit Logs</span>
                <span className="text-[9px] text-slate-400">Track and log important user actions</span>
              </div>
              <button 
                onClick={() => setAuditLogs(!auditLogs)}
                className={`relative w-8 h-4.5 rounded-full transition-colors shrink-0 outline-none ${
                  auditLogs ? "bg-indigo-600" : "bg-slate-300"
                }`}
              >
                <span className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-white transition-all shadow-sm ${
                  auditLogs ? "translate-x-3.5" : "translate-x-0"
                }`} />
              </button>
            </div>

            {/* Dropdown 5 */}
            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <div className="flex flex-col max-w-[70%]">
                <span className="font-bold text-slate-700 text-[10px]">Auto Logout</span>
                <span className="text-[9px] text-slate-400">Automatically logout inactive users</span>
              </div>
              <select 
                value={autoLogout} 
                onChange={(e) => setAutoLogout(e.target.value)}
                className="h-6 border border-slate-200 rounded-md px-1 bg-white text-[10px] outline-none font-semibold cursor-pointer w-24"
              >
                <option>30 minutes</option>
                <option>1 hour</option>
                <option>4 hours</option>
                <option>Never</option>
              </select>
            </div>

            {/* Toggle 6 */}
            <div className="flex items-center justify-between py-1">
              <div className="flex flex-col max-w-[75%]">
                <span className="font-bold text-slate-700 text-[10px]">Enable Maintenance Mode</span>
                <span className="text-[9px] text-slate-400">Put platform in maintenance mode</span>
              </div>
              <button 
                onClick={() => setMaintenanceMode(!maintenanceMode)}
                className={`relative w-8 h-4.5 rounded-full transition-colors shrink-0 outline-none ${
                  maintenanceMode ? "bg-indigo-600" : "bg-slate-300"
                }`}
              >
                <span className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-white transition-all shadow-sm ${
                  maintenanceMode ? "translate-x-3.5" : "translate-x-0"
                }`} />
              </button>
            </div>
          </div>
        </div>

        {/* 4. File & Storage Card */}
        <div className="bg-white border border-slate-100 rounded-xl p-3.5 flex flex-col shadow-sm">
          <div className="flex items-center gap-2 border-b border-dashed border-slate-100 pb-2 mb-2.5 flex-shrink-0">
            <div className="w-7 h-7 rounded-md bg-slate-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Icons.Cloud className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-slate-800 text-[11px] leading-tight">File & Storage</h2>
              <p className="text-[9.5px] text-slate-400">Manage file uploads and storage settings.</p>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-500 text-[9.5px]">Max File Upload Size</label>
              <select 
                value={maxUpload} 
                onChange={(e) => setMaxUpload(e.target.value)}
                className="h-8 border border-slate-200 rounded-md px-2 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all outline-none font-medium cursor-pointer"
              >
                <option>20 MB</option>
                <option>50 MB</option>
                <option>100 MB</option>
                <option>500 MB</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-500 text-[9.5px]">Allowed File Types</label>
              <input 
                type="text" 
                value={allowedTypes} 
                onChange={(e) => setAllowedTypes(e.target.value)}
                className="h-8 border border-slate-200 rounded-md px-2.5 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all outline-none font-medium"
                placeholder="jpg, png, pdf"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-500 text-[9.5px]">Storage Provider</label>
                <select 
                  value={storageProvider} 
                  onChange={(e) => setStorageProvider(e.target.value)}
                  className="h-8 border border-slate-200 rounded-md px-2 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all outline-none font-medium cursor-pointer"
                >
                  <option>Amazon S3</option>
                  <option>Google Cloud Storage</option>
                  <option>Local File System</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-slate-500 text-[9.5px]">Storage Region</label>
                <select 
                  value={storageRegion} 
                  onChange={(e) => setStorageRegion(e.target.value)}
                  className="h-8 border border-slate-200 rounded-md px-2 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all outline-none font-medium cursor-pointer"
                >
                  <option>Asia Pacific (Mumbai)</option>
                  <option>US East (N. Virginia)</option>
                  <option>Europe (Frankfurt)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-500 text-[9.5px]">Public Asset URL</label>
              <input 
                type="text" 
                value={publicAssetUrl} 
                onChange={(e) => setPublicAssetUrl(e.target.value)}
                className="h-8 border border-slate-200 rounded-md px-2.5 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all outline-none font-medium"
              />
            </div>
          </div>
        </div>

        {/* 5. Data & Performance Card */}
        <div className="bg-white border border-slate-100 rounded-xl p-3.5 flex flex-col shadow-sm">
          <div className="flex items-center gap-2 border-b border-dashed border-slate-100 pb-2 mb-2.5 flex-shrink-0">
            <div className="w-7 h-7 rounded-md bg-slate-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Icons.Database className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-slate-800 text-[11px] leading-tight">Data & Performance</h2>
              <p className="text-[9.5px] text-slate-400">Optimize performance and data management.</p>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-500 text-[9.5px]">Data Backup Frequency</label>
              <select 
                value={backupFreq} 
                onChange={(e) => setBackupFreq(e.target.value)}
                className="h-8 border border-slate-200 rounded-md px-2 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all outline-none font-medium cursor-pointer"
              >
                <option>Daily</option>
                <option>Weekly</option>
                <option>Monthly</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-500 text-[9.5px]">Data Retention Period</label>
              <select 
                value={retentionPeriod} 
                onChange={(e) => setRetentionPeriod(e.target.value)}
                className="h-8 border border-slate-200 rounded-md px-2 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all outline-none font-medium cursor-pointer"
              >
                <option>365 days</option>
                <option>90 days</option>
                <option>180 days</option>
                <option>Indefinitely</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-500 text-[9.5px]">Cache Duration</label>
              <select 
                value={cacheDuration} 
                onChange={(e) => setCacheDuration(e.target.value)}
                className="h-8 border border-slate-200 rounded-md px-2 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all outline-none font-medium cursor-pointer"
              >
                <option>1 hour</option>
                <option>15 minutes</option>
                <option>6 hours</option>
                <option>24 hours</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-500 text-[9.5px]">Pagination Limit</label>
              <div className="flex items-center gap-2">
                <input 
                  type="number" 
                  value={paginationLimit} 
                  onChange={(e) => setPaginationLimit(Number(e.target.value))}
                  className="h-8 border border-slate-200 rounded-md px-2.5 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all outline-none font-medium w-24"
                />
                <span className="text-[10px] text-slate-400 font-semibold">Records per page</span>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-500 text-[9.5px]">Background Job Retry</label>
              <select 
                value={backgroundRetries} 
                onChange={(e) => setBackgroundRetries(e.target.value)}
                className="h-8 border border-slate-200 rounded-md px-2 bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 transition-all outline-none font-medium cursor-pointer"
              >
                <option>3 attempts</option>
                <option>1 attempt</option>
                <option>5 attempts</option>
              </select>
            </div>
          </div>
        </div>

        {/* 6. Appearance Card */}
        <div className="bg-white border border-slate-100 rounded-xl p-3.5 flex flex-col shadow-sm">
          <div className="flex items-center gap-2 border-b border-dashed border-slate-100 pb-2 mb-2.5 flex-shrink-0">
            <div className="w-7 h-7 rounded-md bg-slate-50 text-indigo-600 flex items-center justify-center shrink-0">
              <Icons.Palette className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-slate-800 text-[11px] leading-tight">Appearance</h2>
              <p className="text-[9.5px] text-slate-400">Customize the look and feel of the platform.</p>
            </div>
          </div>

          <div className="space-y-2.5">
            {/* Primary Color Picker */}
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-500 text-[9.5px]">Primary Color</label>
              <div className="flex items-center gap-2">
                <div 
                  onClick={() => document.getElementById("react-picker-primary")?.click()}
                  className="w-6 h-6 rounded-md border border-slate-200 cursor-pointer shadow-inner"
                  style={{ backgroundColor: primaryColor }}
                />
                <input 
                  type="color" 
                  id="react-picker-primary" 
                  value={primaryColor} 
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="hidden" 
                />
                <input 
                  type="text" 
                  value={primaryColor} 
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="h-8 border border-slate-200 rounded-md px-2 bg-white focus:border-indigo-500 outline-none font-bold uppercase w-24 text-[10px]"
                />
              </div>
            </div>

            {/* Secondary Color Picker */}
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-500 text-[9.5px]">Secondary Color</label>
              <div className="flex items-center gap-2">
                <div 
                  onClick={() => document.getElementById("react-picker-secondary")?.click()}
                  className="w-6 h-6 rounded-md border border-slate-200 cursor-pointer shadow-inner"
                  style={{ backgroundColor: secondaryColor }}
                />
                <input 
                  type="color" 
                  id="react-picker-secondary" 
                  value={secondaryColor} 
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  className="hidden" 
                />
                <input 
                  type="text" 
                  value={secondaryColor} 
                  onChange={(e) => setSecondaryColor(e.target.value)}
                  className="h-8 border border-slate-200 rounded-md px-2 bg-white focus:border-indigo-500 outline-none font-bold uppercase w-24 text-[10px]"
                />
              </div>
            </div>

            {/* Sidebar Style Radios */}
            <div className="flex flex-col gap-1">
              <label className="font-semibold text-slate-500 text-[9.5px]">Sidebar Style</label>
              <div className="flex gap-4 items-center h-8">
                <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-slate-700">
                  <input 
                    type="radio" 
                    name="sidebarStyle" 
                    value="light" 
                    checked={sidebarStyle === "light"} 
                    onChange={() => setSidebarStyle("light")}
                    className="w-3.5 h-3.5 text-indigo-600 border-slate-300 focus:ring-indigo-500"
                  />
                  Light
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer font-semibold text-slate-700">
                  <input 
                    type="radio" 
                    name="sidebarStyle" 
                    value="dark" 
                    checked={sidebarStyle === "dark"} 
                    onChange={() => setSidebarStyle("dark")}
                    className="w-3.5 h-3.5 text-indigo-600 border-slate-300 focus:ring-indigo-500"
                  />
                  Dark
                </label>
              </div>
            </div>

            {/* Compact Mode Switch */}
            <div className="flex items-center justify-between py-1 border-b border-slate-50">
              <div className="flex flex-col max-w-[75%]">
                <span className="font-bold text-slate-700 text-[10px]">Compact Mode</span>
                <span className="text-[9px] text-slate-400">Reduce spacing and padding</span>
              </div>
              <button 
                onClick={() => setCompactMode(!compactMode)}
                className={`relative w-8 h-4.5 rounded-full transition-colors shrink-0 outline-none ${
                  compactMode ? "bg-indigo-600" : "bg-slate-300"
                }`}
              >
                <span className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-white transition-all shadow-sm ${
                  compactMode ? "translate-x-3.5" : "translate-x-0"
                }`} />
              </button>
            </div>

            {/* Show Breadcrumbs Switch */}
            <div className="flex items-center justify-between py-1">
              <div className="flex flex-col max-w-[75%]">
                <span className="font-bold text-slate-700 text-[10px]">Show Breadcrumbs</span>
                <span className="text-[9px] text-slate-400">Show navigation breadcrumbs</span>
              </div>
              <button 
                onClick={() => setShowBreadcrumbs(!showBreadcrumbs)}
                className={`relative w-8 h-4.5 rounded-full transition-colors shrink-0 outline-none ${
                  showBreadcrumbs ? "bg-indigo-600" : "bg-slate-300"
                }`}
              >
                <span className={`absolute top-0.5 left-0.5 w-3.5 h-3.5 rounded-full bg-white transition-all shadow-sm ${
                  showBreadcrumbs ? "translate-x-3.5" : "translate-x-0"
                }`} />
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Bottom Information Banner */}
      <div className="bg-blue-50 border border-blue-100 rounded-lg p-2.5 flex items-center gap-2 flex-shrink-0">
        <Icons.Info className="w-4 h-4 text-blue-500 shrink-0" />
        <span className="text-[10px] text-blue-700 font-semibold leading-normal">
          Changes made here will apply to the entire platform. Some settings may require users to log in again.
        </span>
      </div>

      {/* Floating Toast Container */}
      <div className="fixed bottom-5 right-5 flex flex-col gap-2 z-50">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg shadow-lg text-[10px] font-bold text-white transition-all duration-300 animate-in fade-in slide-in-from-bottom-2 ${
              toast.type === "success" ? "bg-emerald-600" : "bg-blue-600"
            }`}
          >
            {toast.type === "success" ? (
              <Icons.Check className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Icons.Info className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

    </div>
  );
}
