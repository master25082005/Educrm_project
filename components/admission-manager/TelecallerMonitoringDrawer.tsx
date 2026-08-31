"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  X,
  User,
  Mail,
  Phone,
  Briefcase,
  MapPin,
  Calendar,
  TrendingUp,
  PhoneCall,
  UserCheck,
  Clock,
  Star,
  ArrowRightLeft,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  RefreshCw,
  MessageSquare,
} from "lucide-react";
import EduSelect from "@/components/ui/EduSelect";
import {
  getTelecallerDetailsForAdmissionManager,
  reassignLeadForAdmissionManager,
} from "@/app/admission-manager/actions";

interface TelecallerMonitoringDrawerProps {
  telecaller: {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    status: string;
    zone: string;
    team: string;
    designation: string;
    employee_id: string;
    reporting_manager: string;
    work_location: string;
    doj: string;
    dob: string;
    gender: string;
    notes: string;
    assignedLeads: number;
    calls: number;
    connectedCalls: number;
    pendingFollowUps: number;
    conversions: number;
    conversionRate: number;
    workload: "Low" | "Medium" | "High";
  };
  allTelecallers: { id: string; name: string }[];
  dateRange?: { from: string; to: string };
  onClose: () => void;
  onToast: (msg: string, type?: string) => void;
  onReassigned: () => void;
}

const WORKLOAD_COLOR: Record<string, string> = {
  Low: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Medium: "bg-amber-50 text-amber-700 border-amber-200",
  High: "bg-rose-50 text-rose-700 border-rose-200",
};

const ACTIVITY_ICON: Record<string, React.ReactNode> = {
  Call: <PhoneCall className="w-3.5 h-3.5 text-violet-500" />,
  FollowUp: <Clock className="w-3.5 h-3.5 text-amber-500" />,
  Communication: <MessageSquare className="w-3.5 h-3.5 text-blue-500" />,
  Conversion: <Star className="w-3.5 h-3.5 text-emerald-500" />,
};

const ACTIVITY_BG: Record<string, string> = {
  Call: "bg-violet-50 border-violet-100",
  FollowUp: "bg-amber-50 border-amber-100",
  Communication: "bg-blue-50 border-blue-100",
  Conversion: "bg-emerald-50 border-emerald-100",
};

function StatBox({
  label,
  value,
  sub,
  color,
}: {
  label: string;
  value: string | number;
  sub?: string;
  color: string;
}) {
  return (
    <div className={`rounded-xl border p-3 flex flex-col gap-0.5 ${color}`}>
      <span className="text-[20px] font-black leading-tight">{value}</span>
      <span className="text-[10px] font-bold uppercase tracking-wide opacity-70">
        {label}
      </span>
      {sub && <span className="text-[10px] font-semibold opacity-60">{sub}</span>}
    </div>
  );
}

