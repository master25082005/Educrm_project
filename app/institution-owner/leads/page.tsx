"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  Users,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Download,
  Eye,
  Edit2,
  Trash2,
  Calendar,
  X,
  Save,
  Phone,
  CheckCircle,
  HelpCircle,
  Clock,
  Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";

export interface LeadItem {
  id: number;
  name: string;
  email: string;
  phone: string;
  courseInterested: string;
  source: string;
  status: "New" | "Contacted" | "In Progress" | "Converted";
  assignedTo: {
    name: string;
    avatar: string;
  };
  createdOn: string;
  dob?: string;
  gender?: string;
  alternateNumber?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
  batchInterested?: string;
  leadScore?: string;
  howHear?: string;
  prefContactTime?: string;
  nextFollowUpDate?: string;
  notes?: string;
}

export default function LeadsPage() {
  const [mounted, setMounted] = useState(false);
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedSource, setSelectedSource] = useState("All");
  const [selectedCourse, setSelectedCourse] = useState("All");
  const [selectedBranch, setSelectedBranch] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; left: number; openUpward: boolean } | null>(null);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentLead, setCurrentLead] = useState<LeadItem | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<LeadItem>>({});

  const importInputRef = useRef<HTMLInputElement | null>(null);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("leads").select("*").order("id", { ascending: false });
      if (error) {
        console.error("Supabase error fetching leads:", error);
        setLeads([]);
        return;
      }
      if (data && data.length > 0) {
        const mapped = data.map((item: any) => ({
          id: item.id,
          name: item.name || item.student_name || "-",
          email: item.email || "-",
          phone: item.phone || item.mobile || "-",
          courseInterested: item.course_interested || item.course || "-",
          source: item.source || "-",
          status: (item.status || "New") as any,
          assignedTo: {
            name: item.assigned_to || item.counsellor_name || "-",
            avatar: ""
          },
          createdOn: item.created_at ? new Date(item.created_at).toLocaleDateString() : "-",
          leadScore: item.lead_score || "-",
          dob: item.dob || "",
          gender: item.gender || "",
          alternateNumber: item.alternate_number || "",
          address: item.address || "",
          city: item.city || "",
          state: item.state || "",
          country: item.country || "",
          pincode: item.pincode || "",
          batchInterested: item.batch_interested || "",
          howHear: item.how_hear || "",
          prefContactTime: item.pref_contact_time || "",
          nextFollowUpDate: item.next_follow_up_date || "",
          notes: item.notes || ""
        }));
        setLeads(mapped);
      } else {
        setLeads([]);
      }
    } catch (err) {
      console.error("Error fetching leads:", err);
      setLeads([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchLeads();

    const channel = supabase
      .channel("realtime-leads-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "leads" }, () => fetchLeads())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleImportFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result;
      if (typeof text !== "string") return;

      try {
        let importedList: any[] = [];
        if (file.name.endsWith(".json")) {
          const parsed = JSON.parse(text);
          importedList = Array.isArray(parsed) ? parsed : [parsed];
        } else {
          const lines = text.split("\n").map(line => line.trim()).filter(line => line.length > 0);
          if (lines.length <= 1) {
            alert("CSV file seems to be empty or lacks data rows.");
            return;
          }
          const headers = lines[0].toLowerCase().split(",").map(h => h.trim().replace(/^["']|["']$/g, ""));
          const dataLines = lines.slice(1);
          importedList = dataLines.map(line => {
            const values = line.split(",").map(v => v.trim().replace(/^["']|["']$/g, ""));
            const item: any = {};
            headers.forEach((header, index) => {
              if (values[index] !== undefined) item[header] = values[index];
            });
            return item;
          });
        }

        const newLeadsToInsert = importedList.map((item) => ({
          name: item.name || item.leadname || null,
          email: item.email || null,
          phone: item.phone || null,
          course_interested: item.course || item.courseinterested || null,
          source: item.source || null,
          status: item.status || "New",
          assigned_to: item.assignedto || item.assignee || null,
          notes: item.notes || null
        }));

        if (newLeadsToInsert.length > 0) {
          const { error } = await supabase.from("leads").insert(newLeadsToInsert);
          if (error) {
            console.error("Import insert error:", error);
            alert("Failed to import leads into database.");
          } else {
            alert(`Successfully imported ${newLeadsToInsert.length} leads!`);
            fetchLeads();
          }
        } else {
          alert("No valid leads found in file.");
        }
      } catch (err) {
        console.error(err);
        alert("Failed to parse file. Please check if the format is correct CSV or JSON.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleDownload = (data: any, fileName: string) => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(data, null, 2)
    )}`;
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", `${fileName}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Filter Logic
  const filteredLeads = leads.filter((l) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      (l.name || "").toLowerCase().includes(q) ||
      (l.email || "").toLowerCase().includes(q) ||
      (l.phone || "").toLowerCase().includes(q) ||
      (l.courseInterested || "").toLowerCase().includes(q) ||
      (l.source || "").toLowerCase().includes(q) ||
      (l.assignedTo?.name || "").toLowerCase().includes(q);

    const matchesStatus = selectedStatus === "All" || l.status === selectedStatus;
    const matchesSource = selectedSource === "All" || l.source === selectedSource;
    const matchesCourse = selectedCourse === "All" || (l.courseInterested || "").includes(selectedCourse);
    const matchesBranch = selectedBranch === "All";

    return matchesSearch && matchesStatus && matchesSource && matchesCourse && matchesBranch;
  });

  // Pagination Logic
  const totalItems = filteredLeads.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedLeads = filteredLeads.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // KPI: computed directly from real lead data — no offsets or fabricated numbers
  const totalCount = leads.length;
  const newCount = leads.filter((l) => l.status === "New").length;
  const contactedCount = leads.filter((l) => l.status === "Contacted").length;
  const inProgressCount = leads.filter((l) => l.status === "In Progress").length;
  const convertedCount = leads.filter((l) => l.status === "Converted").length;

  const handleToggleActions = (e: React.MouseEvent<HTMLButtonElement>, item: any) => {
    e.stopPropagation();
    if (activeDropdownId === item.id) {
      setActiveDropdownId(null);
      setDropdownCoords(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const popoverHeight = 160;
      const popoverWidth = 120;
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const openUpward = spaceBelow < popoverHeight && spaceAbove > spaceBelow;
      const top = openUpward ? rect.top - popoverHeight - 6 : rect.bottom + 6;
      let left = rect.right - popoverWidth;
      if (left < 12) left = 12;
      if (left + popoverWidth > window.innerWidth - 12) left = window.innerWidth - popoverWidth - 12;
      setDropdownCoords({ top, left, openUpward });
      setActiveDropdownId(item.id);
    }
  };

  useEffect(() => {
    if (activeDropdownId !== null) {
      const handleClose = () => { setActiveDropdownId(null); setDropdownCoords(null); };
      const handleKeyDown = (e: KeyboardEvent) => { if (e.key === "Escape") handleClose(); };
      window.addEventListener("scroll", handleClose, true);
      window.addEventListener("resize", handleClose);
      window.addEventListener("keydown", handleKeyDown);
      return () => {
        window.removeEventListener("scroll", handleClose, true);
        window.removeEventListener("resize", handleClose);
        window.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [activeDropdownId]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      setActiveDropdownId(null);
      setDropdownCoords(null);
    }
  };

  const renderPaginationLinks = () => {
    const links: React.ReactNode[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        links.push(
          <button
            key={i}
            onClick={() => handlePageChange(i)}
            className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${
              currentPage === i
                ? "bg-violet-600 text-white shadow-md shadow-violet-100"
                : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            {i}
          </button>
        );
      }
    } else {
      for (let i = 1; i <= 3; i++) {
        links.push(
          <button
            key={i}
            onClick={() => handlePageChange(i)}
            className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${
              currentPage === i
                ? "bg-violet-600 text-white shadow-md shadow-violet-100"
                : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            {i}
          </button>
        );
      }
      if (currentPage > 3 && currentPage < totalPages) {
        links.push(<span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
        links.push(
          <button
            key={currentPage}
            onClick={() => handlePageChange(currentPage)}
            className="w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center bg-violet-600 text-white shadow-md shadow-violet-100 cursor-pointer"
          >
            {currentPage}
          </button>
        );
      } else {
        links.push(<span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
      }
      links.push(
        <button
          key={totalPages}
          onClick={() => handlePageChange(totalPages)}
          className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${
            currentPage === totalPages
              ? "bg-violet-600 text-white shadow-md shadow-violet-100"
              : "text-slate-500 hover:bg-slate-100"
          }`}
        >
          {totalPages}
        </button>
      );
    }
    return links;
  };

  if (!mounted) return null;

  return (
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans">
      <div className="flex-grow p-4 flex flex-col space-y-4 w-full">

        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-3 mb-2 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/institution-owner/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">Dashboard</Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Leads</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Leads
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Manage and track all your leads in one place.
            </p>
          </div>
          <input
            ref={importInputRef}
            type="file"
            accept=".csv,.json"
            onChange={handleImportFileChange}
            className="hidden"
          />
        </div>

        {/* 5 KPI Cards Row */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 flex-shrink-0">
          {/* Card 1: Total Leads */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/60 flex-shrink-0">
              <Users className="w-4.5 h-4.5" />
            </div>
            <div className="text-left">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalCount.toLocaleString()}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Leads</span>
              <span className="text-[9.5px] text-slate-400 font-bold block mt-0.5">All time</span>
            </div>
          </div>

          {/* Card 2: New Leads */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
              <Sparkles className="w-4.5 h-4.5" />
            </div>
            <div className="text-left">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{newCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">New Leads</span>
              <span className="text-[9.5px] text-blue-600 font-bold block mt-0.5">This Month</span>
            </div>
          </div>

          {/* Card 3: Contacted */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
              <Phone className="w-4.5 h-4.5" />
            </div>
            <div className="text-left">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{contactedCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Contacted</span>
              <span className="text-[9.5px] text-emerald-600 font-bold block mt-0.5">
                {(totalCount ? (contactedCount / totalCount) * 100 : 0).toFixed(1)}% of total
              </span>
            </div>
          </div>

          {/* Card 4: In Progress */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100/60 flex-shrink-0">
              <Clock className="w-4.5 h-4.5" />
            </div>
            <div className="text-left">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{inProgressCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">In Progress</span>
              <span className="text-[9.5px] text-amber-600 font-bold block mt-0.5">
                {(totalCount ? (inProgressCount / totalCount) * 100 : 0).toFixed(1)}% of total
              </span>
            </div>
          </div>

          {/* Card 5: Converted */}
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-orange-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100/60 flex-shrink-0">
              <CheckCircle className="w-4.5 h-4.5" />
            </div>
            <div className="text-left">
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{convertedCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Converted</span>
              <span className="text-[9.5px] text-rose-600 font-bold block mt-0.5">
                {(totalCount ? (convertedCount / totalCount) * 100 : 0).toFixed(1)}% of total
              </span>
            </div>
          </div>
        </div>

        {/* Search Toolbar */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search leads..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors text-left"
            />
          </div>

          <button
            onClick={() => handleDownload(leads, "leads")}
            className="h-9 px-3 border border-slate-200 bg-white hover:bg-slate-50 text-[#613AF5] rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#613AF5]" /> Export Leads
          </button>

          <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px]">
            {filteredLeads.length} Leads
          </div>
        </div>

        {/* Table Container Card */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                  <th className="py-2.5 px-4 w-12 text-center rounded-tl-2xl">#</th>
                  <th className="py-2.5 px-3 min-w-[200px]">Lead Details</th>
                  <th className="py-2.5 px-3 w-[125px]">Contact</th>
                  <th className="py-2.5 px-3 min-w-[140px]">Course Interested</th>
                  <th className="py-2.5 px-3 w-[100px]">Source</th>
                  <th className="py-2.5 px-3 w-[100px] text-center">Status</th>
                  <th className="py-2.5 px-3 min-w-[135px]">Assigned To</th>
                  <th className="py-2.5 px-3 w-[110px]">Created On</th>
                  <th className="py-2.5 px-3 w-[80px] text-center rounded-tr-2xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {paginatedLeads.length > 0 ? (
                  paginatedLeads.map((lead, index) => {
                    const absoluteIndex = (currentPage - 1) * pageSize + index + 1;
                    return (
                      <tr key={lead.id} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px] h-[47px] align-middle">
                        <td className="py-3 px-4 text-center text-slate-400 font-semibold">{absoluteIndex}</td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center bg-indigo-50 text-[#613AF5] text-[12px] font-bold uppercase shrink-0">
                              {lead.name.charAt(0)}
                            </div>
                            <div className="flex flex-col text-left truncate">
                              <span className="text-[12px] font-bold text-slate-800 leading-none truncate">
                                {lead.name}
                              </span>
                              <span className="text-[11px] font-medium text-slate-500 mt-1 leading-none truncate">
                                {lead.email}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-[12px] font-semibold text-slate-700 font-mono truncate">
                          {lead.phone}
                        </td>
                        <td className="py-3 px-3 text-[12px] font-bold text-slate-700 text-left truncate">
                          {lead.courseInterested}
                        </td>
                        <td className="py-3 px-3 text-[12px] font-semibold text-slate-500 text-left truncate">
                          {lead.source}
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={cn(
                              "inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border leading-none uppercase tracking-wide",
                              lead.status === "New" && "bg-blue-50 text-blue-700 border-blue-200",
                              lead.status === "Contacted" && "bg-emerald-50 text-emerald-700 border-emerald-200",
                              lead.status === "In Progress" && "bg-amber-50 text-amber-700 border-amber-200",
                              lead.status === "Converted" && "bg-violet-50 text-violet-700 border-violet-200",
                              lead.status !== "New" && lead.status !== "Contacted" && lead.status !== "In Progress" && lead.status !== "Converted" && "bg-rose-50 text-rose-700 border-rose-200"
                            )}
                          >
                            {lead.status}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1.5 truncate">
                            {lead.assignedTo.name && lead.assignedTo.name !== "-" ? (
                              <div className="w-5 h-5 rounded-full bg-indigo-50 text-[#613AF5] text-[9px] font-bold flex items-center justify-center shrink-0 border border-indigo-100">
                                {lead.assignedTo.name.charAt(0).toUpperCase()}
                              </div>
                            ) : null}
                            <span className="text-[12px] font-semibold text-slate-750 truncate">{lead.assignedTo.name || "-"}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-[12px] font-medium text-slate-600">
                          {lead.createdOn}
                        </td>
                        <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={(e) => handleToggleActions(e, lead)}
                            className={cn(
                              "p-1 border rounded-lg cursor-pointer bg-white transition-all",
                              activeDropdownId === lead.id
                                ? "border-[#613AF5] text-[#613AF5] bg-violet-50/50"
                                : "border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700"
                            )}
                          >
                            <MoreVertical className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : loading ? (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                      <div className="flex items-center justify-center gap-2">
                        <svg className="animate-spin w-4 h-4 text-[#613AF5]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                        <span>Loading leads...</span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                      No lead records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0">
            <span className="text-[12px] font-semibold text-slate-500">
              Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0}–{Math.min(currentPage * pageSize, totalItems)} of {totalItems} leads
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
              >
                <ChevronLeft className="w-4 h-4 text-slate-600" />
              </button>
              <div className="flex items-center gap-1">{renderPaginationLinks()}</div>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages || totalPages === 0}
                className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
              >
                <ChevronRight className="w-4 h-4 text-slate-600" />
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* ================= VIEW LEAD DETAILS MODAL ================= */}
      {isViewModalOpen && currentLead && (
        <div className="fixed inset-0 z-[9995] flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl mx-4 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-650 shrink-0">
                  <Users className="w-4.5 h-4.5" />
                </div>
                <div className="text-left">
                  <h3 className="text-[15px] font-bold text-slate-800">Lead Details: {currentLead.name}</h3>
                  <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Lead pipeline tracking and configuration</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsViewModalOpen(false);
                  setCurrentLead(null);
                }}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-grow overflow-y-auto p-4 space-y-4 text-left">
              {/* Header Info */}
              <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-3xs shrink-0 bg-indigo-50 text-[#613AF5] text-[20px] font-bold uppercase">
                  {currentLead.name.charAt(0)}
                </div>
                <div className="min-w-0 text-left">
                  <h4 className="text-[16px] font-extrabold text-slate-800 leading-snug truncate">{currentLead.name}</h4>
                  <p className="text-[12px] font-semibold text-slate-400 mt-0.5">{currentLead.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b border-slate-100">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Phone</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1 font-mono">{currentLead.phone}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Course Interested</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentLead.courseInterested}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Source</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentLead.source}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Gender</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentLead.gender || "N/A"}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b border-slate-100">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">City</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentLead.city || "N/A"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">State</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentLead.state || "N/A"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pincode</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentLead.pincode || "N/A"}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Lead Score</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentLead.leadScore || "N/A"}</span>
                </div>
              </div>

              {/* Notes Section */}
              <div className="space-y-3">
                {currentLead.address && (
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Address</span>
                    <p className="text-[12px] text-slate-600 font-semibold mt-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100 leading-relaxed">{currentLead.address}</p>
                  </div>
                )}
                {currentLead.notes && (
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Lead Notes</span>
                    <p className="text-[12px] text-slate-600 font-semibold mt-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100 leading-relaxed">{currentLead.notes}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setIsViewModalOpen(false);
                  setCurrentLead(null);
                }}
                className="px-4 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-[12.5px] font-bold text-slate-600 rounded-xl transition-colors cursor-pointer"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= EDIT LEAD MODAL ================= */}
      {isEditModalOpen && currentLead && (
        <div className="fixed inset-0 z-[9995] flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl mx-4 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-650 shrink-0">
                  <Edit2 className="w-4.5 h-4.5" />
                </div>
                <div className="text-left">
                  <h3 className="text-[15px] font-bold text-slate-800">Edit Lead: {currentLead.name}</h3>
                  <p className="text-[11px] text-slate-400 font-semibold mt-0.5">Modify lead details and settings</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsEditModalOpen(false);
                  setCurrentLead(null);
                }}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form Body */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const { error } = await supabase.from("leads").update({
                    name: editFormData.name || null,
                    email: editFormData.email || null,
                    phone: editFormData.phone || null,
                    course_interested: editFormData.courseInterested || null,
                    source: editFormData.source || null,
                    status: editFormData.status || null,
                    gender: editFormData.gender || null,
                    address: editFormData.address || null,
                    city: editFormData.city || null,
                    state: editFormData.state || null,
                    country: editFormData.country || null,
                    pincode: editFormData.pincode || null,
                    lead_score: editFormData.leadScore || null,
                    notes: editFormData.notes || null
                  }).eq("id", currentLead.id);
                  if (error) {
                    console.error("Error updating lead:", error);
                    alert("Failed to save changes.");
                    return;
                  }
                  await fetchLeads();
                } catch (err) {
                  console.error(err);
                  alert("An error occurred while saving.");
                  return;
                }
                setIsEditModalOpen(false);
                setCurrentLead(null);
              }}
              className="flex-grow overflow-y-auto p-4 space-y-3.5 text-left text-slate-700"
            >
              {/* Personal Info Section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={editFormData.name || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={editFormData.email || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Phone *</label>
                  <input
                    type="text"
                    required
                    value={editFormData.phone || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5] font-mono"
                  />
                </div>
              </div>

              {/* Lead Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Course Interested *</label>
                  <div className="relative">
                    <select
                      required
                      value={editFormData.courseInterested || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, courseInterested: e.target.value })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-lg text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                    >
                      <option value="B.Tech (CSE)">B.Tech (CSE)</option>
                      <option value="MBA">MBA</option>
                      <option value="BBA">BBA</option>
                      <option value="B.Sc (Data Science)">B.Sc (Data Science)</option>
                      <option value="BCA">BCA</option>
                      <option value="B.Com (Hons.)">B.Com (Hons.)</option>
                      <option value="B.Sc (Biotech)">B.Sc (Biotech)</option>
                      <option value="B.Tech (ECE)">B.Tech (ECE)</option>
                    </select>
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">▼</span>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Source *</label>
                  <div className="relative">
                    <select
                      required
                      value={editFormData.source || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, source: e.target.value })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-lg text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                    >
                      <option value="Website">Website</option>
                      <option value="Facebook">Facebook</option>
                      <option value="Walk-in">Walk-in</option>
                      <option value="Instagram">Instagram</option>
                      <option value="Referral">Referral</option>
                      <option value="Google Ads">Google Ads</option>
                    </select>
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">▼</span>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Status *</label>
                  <div className="relative">
                    <select
                      required
                      value={editFormData.status || "New"}
                      onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value as LeadItem["status"] })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-lg text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Converted">Converted</option>
                    </select>
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">▼</span>
                  </div>
                </div>
              </div>

              {/* Extra Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">City</label>
                  <input
                    type="text"
                    value={editFormData.city || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, city: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">State</label>
                  <input
                    type="text"
                    value={editFormData.state || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, state: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Lead Score</label>
                  <div className="relative">
                    <select
                      value={editFormData.leadScore || "Warm"}
                      onChange={(e) => setEditFormData({ ...editFormData, leadScore: e.target.value })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-lg text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
                    >
                      <option value="Hot">Hot</option>
                      <option value="Warm">Warm</option>
                      <option value="Cold">Cold</option>
                    </select>
                    <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">▼</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Notes</label>
                <textarea
                  rows={3}
                  value={editFormData.notes || ""}
                  onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-[12px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-[#613AF5] resize-none"
                />
              </div>

              {/* Actions Row */}
              <div className="border-t border-slate-100 pt-4 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setCurrentLead(null);
                  }}
                  className="px-4 h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[13px] font-bold text-slate-500 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center justify-center gap-1.5 px-5 h-9 rounded-lg bg-violet-600 hover:bg-violet-700 text-[13px] font-bold text-white shadow-sm transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4 text-white" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= PORTAL ACTION MENU ================= */}
      {activeDropdownId !== null && dropdownCoords && mounted && typeof document !== "undefined" && createPortal(
        <>
          <div
            className="fixed inset-0 z-[9998] bg-transparent"
            onClick={(e) => { e.stopPropagation(); setActiveDropdownId(null); setDropdownCoords(null); }}
          />
          <div
            style={{ position: "fixed", top: dropdownCoords.top, left: dropdownCoords.left, width: "7.5rem" }}
            className="bg-white border border-slate-150 rounded-xl shadow-lg p-1.5 z-[9999] text-left space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const lead = leads.find((l) => l.id === activeDropdownId);
              if (!lead) return null;
              return (
                <>
                  <button
                    onClick={() => {
                      setCurrentLead(lead);
                      setIsViewModalOpen(true);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left"
                  >
                    <Eye className="w-4 h-4 text-slate-400" /><span>View</span>
                  </button>
                  <button
                    onClick={() => {
                      setCurrentLead(lead);
                      setEditFormData({ ...lead });
                      setIsEditModalOpen(true);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left"
                  >
                    <Edit2 className="w-4 h-4 text-slate-400" /><span>Edit</span>
                  </button>
                  <button
                    onClick={() => {
                      handleDownload(lead, `lead_${lead.id}`);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left"
                  >
                    <Download className="w-4 h-4 text-slate-400" /><span>Download</span>
                  </button>
                  <div className="border-t border-slate-100 my-1" />
                  <button
                    onClick={async () => {
                      if (!confirm(`Are you sure you want to delete lead "${lead.name}"?`)) return;
                      try {
                        const { error } = await supabase.from("leads").delete().eq("id", lead.id);
                        if (error) {
                          console.error("Error deleting lead:", error);
                          alert("Failed to delete lead from database.");
                        } else {
                          setLeads((prev) => prev.filter((l) => l.id !== lead.id));
                        }
                      } catch (err) {
                        console.error(err);
                      }
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors text-left"
                  >
                    <Trash2 className="w-4 h-4 text-rose-500" /><span>Delete</span>
                  </button>
                </>
              );
            })()}
          </div>
        </>,
        document.body
      )}

    </div>
  );
}
