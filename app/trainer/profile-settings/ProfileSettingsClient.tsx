"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { CustomDatePicker } from "@/components/ui/CustomDatePicker";
import {
  Camera,
  Mail,
  Phone,
  CreditCard,
  Building2,
  Calendar,
  ExternalLink,
  User,
  Briefcase,
  SlidersHorizontal,
  Check,
  X,
  ShieldCheck,
  MapPin,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import type { ProfileSettingsActionResponse } from "./types";
import { DEFAULT_AVATAR } from "./constants";
import { updateProfileSettings, updateProfilePhoto } from "./actions";

// Design System Components
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/card";
import Badge from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import TrainerPageLayout from "@/components/ui/TrainerPageLayout";

interface ProfileSettingsClientProps {
  response: ProfileSettingsActionResponse;
}

export default function ProfileSettingsClient({ response }: ProfileSettingsClientProps) {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const [formData, setFormData] = useState({
    fullName: response.data?.fullName ?? "",
    email: response.data?.email ?? "",
    phone: response.data?.phone ?? "",
    dob: response.data?.dob ?? "",
    gender: response.data?.gender ?? "",
    language: response.data?.language ?? "English",
    designation: response.data?.designation ?? "",
    department: response.data?.department ?? "",
    qualification: response.data?.qualification ?? "",
    experience: response.data?.experience ?? "",
    specialization: response.data?.specialization ?? "",
    employeeId: response.data?.employeeId ?? "",
    defaultDashboard: response.data?.defaultDashboard ?? "My Classes",
    theme: response.data?.theme ?? "Light",
    timezone: response.data?.timezone ?? "(GMT+05:30) Asia/Kolkata",
    emailNotif: response.data?.emailNotif ?? true,
    smsNotif: response.data?.smsNotif ?? false,
    desktopNotif: response.data?.desktopNotif ?? true,
    shortBio: response.data?.shortBio ?? "",
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [profilePic, setProfilePic] = useState(response.data?.profilePic || DEFAULT_AVATAR);
  const [isPublicProfileModalOpen, setIsPublicProfileModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!response.success) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] h-full p-8 text-center bg-white rounded-2xl border border-[#e2e8f0] shadow-sm max-w-md mx-auto my-16 select-none font-inter text-left">
        <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center mb-4 border border-rose-100">
          <AlertCircle className="w-6 h-6 text-rose-600" />
        </div>
        <h3 className="text-[14px] font-extrabold text-[#1E1B4B] mb-2 tracking-tight">Failed to Load Profile</h3>
        <p className="text-[11.5px] font-semibold text-[#64748B] mb-6 max-w-[280px] leading-relaxed">
          {response.error?.message ?? "An unexpected database error occurred."}
        </p>
        <Button variant="primary" onClick={() => router.refresh()} leftIcon={<RefreshCw className="w-3.5 h-3.5" />}>
          Retry
        </Button>
      </div>
    );
  }

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSaveChanges = async () => {
    setIsSubmitting(true);
    setValidationErrors({});
    try {
      const res = await updateProfileSettings(formData);
      if (res.success) {
        showToast("Profile settings saved successfully!");
        router.refresh();
      } else {
        if (res.validationErrors) {
          setValidationErrors(res.validationErrors);
          showToast("Validation failed. Please check input fields.");
        } else {
          showToast(res.message || "An error occurred while saving.");
        }
      }
    } catch (err) {
      console.error("Error saving profile settings:", err);
      showToast("An unexpected error occurred while saving settings.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCameraClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];

      // Client-side quick checks
      const allowedMimes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
      if (!allowedMimes.includes(file.type)) {
        showToast("Unsupported format. Please upload PNG, JPEG, or WebP.");
        return;
      }
      if (file.size > 2 * 1024 * 1024) {
        showToast("File size must be under 2 MB.");
        return;
      }

      setIsUploading(true);
      try {
        const payload = new FormData();
        payload.append("file", file);

        const res = await updateProfilePhoto(payload);
        if (res.success && res.signedUrl) {
          setProfilePic(res.signedUrl);
          showToast("Profile picture updated successfully!");
          router.refresh();
        } else {
          showToast(res.message || "Failed to upload photo.");
        }
      } catch (err) {
        console.error("Error uploading photo:", err);
        showToast("An error occurred during photo upload.");
      } finally {
        setIsUploading(false);
      }
    }
  };

  return (
    <TrainerPageLayout scrollable={true} className="pb-8 pr-2">
      {/* Header section */}
      <PageHeader title="Profile Settings" description="Manage your profile information and preferences." />

      <div className="flex flex-col lg:flex-row gap-5 items-stretch">
        {/* Left Column - Profile Card */}
        <div className="w-full lg:w-[320px] flex-shrink-0 flex flex-col gap-4">
          <Card className="relative overflow-hidden flex flex-col pt-16 pb-6 px-6 relative z-10 border border-[#e2e8f0] h-full">
            <div className="h-32 bg-[#F5F2FF] w-full absolute top-0 left-0 z-0"></div>

            <div className="flex flex-col items-center relative z-10 border-b border-[#F1F5F9] pb-6">
              <div className="relative mb-3">
                <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-xs bg-white">
                  <img src={profilePic} alt={formData.fullName} className="w-full h-full object-cover" />
                  {isUploading && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <RefreshCw className="w-5 h-5 text-white animate-spin" />
                    </div>
                  )}
                </div>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={isUploading}
                />
                <button
                  onClick={handleCameraClick}
                  disabled={isUploading}
                  className={cn(
                    "absolute bottom-0 right-0 w-8 h-8 rounded-full bg-white border border-[#e2e8f0] text-[#613AF5] flex items-center justify-center shadow-xs hover:bg-slate-50 transition-all duration-300 hover:border-[#613AF5] hover:shadow-md cursor-pointer",
                    isUploading ? "opacity-50 cursor-not-allowed" : ""
                  )}
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>
              <h2 className="text-[15px] font-extrabold text-[#1E1B4B]">{formData.fullName}</h2>
              <p className="text-[10px] font-extrabold text-[#64748B] mt-1">{formData.designation || "Trainer"}</p>
              <div className="mt-3">
                <Badge variant="active">{response.data?.status ? response.data.status.toUpperCase() : "ACTIVE"}</Badge>
              </div>
            </div>

            <div className="py-6 flex flex-col gap-5 relative z-10">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-xl bg-[#F8FAFC] border border-[#e2e8f0] text-[#64748B] flex items-center justify-center flex-shrink-0">
                  <Mail className="w-4 h-4 text-slate-400" />
                </div>
                <div className="min-w-0">
                  <div className="text-[9.5px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-0.5">Email</div>
                  <div className="text-[11px] font-bold text-[#64748B] truncate">{formData.email}</div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-xl bg-[#F8FAFC] border border-[#e2e8f0] text-[#64748B] flex items-center justify-center flex-shrink-0">
                  <Phone className="w-4 h-4 text-slate-400" />
                </div>
                <div className="min-w-0">
                  <div className="text-[9.5px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-0.5">Phone</div>
                  <div className="text-[11px] font-bold text-[#64748B] truncate">{formData.phone || "N/A"}</div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-xl bg-[#F8FAFC] border border-[#e2e8f0] text-[#64748B] flex items-center justify-center flex-shrink-0">
                  <CreditCard className="w-4 h-4 text-slate-400" />
                </div>
                <div className="min-w-0">
                  <div className="text-[9.5px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-0.5">Employee ID</div>
                  <div className="text-[11px] font-bold text-[#64748B] truncate">{formData.employeeId || "N/A"}</div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-xl bg-[#F8FAFC] border border-[#e2e8f0] text-[#64748B] flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-4 h-4 text-slate-400" />
                </div>
                <div className="min-w-0">
                  <div className="text-[9.5px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-0.5">Department</div>
                  <div className="text-[11px] font-bold text-[#64748B] truncate">{formData.department || "N/A"}</div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-8 h-8 rounded-xl bg-[#F8FAFC] border border-[#e2e8f0] text-[#64748B] flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-4 h-4 text-slate-400" />
                </div>
                <div className="min-w-0">
                  <div className="text-[9.5px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-0.5">Joined On</div>
                  <div className="text-[11px] font-bold text-[#64748B] truncate">{response.data?.joinedOn || "N/A"}</div>
                </div>
              </div>
            </div>

            <div className="pt-0 mt-auto w-full relative z-10">
              <Button
                variant="outline"
                onClick={() => setIsPublicProfileModalOpen(true)}
                className="w-full flex items-center justify-center gap-1.5"
                leftIcon={<ExternalLink className="w-3.5 h-3.5" />}
              >
                View Public Profile
              </Button>
            </div>
          </Card>
        </div>

        {/* Right Column - Forms */}
        <div className="flex-grow flex flex-col gap-5 min-w-0">
          <Card className="p-6">
            <h3 className="text-[13px] font-black text-[#1E1B4B] uppercase tracking-wider mb-5 flex items-center gap-2 border-b border-[#e2e8f0] pb-2.5">
              <User className="w-4 h-4 text-[#613AF5]" /> Personal Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <div>
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-1.5 block">Full Name</label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData((prev) => ({ ...prev, fullName: e.target.value }))}
                  className={cn(
                    "w-full h-10 border rounded-xl text-[11px] font-bold text-[#64748B] bg-white px-3 py-2 outline-none transition-all focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] border-[#e2e8f0]",
                    validationErrors.fullName ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20" : ""
                  )}
                />
                {validationErrors.fullName && (
                  <span className="text-[9.5px] text-rose-500 font-bold mt-1 block">{validationErrors.fullName}</span>
                )}
              </div>
              <div>
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-1.5 block">Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  disabled
                  className="w-full h-10 border border-[#e2e8f0] rounded-xl text-[11px] font-bold text-[#94A3B8] bg-slate-50 px-3 py-2 outline-none cursor-not-allowed select-none"
                />
                <span className="text-[9.5px] font-bold text-[#94A3B8] mt-1 block">Managed by institution.</span>
              </div>
              <div>
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-1.5 block">Phone Number</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                  className={cn(
                    "w-full h-10 border rounded-xl text-[11px] font-bold text-[#64748B] bg-white px-3 py-2 outline-none transition-all focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] border-[#e2e8f0]",
                    validationErrors.phone ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20" : ""
                  )}
                />
                {validationErrors.phone && (
                  <span className="text-[9.5px] text-rose-500 font-bold mt-1 block">{validationErrors.phone}</span>
                )}
              </div>

              <div className="relative">
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-1.5 block">Date of Birth</label>
                <CustomDatePicker
                  value={(() => {
                    try {
                      const d = new Date(formData.dob);
                      return isNaN(d.getTime()) ? "" : d.toISOString().split("T")[0];
                    } catch {
                      return "";
                    }
                  })()}
                  onChange={(val) => {
                    const d = new Date(val);
                    if (!isNaN(d.getTime())) {
                      setFormData((prev) => ({
                        ...prev,
                        dob: d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
                      }));
                    } else {
                      setFormData((prev) => ({ ...prev, dob: val }));
                    }
                  }}
                  placeholder="Select Date"
                />
                {validationErrors.dob && (
                  <span className="text-[9.5px] text-rose-500 font-bold mt-1 block">{validationErrors.dob}</span>
                )}
              </div>
              <div>
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-1.5 block">Gender</label>
                <CustomSelect
                  options={[
                    { value: "Male", label: "Male" },
                    { value: "Female", label: "Female" },
                    { value: "Other", label: "Other" },
                  ]}
                  value={formData.gender}
                  onChange={(val) => setFormData((prev) => ({ ...prev, gender: val }))}
                  className="!h-10 !py-2 !px-3 !rounded-xl !text-[#64748B] !border-[#e2e8f0]"
                />
              </div>
              <div>
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-1.5 block">Language Preference</label>
                <CustomSelect
                  options={[
                    { value: "English", label: "English" },
                    { value: "Hindi", label: "Hindi" },
                    { value: "Spanish", label: "Spanish" },
                  ]}
                  value={formData.language}
                  onChange={(val) => setFormData((prev) => ({ ...prev, language: val }))}
                  className="!h-10 !py-2 !px-3 !rounded-xl !text-[#64748B] !border-[#e2e8f0]"
                />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-[13px] font-black text-[#1E1B4B] uppercase tracking-wider mb-5 flex items-center gap-2 border-b border-[#e2e8f0] pb-2.5">
              <Briefcase className="w-4 h-4 text-[#613AF5]" /> Professional Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              <div>
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-1.5 block">Designation</label>
                <input
                  type="text"
                  value={formData.designation}
                  onChange={(e) => setFormData((prev) => ({ ...prev, designation: e.target.value }))}
                  className={cn(
                    "w-full h-10 border rounded-xl text-[11px] font-bold text-[#64748B] bg-white px-3 py-2 outline-none transition-all focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] border-[#e2e8f0]",
                    validationErrors.designation ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20" : ""
                  )}
                />
                {validationErrors.designation && (
                  <span className="text-[9.5px] text-rose-500 font-bold mt-1 block">{validationErrors.designation}</span>
                )}
              </div>
              <div>
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-1.5 block">Department</label>
                <input
                  type="text"
                  value={formData.department}
                  disabled
                  className="w-full h-10 border border-[#e2e8f0] rounded-xl text-[11px] font-bold text-[#94A3B8] bg-slate-50 px-3 py-2 outline-none cursor-not-allowed select-none"
                />
                <span className="text-[9.5px] font-bold text-[#94A3B8] mt-1 block">Managed by institution.</span>
              </div>
              <div>
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-1.5 block">Qualification</label>
                <input
                  type="text"
                  value={formData.qualification}
                  onChange={(e) => setFormData((prev) => ({ ...prev, qualification: e.target.value }))}
                  className={cn(
                    "w-full h-10 border rounded-xl text-[11px] font-bold text-[#64748B] bg-white px-3 py-2 outline-none transition-all focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] border-[#e2e8f0]",
                    validationErrors.qualification ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20" : ""
                  )}
                />
                {validationErrors.qualification && (
                  <span className="text-[9.5px] text-rose-500 font-bold mt-1 block">{validationErrors.qualification}</span>
                )}
              </div>

              <div>
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-1.5 block">Experience</label>
                <input
                  type="text"
                  value={formData.experience}
                  disabled
                  className="w-full h-10 border border-[#e2e8f0] rounded-xl text-[11px] font-bold text-[#94A3B8] bg-slate-50 px-3 py-2 outline-none cursor-not-allowed select-none"
                />
                <span className="text-[9.5px] font-bold text-[#94A3B8] mt-1 block">Managed by institution.</span>
              </div>
              <div>
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-1.5 block">Specialization</label>
                <input
                  type="text"
                  value={formData.specialization}
                  onChange={(e) => setFormData((prev) => ({ ...prev, specialization: e.target.value }))}
                  className={cn(
                    "w-full h-10 border rounded-xl text-[11px] font-bold text-[#64748B] bg-white px-3 py-2 outline-none transition-all focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] border-[#e2e8f0]",
                    validationErrors.specialization ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20" : ""
                  )}
                />
                {validationErrors.specialization && (
                  <span className="text-[9.5px] text-rose-500 font-bold mt-1 block">{validationErrors.specialization}</span>
                )}
              </div>
              <div>
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-1.5 block">Employee ID</label>
                <input
                  type="text"
                  value={formData.employeeId}
                  onChange={(e) => setFormData((prev) => ({ ...prev, employeeId: e.target.value }))}
                  className={cn(
                    "w-full h-10 border rounded-xl text-[11px] font-bold text-[#64748B] bg-white px-3 py-2 outline-none transition-all focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] border-[#e2e8f0]",
                    validationErrors.employeeId ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20" : ""
                  )}
                />
                {validationErrors.employeeId && (
                  <span className="text-[9.5px] text-rose-500 font-bold mt-1 block">{validationErrors.employeeId}</span>
                )}
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-[13px] font-black text-[#1E1B4B] uppercase tracking-wider mb-5 flex items-center gap-2 border-b border-[#e2e8f0] pb-2.5">
              <SlidersHorizontal className="w-4 h-4 text-[#613AF5]" /> Preferences
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
              <div>
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-1.5 block">Default Dashboard</label>
                <CustomSelect
                  options={[
                    { value: "My Classes", label: "My Classes" },
                    { value: "Dashboard", label: "Dashboard" },
                    { value: "Performance", label: "Performance" },
                  ]}
                  value={formData.defaultDashboard}
                  onChange={(val) => setFormData((prev) => ({ ...prev, defaultDashboard: val }))}
                  className="!h-10 !py-2 !px-3 !rounded-xl !text-[#64748B] !border-[#e2e8f0]"
                />
              </div>
              <div>
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-1.5 block">Theme</label>
                <CustomSelect
                  options={[
                    { value: "Light", label: "Light" },
                    { value: "Dark", label: "Dark" },
                    { value: "System", label: "System" },
                  ]}
                  value={formData.theme}
                  onChange={(val) => setFormData((prev) => ({ ...prev, theme: val }))}
                  className="!h-10 !py-2 !px-3 !rounded-xl !text-[#64748B] !border-[#e2e8f0]"
                />
              </div>
              <div>
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-1.5 block">Timezone</label>
                <CustomSelect
                  options={[
                    { value: "(GMT+05:30) Asia/Kolkata", label: "(GMT+05:30) Asia/Kolkata" },
                    { value: "(GMT+00:00) London", label: "(GMT+00:00) London" },
                  ]}
                  value={formData.timezone}
                  onChange={(val) => setFormData((prev) => ({ ...prev, timezone: val }))}
                  className="!h-10 !py-2 !px-3 !rounded-xl !text-[#64748B] !border-[#e2e8f0]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-6 border-t border-[#F1F5F9]">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 pr-4">
                  <div className="text-[11.5px] font-extrabold text-[#1E1B4B] mb-0.5 leading-none">Email Notifications</div>
                  <div className="text-[9.5px] font-semibold text-[#64748B] leading-snug mt-1.5">
                    Receive email updates for important activities
                  </div>
                </div>
                <div
                  onClick={() => setFormData((prev) => ({ ...prev, emailNotif: !prev.emailNotif }))}
                  className={cn(
                    "w-10 h-5.5 rounded-full relative flex-shrink-0 cursor-pointer flex items-center px-[2.5px] transition-colors",
                    formData.emailNotif ? "bg-[#613AF5] justify-end" : "bg-[#e2e8f0] justify-start"
                  )}
                >
                  <div className="w-4.5 h-4.5 bg-white rounded-full shadow-xs"></div>
                </div>
              </div>

              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 pr-4">
                  <div className="text-[11.5px] font-extrabold text-[#1E1B4B] mb-0.5 leading-none">SMS Notifications</div>
                  <div className="text-[9.5px] font-semibold text-[#64748B] leading-snug mt-1.5">
                    Receive SMS alerts for important updates
                  </div>
                </div>
                <div
                  onClick={() => setFormData((prev) => ({ ...prev, smsNotif: !prev.smsNotif }))}
                  className={cn(
                    "w-10 h-5.5 rounded-full relative flex-shrink-0 cursor-pointer flex items-center px-[2.5px] transition-colors",
                    formData.smsNotif ? "bg-[#613AF5] justify-end" : "bg-[#e2e8f0] justify-start"
                  )}
                >
                  <div className="w-4.5 h-4.5 bg-white rounded-full shadow-xs"></div>
                </div>
              </div>

              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 pr-4">
                  <div className="text-[11.5px] font-extrabold text-[#1E1B4B] mb-0.5 leading-none">Desktop Notifications</div>
                  <div className="text-[9.5px] font-semibold text-[#64748B] leading-snug mt-1.5">
                    Show desktop notifications for new updates
                  </div>
                </div>
                <div
                  onClick={() => setFormData((prev) => ({ ...prev, desktopNotif: !prev.desktopNotif }))}
                  className={cn(
                    "w-10 h-5.5 rounded-full relative flex-shrink-0 cursor-pointer flex items-center px-[2.5px] transition-colors",
                    formData.desktopNotif ? "bg-[#613AF5] justify-end" : "bg-[#e2e8f0] justify-start"
                  )}
                >
                  <div className="w-4.5 h-4.5 bg-white rounded-full shadow-xs"></div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6 flex flex-col mb-4">
            <h3 className="text-[13px] font-black text-[#1E1B4B] uppercase tracking-wider mb-5 flex items-center gap-2 border-b border-[#e2e8f0] pb-2.5">
              <User className="w-4 h-4 text-[#613AF5]" /> About Me
            </h3>

            <div>
              <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-1.5 block">Short Bio</label>
              <div className="relative">
                <textarea
                  rows={4}
                  value={formData.shortBio}
                  onChange={(e) => {
                    if (e.target.value.length <= 5000) {
                      setFormData((prev) => ({ ...prev, shortBio: e.target.value }));
                    }
                  }}
                  className={cn(
                    "w-full border rounded-xl text-[11px] font-bold text-[#64748B] bg-white px-3 py-3 outline-none transition-all resize-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] border-[#e2e8f0]",
                    validationErrors.shortBio ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20" : ""
                  )}
                ></textarea>
                <div className="absolute bottom-3 right-3 text-[9px] font-bold text-[#94A3B8]">
                  {formData.shortBio.length}/5000
                </div>
              </div>
              {validationErrors.shortBio && (
                <span className="text-[9.5px] text-rose-500 font-bold mt-1 block">{validationErrors.shortBio}</span>
              )}
            </div>

            <div className="flex justify-end mt-6 relative">
              {toastMessage && (
                <div className="absolute top-12 right-0 z-50 bg-[#1E1B4B] text-white px-4 py-2.5 rounded-lg shadow-lg flex items-center gap-2 text-[11px] font-bold animate-in fade-in slide-in-from-top-2 whitespace-nowrap">
                  <Check className="w-4 h-4 text-emerald-500" />
                  {toastMessage}
                </div>
              )}
              <Button variant="primary" onClick={handleSaveChanges} isLoading={isSubmitting} leftIcon={<Check className="w-4 h-4" />}>
                Save Changes
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {isPublicProfileModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0f172a]/40 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-[460px] overflow-hidden relative animate-in fade-in zoom-in-95 duration-200 text-left">
            <button
              onClick={() => setIsPublicProfileModalOpen(false)}
              className="absolute top-4 right-4 z-10 w-8 h-8 flex items-center justify-center rounded-full bg-black/10 hover:bg-black/20 text-[#1E1B4B] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header Cover */}
            <div className="h-24 bg-[#F5F2FF] w-full"></div>

            {/* Profile Details */}
            <div className="px-7 pb-7 relative">
              <div className="flex justify-between items-end -mt-10 mb-4">
                <img
                  src={profilePic}
                  alt={formData.fullName}
                  className="w-20 h-20 rounded-full border-[3px] border-white object-cover shadow-sm bg-white"
                />
                <Button
                  variant="primary"
                  onClick={() => (window.location.href = `mailto:${formData.email}`)}
                  leftIcon={<Mail className="w-3.5 h-3.5" />}
                >
                  Contact
                </Button>
              </div>

              <div className="mb-4">
                <h1 className="text-[18px] font-extrabold text-[#07104d] tracking-tight flex items-center gap-1.5">
                  {formData.fullName}
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                </h1>
                <p className="text-[#64748B] font-bold text-[11.5px] mt-0.5 flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-slate-400" /> {formData.designation || "Trainer"} at MIT
                </p>
                {response.data?.location && (
                  <p className="text-[#64748B] font-bold text-[10.5px] mt-0.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" /> {response.data.location}
                  </p>
                )}
              </div>

              <div className="mb-5">
                <h2 className="text-[11.5px] font-extrabold text-[#1E1B4B] mb-1.5 border-b border-slate-100 pb-1.5">About Me</h2>
                <p className="text-[#64748B] font-semibold text-[10.5px] leading-relaxed line-clamp-3">
                  {formData.shortBio || "No biography written yet."}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="bg-[#FAFBFD] p-3 rounded-xl border border-slate-100">
                  <div className="text-[9px] font-extrabold mb-0.5 uppercase tracking-wider text-[#94A3B8]">Expertise</div>
                  <div className="text-[10.5px] font-bold text-[#64748B] truncate">{formData.specialization || "N/A"}</div>
                </div>
                <div className="bg-[#FAFBFD] p-3 rounded-xl border border-slate-100">
                  <div className="text-[9px] font-extrabold mb-0.5 uppercase tracking-wider text-[#94A3B8]">Experience</div>
                  <div className="text-[10.5px] font-bold text-[#64748B] truncate">{formData.experience || "N/A"}</div>
                </div>
                <div className="bg-[#FAFBFD] p-3 rounded-xl border border-slate-100">
                  <div className="text-[9px] font-extrabold mb-0.5 uppercase tracking-wider text-[#94A3B8]">Qualification</div>
                  <div className="text-[10.5px] font-bold text-[#64748B] truncate">{formData.qualification || "N/A"}</div>
                </div>
                <div className="bg-[#FAFBFD] p-3 rounded-xl border border-slate-100">
                  <div className="text-[9px] font-extrabold mb-0.5 uppercase tracking-wider text-[#94A3B8]">Joined</div>
                  <div className="text-[10.5px] font-bold text-[#64748B] truncate">{response.data?.joinedOn || "N/A"}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </TrainerPageLayout>
  );
}