export default function TelecallerMonitoringDrawer({
  telecaller,
  allTelecallers,
  dateRange,
  onClose,
  onToast,
  onReassigned,
}: TelecallerMonitoringDrawerProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "leads" | "activity">(
    "overview"
  );
  const [loading, setLoading] = useState(true);
  const [details, setDetails] = useState<any>(null);

  // Reassignment state
  const [reassignLeadId, setReassignLeadId] = useState<number | null>(null);
  const [reassignTargetId, setReassignTargetId] = useState<string>("");
  const [reassigning, setReassigning] = useState(false);

  const loadDetails = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getTelecallerDetailsForAdmissionManager(
        telecaller.id,
        dateRange
      );
      if (result.success) {
        setDetails(result);
      } else {
        onToast(result.error || "Failed to load telecaller details", "error");
      }
    } catch (err: any) {
      onToast("Failed to load telecaller details", "error");
    } finally {
      setLoading(false);
    }
  }, [telecaller.id, dateRange]);

  useEffect(() => {
    loadDetails();
  }, [loadDetails]);

  const handleReassign = async (leadId: number) => {
    if (!reassignTargetId) {
      onToast("Please select a telecaller to reassign to.", "warning");
      return;
    }
    if (reassignTargetId === telecaller.id) {
      onToast("Lead is already assigned to this telecaller.", "warning");
      return;
    }
    setReassigning(true);
    try {
      const result = await reassignLeadForAdmissionManager(leadId, reassignTargetId);
      if (result.success) {
        onToast(result.message || "Lead reassigned successfully!", "success");
        setReassignLeadId(null);
        setReassignTargetId("");
        await loadDetails();
        onReassigned();
      } else {
        onToast(result.error || "Reassignment failed.", "error");
      }
    } catch (err: any) {
      onToast("Reassignment failed: " + err.message, "error");
    } finally {
      setReassigning(false);
    }
  };

  const tabs = [
    { key: "overview" as const, label: "Overview" },
    { key: "leads" as const, label: "Assigned Leads" },
    { key: "activity" as const, label: "Recent Activity" },
  ];

  const otherTelecallers = allTelecallers.filter((t) => t.id !== telecaller.id);

  return (
    <div className="fixed inset-0 z-[120] flex items-stretch justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative bg-white w-full max-w-2xl h-full flex flex-col shadow-2xl border-l border-slate-200 animate-in slide-in-from-right duration-300 z-10">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-[#613AF5]/5 to-white border-b border-slate-150 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-violet-100 border border-violet-200 flex items-center justify-center text-[18px] font-black text-violet-700 flex-shrink-0">
              {telecaller.avatar ? (
                <img
                  src={telecaller.avatar}
                  alt={telecaller.name}
                  className="w-full h-full object-cover rounded-full"
                />
              ) : (
                telecaller.name.charAt(0).toUpperCase()
              )}
            </div>
            <div>
              <h2 className="text-[16px] font-black text-slate-800 leading-tight">
                {telecaller.name}
              </h2>
              <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                {telecaller.designation || "Telecaller"} ·{" "}
                {telecaller.team || "No Team"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                telecaller.status === "Active"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-rose-50 text-rose-700 border-rose-200"
              }`}
            >
              {telecaller.status}
            </span>
            <span
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${WORKLOAD_COLOR[telecaller.workload]}`}
            >
              {telecaller.workload} Workload
            </span>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4 text-slate-500" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-0 border-b border-slate-150 flex-shrink-0 px-5 bg-slate-50/50">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-3 text-[12px] font-bold border-b-2 -mb-px transition-colors cursor-pointer ${
                activeTab === tab.key
                  ? "border-[#613AF5] text-[#613AF5]"
                  : "border-transparent text-slate-500 hover:text-slate-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-grow overflow-y-auto no-scrollbar">
          {loading ? (
            <div className="flex flex-col gap-3 p-5 animate-pulse">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-12 bg-slate-100 rounded-xl" />
              ))}
            </div>
          ) : (
            <>
              {/* ── OVERVIEW TAB ── */}
              {activeTab === "overview" && (
                <div className="p-5 space-y-5">
                  {/* Performance Stats Grid */}
                  <div>
                    <h3 className="text-[11px] font-bold text-[#613AF5] uppercase tracking-wider mb-3">
                      Performance Metrics
                    </h3>
                    <div className="grid grid-cols-3 gap-2.5">
                      <StatBox
                        label="Assigned Leads"
                        value={details?.stats?.leads ?? telecaller.assignedLeads}
                        color="bg-violet-50 text-violet-700 border-violet-100"
                      />
                      <StatBox
                        label="Calls"
                        value={details?.stats?.calls ?? telecaller.calls}
                        color="bg-slate-50 text-slate-700 border-slate-200"
                      />
                      <StatBox
                        label="Connected"
                        value={details?.stats?.connectedCalls ?? telecaller.connectedCalls}
                        color="bg-emerald-50 text-emerald-700 border-emerald-100"
                      />
                      <StatBox
                        label="Follow Ups"
                        value={details?.stats?.followUps ?? telecaller.pendingFollowUps}
                        color="bg-amber-50 text-amber-700 border-amber-100"
                      />
                      <StatBox
                        label="Conversions"
                        value={details?.stats?.conversions ?? telecaller.conversions}
                        color="bg-blue-50 text-blue-700 border-blue-100"
                      />
                      <StatBox
                        label="Conv. Rate"
                        value={`${details?.stats?.conversionRate ?? telecaller.conversionRate}%`}
                        color="bg-rose-50 text-rose-700 border-rose-100"
                      />
                    </div>
                  </div>

                  {/* Profile Info */}
                  <div>
                    <h3 className="text-[11px] font-bold text-[#613AF5] uppercase tracking-wider mb-3">
                      Profile Information
                    </h3>
                    <div className="bg-slate-50/60 border border-slate-150 rounded-xl divide-y divide-slate-100">
                      {[
                        {
                          icon: <Mail className="w-3.5 h-3.5 text-slate-400" />,
                          label: "Email",
                          value: details?.profile?.email || telecaller.email,
                        },
                        {
                          icon: <Phone className="w-3.5 h-3.5 text-slate-400" />,
                          label: "Phone",
                          value: details?.profile?.phone || "—",
                        },
                        {
                          icon: <User className="w-3.5 h-3.5 text-slate-400" />,
                          label: "Employee ID",
                          value: details?.profile?.employee_id || telecaller.employee_id,
                        },
                        {
                          icon: <Briefcase className="w-3.5 h-3.5 text-slate-400" />,
                          label: "Reporting Manager",
                          value: details?.profile?.reporting_manager || telecaller.reporting_manager,
                        },
                        {
                          icon: <MapPin className="w-3.5 h-3.5 text-slate-400" />,
                          label: "Work Location",
                          value: details?.profile?.work_location || telecaller.work_location,
                        },
                        {
                          icon: <Calendar className="w-3.5 h-3.5 text-slate-400" />,
                          label: "Date of Joining",
                          value: details?.profile?.doj || telecaller.doj,
                        },
                        {
                          icon: <User className="w-3.5 h-3.5 text-slate-400" />,
                          label: "Gender",
                          value: details?.profile?.gender || telecaller.gender,
                        },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center gap-3 px-3.5 py-2.5"
                        >
                          {row.icon}
                          <span className="text-[11px] font-semibold text-slate-400 w-28 flex-shrink-0">
                            {row.label}
                          </span>
                          <span className="text-[12px] font-semibold text-slate-800 flex-grow text-right">
                            {row.value || "—"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Performance Ranking Section */}
                  <div>
                    <h3 className="text-[11px] font-bold text-[#613AF5] uppercase tracking-wider mb-3">
                      Performance Ranking
                    </h3>
                    <div className="bg-slate-50/60 border border-slate-150 rounded-xl px-4 py-3 space-y-2">
                      {[
                        {
                          label: "Conversions",
                          value: details?.stats?.conversions ?? telecaller.conversions,
                          icon: <Star className="w-3.5 h-3.5 text-emerald-500" />,
                        },
                        {
                          label: "Conversion Rate",
                          value: `${details?.stats?.conversionRate ?? telecaller.conversionRate}%`,
                          icon: <TrendingUp className="w-3.5 h-3.5 text-blue-500" />,
                        },
                        {
                          label: "Connected Calls",
                          value: details?.stats?.connectedCalls ?? telecaller.connectedCalls,
                          icon: <UserCheck className="w-3.5 h-3.5 text-violet-500" />,
                        },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2">
                            {row.icon}
                            <span className="text-[12px] font-semibold text-slate-600">
                              {row.label}
                            </span>
                          </div>
                          <span className="text-[13px] font-black text-slate-800">
                            {row.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {telecaller.notes && (
                    <div>
                      <h3 className="text-[11px] font-bold text-[#613AF5] uppercase tracking-wider mb-2">
                        Notes
                      </h3>
                      <p className="text-[12px] font-medium text-slate-600 bg-slate-50 border border-slate-150 rounded-xl px-4 py-3 whitespace-pre-wrap">
                        {telecaller.notes}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* ── ASSIGNED LEADS TAB ── */}
              {activeTab === "leads" && (
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-[11px] font-bold text-[#613AF5] uppercase tracking-wider">
                      Assigned Leads ({details?.leadsList?.length ?? 0})
                    </h3>
                    <button
                      onClick={loadDetails}
                      className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" /> Refresh
                    </button>
                  </div>

                  {!details?.leadsList?.length ? (
                    <div className="py-12 text-center">
                      <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <AlertCircle className="w-5 h-5 text-slate-400" />
                      </div>
                      <p className="text-[13px] font-semibold text-slate-500">
                        No leads currently assigned.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {details.leadsList.map((lead: any) => (
                        <div
                          key={lead.id}
                          className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-grow min-w-0">
                              <p className="text-[13px] font-bold text-slate-800 leading-tight truncate">
                                {lead.name}
                              </p>
                              <p className="text-[11px] font-semibold text-slate-400 mt-0.5">
                                {lead.phone}
                              </p>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex-shrink-0 ${
                                lead.status === "Converted"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : lead.status === "Not Interested"
                                  ? "bg-rose-50 text-rose-700 border-rose-200"
                                  : "bg-blue-50 text-blue-700 border-blue-200"
                              }`}
                            >
                              {lead.status}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-slate-500">
                            <span className="bg-slate-50 border border-slate-150 px-2 py-0.5 rounded-lg">
                              {lead.course || "No Course"}
                            </span>
                            <span className="bg-slate-50 border border-slate-150 px-2 py-0.5 rounded-lg">
                              {lead.source || "Unknown Source"}
                            </span>
                            <span className="bg-slate-50 border border-slate-150 px-2 py-0.5 rounded-lg">
                              Follow-up: {lead.followUpStatus}
                            </span>
                          </div>

                          {/* Reassign UI */}
                          {reassignLeadId === lead.id ? (
                            <div className="pt-2 flex gap-2 items-center">
                              <div className="flex-grow">
                                <EduSelect
                                  placeholder="Select Telecaller"
                                  value={reassignTargetId}
                                  options={otherTelecallers.map((t) => ({
                                    value: t.id,
                                    label: t.name,
                                  }))}
                                  onChange={(val) => setReassignTargetId(val)}
                                />
                              </div>
                              <button
                                onClick={() => handleReassign(lead.id)}
                                disabled={reassigning || !reassignTargetId}
                                className="h-9 px-3 bg-[#613AF5] hover:bg-[#4f2de8] disabled:opacity-50 text-white rounded-lg text-[12px] font-bold cursor-pointer transition-colors flex-shrink-0"
                              >
                                {reassigning ? "..." : "Confirm"}
                              </button>
                              <button
                                onClick={() => {
                                  setReassignLeadId(null);
                                  setReassignTargetId("");
                                }}
                                className="h-9 px-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-[12px] font-bold cursor-pointer transition-colors flex-shrink-0"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setReassignLeadId(lead.id);
                                setReassignTargetId("");
                              }}
                              className="flex items-center gap-1.5 text-[11px] font-bold text-[#613AF5] hover:text-[#4f2de8] transition-colors cursor-pointer mt-1"
                            >
                              <ArrowRightLeft className="w-3.5 h-3.5" />
                              Reassign Lead
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ── ACTIVITY TAB ── */}
              {activeTab === "activity" && (
                <div className="p-5 space-y-3">
                  <h3 className="text-[11px] font-bold text-[#613AF5] uppercase tracking-wider mb-1">
                    Recent Activity
                  </h3>
                  {!details?.activity?.length ? (
                    <div className="py-12 text-center">
                      <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Clock className="w-5 h-5 text-slate-400" />
                      </div>
                      <p className="text-[13px] font-semibold text-slate-500">
                        No call activity yet.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {details.activity.map((item: any) => (
                        <div
                          key={item.id}
                          className={`flex items-start gap-3 p-3 border rounded-xl ${ACTIVITY_BG[item.type] || "bg-slate-50 border-slate-150"}`}
                        >
                          <div className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center flex-shrink-0 mt-0.5 shadow-xs">
                            {ACTIVITY_ICON[item.type] || (
                              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                            )}
                          </div>
                          <div className="flex-grow min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-[12px] font-bold text-slate-800 leading-tight">
                                {item.title}
                              </p>
                              <span className="text-[10px] font-semibold text-slate-400 flex-shrink-0">
                                {item.time
                                  ? new Date(item.time).toLocaleDateString("en-GB", {
                                      day: "2-digit",
                                      month: "short",
                                      year: "numeric",
                                    })
                                  : "—"}
                              </span>
                            </div>
                            <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                              {item.leadName && (
                                <span className="text-slate-400 mr-1">
                                  {item.leadName} ·
                                </span>
                              )}
                              {item.message}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-150 flex justify-end flex-shrink-0">
          <button
            onClick={onClose}
            className="h-9 px-5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-xl text-[13px] shadow-xs transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
