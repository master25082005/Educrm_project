"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Lock,
  SlidersHorizontal,
  Monitor,
  Bell,
  Shield,
  CloudDownload,
  Trash2,
  HeadphonesIcon,
  Calendar,
  Download,
  Check,
  AlertTriangle,
  X,
} from "lucide-react";
import { CustomSelect } from "@/components/ui/CustomSelect";
import type { AccountSettingsActionResponse, AccountSettingsData } from "./types";
import {
  updateAccountPreferences,
  changePassword,
  revokeOtherSessions,
  createExportRequest,
  createDeletionRequest,
} from "./actions";

// Design System Components
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/card";
import Badge from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import TrainerPageLayout from "@/components/ui/TrainerPageLayout";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { cn } from "@/lib/utils/cn";

interface AccountSettingsClientProps {
  response: AccountSettingsActionResponse;
}

export default function AccountSettingsClient({ response }: AccountSettingsClientProps) {
  const router = useRouter();
  const data: AccountSettingsData = response.data || {
    fullName: "",
    roleName: "Trainer",
    email: "",
    phone: "",
    status: "active",
    joinedOn: "",
    twoFactorEnabled: false,
    autoLogout: "0",
    rememberMe: false,
    loginAlerts: false,
    emailNotif: false,
    smsNotif: false,
    inAppNotif: false,
    profileVisibility: "public",
    whoCanContact: "everyone",
    connectedDevices: [],
  };

  const [activeTab, setActiveTab] = useState("Overview");

  // Local state initialized with live DB data
  const [formData, setFormData] = useState({
    twoFactorEnabled: data.twoFactorEnabled,
    autoLogout: data.autoLogout,
    rememberMe: data.rememberMe,
    loginAlerts: data.loginAlerts,
    emailNotif: data.emailNotif,
    smsNotif: data.smsNotif,
    inAppNotif: data.inAppNotif,
    profileVisibility: data.profileVisibility,
    whoCanContact: data.whoCanContact,
  });

  // Action States
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState({ current: "", new: "", confirm: "" });
  const [confirmDeleteState, setConfirmDeleteState] = useState<"idle" | "confirming">("idle");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [isSaving, setIsSaving] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordValidationErrors, setPasswordValidationErrors] = useState<Record<string, string>>({});

  const [isRevokeDialogOpen, setIsRevokeDialogOpen] = useState(false);
  const [isRevoking, setIsRevoking] = useState(false);

  const [isExporting, setIsExporting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deletionErrors, setDeletionErrors] = useState<Record<string, string>>({});

  // Handle server-side errors
  if (!response.success || !response.data) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] bg-white rounded-2xl border border-[#e2e8f0] p-8 text-center shadow-sm my-4 text-left">
        <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-4">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h3 className="text-[15px] font-extrabold text-[#1E1B4B] mb-2">Database Connection Failed</h3>
        <p className="text-[11px] font-semibold text-[#64748B] max-w-sm mb-6 leading-relaxed">
          {response.error?.message ||
            "We encountered an issue retrieving your account details. Please verify your connection or try again."}
        </p>
        <Button variant="primary" onClick={() => router.refresh()}>
          Retry Connection
        </Button>
      </div>
    );
  }

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSavePreferences = async () => {
    setIsSaving(true);
    setValidationErrors({});
    try {
      const res = await updateAccountPreferences(formData);
      if (res.success) {
        showToast("Preferences saved successfully!");
        router.refresh();
      } else {
        if (res.validationErrors) {
          setValidationErrors(res.validationErrors);
          showToast("Validation failed. Please verify your settings choices.");
        } else {
          showToast(res.message || "An error occurred while saving.");
        }
      }
    } catch (err) {
      console.error("Error saving account preferences:", err);
      showToast("An unexpected error occurred while saving.");
    } finally {
      setIsSaving(false);
    }
  };

  const scrollToSection = (id: string, name: string) => {
    setActiveTab(name);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const sidebarLinks = [
    { name: "Overview", icon: ShieldCheck, id: "section-overview" },
    { name: "Security", icon: Lock, id: "section-security" },
    { name: "Login Preferences", icon: SlidersHorizontal, id: "section-login" },
    { name: "Connected Devices", icon: Monitor, id: "section-devices" },
    { name: "Notification Preferences", icon: Bell, id: "section-notifications" },
    { name: "Privacy", icon: Shield, id: "section-privacy" },
    { name: "Data & Export", icon: CloudDownload, id: "section-data" },
    { name: "Delete Account", icon: Trash2, id: "section-delete" },
  ];

  const handlePasswordSave = async () => {
    setIsChangingPassword(true);
    setPasswordValidationErrors({});
    try {
      const res = await changePassword(passwordData);
      if (res.success) {
        showToast("Password updated successfully!");
        setShowPasswordForm(false);
        setPasswordData({ current: "", new: "", confirm: "" });
      } else {
        if (res.validationErrors) {
          setPasswordValidationErrors(res.validationErrors);
          showToast("Validation failed. Please verify your passwords.");
        } else {
          showToast(res.message || "Failed to change password.");
        }
      }
    } catch (err) {
      console.error("Error changing password:", err);
      showToast("An unexpected error occurred while changing password.");
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleConfirmRevoke = async () => {
    setIsRevoking(true);
    try {
      const res = await revokeOtherSessions();
      if (res.success) {
        showToast("Other sessions revoked successfully!");
        router.refresh();
      } else {
        showToast(res.message || "Failed to revoke sessions.");
      }
    } catch (err) {
      console.error("Error revoking sessions:", err);
      showToast("An unexpected error occurred while revoking sessions.");
    } finally {
      setIsRevoking(false);
      setIsRevokeDialogOpen(false);
    }
  };

  const handleExportData = async () => {
    setIsExporting(true);
    try {
      const res = await createExportRequest();
      if (res.success) {
        showToast("Account export request submitted successfully!");
      } else {
        showToast(res.message || "Failed to submit export request.");
      }
    } catch (err) {
      console.error("Error submitting export request:", err);
      showToast("An unexpected error occurred during export submission.");
    } finally {
      setIsExporting(false);
    }
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    setDeletionErrors({});
    try {
      const res = await createDeletionRequest({ confirm: true });
      if (res.success) {
        showToast("Account deletion request submitted successfully!");
        setConfirmDeleteState("idle");
      } else {
        if (res.validationErrors) {
          setDeletionErrors(res.validationErrors);
          showToast("Validation failed. Please verify deletion settings.");
        } else {
          showToast(res.message || "Failed to submit deletion request.");
        }
      }
    } catch (err) {
      console.error("Error submitting deletion request:", err);
      showToast("An unexpected error occurred during deletion submission.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <TrainerPageLayout scrollable={true} className="pb-8 pr-2 scroll-smooth">
      {toastMessage && (
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-[200] bg-[#1E1B4B] text-white px-4 py-2.5 rounded-lg shadow-lg flex items-center gap-2 text-[11px] font-bold animate-in fade-in slide-in-from-top-4">
          <Check className="w-4 h-4 text-emerald-500" />
          {toastMessage}
        </div>
      )}

      {/* Header section */}
      <PageHeader title="Account Settings" description="Manage your account security, login preferences and connected devices." />

      <div className="flex flex-col lg:flex-row gap-5 items-stretch">
        {/* Left Sidebar */}
        <div className="w-full lg:w-[240px] xl:w-[280px] flex-shrink-0 flex flex-col gap-4 sticky top-0 self-start">
          <div className="flex flex-col gap-1 bg-white p-2 rounded-xl border border-[#e2e8f0] shadow-sm">
            {sidebarLinks.map((link, idx) => (
              <button
                key={idx}
                onClick={() => scrollToSection(link.id, link.name)}
                className={cn(
                  "flex items-center gap-3 w-full px-4 py-3 rounded-lg text-[11px] font-extrabold transition-colors cursor-pointer",
                  activeTab === link.name
                    ? "bg-[#F5F2FF] text-[#613AF5]"
                    : "text-[#64748B] hover:bg-[#FAFBFD] hover:text-[#1E1B4B]"
                )}
              >
                <link.icon className="w-4 h-4" />
                {link.name}
              </button>
            ))}
          </div>

          <Card className="p-5 flex flex-col items-start gap-2">
            <div className="flex items-center gap-2 text-[#1E1B4B]">
              <HeadphonesIcon className="w-4 h-4 text-[#613AF5]" />
              <h3 className="text-[12px] font-extrabold">Need Help?</h3>
            </div>
            <p className="text-[10px] font-semibold text-[#64748B] leading-relaxed mb-4">
              If you need any assistance with your account, team is here to help you.
            </p>
            <Button
              variant="outline"
              onClick={() => (window.location.href = "mailto:support@mit.edu.in")}
              className="w-full flex items-center justify-center gap-1.5"
              leftIcon={<HeadphonesIcon className="w-3.5 h-3.5" />}
            >
              Contact Support
            </Button>
          </Card>
        </div>

        {/* Right Content Area */}
        <div className="flex-grow flex flex-col gap-5 min-w-0">
          {/* Account Overview Card */}
          <div
            id="section-overview"
            className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm p-6 flex flex-col scroll-mt-4 transition-all duration-300 hover:border-[#613AF5] hover:shadow-md"
          >
            <h3 className="text-[13px] font-black text-[#1E1B4B] uppercase tracking-wider mb-5 flex items-center gap-2 border-b border-[#e2e8f0] pb-2.5">
              <ShieldCheck className="w-4.5 h-4.5 text-[#613AF5]" /> Account Overview
            </h3>

            <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
              <div>
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-1.5 block">
                  Account Holder
                </label>
                <div className="text-[11.5px] font-bold text-[#64748B]">{data.fullName}</div>
                <div className="text-[9.5px] font-bold text-[#94A3B8] mt-0.5">{data.roleName}</div>
              </div>
              <div>
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-1.5 block">
                  Email Address
                </label>
                <div className="text-[11.5px] font-bold text-[#64748B] truncate" title={data.email}>
                  {data.email}
                </div>
              </div>
              <div>
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-1.5 block">
                  Phone Number
                </label>
                <div className="text-[11.5px] font-bold text-[#64748B]">{data.phone || "—"}</div>
              </div>
              <div>
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-1.5 block">
                  Account Status
                </label>
                <div>
                  <Badge variant="active">{data.status}</Badge>
                </div>
              </div>
              <div>
                <label className="text-[10px] font-extrabold text-[#1E1B4B] uppercase tracking-wider mb-1.5 block">
                  Member Since
                </label>
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#64748B]">
                  <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                  {data.joinedOn}
                </div>
              </div>
            </div>
          </div>

          {/* Grid for settings cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Security */}
            <div
              id="section-security"
              className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm p-6 flex flex-col scroll-mt-4 transition-all duration-300 hover:border-[#613AF5] hover:shadow-md"
            >
              <h3 className="text-[13px] font-black text-[#1E1B4B] uppercase tracking-wider mb-1 flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#613AF5]" /> Security
              </h3>
              <p className="text-[10px] font-semibold text-[#64748B] mb-5 pl-6">Manage your password and security settings.</p>

              <div className="flex flex-col gap-4 pl-6">
                <div className="flex flex-col py-2 border-b border-[#f1f5f9]">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-[11px] font-extrabold text-[#1E1B4B]">Password</div>
                    {!showPasswordForm && (
                      <div className="flex items-center gap-4">
                        <div className="text-[16px] leading-none translate-y-1 font-mono text-[#64748B]">**********</div>
                        <Button variant="outline" size="sm" onClick={() => setShowPasswordForm(true)}>
                          Change Password
                        </Button>
                      </div>
                    )}
                  </div>
                  {showPasswordForm && (
                    <div className="mt-2 bg-[#FAFBFD] p-4 rounded-xl border border-[#e2e8f0] animate-in fade-in duration-200 space-y-3">
                      <div className="flex justify-between items-center mb-1">
                        <div className="text-[11px] font-extrabold text-[#1E1B4B]">Update Password</div>
                        <button
                          onClick={() => setShowPasswordForm(false)}
                          className="text-[#94A3B8] hover:text-[#EF4444] transition-colors cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <input
                            type="password"
                            placeholder="Current Password"
                            value={passwordData.current}
                            onChange={(e) => setPasswordData({ ...passwordData, current: e.target.value })}
                            disabled={isChangingPassword}
                            className="w-full h-10 border border-[#e2e8f0] rounded-xl text-[11px] font-bold text-[#64748B] bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] disabled:bg-slate-50 disabled:cursor-not-allowed"
                          />
                          {passwordValidationErrors.current && (
                            <p className="text-[9.5px] font-bold text-rose-500 mt-1 ml-1">{passwordValidationErrors.current}</p>
                          )}
                        </div>
                        <div>
                          <input
                            type="password"
                            placeholder="New Password"
                            value={passwordData.new}
                            onChange={(e) => setPasswordData({ ...passwordData, new: e.target.value })}
                            disabled={isChangingPassword}
                            className="w-full h-10 border border-[#e2e8f0] rounded-xl text-[11px] font-bold text-[#64748B] bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] disabled:bg-slate-50 disabled:cursor-not-allowed"
                          />
                          {passwordValidationErrors.new && (
                            <p className="text-[9.5px] font-bold text-rose-500 mt-1 ml-1">{passwordValidationErrors.new}</p>
                          )}
                        </div>
                        <div>
                          <input
                            type="password"
                            placeholder="Confirm New Password"
                            value={passwordData.confirm}
                            onChange={(e) => setPasswordData({ ...passwordData, confirm: e.target.value })}
                            disabled={isChangingPassword}
                            className="w-full h-10 border border-[#e2e8f0] rounded-xl text-[11px] font-bold text-[#64748B] bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] disabled:bg-slate-50 disabled:cursor-not-allowed"
                          />
                          {passwordValidationErrors.confirm && (
                            <p className="text-[9.5px] font-bold text-rose-500 mt-1 ml-1">{passwordValidationErrors.confirm}</p>
                          )}
                        </div>
                        <Button variant="primary" onClick={handlePasswordSave} isLoading={isChangingPassword} className="w-full justify-center">
                          Save New Password
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between py-2">
                  <div>
                    <div className="text-[11px] font-extrabold text-[#1E1B4B]">Two-Factor Authentication</div>
                    <div className="text-[9.5px] font-semibold text-[#64748B] mt-0.5">
                      MFA settings are managed directly by Supabase Auth.
                    </div>
                  </div>
                  <div className="w-9 h-5.5 rounded-full relative flex-shrink-0 cursor-not-allowed opacity-50 flex items-center px-[2px] bg-[#e2e8f0] justify-start">
                    <div className="w-4 h-4 bg-white rounded-full shadow-xs"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Login Preferences */}
            <div
              id="section-login"
              className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm p-6 flex flex-col scroll-mt-4 transition-all duration-300 hover:border-[#613AF5] hover:shadow-md"
            >
              <h3 className="text-[13px] font-black text-[#1E1B4B] uppercase tracking-wider mb-1 flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-[#613AF5]" /> Login Preferences
              </h3>
              <p className="text-[10px] font-semibold text-[#64748B] mb-5 pl-6">Manage your login and session preferences.</p>

              <div className="flex flex-col gap-4 pl-6">
                <div className="flex flex-col py-2 border-b border-[#f1f5f9] gap-2">
                  <div className="text-[11px] font-extrabold text-[#1E1B4B]">Auto Logout</div>
                  <CustomSelect
                    options={[
                      { value: "15 minutes", label: "15 minutes" },
                      { value: "30 minutes", label: "30 minutes" },
                      { value: "1 hour", label: "1 hour" },
                      { value: "Never", label: "Never" },
                    ]}
                    value={formData.autoLogout}
                    onChange={(val) => setFormData((prev) => ({ ...prev, autoLogout: val }))}
                    className="!h-10 !py-2 !px-3 !rounded-xl !text-[#64748B] !border-[#e2e8f0]"
                  />
                  {validationErrors.autoLogout && (
                    <p className="text-[9.5px] font-bold text-rose-500 mt-1">{validationErrors.autoLogout}</p>
                  )}
                </div>
                <div className="flex items-center justify-between py-2 border-b border-[#f1f5f9]">
                  <div className="text-[11px] font-extrabold text-[#1E1B4B]">Remember Me</div>
                  <div
                    onClick={() => setFormData((prev) => ({ ...prev, rememberMe: !prev.rememberMe }))}
                    className={cn(
                      "w-10 h-5.5 rounded-full relative flex-shrink-0 cursor-pointer flex items-center px-[2.5px] transition-colors",
                      formData.rememberMe ? "bg-[#613AF5] justify-end" : "bg-[#e2e8f0] justify-start"
                    )}
                  >
                    <div className="w-4.5 h-4.5 bg-white rounded-full shadow-xs"></div>
                  </div>
                </div>
                <div className="flex items-center justify-between py-2">
                  <div>
                    <div className="text-[11px] font-extrabold text-[#1E1B4B]">Login Alerts</div>
                    <div className="text-[9.5px] font-semibold text-[#64748B] mt-0.5">Alert on new devices</div>
                  </div>
                  <div
                    onClick={() => setFormData((prev) => ({ ...prev, loginAlerts: !prev.loginAlerts }))}
                    className={cn(
                      "w-10 h-5.5 rounded-full relative flex-shrink-0 cursor-pointer flex items-center px-[2.5px] transition-colors",
                      formData.loginAlerts ? "bg-[#613AF5] justify-end" : "bg-[#e2e8f0] justify-start"
                    )}
                  >
                    <div className="w-4.5 h-4.5 bg-white rounded-full shadow-xs"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Connected Devices */}
            <div
              id="section-devices"
              className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm p-6 flex flex-col scroll-mt-4 transition-all duration-300 hover:border-[#613AF5] hover:shadow-md"
            >
              <h3 className="text-[13px] font-black text-[#1E1B4B] uppercase tracking-wider mb-1 flex items-center gap-2">
                <Monitor className="w-4 h-4 text-[#613AF5]" /> Connected Devices
              </h3>
              <p className="text-[10px] font-semibold text-[#64748B] mb-5 pl-6">
                View and manage devices that have access to your account.
              </p>

              <div className="flex flex-col gap-4 pl-6 max-h-[300px] overflow-y-auto pr-1 no-scrollbar text-left">
                {data.connectedDevices && data.connectedDevices.length > 0 ? (
                  data.connectedDevices.map((device, idx) => (
                    <div
                      key={device.id}
                      className={cn(
                        "flex items-center justify-between py-3 border-[#f1f5f9]",
                        idx !== data.connectedDevices.length - 1 ? "border-b" : ""
                      )}
                    >
                      <div>
                        <div className="text-[11px] font-extrabold text-[#1E1B4B] flex items-center gap-1.5 mb-1 uppercase">
                          {device.deviceType} Device
                          {device.isCurrent && <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>}
                        </div>
                        <div className="text-[10px] font-bold text-[#64748B]">
                          {[device.operatingSystem, device.browser, device.location || device.ipAddress]
                            .filter(Boolean)
                            .join(" • ")}
                        </div>
                        <div className="text-[9px] font-semibold text-[#94A3B8] mt-0.5">Last active: {device.lastActiveAt}</div>
                      </div>
                      {device.isCurrent && <Badge variant="active">This Device</Badge>}
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-[11px] font-bold text-[#94A3B8]">No active sessions found.</div>
                )}

                {data.connectedDevices && data.connectedDevices.length > 0 && (
                  <div className="flex items-center justify-between py-2 mt-2 border-t border-[#f1f5f9] pt-3.5">
                    <div>
                      <div className="text-[11px] font-extrabold text-[#1E1B4B] mb-1">
                        Other Active Sessions (
                        {Math.max(0, data.connectedDevices.length - (data.connectedDevices.some((d) => d.isCurrent) ? 1 : 0))}
                        )
                      </div>
                      <div className="text-[9px] font-semibold text-[#EF4444] max-w-xs md:max-w-sm leading-normal mt-0.5">
                        Selective session revocation is disabled due to active SDK session identifier limitations.
                      </div>
                    </div>
                    <Button variant="outline" size="sm" disabled={true} className="opacity-50">
                      Revoke All
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {/* Notification Preferences */}
            <div
              id="section-notifications"
              className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm p-6 flex flex-col scroll-mt-4 transition-all duration-300 hover:border-[#613AF5] hover:shadow-md"
            >
              <h3 className="text-[13px] font-black text-[#1E1B4B] uppercase tracking-wider mb-1 flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#613AF5]" /> Notification Preferences
              </h3>
              <p className="text-[10px] font-semibold text-[#64748B] mb-5 pl-6">Manage how you receive notifications.</p>

              <div className="flex flex-col gap-4 pl-6">
                <div className="flex items-center justify-between py-2 border-b border-[#f1f5f9]">
                  <div className="text-[11px] font-extrabold text-[#1E1B4B]">Email Notifications</div>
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
                <div className="flex items-center justify-between py-2 border-b border-[#f1f5f9]">
                  <div className="text-[11px] font-extrabold text-[#1E1B4B]">SMS Notifications</div>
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
                <div className="flex items-center justify-between py-2">
                  <div className="text-[11px] font-extrabold text-[#1E1B4B]">In-App Notifications</div>
                  <div
                    onClick={() => setFormData((prev) => ({ ...prev, inAppNotif: !prev.inAppNotif }))}
                    className={cn(
                      "w-10 h-5.5 rounded-full relative flex-shrink-0 cursor-pointer flex items-center px-[2.5px] transition-colors",
                      formData.inAppNotif ? "bg-[#613AF5] justify-end" : "bg-[#e2e8f0] justify-start"
                    )}
                  >
                    <div className="w-4.5 h-4.5 bg-white rounded-full shadow-xs"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Privacy */}
            <div
              id="section-privacy"
              className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm p-6 flex flex-col scroll-mt-4 transition-all duration-300 hover:border-[#613AF5] hover:shadow-md"
            >
              <h3 className="text-[13px] font-black text-[#1E1B4B] uppercase tracking-wider mb-1 flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#613AF5]" /> Privacy
              </h3>
              <p className="text-[10px] font-semibold text-[#64748B] mb-5 pl-6">Manage your privacy and data visibility settings.</p>

              <div className="flex flex-col gap-4 pl-6">
                <div className="flex flex-col py-2 border-b border-[#f1f5f9] gap-2">
                  <div className="text-[11px] font-extrabold text-[#1E1B4B]">Profile Visibility</div>
                  <CustomSelect
                    options={[
                      { value: "Visible to Institute", label: "Visible to Institute" },
                      { value: "Public", label: "Public" },
                      { value: "Private", label: "Private" },
                    ]}
                    value={formData.profileVisibility}
                    onChange={(val) => setFormData((prev) => ({ ...prev, profileVisibility: val }))}
                    className="!h-10 !py-2 !px-3 !rounded-xl !text-[#64748B] !border-[#e2e8f0]"
                  />
                  {validationErrors.profileVisibility && (
                    <p className="text-[9.5px] font-bold text-rose-500 mt-1">{validationErrors.profileVisibility}</p>
                  )}
                </div>
                <div className="flex flex-col py-2 gap-2">
                  <div className="text-[11px] font-extrabold text-[#1E1B4B]">Who can contact you</div>
                  <CustomSelect
                    options={[
                      { value: "Students & Staff", label: "Students & Staff" },
                      { value: "Staff Only", label: "Staff Only" },
                      { value: "No One", label: "No One" },
                    ]}
                    value={formData.whoCanContact}
                    onChange={(val) => setFormData((prev) => ({ ...prev, whoCanContact: val }))}
                    className="!h-10 !py-2 !px-3 !rounded-xl !text-[#64748B] !border-[#e2e8f0]"
                  />
                  {validationErrors.whoCanContact && (
                    <p className="text-[9.5px] font-bold text-rose-500 mt-1">{validationErrors.whoCanContact}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Data & Export */}
            <div
              id="section-data"
              className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm p-6 flex flex-col scroll-mt-4 transition-all duration-300 hover:border-[#613AF5] hover:shadow-md"
            >
              <h3 className="text-[13px] font-black text-[#1E1B4B] uppercase tracking-wider mb-1 flex items-center gap-2">
                <CloudDownload className="w-4.5 h-4.5 text-[#613AF5]" /> Data & Export
              </h3>
              <p className="text-[10px] font-semibold text-[#64748B] mb-5 pl-6">Download or export your account data.</p>

              <div className="flex flex-col pl-6 pt-1">
                <div className="flex items-center justify-between py-2">
                  <div>
                    <div className="text-[11px] font-extrabold text-[#1E1B4B] mb-0.5">Export My Data</div>
                    <div className="text-[10px] font-bold text-[#64748B]">Download a copy of your data</div>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleExportData} isLoading={isExporting} leftIcon={<Download className="w-3.5 h-3.5" />}>
                    Export Data
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Save Preferences Button */}
          <Card className="p-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-[#F5F2FF] text-[#613AF5] flex items-center justify-center">
                <SlidersHorizontal className="w-4 h-4 animate-pulse" />
              </div>
              <div className="text-left">
                <h3 className="text-[12px] font-extrabold text-[#1E1B4B]">Save Preferences</h3>
                <p className="text-[10px] font-bold text-[#64748B]">
                  Commit your login, notification, and privacy changes to your settings profile.
                </p>
              </div>
            </div>
            <Button variant="primary" onClick={handleSavePreferences} isLoading={isSaving}>
              Save Preferences
            </Button>
          </Card>

          {/* Delete Account */}
          <div
            id="section-delete"
            className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm p-6 flex items-center justify-between mb-4 scroll-mt-4 transition-all duration-300 hover:border-[#613AF5] hover:shadow-md"
          >
            <div className="flex items-start gap-3 text-left">
              <div className="w-8 h-8 rounded bg-rose-50 text-rose-600 flex items-center justify-center mt-1 border border-rose-100">
                <Trash2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-[13px] font-extrabold text-rose-600 mb-1">Delete Account</h3>
                <p className="text-[10px] font-bold text-[#64748B]">
                  Once you delete your account, there is no going back. Please be certain.
                </p>

                {confirmDeleteState === "confirming" && (
                  <div className="mt-3 flex items-center gap-2 animate-in fade-in">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                    <span className="text-[10px] font-extrabold text-rose-600">Are you absolutely sure?</span>
                  </div>
                )}
              </div>
            </div>

            {confirmDeleteState === "idle" ? (
              <Button variant="danger" onClick={() => setConfirmDeleteState("confirming")}>
                Delete Account
              </Button>
            ) : (
              <div className="flex flex-col gap-2 items-end animate-in slide-in-from-right-4">
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    disabled={isDeleting}
                    onClick={() => {
                      setConfirmDeleteState("idle");
                      setDeletionErrors({});
                    }}
                  >
                    Cancel
                  </Button>
                  <Button variant="danger" disabled={isDeleting} onClick={handleConfirmDelete} isLoading={isDeleting}>
                    Confirm Delete
                  </Button>
                </div>
                {deletionErrors.confirm && (
                  <p className="text-[9.5px] font-bold text-rose-500 mt-1 text-right">{deletionErrors.confirm}</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={isRevokeDialogOpen}
        onClose={() => setIsRevokeDialogOpen(false)}
        onConfirm={handleConfirmRevoke}
        title="Revoke Active Sessions"
        description="Are you sure you want to revoke all other active device sessions? You will remain logged in on this browser."
        confirmLabel="Revoke Sessions"
        cancelLabel="Cancel"
        variant="destructive"
        isLoading={isRevoking}
      />
    </TrainerPageLayout>
  );
}
