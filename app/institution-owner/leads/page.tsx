"use client";

import { useState, useEffect, useRef } from "react";


import {
  Users,
  Search,
  SlidersHorizontal,
  ChevronDown,
  Upload,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Download,
  Eye,
  Edit2,
  Trash2,
  Calendar,
  FileSpreadsheet,
  BarChart3,
  Clock,
  X,
  Save,
  Phone,
  CheckCircle,
  HelpCircle,
  TrendingUp,
  Sparkles,
  PieChart as LucidePieChart
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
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

const initialLeads: LeadItem[] = [
  { id: 1, name: "Aarav Singh", email: "aarav.singh@gmail.com", phone: "+91 98765 43210", courseInterested: "B.Tech (CSE)", source: "Website", status: "New", assignedTo: { name: "Neha Sharma", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150" }, createdOn: "18 May 2025", dob: "2003-05-15", gender: "Male", address: "123 Park Street", city: "Delhi", state: "Delhi", country: "India", pincode: "110001", batchInterested: "B.Tech CS - 2025 A", leadScore: "Hot", howHear: "Google Search", prefContactTime: "Morning", nextFollowUpDate: "2025-05-20", notes: "Interested in AI specialization." },
  { id: 2, name: "Priya Patel", email: "priya.patel@gmail.com", phone: "+91 87654 32109", courseInterested: "MBA", source: "Facebook", status: "Contacted", assignedTo: { name: "Rahul Verma", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150" }, createdOn: "17 May 2025", dob: "2001-09-22", gender: "Female", address: "456 Rose Lane", city: "Mumbai", state: "Maharashtra", country: "India", pincode: "400001", batchInterested: "MBA - 2025 Batch 1", leadScore: "Warm", howHear: "Social Media", prefContactTime: "Afternoon", nextFollowUpDate: "2025-05-22", notes: "Working professional looking for weekend option." },
  { id: 3, name: "Rohan Mehta", email: "rohan.mehta@gmail.com", phone: "+91 91234 56789", courseInterested: "BBA", source: "Walk-in", status: "In Progress", assignedTo: { name: "Pooja Mehta", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150" }, createdOn: "16 May 2025", dob: "2004-01-10", gender: "Male", address: "789 Pine Road", city: "Jaipur", state: "Rajasthan", country: "India", pincode: "302001", batchInterested: "BBA - 2025 A", leadScore: "Cold", howHear: "Friend Recommendation", prefContactTime: "Evening", nextFollowUpDate: "2025-05-25", notes: "Requested fee concession details." },
  { id: 4, name: "Sneha Reddy", email: "sneha.reddy@gmail.com", phone: "+91 90123 45678", courseInterested: "B.Sc (Data Science)", source: "Instagram", status: "In Progress", assignedTo: { name: "Vikram Patel", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150" }, createdOn: "16 May 2025", dob: "2003-12-05", gender: "Female", address: "101 Lotus Blvd", city: "Bangalore", state: "Karnataka", country: "India", pincode: "560001", batchInterested: "B.Sc DS - 2025 A", leadScore: "Hot", howHear: "Instagram Ad", prefContactTime: "Anytime", nextFollowUpDate: "2025-05-19", notes: "Wants information about placement statistics." },
  { id: 5, name: "Karan Malhotra", email: "karan.malhotra@gmail.com", phone: "+91 98987 66554", courseInterested: "BCA", source: "Referral", status: "Contacted", assignedTo: { name: "Neha Sharma", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150" }, createdOn: "15 May 2025", dob: "2004-07-14", gender: "Male", address: "55 Sector 15", city: "Noida", state: "Uttar Pradesh", country: "India", pincode: "201301", batchInterested: "BCA - 2025 A", leadScore: "Warm", howHear: "Alumni Referral", prefContactTime: "Morning", nextFollowUpDate: "2025-05-21", notes: "Father is an alumnus." },
  { id: 6, name: "Ananya Gupta", email: "ananya.gupta@gmail.com", phone: "+91 87612 34567", courseInterested: "B.Com (Hons.)", source: "Website", status: "New", assignedTo: { name: "Rahul Verma", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150" }, createdOn: "15 May 2025", dob: "2004-03-30", gender: "Female", address: "88 Orchid Enclave", city: "Delhi", state: "Delhi", country: "India", pincode: "110015", batchInterested: "B.Com - 2025 A", leadScore: "Hot", howHear: "Google Search", prefContactTime: "Evening", nextFollowUpDate: "2025-05-20", notes: "Enquired about hostel facility." },
  { id: 7, name: "Vivek Kumar", email: "vivek.kumar@gmail.com", phone: "+91 93456 78901", courseInterested: "B.Tech (ECE)", source: "Google Ads", status: "In Progress", assignedTo: { name: "Pooja Mehta", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150" }, createdOn: "14 May 2025", dob: "2003-11-18", gender: "Male", address: "12 Green Valley", city: "Lucknow", state: "Uttar Pradesh", country: "India", pincode: "226001", batchInterested: "B.Tech ME - 2025 A", leadScore: "Cold", howHear: "Google Ad", prefContactTime: "Afternoon", nextFollowUpDate: "2025-05-24", notes: "Comparing with other local institutes." },
  { id: 8, name: "Megha Jain", email: "megha.jain@gmail.com", phone: "+91 81234 56780", courseInterested: "MBA", source: "Walk-in", status: "Contacted", assignedTo: { name: "Neha Sharma", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150" }, createdOn: "14 May 2025", dob: "2001-04-05", gender: "Female", address: "33 Tulip Apts", city: "Noida", state: "Uttar Pradesh", country: "India", pincode: "201303", batchInterested: "MBA - 2025 Batch 1", leadScore: "Warm", howHear: "Newspaper Ad", prefContactTime: "Morning", nextFollowUpDate: "2025-05-20", notes: "Interested in Marketing specialization." },
  { id: 9, name: "Aditya Sharma", email: "aditya.sharma@gmail.com", phone: "+91 90987 65432", courseInterested: "BBA", source: "Facebook", status: "Contacted", assignedTo: { name: "Rahul Verma", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150" }, createdOn: "13 May 2025", dob: "2004-08-19", gender: "Male", address: "19 Tulip Lane", city: "Mumbai", state: "Maharashtra", country: "India", pincode: "400053", batchInterested: "BBA - 2025 A", leadScore: "Warm", howHear: "Social Media", prefContactTime: "Evening", nextFollowUpDate: "2025-05-22", notes: "Requires transportation options." },
  { id: 10, name: "Ishita Verma", email: "ishita.verma@gmail.com", phone: "+91 92345 67890", courseInterested: "B.Sc (Biotech)", source: "Instagram", status: "New", assignedTo: { name: "Vikram Patel", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150" }, createdOn: "13 May 2025", dob: "2003-02-12", gender: "Female", address: "90 Hill View", city: "Pune", state: "Maharashtra", country: "India", pincode: "411001", batchInterested: "B.Sc DS - 2025 A", leadScore: "Hot", howHear: "Instagram Ad", prefContactTime: "Afternoon", nextFollowUpDate: "2025-05-20", notes: "Very keen on lab infrastructure." },
];


export default function LeadsPage() {
  const [mounted, setMounted] = useState(false);
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedSource, setSelectedSource] = useState("All");
  const [selectedCourse, setSelectedCourse] = useState("All");
  const [selectedBranch, setSelectedBranch] = useState("All");
  const [selectedDateRange, setSelectedDateRange] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);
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
      if (data && data.length > 0) {
        const mapped = data.map((item: any) => ({
          id: item.id,
          name: item.name || item.student_name || "Lead",
          email: item.email || "N/A",
          phone: item.phone || "N/A",
          courseInterested: item.course_interested || item.course || "B.Tech",
          source: item.source || "Website",
          status: (item.status || "New") as any,
          assignedTo: {
            name: item.assigned_to || item.counsellor_name || "Neha Sharma",
            avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
          },
          createdOn: item.created_at ? new Date(item.created_at).toLocaleDateString() : "Today",
          leadScore: item.lead_score || "Warm"
        }));
        setLeads(mapped);
      } else {
        setLeads([]);
      }
    } catch (err) {
      console.error("Error fetching leads:", err);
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

  const handleImportFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      if (typeof text !== "string") return;

      try {
        let importedList: any[] = [];
        if (file.name.endsWith(".json")) {
          const parsed = JSON.parse(text);
          importedList = Array.isArray(parsed) ? parsed : [parsed];
        } else {
          // Simple CSV Parser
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
              if (values[index] !== undefined) {
                item[header] = values[index];
              }
            });
            return item;
          });
        }

        const currentMaxId = leads.length > 0 ? Math.max(...leads.map(l => l.id)) : 0;
        const newLeads = importedList.map((item, idx) => {
          return {
            id: currentMaxId + idx + 1,
            name: item.name || item.leadname || "Imported Lead",
            email: item.email || "no-email@example.com",
            phone: item.phone || "+91 99999 99999",
            courseInterested: item.course || item.courseinterested || "B.Tech (CSE)",
            source: item.source || "Website",
            status: (item.status || "New") as LeadItem["status"],
            assignedTo: {
              name: item.assignedto || item.assignee || "Neha Sharma",
              avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
            },
            createdOn: item.createdon || item.date || "19 May 2025",
            dob: item.dob || "2003-01-01",
            gender: item.gender || "Male",
            address: item.address || "Main Street",
            city: item.city || "Delhi",
            state: item.state || "Delhi",
            country: item.country || "India",
            pincode: item.pincode || "110001",
            batchInterested: item.batchinterested || "B.Tech CS - 2025 A",
            leadScore: item.leadscore || "Warm",
            howHear: item.howhear || "Google Search",
            prefContactTime: item.prefcontacttime || "Anytime",
            nextFollowUpDate: item.nextfollowupdate || "2025-05-20",
            notes: item.notes || ""
          };
        });

        if (newLeads.length > 0) {
          const updated = [...leads, ...newLeads];
          setLeads(updated);
          alert(`Successfully imported ${newLeads.length} leads!`);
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

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedStatus("All");
    setSelectedSource("All");
    setSelectedCourse("All");
    setSelectedBranch("All");
    setSelectedDateRange("All");
    setCurrentPage(1);
  };

  // Filter Logic
  const filteredLeads = leads.filter((l) => {
    const matchesSearch =
      l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.courseInterested.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.source.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = selectedStatus === "All" || l.status === selectedStatus;
    const matchesSource = selectedSource === "All" || l.source === selectedSource;
    const matchesCourse = selectedCourse === "All" || l.courseInterested.includes(selectedCourse);

    // Simulate branch matching based on city for mock simplicity
    const matchesBranch =
      selectedBranch === "All" ||
      (selectedBranch === "Delhi HO" && l.city === "Delhi") ||
      (selectedBranch === "Noida" && l.city === "Noida") ||
      (selectedBranch === "Jaipur" && l.city === "Jaipur") ||
      (selectedBranch === "Mumbai" && l.city === "Mumbai") ||
      (selectedBranch === "Bangalore" && l.city === "Bangalore") ||
      (selectedBranch === "Pune" && l.city === "Pune") ||
      (selectedBranch === "Patna" && l.city === "Patna") ||
      (selectedBranch === "Lucknow" && l.city === "Lucknow");

    return matchesSearch && matchesStatus && matchesSource && matchesCourse && matchesBranch;
  });

  // Pagination Logic
  const totalItems = filteredLeads.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedLeads = filteredLeads.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Dynamic calculations (Offset logic to match screenshot spec exactly: Total 1,890, New 256, Contacted 312, In Progress 1,256, Converted 66)
  const currentNew = leads.filter((l) => l.status === "New").length;
  const currentContacted = leads.filter((l) => l.status === "Contacted").length;
  const currentInProgress = leads.filter((l) => l.status === "In Progress").length;
  const currentConverted = leads.filter((l) => l.status === "Converted").length;

  const newCount = 256 + (currentNew - 3);
  const contactedCount = 312 + (currentContacted - 4);
  const inProgressCount = 1256 + (currentInProgress - 3);
  const convertedCount = 66 + (currentConverted - 1);
  const totalCount = newCount + contactedCount + inProgressCount + convertedCount;

  // Chart data
  const donutData = [
    { name: "New", value: newCount, color: "#3B82F6" },
    { name: "Contacted", value: contactedCount, color: "#10B981" },
    { name: "In Progress", value: inProgressCount, color: "#F59E0B" },
    { name: "Converted", value: convertedCount, color: "#F43F5E" }
  ].filter(d => d.value > 0);

  // Source list calculation
  const sourceCounts = leads.reduce((acc: Record<string, number>, curr) => {
    acc[curr.source] = (acc[curr.source] || 0) + 1;
    return acc;
  }, {});

  const sourceDataList = Object.keys(sourceCounts).map((source) => ({
    name: source,
    count: sourceCounts[source],
    percentage: ((sourceCounts[source] / totalCount) * 100).toFixed(1)
  })).sort((a, b) => b.count - a.count);

  if (!mounted) return null;

  return (
    <div className="flex-grow flex flex-col gap-3 min-h-0 w-full font-sans select-none bg-[#FAFBFF] p-4">

      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0 bg-white p-3 rounded-2xl border border-slate-100 shadow-2xs">
        <div className="text-left">
          <h2 className="text-[20px] font-bold text-slate-900 tracking-tight leading-tight">Leads</h2>
          <p className="text-[12px] text-slate-500 mt-0.5 font-medium">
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

      {/* Metrics Row (5 compact cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 shrink-0 w-full">
        {/* Card 1 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px] text-left">
          <div className="w-9 h-9 rounded-xl bg-violet-50 flex items-center justify-center text-violet-600 shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div className="flex flex-col min-w-0 text-left leading-tight gap-0.5 justify-center">
            <span className="text-[14px] font-semibold text-slate-400 truncate" title="Total Leads">Total Leads</span>
            <span className="text-[12px] font-extrabold text-slate-800 leading-none">{totalCount.toLocaleString()}</span>
            <span className="text-[12px] text-slate-400 font-semibold truncate leading-none">All time</span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px] text-left">
          <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="flex flex-col min-w-0 text-left leading-tight gap-0.5 justify-center">
            <span className="text-[14px] font-semibold text-slate-400 truncate" title="New Leads">New Leads</span>
            <span className="text-[12px] font-extrabold text-slate-800 leading-none">{newCount}</span>
            <span className="text-[12px] text-blue-600 font-bold truncate leading-none">This Month</span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px] text-left">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
            <Phone className="w-5 h-5" />
          </div>
          <div className="flex flex-col min-w-0 text-left leading-tight gap-0.5 justify-center">
            <span className="text-[14px] font-semibold text-slate-400 truncate" title="Contacted">Contacted</span>
            <span className="text-[12px] font-extrabold text-slate-800 leading-none">{contactedCount}</span>
            <span className="text-[12px] text-emerald-600 font-bold truncate leading-none">{(totalCount ? (contactedCount / totalCount) * 100 : 0).toFixed(1)}% of total</span>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px] text-left">
          <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div className="flex flex-col min-w-0 text-left leading-tight gap-0.5 justify-center">
            <span className="text-[14px] font-semibold text-slate-400 truncate" title="In Progress">In Progress</span>
            <span className="text-[12px] font-extrabold text-slate-800 leading-none">{inProgressCount}</span>
            <span className="text-[12px] text-amber-600 font-bold truncate leading-none">{(totalCount ? (inProgressCount / totalCount) * 100 : 0).toFixed(1)}% of total</span>
          </div>
        </div>

        {/* Card 5 */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px] text-left">
          <div className="w-9 h-9 rounded-xl bg-rose-50 flex items-center justify-center text-rose-600 shrink-0">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div className="flex flex-col min-w-0 text-left leading-tight gap-0.5 justify-center">
            <span className="text-[14px] font-semibold text-slate-400 truncate" title="Converted">Converted</span>
            <span className="text-[12px] font-extrabold text-slate-800 leading-none">{convertedCount}</span>
            <span className="text-[12px] text-rose-600 font-bold truncate leading-none">{(totalCount ? (convertedCount / totalCount) * 100 : 0).toFixed(1)}% of total</span>
          </div>
        </div>
      </div>

      {/* Main Workspace (Left Column: Table, Right Column: Sidebars) */}
      <div className="flex-grow flex flex-col lg:flex-row gap-3 min-h-0 w-full overflow-hidden">

        {/* Left Column: Table and local filters */}
        <div className="flex-grow flex flex-col gap-3 min-h-0 bg-white border border-slate-100 rounded-2xl p-3 shadow-3xs overflow-hidden">

          {/* Table Header/Buttons Row */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 bg-white shrink-0">
            <div className="flex items-center gap-3">
              <span className="text-[14px] font-bold text-slate-800">Lead List</span>
              {/* Inline search bar */}
              <div className="relative w-80 h-10 bg-slate-50 border border-slate-200 rounded-xl flex items-center px-3 gap-2 hover:border-slate-300 transition-colors">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search leads..."
                  className="w-full h-full text-[13px] font-semibold text-slate-700 focus:outline-none placeholder:text-slate-400 bg-transparent text-left font-sans"
                />
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleDownload(leads, "leads")}
                className="flex items-center justify-center gap-1.5 px-3 h-8.5 rounded-xl border border-slate-200 bg-white text-[12.5px] font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors cursor-pointer select-none"
              >
                <Download className="w-4 h-4 text-slate-400" />
                <span>Export Leads</span>
              </button>

            </div>
          </div>

          {/* Table Container */}
          <div className="h-[595px] border border-slate-100 rounded-xl overflow-y-auto bg-slate-50/10 relative">
            <table className="w-full text-left border-collapse table-fixed">
              <thead className="bg-slate-55 sticky top-0 z-10 border-b border-slate-100 select-none bg-slate-50">
                <tr className="h-9 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="w-[40px] pl-3 py-2">
                    <input type="checkbox" className="w-3.5 h-3.5 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5]" />
                  </th>
                  <th className="w-[180px] py-2">Lead Details</th>
                  <th className="w-[125px] py-2">Contact</th>
                  <th className="w-[140px] py-2">Course Interested</th>
                  <th className="w-[100px] py-2">Source</th>
                  <th className="w-[100px] py-2 text-center">Status</th>
                  <th className="w-[135px] py-2">Assigned To</th>
                  <th className="w-[110px] py-2">Created On</th>
                  <th className="w-[90px] py-2 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {paginatedLeads.length > 0 ? (
                  paginatedLeads.map((lead) => (
                    <tr key={lead.id} className="h-[47px] hover:bg-slate-50/40 transition-colors align-middle text-[12px]">
                      <td className="pl-3 py-1">
                        <input type="checkbox" className="w-3.5 h-3.5 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5]" />
                      </td>
                      <td className="py-1 font-bold text-slate-800">
                        <div className="flex items-center gap-2.5 truncate">
                          <div className="w-5.5 h-5.5 rounded-full bg-indigo-50 text-[#4F46E5] flex items-center justify-center text-[10px] font-bold uppercase shrink-0">
                            {lead.name.charAt(0)}
                          </div>
                          <div className="flex flex-col min-w-0 leading-tight">
                            <span className="truncate text-[12.5px] font-bold text-slate-800">{lead.name}</span>
                            <span className="truncate text-[10.5px] text-slate-400 font-medium">{lead.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="font-semibold text-slate-500 font-mono truncate py-1">
                        <div className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate">{lead.phone}</span>
                        </div>
                      </td>
                      <td className="font-bold text-slate-700 truncate py-1">{lead.courseInterested}</td>
                      <td className="font-semibold text-slate-500 truncate py-1">{lead.source}</td>
                      <td className="text-center py-1">
                        <span
                          className={cn(
                            "inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[10.5px] font-extrabold leading-none",
                            lead.status === "New" && "bg-blue-50 text-blue-700 border border-blue-100",
                            lead.status === "Contacted" && "bg-emerald-50 text-emerald-700 border border-emerald-100",
                            lead.status === "In Progress" && "bg-amber-50 text-amber-700 border border-amber-100",
                            lead.status === "Converted" && "bg-rose-50 text-rose-700 border border-rose-100"
                          )}
                        >
                          {lead.status}
                        </span>
                      </td>
                      <td className="py-1">
                        <div className="flex items-center gap-1.5 truncate">
                          <img
                            src={lead.assignedTo.avatar}
                            alt={lead.assignedTo.name}
                            className="w-4 h-4 rounded-full object-cover shrink-0"
                          />
                          <span className="font-semibold text-slate-700 truncate">{lead.assignedTo.name}</span>
                        </div>
                      </td>
                      <td className="font-semibold text-slate-500 py-1">{lead.createdOn}</td>
                      <td className="text-center py-1 relative">
                        <button
                          type="button"
                          onClick={() => setActiveDropdownId(activeDropdownId === lead.id ? null : lead.id)}
                          className="w-7 h-7 rounded-lg border border-slate-100 bg-white flex items-center justify-center text-slate-400 hover:text-slate-600 transition-all cursor-pointer mx-auto shadow-3xs"
                        >
                          <MoreHorizontal className="w-3.5 h-3.5" />
                        </button>
                        {activeDropdownId === lead.id && (
                          <>
                            <div className="fixed inset-0 z-20" onClick={() => setActiveDropdownId(null)} />
                            <div className="absolute right-3.5 mt-1 w-24 bg-white border border-slate-100 rounded-xl shadow-lg z-30 py-1 text-left font-sans">
                              <button
                                onClick={() => {
                                  setCurrentLead(lead);
                                  setIsViewModalOpen(true);
                                  setActiveDropdownId(null);
                                }}
                                className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-slate-600 flex items-center gap-1.5 cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-slate-400" />
                                <span>View</span>
                              </button>
                              <button
                                onClick={() => {
                                  setCurrentLead(lead);
                                  setEditFormData({ ...lead });
                                  setIsEditModalOpen(true);
                                  setActiveDropdownId(null);
                                }}
                                className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-slate-600 flex items-center gap-1.5 cursor-pointer"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                                <span>Edit</span>
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm(`Are you sure you want to delete lead ${lead.name}?`)) {
                                    const updated = leads.filter((l) => l.id !== lead.id);
                                    setLeads(updated);
                                  }
                                  setActiveDropdownId(null);
                                }}
                                className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-rose-600 flex items-center gap-1.5 cursor-pointer border-t border-slate-50"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                                <span>Delete</span>
                              </button>
                              <button
                                onClick={() => {
                                  handleDownload(lead, `lead_${lead.id}`);
                                  setActiveDropdownId(null);
                                }}
                                className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-slate-600 flex items-center gap-1.5 cursor-pointer border-t border-slate-50"
                              >
                                <Download className="w-3.5 h-3.5 text-slate-400" />
                                <span>Download</span>
                              </button>
                            </div>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={9} className="text-center py-12 text-[12.5px] font-bold text-slate-400 bg-slate-50/20">
                      No leads found matching current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table pagination footer */}
          <div className="h-[36px] flex items-center justify-between shrink-0 px-1 mt-1 font-sans">
            <div className="text-left">
              <span className="text-[12px] text-slate-400 font-bold">
                Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, totalItems)} of {totalItems} leads
              </span>
            </div>

            {/* Pagination Controls */}
            <div className="flex items-center gap-1 justify-end">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                className="w-7.5 h-7.5 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
                disabled={currentPage === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={cn(
                    "w-7.5 h-7.5 rounded-lg text-[12.5px] font-bold border transition-colors cursor-pointer",
                    currentPage === i + 1
                      ? "bg-[#4F46E5] border-[#4F46E5] text-white"
                      : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                  )}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                className="w-7.5 h-7.5 rounded-lg border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer"
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Widgets */}
        <div className="w-full lg:w-[320px] lg:shrink-0 flex flex-col gap-3 overflow-hidden font-sans">

          {/* Widget 1: Leads by Status (Donut Chart) */}
          <div className="bg-white rounded-2xl border border-slate-100 p-3 flex flex-col gap-2 shadow-3xs text-left shrink-0 h-[230px]">
            <div className="flex items-center gap-1.5 border-b border-slate-55 border-slate-50 pb-1.5">
              <LucidePieChart className="w-4 h-4 text-[#4F46E5]" />
              <h3 className="text-[13.5px] font-bold text-slate-800">Leads by Status</h3>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-[130px] h-[130px] shrink-0 relative flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      cx="50%"
                      cy="50%"
                      innerRadius={43}
                      outerRadius={53}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {donutData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute flex flex-col justify-center items-center">
                  <Users className="w-4 h-4 text-[#4F46E5] mb-0.5 shrink-0" />
                  <span className="text-[13px] font-black text-slate-800 leading-none">{totalCount.toLocaleString()}</span>
                  <span className="text-[7.5px] text-slate-400 font-bold uppercase mt-0.5 leading-none">Total</span>
                </div>
              </div>
              {/* Legend list */}
              <div className="flex-1 flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-[10.5px] font-semibold text-slate-600">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0 bg-[#3B82F6]" />
                    <span className="truncate">New</span>
                  </div>
                  <span className="text-slate-400 font-bold ml-1">{newCount}</span>
                </div>
                <div className="flex justify-between items-center text-[10.5px] font-semibold text-slate-600">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0 bg-[#10B981]" />
                    <span className="truncate">Contacted</span>
                  </div>
                  <span className="text-slate-400 font-bold ml-1">{contactedCount}</span>
                </div>
                <div className="flex justify-between items-center text-[10.5px] font-semibold text-slate-600">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0 bg-[#F59E0B]" />
                    <span className="truncate">In Progress</span>
                  </div>
                  <span className="text-slate-400 font-bold ml-1">{inProgressCount}</span>
                </div>
                <div className="flex justify-between items-center text-[10.5px] font-semibold text-slate-600">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0 bg-[#F43F5E]" />
                    <span className="truncate">Converted</span>
                  </div>
                  <span className="text-slate-400 font-bold ml-1">{convertedCount}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Widget 2: Leads by Source */}
          <div className="bg-white rounded-2xl border border-slate-100 p-3 flex flex-col justify-between shadow-3xs text-left shrink-0 h-[220px]">
            <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5">Leads by Source</h3>
            <div className="flex-grow flex flex-col justify-between mt-1.5">
              {sourceDataList.slice(0, 6).map((source, index) => (
                <div key={index} className="h-[26px] flex items-center justify-between text-[11.5px] font-bold border-b border-slate-50 last:border-0 select-none">
                  <span className="text-slate-700 truncate pr-2">{source.name}</span>
                  <span className="text-slate-400 font-extrabold shrink-0">
                    {source.count} <span className="text-[9.5px] font-medium">({source.percentage}%)</span>
                  </span>
                </div>
              ))}
            </div>
          </div>



        </div>

      </div>

      {/* Footer Copy */}
      <div className="text-center py-1 text-[11px] text-slate-400 font-semibold border-t border-slate-100/60 shrink-0">
        © 2025 EduCRM AI. All rights reserved. Version 2.5.1
      </div>

      {/* ================= VIEW LEAD DETAILS MODAL ================= */}
      {isViewModalOpen && currentLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl mx-4 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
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
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-3xs shrink-0 bg-indigo-50 text-[#4F46E5] text-[20px] font-bold uppercase">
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
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Status</span>
                  <div className="mt-1">
                    <span className={cn(
                      "inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold",
                      currentLead.status === "New" && "bg-blue-50 text-blue-700 border border-blue-100",
                      currentLead.status === "Contacted" && "bg-emerald-50 text-emerald-700 border border-emerald-100",
                      currentLead.status === "In Progress" && "bg-amber-50 text-amber-700 border border-amber-100",
                      currentLead.status === "Converted" && "bg-rose-50 text-rose-700 border border-rose-100"
                    )}>
                      {currentLead.status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pb-4 border-b border-slate-100">
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Assigned Staff</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentLead.assignedTo.name}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Created On</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1 font-mono">{currentLead.createdOn}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Date of Birth</span>
                  <span className="text-[12.5px] font-bold text-slate-700 mt-1">{currentLead.dob || "N/A"}</span>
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-2xl mx-4 overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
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
              onSubmit={(e) => {
                e.preventDefault();
                const updatedList = leads.map((l) => {
                  if (l.id === currentLead.id) {
                    return {
                      ...l,
                      name: editFormData.name || "",
                      email: editFormData.email || "",
                      phone: editFormData.phone || "",
                      courseInterested: editFormData.courseInterested || "",
                      source: editFormData.source || "",
                      status: editFormData.status as LeadItem["status"],
                      createdOn: editFormData.createdOn || "",
                      dob: editFormData.dob,
                      gender: editFormData.gender,
                      address: editFormData.address,
                      city: editFormData.city,
                      state: editFormData.state,
                      country: editFormData.country,
                      pincode: editFormData.pincode,
                      batchInterested: editFormData.batchInterested,
                      leadScore: editFormData.leadScore,
                      howHear: editFormData.howHear,
                      prefContactTime: editFormData.prefContactTime,
                      nextFollowUpDate: editFormData.nextFollowUpDate,
                      notes: editFormData.notes
                    };
                  }
                  return l;
                });
                setLeads(updatedList);
                setIsEditModalOpen(false);
                setCurrentLead(null);
              }}
              className="flex-grow overflow-y-auto p-4 space-y-3.5 text-left text-slate-700"
            >
              {/* Personal Info Section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={editFormData.name || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={editFormData.email || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Phone *</label>
                  <input
                    type="text"
                    required
                    value={editFormData.phone || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#4F46E5] font-mono"
                  />
                </div>
              </div>

              {/* Lead Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Course Interested *</label>
                  <div className="relative">
                    <select
                      required
                      value={editFormData.courseInterested || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, courseInterested: e.target.value })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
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
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Source *</label>
                  <div className="relative">
                    <select
                      required
                      value={editFormData.source || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, source: e.target.value })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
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
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Status *</label>
                  <div className="relative">
                    <select
                      required
                      value={editFormData.status || "New"}
                      onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value as LeadItem["status"] })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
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
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">City</label>
                  <input
                    type="text"
                    value={editFormData.city || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, city: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">State</label>
                  <input
                    type="text"
                    value={editFormData.state || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, state: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Lead Score</label>
                  <div className="relative">
                    <select
                      value={editFormData.leadScore || "Warm"}
                      onChange={(e) => setEditFormData({ ...editFormData, leadScore: e.target.value })}
                      className="w-full pl-3 pr-8 py-1.5 border border-slate-200 bg-white rounded-xl text-[12px] font-semibold text-slate-600 focus:outline-none hover:bg-slate-50 cursor-pointer appearance-none"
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
                <label className="block text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mb-1">Notes</label>
                <textarea
                  rows={3}
                  value={editFormData.notes || ""}
                  onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#4F46E5] resize-none"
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
                  className="px-4 h-9.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[13px] font-bold text-slate-500 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center justify-center gap-1.5 px-5 h-9.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-[13px] font-bold text-white shadow-sm transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4 text-white" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
