"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, Settings, Search, FileText, CheckCircle, Info, X, Save, Trash2, ChevronDown } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";

export default function ScriptsPage() {
  const router = useRouter();

  const [data, setData] = useState<any[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal form states
  const [editingScript, setEditingScript] = useState<any | null>(null);
  const [modalTitle, setModalTitle] = useState("");
  const [modalDesc, setModalDesc] = useState("");
  const [modalOpening, setModalOpening] = useState("");
  const [modalBody, setModalBody] = useState("");
  const [modalClosing, setModalClosing] = useState("");
  const [modalCategory, setModalCategory] = useState("Admission");
  const [modalType, setModalType] = useState("Script");
  const [modalLang, setModalLang] = useState("English");
  const [modalStatus, setModalStatus] = useState("Active");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const fetchScripts = async () => {
    try {
      setError(null);
      const { data: scripts, error: fetchErr } = await supabase
        .from('script_templates')
        .select('*')
        .order('created_at', { ascending: false });

      if (fetchErr) throw fetchErr;

      setData(scripts?.map(s => ({
        id: s.id,
        title: s.title,
        desc: s.desc,
        type: s.type,
        category: s.category,
        lang: s.lang,
        status: s.status,
        usage: s.usage_count.toLocaleString(),
        usage_count: s.usage_count,
        opening: s.opening,
        body: s.body,
        closing: s.closing,
        updated: new Date(s.updated_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
      })) || []);

    } catch (err: any) {
      console.error("Error fetching script templates:", err);
      setError(err.message || "Failed to load script templates");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScripts();

    // Subscribe to DB changes in realtime
    const channel = supabase
      .channel('script-templates-db-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'script_templates' }, () => {
        fetchScripts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Filter handlers
  const filtered = data.filter((row) => {
    const matchesSearch =
      row.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.desc?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || row.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleEditClick = (script: any) => {
    setEditingScript(script);
    setModalTitle(script.title);
    setModalDesc(script.desc || "");
    setModalOpening(script.opening || "");
    setModalBody(script.body || "");
    setModalClosing(script.closing || "");
    setModalCategory(script.category || "Admission");
    setModalType(script.type || "Script");
    setModalLang(script.lang || "English");
    setModalStatus(script.status || "Active");
  };

  const handleSaveModal = async () => {
    if (!modalTitle.trim()) {
      showToast("Please enter a title");
      return;
    }
    try {
      showToast("Saving template...");
      const { error: saveErr } = await supabase
        .from('script_templates')
        .update({
          title: modalTitle,
          desc: modalDesc,
          opening: modalOpening,
          body: modalBody,
          closing: modalClosing,
          category: modalCategory,
          type: modalType,
          lang: modalLang,
          status: modalStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', editingScript.id);

      if (saveErr) throw saveErr;

      showToast("Template updated successfully!");
      setEditingScript(null);
      fetchScripts();
    } catch (err: any) {
      console.error("Error saving script template:", err);
      showToast(`Failed: ${err.message || "Unknown error"}`);
    }
  };

  const handleDeleteScript = async () => {
    try {
      showToast("Deleting template...");
      const { error: delErr } = await supabase
        .from('script_templates')
        .delete()
        .eq('id', editingScript.id);

      if (delErr) throw delErr;

      showToast("Template deleted successfully!");
      setEditingScript(null);
      fetchScripts();
    } catch (err: any) {
      console.error("Error deleting script template:", err);
      showToast(`Failed: ${err.message || "Unknown error"}`);
    }
  };

  // KPI calculations
  const totalTemplatesCount = data.length;
  const activeScriptsCount = data.filter(d => d.status === "Active").length;
  const totalUsageSum = data.reduce((acc, curr) => acc + (curr.usage_count || 0), 0);
  
  const formatUsage = (val: number): string => {
    if (val >= 1000) {
      return `${(val / 1000).toFixed(1)}K`;
    }
    return val.toString();
  };

  return (
    <div className="h-auto select-none p-3 sm:p-6 text-left gap-3 sm:gap-4 flex flex-col max-w-full relative text-slate-800">
      {/* Toast Alert */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-55 bg-slate-900 text-white text-[11px] font-bold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 animate-in slide-in-from-bottom-5 duration-200">
          <CheckCircle className="w-4 h-4 text-emerald-450" />
          <span>{toast}</span>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div>
          <div className="flex items-center gap-1 text-[9px] font-bold text-slate-400 mb-1">
            <Link href="/telecaller/dashboard" className="hover:text-slate-600 transition-colors">Dashboard</Link>
            <span>&gt;</span>
            <span className="text-slate-500">Scripts &amp; Templates</span>
          </div>
          <h1 className="text-xl font-black text-slate-900 leading-tight">Scripts &amp; Templates</h1>
          <p className="text-xs text-slate-400 mt-1 font-medium">Create, manage and organize call scripts, templates and responses.</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap text-[11px] font-black">
          {error && (
            <span className="text-[10px] text-rose-500 font-bold bg-rose-50 px-2 py-1 rounded-lg">
              {error}
            </span>
          )}
          {loading && (
            <div className="animate-spin rounded-full h-4 w-4 border-2 border-slate-350 border-t-[#4F46E5]"></div>
          )}
          <button
            onClick={() => showToast("Opening settings...")}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl shadow-sm transition-all cursor-pointer animate-in fade-in"
          >
            <Settings className="w-3.5 h-3.5 text-slate-400" />
            <span>Template Settings</span>
          </button>
          <button
            onClick={() => router.push("/telecaller/script-templates/new")}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white rounded-xl shadow-md transition-all cursor-pointer animate-in fade-in"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Script / Template</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 shrink-0">
        {[
          { title: "Total Templates", val: totalTemplatesCount.toString(), color: "text-indigo-600 bg-indigo-50", hoverBorder: "hover:border-indigo-500 hover:bg-indigo-50/40 hover:shadow-indigo-500/10 hover:shadow-lg" },
          { title: "Active Scripts", val: activeScriptsCount.toString(), color: "text-emerald-600 bg-emerald-50", hoverBorder: "hover:border-emerald-500 hover:bg-emerald-50/40 hover:shadow-emerald-500/10 hover:shadow-lg" },
          { title: "Total Usage", val: formatUsage(totalUsageSum), color: "text-amber-600 bg-amber-50", hoverBorder: "hover:border-amber-500 hover:bg-amber-50/40 hover:shadow-amber-500/10 hover:shadow-lg" },
          { title: "Average Score", val: "92%", color: "text-sky-600 bg-sky-50", hoverBorder: "hover:border-sky-500 hover:bg-sky-50/40 hover:shadow-sky-500/10 hover:shadow-lg" },
        ].map((kpi, idx) => (
          <div
            key={idx}
            className={cn(
              "bg-white border border-slate-200/80 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm/5 flex items-center gap-2.5 sm:gap-3 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group",
              kpi.hoverBorder
            )}
          >
            <div className={cn("p-2 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110", kpi.color)}>
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{kpi.title}</span>
              <p className="text-xl font-black text-slate-900 mt-0.5 leading-tight">{kpi.val}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Search and Tab Filter Section */}
      <div className="p-4 bg-white border border-slate-200/80 rounded-xl sm:rounded-2xl shadow-sm/5 flex items-center justify-between gap-4 flex-wrap">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search scripts and templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white text-slate-800"
          />
        </div>

        <div className="flex items-center gap-2">
          {["All", "Admission", "Course Info", "Fees", "Follow Up"].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                "px-3 py-1.5 text-[10px] font-bold rounded-xl transition-all cursor-pointer",
                selectedCategory === cat
                  ? "bg-[#4F46E5] text-white shadow-sm"
                  : "bg-slate-50 hover:bg-slate-100 text-slate-650"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid catalog */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 flex-1 min-h-0">
        
        {/* Table column */}
        <div className="lg:col-span-9 bg-white border border-slate-150 rounded-xl sm:rounded-2xl shadow-sm/5 overflow-hidden flex flex-col h-full">
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-455 uppercase">
                  <th className="py-2.5 px-3">Script Name</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Language</th>
                  <th className="py-2.5 px-3">Usage</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-650 font-medium">
                {filtered.length > 0 ? (
                  filtered.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-2.5 px-3">
                        <div>
                          <p className="font-bold text-slate-850">{row.title}</p>
                          <p className="text-[10px] text-slate-400">{row.desc}</p>
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-indigo-50 text-indigo-600 uppercase">
                          {row.category}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-bold text-slate-500">{row.type}</td>
                      <td className="py-2.5 px-3 text-slate-500">{row.lang}</td>
                      <td className="py-2.5 px-3 font-bold text-[#4F46E5]">{row.usage}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-full text-[9px] font-black uppercase",
                            row.status === "Active" ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-500"
                          )}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <button
                          onClick={() => handleEditClick(row)}
                          className="px-2.5 py-1 bg-white border border-slate-200 text-[10px] font-bold text-slate-700 hover:bg-slate-50 rounded-xl transition-all cursor-pointer"
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400 font-bold">
                      No scripts found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="lg:col-span-3 flex flex-col gap-4 sm:gap-6 text-left">
          
          {/* Quick Categories */}
          <div className="bg-white border border-slate-150 p-3 sm:p-4 rounded-xl sm:rounded-2xl shadow-sm/5">
            <span className="text-[12px] font-bold text-slate-900 block mb-3">Popular Categories</span>
            <div className="space-y-2">
              {[
                { name: "Admission Enquiry", count: data.filter(d => d.category === "Admission").length },
                { name: "Course Details", count: data.filter(d => d.category === "Course Info").length },
                { name: "Fee Explanations", count: data.filter(d => d.category === "Fees").length },
                { name: "Follow Up Reminders", count: data.filter(d => d.category === "Follow Up").length },
              ].map((cat, idx) => (
                <div key={idx} className="flex items-center justify-between text-[11px] font-bold text-slate-650">
                  <span className="text-slate-550">{cat.name}</span>
                  <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-455">{cat.count}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Footer Info Tip */}
      <div className="bg-indigo-50/50 border border-indigo-100/40 p-3 rounded-xl sm:rounded-2xl flex items-center gap-2 text-[10px] font-bold text-[#1e1b4b] w-fit">
        <Info className="w-4 h-4 text-indigo-655 text-indigo-600 flex-shrink-0" />
        <p className="text-slate-500">
          Tip: Use predefined scripts and templates to ensure consistent communication and save time.
        </p>
      </div>

      {/* Edit/View Script Modal Dialog */}
      {editingScript && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white border border-slate-150 rounded-2xl p-4 shadow-2xl w-full max-w-lg mx-4 space-y-3.5 animate-in zoom-in-95 duration-200 select-none flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 flex-shrink-0">
              <h3 className="text-xs font-black text-slate-800">Edit {modalType}: {modalTitle}</h3>
              <button
                onClick={() => setEditingScript(null)}
                className="p-1 text-slate-400 hover:text-slate-650 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Fields */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-3">
              <div className="grid grid-cols-2 gap-3 text-xs font-bold text-slate-450">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase">Title</label>
                  <input
                    type="text"
                    value={modalTitle}
                    onChange={(e) => setModalTitle(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white text-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase">Category</label>
                  <select
                    value={modalCategory}
                    onChange={(e) => setModalCategory(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white text-slate-800"
                  >
                    <option value="Admission">Admission Enquiry</option>
                    <option value="Course Info">Course Information</option>
                    <option value="Fees">Fee Structures</option>
                    <option value="Follow Up">Follow Up Reminder</option>
                    <option value="Walk-in">Walk-in Visitor</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase">Type</label>
                  <select
                    value={modalType}
                    onChange={(e) => setModalType(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white text-slate-800"
                  >
                    <option value="Script">Call Script</option>
                    <option value="Template">Message Template</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase">Status</label>
                  <select
                    value={modalStatus}
                    onChange={(e) => setModalStatus(e.target.value)}
                    className="w-full border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white text-slate-800"
                  >
                    <option value="Active">Active / Visible</option>
                    <option value="Inactive">Draft / Hidden</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1 text-xs font-bold text-slate-450">
                <label className="text-[10px] uppercase">Description</label>
                <input
                  type="text"
                  value={modalDesc}
                  onChange={(e) => setModalDesc(e.target.value)}
                  className="w-full border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white text-slate-800"
                />
              </div>

              <div className="space-y-1 text-xs font-bold text-slate-450">
                <label className="text-[10px] uppercase">Opening Greeting</label>
                <textarea
                  value={modalOpening}
                  onChange={(e) => setModalOpening(e.target.value)}
                  rows={2}
                  className="w-full border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white text-slate-800"
                />
              </div>

              <div className="space-y-1 text-xs font-bold text-slate-450">
                <label className="text-[10px] uppercase">Conversation Body</label>
                <textarea
                  value={modalBody}
                  onChange={(e) => setModalBody(e.target.value)}
                  rows={3}
                  className="w-full border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white text-slate-800"
                />
              </div>

              <div className="space-y-1 text-xs font-bold text-slate-455">
                <label className="text-[10px] uppercase">Closing Summary</label>
                <textarea
                  value={modalClosing}
                  onChange={(e) => setModalClosing(e.target.value)}
                  rows={2}
                  className="w-full border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:border-indigo-500 bg-white text-slate-800"
                />
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-between border-t border-slate-100 pt-3 flex-shrink-0 text-[10px] font-bold">
              <button
                type="button"
                onClick={handleDeleteScript}
                className="flex items-center gap-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-650 border border-rose-100 rounded-xl transition-all cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Script</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditingScript(null)}
                  className="px-4 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveModal}
                  className="flex items-center gap-1 px-4 py-1.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white rounded-xl shadow-md transition-all cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Save Changes</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}