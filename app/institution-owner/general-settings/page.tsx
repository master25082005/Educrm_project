"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import {
  Save,
  CheckCircle,
  Mail,
  Phone,
  Globe,
  MapPin,
  Upload,
  ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";

export default function GeneralSettingsPage() {
  const [mounted, setMounted] = useState(false);
  const [showSavedToast, setShowSavedToast] = useState(false);

  // --- STATE FOR RETAINED CONFIGURATIONS ---

  // 1. System Preferences States
  const [timeFormat, setTimeFormat] = useState("12 Hour (10:30 AM)");
  const [currency, setCurrency] = useState("INR (₹) - Indian Rupee");
  const [language, setLanguage] = useState("English");

  // 2. Institute Profile States
  const [instituteName, setInstituteName] = useState("EduCRM AI Institute");
  const [instituteCode, setInstituteCode] = useState("ECI001");
  const [instituteType, setInstituteType] = useState("Private");
  const [regNumber, setRegNumber] = useState("U80900DL2020PTC123456");
  const [estYear, setEstYear] = useState("2020");
  const [affiliatedTo, setAffiliatedTo] = useState("University of Delhi");
  const [shortName, setShortName] = useState("ECI");
  const [gstNumber, setGstNumber] = useState("07ABCDE1234F1Z5");
  const [website, setWebsite] = useState("https://educrm.ai");

  const [address, setAddress] = useState("123, Education Street, Knowledge Park, New Delhi - 110001, India");
  const [email, setEmail] = useState("info@educrm.ai");
  const [phone, setPhone] = useState("+91 98765 43210");
  const [altPhone, setAltPhone] = useState("+91 91234 56789");
  const [city, setCity] = useState("New Delhi");
  const [profileState, setProfileState] = useState("Delhi");
  const [country, setCountry] = useState("India");
  const [pincode, setPincode] = useState("110001");

  const [logoUrl, setLogoUrl] = useState("");
  const [faviconUrl, setFaviconUrl] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#6C3AFF");
  const [secondaryColor, setSecondaryColor] = useState("#1E293B");
  const [aboutInstitute, setAboutInstitute] = useState(
    "EduCRM AI Institute is committed to providing quality education and holistic development through innovative teaching and learning methods."
  );

  // --- INITIALIZE AND MOUNT SYSTEM ---
  useEffect(() => {
    setMounted(true);

    // Load configs from local storage if existing
    const stored = localStorage.getItem("educrm_general_settings");
    if (stored) {
      try {
        const data = JSON.parse(stored);

        // System Preferences
        if (data.timeFormat) setTimeFormat(data.timeFormat);
        if (data.currency) setCurrency(data.currency);
        if (data.language) setLanguage(data.language);

        // Institute Profile
        if (data.instituteName) setInstituteName(data.instituteName);
        if (data.instituteCode) setInstituteCode(data.instituteCode);
        if (data.instituteType) setInstituteType(data.instituteType);
        if (data.regNumber) setRegNumber(data.regNumber);
        if (data.estYear) setEstYear(data.estYear);
        if (data.affiliatedTo) setAffiliatedTo(data.affiliatedTo);
        if (data.shortName) setShortName(data.shortName);
        if (data.gstNumber) setGstNumber(data.gstNumber);
        if (data.website) setWebsite(data.website);
        if (data.address) setAddress(data.address);
        if (data.email) setEmail(data.email);
        if (data.phone) setPhone(data.phone);
        if (data.altPhone) setAltPhone(data.altPhone);
        if (data.city) setCity(data.city);
        if (data.profileState) setProfileState(data.profileState);
        if (data.country) setCountry(data.country);
        if (data.pincode) setPincode(data.pincode);
        if (data.logoUrl) setLogoUrl(data.logoUrl);
        if (data.faviconUrl) setFaviconUrl(data.faviconUrl);
        if (data.primaryColor) setPrimaryColor(data.primaryColor);
        if (data.secondaryColor) setSecondaryColor(data.secondaryColor);
        if (data.aboutInstitute) setAboutInstitute(data.aboutInstitute);
      } catch (e) {
        console.error("Error loading configs from localStorage", e);
      }
    }
  }, []);

  // --- SAVE ACTION ---
  const handleSave = async () => {
    const dataToSave = {
      id: 1,
      institute_name: instituteName,
      institute_code: instituteCode,
      email: email,
      phone: phone,
      address: address,
      website: website,
      settings_json: {
        timeFormat,
        currency,
        language,
        instituteType,
        regNumber,
        estYear,
        affiliatedTo,
        shortName,
        gstNumber,
        city,
        profileState,
        country,
        pincode,
        primaryColor,
        secondaryColor,
        aboutInstitute
      }
    };

    // Save to local storage
    localStorage.setItem("educrm_general_settings", JSON.stringify({
      timeFormat,
      currency,
      language,
      instituteName,
      instituteCode,
      instituteType,
      regNumber,
      estYear,
      affiliatedTo,
      shortName,
      gstNumber,
      website,
      address,
      email,
      phone,
      altPhone,
      city,
      profileState,
      country,
      pincode,
      logoUrl,
      faviconUrl,
      primaryColor,
      secondaryColor,
      aboutInstitute
    }));

    try {
      await supabase.from("admission_settings").upsert(dataToSave);
      setShowSavedToast(true);
      setTimeout(() => {
        setShowSavedToast(false);
      }, 3000);
    } catch (err) {
      console.error("Error saving settings to Supabase:", err);
    }
  };

  // File Upload Handlers (Reading as base64 Data URI)
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("File size exceeds 2MB limit.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFaviconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 1 * 1024 * 1024) {
        alert("File size exceeds 1MB limit.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFaviconUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (!mounted) return null;

  // Options lists for dropdown selects
  const instituteTypeOptions = [
    { value: "Private", label: "Private" },
    { value: "Public / Government", label: "Public / Government" },
    { value: "Semi-Government", label: "Semi-Government" },
    { value: "Trust / NGO", label: "Trust / NGO" }
  ];

  const stateOptions = [
    { value: "Delhi", label: "Delhi" },
    { value: "Maharashtra", label: "Maharashtra" },
    { value: "Karnataka", label: "Karnataka" },
    { value: "Tamil Nadu", label: "Tamil Nadu" },
    { value: "Telangana", label: "Telangana" }
  ];

  const countryOptions = [
    { value: "India", label: "India" },
    { value: "United States", label: "United States" },
    { value: "United Kingdom", label: "United Kingdom" },
    { value: "Singapore", label: "Singapore" }
  ];

  const timeFormatOptions = [
    { value: "12 Hour (10:30 AM)", label: "12 Hour (10:30 AM)" },
    { value: "24 Hour (10:30)", label: "24 Hour (10:30)" }
  ];

  const currencyOptions = [
    { value: "INR (₹) - Indian Rupee", label: "INR (₹) - Indian Rupee" },
    { value: "USD ($) - US Dollar", label: "USD ($) - US Dollar" },
    { value: "GBP (£) - British Pound", label: "GBP (£) - British Pound" },
    { value: "EUR (€) - Euro", label: "EUR (€) - Euro" }
  ];

  const languageOptions = [
    { value: "English", label: "English" },
    { value: "Hindi", label: "Hindi" },
    { value: "Spanish", label: "Spanish" },
    { value: "French", label: "French" }
  ];

  return (
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans">
      <div className="flex-grow p-4 flex flex-col space-y-4 w-full">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-3 mb-2 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/institution-owner/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">Dashboard</Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">General Settings</span>
            </nav>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                <span className="text-[16px] font-bold">⚙️</span>
              </div>
              <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none font-sans">
                General Settings
              </h1>
            </div>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5 pl-10">
              Manage system preferences and configuration settings for your institute.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0 self-end md:self-center">
            <button
              onClick={handleSave}
              className="h-10 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm hover:shadow-md active:scale-[0.98] transition-all"
            >
              <Save className="w-4 h-4" /> Save Changes
            </button>
          </div>
        </div>

        {/* Content Content Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start pb-4">
          {/* Left Column: Form Sections */}
          <div className="lg:col-span-2 space-y-4">
            
            {/* Card 1: Institute Information */}
            <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm space-y-4 text-left">
              <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                <span>Institute Information</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">Institute Name *</label>
                  <input
                    type="text"
                    required
                    value={instituteName}
                    onChange={(e) => setInstituteName(e.target.value)}
                    className="h-9 px-3 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] text-slate-800 font-bold transition-colors"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">Institute Code *</label>
                  <input
                    type="text"
                    required
                    value={instituteCode}
                    onChange={(e) => setInstituteCode(e.target.value)}
                    className="h-9 px-3 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] text-slate-800 font-bold transition-colors"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">Institute Type</label>
                  <EduSelect
                    value={instituteType}
                    onChange={(val) => setInstituteType(val)}
                    options={instituteTypeOptions}
                    placeholder="Select Type"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">Registration Number</label>
                  <input
                    type="text"
                    value={regNumber}
                    onChange={(e) => setRegNumber(e.target.value)}
                    className="h-9 px-3 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] text-slate-800 font-bold transition-colors"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">Establishment Year</label>
                  <input
                    type="text"
                    value={estYear}
                    onChange={(e) => setEstYear(e.target.value)}
                    className="h-9 px-3 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] text-slate-800 font-bold transition-colors"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">Affiliated To</label>
                  <input
                    type="text"
                    value={affiliatedTo}
                    onChange={(e) => setAffiliatedTo(e.target.value)}
                    className="h-9 px-3 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] text-slate-800 font-bold transition-colors"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">Short Name</label>
                  <input
                    type="text"
                    value={shortName}
                    onChange={(e) => setShortName(e.target.value)}
                    className="h-9 px-3 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] text-slate-800 font-bold transition-colors"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">GST Number</label>
                  <input
                    type="text"
                    value={gstNumber}
                    onChange={(e) => setGstNumber(e.target.value)}
                    className="h-9 px-3 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] text-slate-800 font-bold transition-colors"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">Website</label>
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="h-9 px-3 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] text-slate-800 font-bold transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Card 2: Contact Information */}
            <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm space-y-4 text-left">
              <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                <span>Contact Information</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                <div className="sm:col-span-2 flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">Address *</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="h-9 px-3 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] text-slate-800 font-bold transition-colors"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">Email *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-9 px-3 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] text-slate-800 font-bold transition-colors"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">Phone *</label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="h-9 px-3 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] text-slate-800 font-bold transition-colors"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">Alternate Phone</label>
                  <input
                    type="text"
                    value={altPhone}
                    onChange={(e) => setAltPhone(e.target.value)}
                    className="h-9 px-3 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] text-slate-800 font-bold transition-colors"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">City *</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="h-9 px-3 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] text-slate-800 font-bold transition-colors"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">State *</label>
                  <EduSelect
                    value={profileState}
                    onChange={(val) => setProfileState(val)}
                    options={stateOptions}
                    placeholder="Select State"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">Country *</label>
                  <EduSelect
                    value={country}
                    onChange={(val) => setCountry(val)}
                    options={countryOptions}
                    placeholder="Select Country"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">Pincode *</label>
                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="h-9 px-3 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] text-slate-800 font-bold transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Card 3: Logo & Branding */}
            <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm space-y-4 text-left">
              <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                <span>Logo & Branding</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {/* Logo Upload Box */}
                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">Institute Logo *</label>
                  <div className="flex items-center gap-3 border border-slate-150 p-2.5 rounded-xl bg-slate-50/50">
                    <div className="w-11 h-11 border border-slate-200 bg-white rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                      {logoUrl ? (
                        <img src={logoUrl} alt="Logo" className="w-full h-full object-contain" />
                      ) : (
                        <div className="text-[20px] font-black text-[#6C3AFF] select-none">🎓</div>
                      )}
                    </div>
                    <div className="flex flex-col gap-1 items-start">
                      <label className="h-7 px-2.5 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg text-[10.5px] font-extrabold flex items-center gap-1 cursor-pointer select-none text-slate-600 shadow-3xs">
                        <Upload className="w-3 h-3 text-slate-400" />
                        <span>Change Logo</span>
                        <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                      </label>
                      <span className="text-[8.5px] text-slate-400 font-bold leading-none">JPG, PNG (Max 2MB)</span>
                    </div>
                  </div>
                </div>

                {/* Favicon Upload Box */}
                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">Favicon (Optional)</label>
                  <div className="flex items-center gap-3 border border-slate-150 p-2.5 rounded-xl bg-slate-50/50">
                    <div className="w-11 h-11 border border-slate-200 bg-white rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                      {faviconUrl ? (
                        <img src={faviconUrl} alt="Favicon" className="w-6 h-6 object-contain" />
                      ) : (
                        <div className="text-[16px] font-black text-slate-400 select-none">🔔</div>
                      )}
                    </div>
                    <div className="flex flex-col gap-1 items-start">
                      <label className="h-7 px-2.5 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg text-[10.5px] font-extrabold flex items-center gap-1 cursor-pointer select-none text-slate-600 shadow-3xs">
                        <Upload className="w-3 h-3 text-slate-400" />
                        <span>Change Favicon</span>
                        <input type="file" accept="image/*" className="hidden" onChange={handleFaviconUpload} />
                      </label>
                      <span className="text-[8.5px] text-slate-400 font-bold leading-none">ICO, PNG (Max 1MB)</span>
                    </div>
                  </div>
                </div>

                {/* Primary Color Pick box */}
                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">Primary Color</label>
                  <div className="relative flex items-center h-9 px-3 border border-slate-200 rounded-xl bg-white select-none">
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-5 h-5 border-none rounded-md cursor-pointer outline-none shrink-0 p-0"
                    />
                    <input
                      type="text"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-full h-full border-none outline-none font-bold text-slate-800 text-[12.5px] bg-transparent pl-2.5 font-mono"
                    />
                  </div>
                </div>

                {/* Secondary Color Pick box */}
                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">Secondary Color</label>
                  <div className="relative flex items-center h-9 px-3 border border-slate-200 rounded-xl bg-white select-none">
                    <input
                      type="color"
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                      className="w-5 h-5 border-none rounded-md cursor-pointer outline-none shrink-0 p-0"
                    />
                    <input
                      type="text"
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                      className="w-full h-full border-none outline-none font-bold text-slate-800 text-[12.5px] bg-transparent pl-2.5 font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Card 4: About Institute */}
            <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm flex flex-col text-left space-y-3.5">
              <div className="flex justify-between items-center mb-1">
                <label className="text-[13.5px] font-bold text-slate-850 flex items-center gap-2">
                  <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                  <span>About Institute</span>
                </label>
                <span className="text-[10px] text-slate-400 font-bold">{aboutInstitute.length}/500</span>
              </div>
              <textarea
                rows={4}
                maxLength={500}
                value={aboutInstitute}
                onChange={(e) => setAboutInstitute(e.target.value)}
                className="p-3 border border-slate-200 rounded-xl text-[12px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] font-semibold transition-colors resize-none font-sans"
              />
            </div>
          </div>

          {/* Right Column: Preferences, System Info & Preview */}
          <div className="lg:col-span-1 space-y-4 flex flex-col items-stretch text-left">
            {/* Card 5: System Preferences */}
            <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm space-y-4">
              <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                <span>System Preferences</span>
              </h3>

              <div className="flex flex-col gap-3">
                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">Time Format</label>
                  <EduSelect
                    value={timeFormat}
                    onChange={(val) => setTimeFormat(val)}
                    options={timeFormatOptions}
                    placeholder="Select Time Format"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">Currency</label>
                  <EduSelect
                    value={currency}
                    onChange={(val) => setCurrency(val)}
                    options={currencyOptions}
                    placeholder="Select Currency"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-slate-500 font-bold mb-1 text-[11px] uppercase tracking-wider">Language</label>
                  <EduSelect
                    value={language}
                    onChange={(val) => setLanguage(val)}
                    options={languageOptions}
                    placeholder="Select Language"
                  />
                </div>
              </div>
            </div>

            {/* Card 6: System Information */}
            <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-sm space-y-4">
              <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 flex items-center gap-2">
                <span className="w-1.5 h-3 bg-[#6C3AFF] rounded-full" />
                <span>System Information</span>
              </h3>

              <div className="flex flex-col gap-2.5 font-bold text-[12px] text-slate-600">
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-400 font-bold">Application Name</span>
                  <span className="text-slate-800 font-black">EduCRM AI</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-400 font-bold">Version</span>
                  <span className="text-slate-800 font-black">2.5.1</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-400 font-bold">Environment</span>
                  <span className="text-slate-800 font-black">Production</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-1.5">
                  <span className="text-slate-400 font-bold">License</span>
                  <span className="text-slate-800 font-black">Enterprise</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span className="text-slate-400 font-bold">Last Updated</span>
                  <span className="text-slate-800 font-bold text-[11px]">31 May 2025, 10:30 AM</span>
                </div>
              </div>
            </div>

            {/* Card 7: Preview Card */}
            <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-sm space-y-4 flex flex-col font-sans">
              <h4 className="text-[13.5px] font-bold text-slate-855 border-b border-slate-50 pb-1.5 flex items-center justify-between mb-1 text-slate-800">
                <span>Preview Card</span>
              </h4>

              {/* Live Brand Preview Card Frame */}
              <div className="border border-slate-200 rounded-xl overflow-hidden flex flex-col bg-white">
                {/* Mock Cover Background */}
                <div
                  className="h-28 relative flex items-end justify-center pb-2 bg-gradient-to-tr"
                  style={{ backgroundImage: `linear-gradient(135deg, ${primaryColor}dd, ${secondaryColor}ef)` }}
                >
                  <div className="absolute inset-0 bg-black/10" />
                  <div className="text-white text-[10px] font-bold px-2 py-0.5 rounded bg-black/25 absolute top-2 right-2">
                    Live Preview
                  </div>

                  {/* Circle overlapping Logo container */}
                  <div className="w-16 h-16 border-2 border-white rounded-full bg-white shadow-md flex items-center justify-center overflow-hidden translate-y-8 select-none z-10">
                    {logoUrl ? (
                      <img src={logoUrl} alt="Preview Logo" className="w-full h-full object-contain" />
                    ) : (
                      <div className="text-[30px] font-black text-[#6C3AFF]" style={{ color: primaryColor }}>🎓</div>
                    )}
                  </div>
                </div>

                {/* Card Info Fields below */}
                <div className="pt-10 px-3 pb-3 flex flex-col gap-3 text-center">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[13.5px] font-black text-slate-900 leading-snug break-all px-1">
                      {instituteName || "EduCRM AI Institute"}
                    </span>
                    <span className="text-[9.5px] text-slate-450 font-bold leading-normal text-slate-400">
                      {instituteCode || "ECI001"} | Est. {estYear || "2020"} | Affiliated to {affiliatedTo || "University of Delhi"}
                    </span>
                  </div>

                  <hr className="border-slate-100" />

                  <div className="space-y-1.5 text-left text-[10.5px] font-bold text-slate-600 px-1">
                    <div className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-450 shrink-0 mt-0.5 text-slate-400" style={{ color: primaryColor }} />
                      <span className="leading-tight text-slate-600">{address || "123, Education Street, New Delhi, India"}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-slate-450 shrink-0 text-slate-400" style={{ color: primaryColor }} />
                      <span className="truncate text-slate-600">{email || "info@educrm.ai"}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-slate-450 shrink-0 text-slate-400" style={{ color: primaryColor }} />
                      <span className="text-slate-600">{phone || "+91 98765 43210"}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-slate-450 shrink-0 text-slate-400" style={{ color: primaryColor }} />
                      <span className="truncate" style={{ color: primaryColor }}>{website || "https://educrm.ai"}</span>
                    </div>
                  </div>

                  <hr className="border-slate-100" />

                  <div className="text-left px-1 mt-0.5">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">About Us</span>
                    <p className="text-[10.5px] text-slate-500 font-medium leading-relaxed mt-1 line-clamp-4 select-text">
                      {aboutInstitute || "Institution description text appears here..."}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Saved toast notification */}
      {showSavedToast && (
        <div className="fixed bottom-4 right-4 bg-emerald-500 text-white font-extrabold text-[12.5px] px-4 py-2.5 rounded-xl shadow-lg border border-emerald-600 flex items-center gap-2 z-50 select-none animate-bounce">
          <CheckCircle className="w-4.5 h-4.5" />
          <span>Settings saved successfully!</span>
        </div>
      )}
    </div>
  );
}
