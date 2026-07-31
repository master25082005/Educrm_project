"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, X, Save, CheckCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";

export default function NewScriptPage() {
  const router = useRouter();

  // Basic Information states
  const [type, setType] = useState("Script");
  const [category, setCategory] = useState("Admission");
  const [templateFor, setTemplateFor] = useState("");
  const [title, setTitle] = useState("");
  const [language, setLanguage] = useState("English");
  const [description, setDescription] = useState("");

  // Script Content states
  const [opening, setOpening] = useState("");
  const [body, setBody] = useState("");
  const [closing, setClosing] = useState("");

  // Track focused field to insert variables from sidebar
  const [activeField, setActiveField] = useState<"opening" | "body" | "closing">("body");

  // Additional Settings states
  const [followUpAction, setFollowUpAction] = useState("");
  const [suggestedStep, setSuggestedStep] = useState("");
  const [duration, setDuration] = useState("2 Mins");
  const [priority, setPriority] = useState("Medium");
  const [tags, setTags] = useState("");
  const [status, setStatus] = useState("Active");

  // Variable mappings
  const variables = [
    { label: "Student Name", placeholder: "{{student_name}}" },
    { label: "Student Mobile", placeholder: "{{student_mobile}}" },
    { label: "Student Email", placeholder: "{{student_email}}" },
    { label: "Course Interested", placeholder: "{{course_interested}}" },
    { label: "Counsellor Name", placeholder: "{{counsellor_name}}" },
    { label: "Institute Name", placeholder: "{{institute_name}}" },
  ];

  const bestPractices = [
    "Keep your script natural and conversational.",
    "Use variables to personalize communication.",
    "Focus on benefits, not just features.",
    "Include a clear call to action.",
    "Keep it concise and to the point.",
  ];

  const insertVariable = (placeholder: string) => {
    if (activeField === "opening") {
      setOpening((prev) => prev + placeholder);
    } else if (activeField === "body") {
      setBody((prev) => prev + placeholder);
    } else if (activeField === "closing") {
      setClosing((prev) => prev + placeholder);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      alert("Please enter a script/template title.");
      return;
    }

    try {
      const { error: insertErr } = await supabase
        .from('script_templates')
        .insert({
          title,
          desc: description || `Template to share details for ${title}`,
          type,
          category,
          lang: language,
          status,
          usage_count: 0,
          opening,
          body,
          closing,
          duration,
        });

      if (insertErr) throw insertErr;

      router.push("/telecaller/script-templates");
    } catch (err: any) {
      console.error("Error creating script template:", err);
      alert(`Failed to save script/template: ${err.message || "Unknown error"}`);
    }
  };

  const handleCancel = () => {
    router.push("/telecaller/script-templates");
  };

  return (
    <div className="h-auto select-none p-3 sm:p-6 text-left gap-3 sm:gap-4 flex flex-col max-w-full relative text-slate-805 text-slate-800">
      
      {/* Breadcrumb path & actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 shrink-0">
        <div className="flex items-start gap-2.5">
          <div>
            <div className="flex items-center gap-1 text-[9px] font-bold text-slate-400 uppercase tracking-wider">
              <button onClick={handleCancel} className="hover:text-slate-600 transition-colors cursor-pointer">Script & Templates</button>
              <ChevronRight className="w-2.5 h-2.5 text-slate-350" />
              <span className="text-indigo-655 text-indigo-600 font-extrabold">New Script / Template</span>
            </div>
            <h2 className="text-lg font-black text-slate-900 mt-1 leading-none">New Script / Template</h2>
            <p className="text-xs text-slate-400 font-semibold mt-1">Create a new script or template for your team.</p>
          </div>
        </div>

        <div className="flex items-center gap-2 select-none text-[11px] font-black">
          <button
            onClick={handleCancel}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 active:scale-95 rounded-xl shadow-sm transition-all cursor-pointer"
          >
            <X className="w-3.5 h-3.5 text-slate-455" />
            <span>Cancel</span>
          </button>
          <button
            onClick={handleSave}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white active:scale-95 rounded-xl shadow-md transition-all cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-white" />
            <span>Save Script / Template</span>
          </button>
        </div>
      </div>

      {/* Main Grid content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        
        {/* Left Form fields Column (lg:col-span-9) */}
        <div className="lg:col-span-9 space-y-4 sm:space-y-6">
          
          {/* Section 1: Basic Information */}
          <div className="bg-white border border-slate-150 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm/5 space-y-3 sm:space-y-4">
            <div>
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wide">1. Basic Information</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Define your template target category and language parameters.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white"
                >
                  <option value="Script">Call Script</option>
                  <option value="Template">Message Template</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white"
                >
                  <option value="Admission">Admissions Enquiry</option>
                  <option value="Course Info">Course Information</option>
                  <option value="Fees">Fee Structures</option>
                  <option value="Follow Up">Follow Up Reminder</option>
                </select>
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Script Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Outbound Batch Introduction"
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white"
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Summarize the core purpose of this script / template..."
                  rows={2}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Script Content */}
          <div className="bg-white border border-slate-150 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm/5 space-y-3 sm:space-y-4">
            <div>
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wide">2. Script Content</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Write conversation segments. Focus on target fields to insert sidebar variables.</p>
            </div>
            
            <div className="space-y-4 text-xs font-bold text-slate-455">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Opening Greeting</label>
                <textarea
                  value={opening}
                  onChange={(e) => setOpening(e.target.value)}
                  onFocus={() => setActiveField("opening")}
                  placeholder="e.g. Hello {{student_name}}, thank you for reaching out to VIP Academy..."
                  rows={2}
                  className={cn(
                    "w-full border rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none bg-white",
                    activeField === "opening" ? "border-indigo-650 ring-2 ring-indigo-50/50" : "border-slate-200"
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Conversation Body</label>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  onFocus={() => setActiveField("body")}
                  placeholder="e.g. I see you are interested in our {{course_interested}} batch programs..."
                  rows={4}
                  className={cn(
                    "w-full border rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none bg-white",
                    activeField === "body" ? "border-indigo-650 ring-2 ring-indigo-50/50" : "border-slate-200"
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Closing Summary</label>
                <textarea
                  value={closing}
                  onChange={(e) => setClosing(e.target.value)}
                  onFocus={() => setActiveField("closing")}
                  placeholder="e.g. Shall I schedule a callback with our counsellor {{counsellor_name}}?"
                  rows={2}
                  className={cn(
                    "w-full border rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none bg-white",
                    activeField === "closing" ? "border-indigo-650 ring-2 ring-indigo-50/50" : "border-slate-200"
                  )}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Additional Settings */}
          <div className="bg-white border border-slate-150 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm/5 space-y-3 sm:space-y-4">
            <div>
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wide">3. Additional Configurations</h3>
              <p className="text-[10px] text-slate-400 mt-0.5">Establish default actions, status, and suggested agent duration details.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Expected Duration</label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white"
                >
                  <option value="1 Min">1 Min</option>
                  <option value="2 Mins">2 Mins</option>
                  <option value="3 Mins">3 Mins</option>
                  <option value="5 Mins">5 Mins</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Priority Label</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white"
                >
                  <option value="High">High Priority</option>
                  <option value="Medium">Medium Priority</option>
                  <option value="Low">Low Priority</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Default Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white"
                >
                  <option value="Active">Active / Visible</option>
                  <option value="Inactive">Draft / Hidden</option>
                </select>
              </div>
            </div>
          </div>

        </div>

        {/* Right Sidebar Helper Panel (lg:col-span-3) */}
        <div className="lg:col-span-3 space-y-4 sm:space-y-6 text-left">
          
          {/* Dynamic Variables helper */}
          <div className="bg-white border border-slate-150 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm/5 space-y-3">
            <span className="text-[12px] font-bold text-slate-900 block border-b border-slate-100 pb-2">Merge Variables</span>
            <p className="text-[9.5px] text-slate-400 font-semibold leading-relaxed">
              Click any placeholder below to insert it directly into your currently active text field.
            </p>
            <div className="flex flex-wrap gap-2 pt-1.5">
              {variables.map((v) => (
                <button
                  key={v.placeholder}
                  onClick={() => insertVariable(v.placeholder)}
                  className="px-2.5 py-1 text-[10px] font-bold bg-indigo-50/50 hover:bg-indigo-100 text-[#4F46E5] border border-indigo-100/40 rounded-xl transition-all cursor-pointer"
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>

          {/* Best Practices Checklist */}
          <div className="bg-white border border-slate-150 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm/5 space-y-3">
            <span className="text-[12px] font-bold text-slate-900 block border-b border-slate-100 pb-2">Best Practices</span>
            <ul className="space-y-2 text-[10px] font-semibold text-slate-500 leading-tight">
              {bestPractices.map((bp, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5] shrink-0 mt-1.5" />
                  <span>{bp}</span>
                </li>
              ))}
            </ul>
          </div>

        </div>

      </div>

    </div>
  );
}
