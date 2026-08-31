"use client";

import React, { useState, useEffect } from "react";
import { Phone, Clock, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { logCallAction } from "@/app/telecaller/actions";

interface CallModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (message: string) => void;
  lead: {
    id: number;
    name: string;
    phone: string;
    email?: string;
    course?: string;
    status?: string;
  } | null;
}

const DISPOSITIONS = [
  { value: "Answered", label: "Answered", color: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100" },
  { value: "No Answer", label: "No Answer", color: "bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100" },
  { value: "Busy", label: "Busy", color: "bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100" },
  { value: "Call Back", label: "Call Back", color: "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100" },
  { value: "Interested", label: "Interested", color: "bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100" },
  { value: "Not Interested", label: "Not Interested", color: "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100" },
];

export default function CallModal({ isOpen, onClose, onSuccess, lead }: CallModalProps) {
  const [seconds, setSeconds] = useState(0);
  const [callType, setCallType] = useState<"Outgoing" | "Incoming">("Outgoing");
  const [disposition, setDisposition] = useState("");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Follow up state
  const [nextDate, setNextDate] = useState("");
  const [nextTime, setNextTime] = useState("");
  const [followUpNotes, setFollowUpNotes] = useState("");

  // Start timer when modal opens
  useEffect(() => {
    if (!isOpen) return;

    setSeconds(0);
    setCallType("Outgoing");
    setDisposition("");
    setNotes("");
    setNextDate("");
    setNextTime("");
    setFollowUpNotes("");
    setError(null);

    const timer = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen]);

  if (!isOpen || !lead) return null;

  // Format time MM:SS
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${remainingSecs.toString().padStart(2, "0")}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!disposition) {
      setError("Please select a disposition / call outcome.");
      return;
    }

    if (disposition === "Call Back") {
      if (!nextDate || !nextTime) {
        setError("Please enter next date and time for the follow-up callback.");
        return;
      }
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const elapsedDuration = formatTime(seconds);
      
      let followUpPayload = undefined;
      if (disposition === "Call Back") {
        const scheduledDateTime = new Date(`${nextDate}T${nextTime}`);
        followUpPayload = {
          scheduledAt: scheduledDateTime.toISOString(),
          type: "Call",
          remarks: followUpNotes || notes || "Scheduled callback from call logging.",
        };
      }

      const res = await logCallAction({
        leadId: lead.id,
        type: callType,
        outcome: disposition,
        duration: elapsedDuration,
        notes: notes,
        followUp: followUpPayload,
      });

      if (res.success) {
        onSuccess("Call logged successfully.");
        onClose();
      } else {
        setError(res.error || "Failed to log call.");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 font-inter">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity duration-300" onClick={isSubmitting ? undefined : onClose} />

      {/* Modal Box */}
      <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-2xl relative w-full max-w-lg flex flex-col justify-start z-10 animate-in fade-in zoom-in-95 duration-200 text-left">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-50 text-[#4F46E5] rounded-xl">
              <Phone className="w-5 h-5 fill-indigo-500/10" />
            </div>
            <div>
              <h3 className="text-[14px] font-black text-slate-855 tracking-tight leading-snug">Log CRM Call</h3>
              <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Recording call outcome for lead</p>
            </div>
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            disabled={isSubmitting} 
            className="p-1 rounded-lg text-slate-400 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Lead Summary Header Card */}
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mt-4 grid grid-cols-2 gap-3 text-left">
          <div>
            <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block">Lead Name</span>
            <span className="text-[12px] font-black text-slate-800 leading-tight">{lead.name}</span>
          </div>
          <div>
            <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block">Phone Number</span>
            <span className="text-[12px] font-bold text-slate-700 leading-tight select-all">{lead.phone}</span>
          </div>
          {lead.course && (
            <div>
              <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block">Course Interest</span>
              <span className="text-[11px] font-bold text-indigo-650">{lead.course}</span>
            </div>
          )}
          {lead.status && (
            <div>
              <span className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block">Current Status</span>
              <span className="px-2 py-0.5 rounded-full text-[8.5px] font-black uppercase bg-slate-200/60 text-slate-700 inline-block mt-0.5">
                {lead.status}
              </span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-left">
          {/* Timer & Call Type */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <label className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1">Call Type</label>
              <div className="grid grid-cols-2 gap-2 bg-slate-50/80 p-1 border border-slate-100 rounded-xl">
                {["Outgoing", "Incoming"].map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setCallType(type as "Outgoing" | "Incoming")}
                    className={cn(
                      "py-1.5 text-[10px] font-extrabold rounded-lg transition-all cursor-pointer",
                      callType === type
                        ? "bg-white text-slate-850 shadow-sm border border-slate-100"
                        : "text-slate-400 hover:text-slate-655"
                    )}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-center bg-indigo-50/30 border border-indigo-100/30 px-5 py-2.5 rounded-2xl w-32 shrink-0">
              <span className="text-[8.5px] font-extrabold text-indigo-500 uppercase tracking-wider block">Call Duration</span>
              <span className="text-[17px] font-black text-slate-850 leading-tight tracking-wider font-mono mt-0.5">
                {formatTime(seconds)}
              </span>
            </div>
          </div>

          {/* Disposition Outcomes */}
          <div className="space-y-1">
            <label className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block">Disposition / Outcome</label>
            <div className="grid grid-cols-3 gap-2 mt-1">
              {DISPOSITIONS.map((disp) => (
                <button
                  key={disp.value}
                  type="button"
                  onClick={() => setDisposition(disp.value)}
                  className={cn(
                    "px-2 py-2 rounded-xl text-[10px] font-black tracking-wide border text-center transition-all cursor-pointer",
                    disposition === disp.value
                      ? disp.color.replace("bg-", "bg-opacity-100 ").replace("border-", "border-opacity-100 ") + " border-2 scale-98 shadow-sm"
                      : "bg-white text-slate-500 border-slate-150 hover:bg-slate-50 hover:text-slate-700"
                  )}
                >
                  {disp.label}
                </button>
              ))}
            </div>
          </div>

          {/* Conditional Callback Scheduling */}
          {disposition === "Call Back" && (
            <div className="border border-indigo-150 bg-indigo-50/20 rounded-2xl p-4 space-y-3 animate-in slide-in-from-top-2 duration-200">
              <span className="text-[10px] font-black text-indigo-700 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Schedule Callback Follow-Up
              </span>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[8.5px] font-extrabold text-slate-400 uppercase">Callback Date</label>
                  <input
                    type="date"
                    value={nextDate}
                    onChange={(e) => setNextDate(e.target.value)}
                    required
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white text-slate-700"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[8.5px] font-extrabold text-slate-400 uppercase">Callback Time</label>
                  <input
                    type="time"
                    value={nextTime}
                    onChange={(e) => setNextTime(e.target.value)}
                    required
                    className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white text-slate-700"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[8.5px] font-extrabold text-slate-400 uppercase">Follow-up Notes (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Call back to discuss scholarship"
                  value={followUpNotes}
                  onChange={(e) => setFollowUpNotes(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white text-slate-700"
                />
              </div>
            </div>
          )}

          {/* Call Summary Notes */}
          <div className="space-y-1">
            <label className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block">Call Summary / Notes</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Enter details about what was discussed during the call..."
              className="w-full border border-slate-200 rounded-2xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-[#4F46E5] bg-white text-slate-700 placeholder-slate-400 resize-none transition-all"
            />
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-[10.5px] font-bold">
              ⚠️ {error}
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-50 text-[11px] font-bold">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2.5 rounded-xl border border-slate-250 text-slate-600 hover:bg-slate-50 cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white rounded-xl cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5 shadow-md shadow-indigo-650/10"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Call Log"
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
