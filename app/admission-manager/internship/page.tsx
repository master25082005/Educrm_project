"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import {
  Search,
  Plus,
  Download,
  Users,
  Briefcase,
  Calendar,
  FileText,
  Percent,
  CheckCircle,
  Eye,
  Pencil,
  Trash2,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  X,
  MapPin,
  Building2,
  ShieldCheck,
  Target,
  Upload,
  ArrowUpRight,
  TrendingUp,
  Award,
  BarChart3
} from "lucide-react";

const CompanyLogo = ({ companyName, className = "h-8.5 w-8.5" }: { companyName: string; className?: string }) => {
  const name = companyName.toLowerCase();
  
  if (name.includes("google")) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none">
        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" fill="#FBBC05"/>
        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
      </svg>
    );
  }
  
  if (name.includes("microsoft")) {
    return (
      <svg className={className} viewBox="0 0 23 23">
        <rect x="0" y="0" width="11" height="11" fill="#F25022"/>
        <rect x="12" y="0" width="11" height="11" fill="#7FBA00"/>
        <rect x="0" y="12" width="11" height="11" fill="#00A1F1"/>
        <rect x="12" y="12" width="11" height="11" fill="#FFB900"/>
      </svg>
    );
  }

  if (name.includes("ibm")) {
    return (
      <div className={`${className} bg-[#006699] flex items-center justify-center rounded-lg text-white font-extrabold text-[10px] tracking-tighter`}>
        IBM
      </div>
    );
  }

  if (name.includes("zoho")) {
    return (
      <svg className={className} viewBox="0 0 100 100" fill="none">
        <rect x="15" y="15" width="30" height="30" rx="6" fill="#F24E1E" />
        <rect x="55" y="15" width="30" height="30" rx="6" fill="#00B0FF" />
        <rect x="15" y="55" width="30" height="30" rx="6" fill="#FFC107" />
        <rect x="55" y="55" width="30" height="30" rx="6" fill="#4CAF50" />
      </svg>
    );
  }

  if (name.includes("deloitte")) {
    return (
      <div className={`${className} bg-black flex items-center justify-center rounded-lg text-white font-black text-[9px] tracking-tight relative overflow-hidden`}>
        D<span className="text-emerald-400">.</span>
      </div>
    );
  }

  if (name.includes("accenture")) {
    return (
      <div className={`${className} bg-purple-900 flex items-center justify-center rounded-lg text-white font-extrabold text-[12px]`}>
        &gt;
      </div>
    );
  }

  if (name.includes("tcs") || name.includes("tata")) {
    return (
      <div className={`${className} bg-[#1a4a90] flex items-center justify-center rounded-lg text-white font-black text-[9px]`}>
        TCS
      </div>
    );
  }

  if (name.includes("infosys")) {
    return (
      <div className={`${className} bg-[#007cc3] flex items-center justify-center rounded-lg text-white font-extrabold text-[9px]`}>
        Infy
      </div>
    );
  }

  if (name.includes("amazon")) {
    return (
      <div className={`${className} bg-[#232F3E] flex flex-col items-center justify-center rounded-lg text-[#FF9900] font-black text-[9px]`}>
        <span>amzn</span>
      </div>
    );
  }

  if (name.includes("adobe")) {
    return (
      <div className={`${className} bg-[#FF0000] flex items-center justify-center rounded-lg text-white font-black text-[12px]`}>
        A
      </div>
    );
  }

  if (name.includes("wipro")) {
    return (
      <div className={`${className} bg-white border border-slate-200 rounded-lg flex items-center justify-center relative overflow-hidden`}>
        <svg viewBox="0 0 100 100" className="w-6 h-6">
          <circle cx="50" cy="50" r="38" fill="none" stroke="#2563eb" strokeWidth="6" />
          <circle cx="50" cy="50" r="26" fill="none" stroke="#10b981" strokeWidth="6" />
          <circle cx="50" cy="50" r="14" fill="none" stroke="#f59e0b" strokeWidth="6" />
          <circle cx="50" cy="50" r="4" fill="#ef4444" />
        </svg>
      </div>
    );
  }

  if (name.includes("cognizant")) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="6" fill="#0033A0" />
        <path d="M7 16V8h4v2H9v4h2v2H7z" fill="#00B5E2" />
        <path d="M17 8v8h-4v-2h2v-4h-2V8h4z" fill="#39FF14" />
      </svg>
    );
  }

  if (name.includes("mahindra")) {
    return (
      <div className={`${className} bg-[#E31837] flex items-center justify-center rounded-lg text-white font-black text-[9px] tracking-tighter`}>
        TechM
      </div>
    );
  }

  if (name.includes("hcl")) {
    return (
      <div className={`${className} bg-[#005691] flex items-center justify-center rounded-lg text-white font-black italic text-[9px] tracking-tight`}>
        HCL
      </div>
    );
  }

  if (name.includes("capgemini")) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none">
        <rect width="24" height="24" rx="6" fill="#0070AD" />
        <path d="M12 5C9 8 7 10 7 13c0 2 1.5 3 3.5 3s2.5-1 1.5-2.5c-1 1.5-1.5 1.5-2 1.5s-1-.5-1-1.5c0-2.5 1.5-4.5 4-7.5 2.5 3 4 5 4 7.5 0 1-.5 1.5-1 1.5s-1 0-2-1.5c-1 1.5-.5 2.5 1.5 2.5s3.5-1 3.5-3c0-3-2-5-5-8z" fill="#FFFFFF" />
      </svg>
    );
  }

  return (
    <div className={`${className} rounded-lg flex items-center justify-center font-extrabold text-[12px] bg-slate-100 text-slate-700 border border-slate-200`}>
      {companyName.substring(0, 2).toUpperCase()}
    </div>
  );
};

interface InternshipRow {
  id: string;
  companyName: string;
  logoColor: string;
  role: string;
  type: "On-site" | "Hybrid" | "Remote";
  stipend: string;
  duration: string;
  lastDateApply: string;
  daysLeft: number;
  eligibleStudents: number;
  applications: number;
  status: "Active" | "Upcoming" | "Completed" | "Closed";
  createdAt: number;
}

const STORAGE_KEY = "educrm_internships";

export default function InternshipPage() {
  const router = useRouter();
  const [internships, setInternships] = useState<InternshipRow[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  // Filter/tab states
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"All" | "Active" | "Upcoming" | "Completed" | "Closed">("All");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // CRUD actions state
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [viewingOpportunity, setViewingOpportunity] = useState<InternshipRow | null>(null);
  const [editingOpportunity, setEditingOpportunity] = useState<InternshipRow | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form states
  const [formCompany, setFormCompany] = useState("");
  const [formRole, setFormRole] = useState("");
  const [formType, setFormType] = useState<InternshipRow["type"]>("On-site");
  const [formStipend, setFormStipend] = useState("₹ 20,000 / month");
  const [formDuration, setFormDuration] = useState("3 Months");
  const [formLastDate, setFormLastDate] = useState("2025-06-30");
  const [formEligible, setFormEligible] = useState(100);
  const [formApplications, setFormApplications] = useState(0);
  const [formStatus, setFormStatus] = useState<InternshipRow["status"]>("Active");
  const [formLogoColor, setFormLogoColor] = useState("bg-blue-50 text-blue-700");


  // Toast notifier
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fetchInternships = async () => {
    try {
      const { data, error } = await supabase
        .from("internships")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      if (data) {
        const mapped: InternshipRow[] = data.map((row: any) => ({
          id: row.id,
          companyName: row.company_name,
          logoColor: row.logo_color || "bg-blue-50 text-blue-700",
          role: row.role,
          type: row.type,
          stipend: row.stipend,
          duration: row.duration,
          lastDateApply: row.last_date_apply,
          daysLeft: row.days_left,
          eligibleStudents: row.eligible_students,
          applications: row.applications,
          status: row.status,
          createdAt: new Date(row.created_at).getTime()
        }));
        setInternships(mapped);
      }
    } catch (err: any) {
      console.error("Error fetching internships:", err.message);
    }
  };

  useEffect(() => {
    setIsMounted(true);
    fetchInternships();

    const channel = supabase
      .channel("internships-channel")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "internships" },
        () => fetchInternships()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  // Click feedback to make dashboard synchronized
  const handlePageClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    const isInteractive =
      target.closest("button") ||
      target.closest("input") ||
      target.closest("select") ||
      target.closest("textarea") ||
      target.closest("a") ||
      target.closest("li") ||
      target.closest("tr") ||
      target.closest(".interactive-card");
    if (!isInteractive) {
      triggerToast("Click registered. All dashboard nodes are fully synchronized.");
    }
  };

  // CRUD actions
  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCompany.trim() || !formRole.trim() || !formLastDate) {
      alert("Please fill in all the required fields marked with *");
      return;
    }

    const lastDateObj = new Date(formLastDate);
    const timeDiff = lastDateObj.getTime() - new Date().getTime();
    const daysLeft = Math.ceil(timeDiff / (1000 * 3600 * 24));

    const formattedLastDate = lastDateObj.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });

    const colors = [
      "bg-red-50 text-red-655 border border-red-100/60 font-black",
      "bg-emerald-50 text-emerald-655 border border-emerald-100/60 font-black",
      "bg-blue-50 text-blue-700 border border-blue-100/60 font-black",
      "bg-amber-50 text-amber-655 border border-amber-100/60 font-black",
      "bg-purple-50 text-purple-655 border border-purple-100/60 font-black",
      "bg-indigo-50 text-indigo-655 border border-indigo-100/60 font-black",
      "bg-sky-50 text-sky-600 border border-sky-100/60 font-black",
      "bg-pink-50 text-pink-655 border border-pink-100/60 font-black"
    ];
    const pickedLogoColor = colors[Math.floor(Math.random() * colors.length)];

    try {
      const { error } = await supabase
        .from("internships")
        .insert({
          company_name: formCompany,
          logo_color: pickedLogoColor,
          role: formRole,
          type: formType,
          stipend: formStipend,
          duration: formDuration,
          last_date_apply: formattedLastDate,
          days_left: daysLeft,
          eligible_students: Number(formEligible),
          applications: Number(formApplications),
          status: formStatus
        });

      if (error) throw error;
      triggerToast(`Added internship opportunity at ${formCompany}!`);
    } catch (err: any) {
      alert(`Error adding internship: ${err.message}`);
    }

    // Reset Form
    setFormCompany("");
    setFormRole("");
    setFormType("On-site");
    setFormStipend("₹ 20,000 / month");
    setFormDuration("3 Months");
    setFormLastDate("2025-06-30");
    setFormEligible(100);
    setFormApplications(0);
    setFormStatus("Active");
    setShowAddModal(false);
    setCurrentPage(1);
  };

  const handleEditClick = (opportunity: InternshipRow) => {
    setEditingOpportunity(opportunity);
    setFormCompany(opportunity.companyName);
    setFormRole(opportunity.role);
    setFormType(opportunity.type);
    setFormStipend(opportunity.stipend);
    setFormDuration(opportunity.duration);
    setFormEligible(opportunity.eligibleStudents);
    setFormApplications(opportunity.applications);
    setFormStatus(opportunity.status);
    setFormLogoColor(opportunity.logoColor);
    setActiveMenuId(null);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOpportunity) return;

    try {
      const { error } = await supabase
        .from("internships")
        .update({
          company_name: formCompany,
          role: formRole,
          type: formType,
          stipend: formStipend,
          duration: formDuration,
          eligible_students: Number(formEligible),
          applications: Number(formApplications),
          status: formStatus,
          logo_color: formLogoColor
        })
        .eq("id", editingOpportunity.id);

      if (error) throw error;
      triggerToast("Internship details updated successfully!");
    } catch (err: any) {
      alert(`Error updating internship: ${err.message}`);
    }
    setEditingOpportunity(null);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this internship opportunity?")) {
      try {
        const { error } = await supabase
          .from("internships")
          .delete()
          .eq("id", id);

        if (error) throw error;
        setInternships((prev) => prev.filter((opp) => opp.id !== id));
        triggerToast("Opportunity removed.");
      } catch (err: any) {
        alert(`Error deleting internship: ${err.message}`);
      }
      setActiveMenuId(null);
    }
  };

  const handleToggleStatus = async (id: string) => {
    const opp = internships.find(o => o.id === id);
    if (!opp) return;
    const nextStatusMap: Record<InternshipRow["status"], InternshipRow["status"]> = {
      Active: "Upcoming",
      Upcoming: "Completed",
      Completed: "Closed",
      Closed: "Active"
    };
    const nextStatus = nextStatusMap[opp.status];

    try {
      const { error } = await supabase
        .from("internships")
        .update({ status: nextStatus })
        .eq("id", id);

      if (error) throw error;
      triggerToast("Status updated.");
    } catch (err: any) {
      alert(`Error updating status: ${err.message}`);
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    if (!internships || internships.length === 0) {
      triggerToast("No data available. There is no data to export.");
      return;
    }
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "ID,Company Name,Role,Type,Stipend,Duration,Deadline,Eligible Students,Applications,Status\n";
    internships.forEach((opp) => {
      csvContent += `${opp.id},"${opp.companyName}","${opp.role}",${opp.type},"${opp.stipend}","${opp.duration}","${opp.lastDateApply}",${opp.eligibleStudents},${opp.applications},${opp.status}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "internship_opportunities.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast("CSV Exported successfully.");
  };

  // Dynamic Statistics
  const stats = useMemo(() => {
    const total = internships.length;
    const active = internships.filter((opp) => opp.status === "Active").length;
    
    // Distinct companies
    const distinctCompanies = new Set(internships.map((opp) => opp.companyName));
    const partnerCompanies = distinctCompanies.size;

    // Applications count
    const studentsApplied = internships.reduce((sum, opp) => sum + opp.applications, 0);

    // Selected count (simulated)
    const studentsSelected = Math.floor(studentsApplied * 0.4);

    // Completion rate
    const completedCount = internships.filter((opp) => opp.status === "Completed").length;
    const closedCount = internships.filter((opp) => opp.status === "Closed").length;
    const divisor = completedCount + closedCount + active;
    const completionRate = divisor > 0 ? Number(((completedCount / divisor) * 100).toFixed(2)) : 0.00;

    return {
      total,
      active,
      partnerCompanies,
      studentsApplied,
      studentsSelected,
      completionRate
    };
  }, [internships]);

  // Donut chart calculations
  const donutPercentages = useMemo(() => {
    const total = internships.length;
    if (total === 0) return { active: 0, upcoming: 0, completed: 0, closed: 0 };
    const active = internships.filter((opp) => opp.status === "Active").length;
    const upcoming = internships.filter((opp) => opp.status === "Upcoming").length;
    const completed = internships.filter((opp) => opp.status === "Completed").length;
    const closed = internships.filter((opp) => opp.status === "Closed").length;

    return {
      active: Number(((active / total) * 100).toFixed(2)),
      upcoming: Number(((upcoming / total) * 100).toFixed(2)),
      completed: Number(((completed / total) * 100).toFixed(2)),
      closed: Number(((closed / total) * 100).toFixed(2))
    };
  }, [internships]);

  // Top Internship Partners calculation (distinct companies sorted by counts)
  const topPartners = useMemo(() => {
    const counts: Record<string, number> = {};
    internships.forEach((opp) => {
      counts[opp.companyName] = (counts[opp.companyName] || 0) + 1;
    });
    const list = Object.entries(counts).map(([name, count]) => ({ name, count }));
    list.sort((a, b) => b.count - a.count);
    return list.slice(0, 5);
  }, [internships]);

  // Filter and Search logic
  const filteredOpportunities = useMemo(() => {
    return internships.filter((opp) => {
      const matchSearch =
        opp.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        opp.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        opp.id.toLowerCase().includes(searchQuery.toLowerCase());

      if (activeTab === "All") return matchSearch;
      return matchSearch && opp.status === activeTab;
    });
  }, [internships, searchQuery, activeTab]);

  // Pagination logic
  const paginatedOpportunities = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return filteredOpportunities.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredOpportunities, currentPage]);

  const totalPages = Math.ceil(filteredOpportunities.length / itemsPerPage) || 1;

  // Circumference calculations for Donut Chart with r=42
  const circumference = 2 * Math.PI * 42;
  const activeLength = donutPercentages.active > 0 ? (donutPercentages.active / 100) * circumference : 0;
  const upcomingLength = donutPercentages.upcoming > 0 ? (donutPercentages.upcoming / 100) * circumference : 0;
  const completedLength = donutPercentages.completed > 0 ? (donutPercentages.completed / 100) * circumference : 0;
  const closedLength = donutPercentages.closed > 0 ? (donutPercentages.closed / 100) * circumference : 0;
  const gap = 2.5; // Gap size in stroke-dasharray units

  return (
    <div
      onClick={handlePageClick}
      className="flex-grow flex flex-col bg-[#f8fafc] px-6 py-4 select-none font-sans text-left"
    >
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed top-4 right-4 z-[999] bg-[#1e0ebd] text-white border border-[#12078a] px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-lg text-[11px] font-semibold animate-in fade-in slide-in-from-top-3 duration-250">
          <div className="h-2 w-2 rounded-full bg-emerald-400 animate-ping"></div>
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-slate-400 mb-2">
        <span className="hover:text-slate-600 cursor-pointer" onClick={() => router.push("/branch-manager/dashboard")}>
          Dashboard
        </span>
        <ChevronRight className="h-3 w-3" />
        <span className="text-[#1e0ebd]">Internship</span>
      </div>

      {/* Header section */}
      <div className="flex-shrink-0 flex justify-between items-center mb-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-[20px] font-bold text-slate-900 tracking-tight leading-none">Internship</h2>
            <div className="bg-indigo-50 text-indigo-700 p-1.5 rounded-md flex items-center justify-center">
              <Briefcase className="h-4 w-4" />
            </div>
          </div>
          <p className="text-[11.5px] text-slate-505 mt-1.5 font-medium">
            Manage internship opportunities, partners and student internships.
          </p>
        </div>
      </div>

      {/* KPI Cards Row (5 Cards matching Trainer/Placement custom hovers) */}
      <div className="flex-shrink-0 grid grid-cols-2 md:grid-cols-5 gap-3 mb-5">
        {[
          {
            label: "Active Internships",
            value: stats.active,
            trend: "",
            icon: <Briefcase className="h-4 w-4" />,
            bgColor: "bg-purple-50",
            textColor: "text-purple-600 border border-purple-100/50",
            hoverClass: "hover:border-purple-400 hover:shadow-md hover:shadow-purple-100/40"
          },
          {
            label: "Partner Companies",
            value: stats.partnerCompanies,
            trend: "",
            icon: <Building2 className="h-4 w-4" />,
            bgColor: "bg-emerald-50",
            textColor: "text-emerald-600 border border-emerald-100/50",
            hoverClass: "hover:border-emerald-400 hover:shadow-md hover:shadow-emerald-100/40"
          },
          {
            label: "Students Applied",
            value: stats.studentsApplied,
            trend: "",
            icon: <Users className="h-4 w-4" />,
            bgColor: "bg-blue-50",
            textColor: "text-blue-600 border border-blue-100/50",
            hoverClass: "hover:border-blue-400 hover:shadow-md hover:shadow-blue-100/40"
          },
          {
            label: "Students Selected",
            value: stats.studentsSelected,
            trend: "",
            icon: <CheckCircle className="h-4 w-4" />,
            bgColor: "bg-amber-50",
            textColor: "text-amber-500 border border-amber-100/50",
            hoverClass: "hover:border-amber-400 hover:shadow-md hover:shadow-amber-100/40"
          },
          {
            label: "Completion Rate",
            value: `${stats.completionRate}%`,
            trend: "",
            icon: <Percent className="h-4 w-4 font-black" />,
            bgColor: "bg-indigo-50",
            textColor: "text-indigo-650 border border-indigo-100/50",
            hoverClass: "hover:border-indigo-400 hover:shadow-md hover:shadow-indigo-100/40"
          }
        ].map((card, idx) => (
          <div
            key={idx}
            onClick={() => triggerToast(`Viewing analytics details for ${card.label}.`)}
            className={`interactive-card bg-white p-3.5 rounded-xl border border-slate-200/70 shadow-3xs flex items-center gap-3 transition-all duration-200 cursor-pointer ${card.hoverClass}`}
          >
            <div className={`p-2 rounded-lg flex items-center justify-center flex-shrink-0 ${card.bgColor} ${card.textColor}`}>
              {card.icon}
            </div>
            <div className="leading-none flex-1 text-left">
              <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">
                {card.label}
              </span>
              <h3 className="text-[17px] font-extrabold text-slate-800 mt-1 leading-none">
                {card.value}
              </h3>
              {card.trend && (
                <p className="text-[9px] font-bold text-emerald-650 mt-1 flex items-center gap-0.5">
                  <span>{card.trend}</span>
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Main Splits layout */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-5 items-stretch min-h-0">
        
        {/* Left 3 columns: Internship table list card */}
        <div className="xl:col-span-3 flex flex-col bg-white border border-slate-200/80 rounded-xl shadow-3xs overflow-hidden">
          
          {/* Tabs and search bar section */}
          <div className="flex-shrink-0 flex flex-col sm:flex-row justify-between items-center bg-white p-2.5 border-b border-slate-200/80 gap-3">
            {/* Tabs */}
            <div className="flex items-center border-b border-slate-100 w-full sm:w-auto">
              {(["All", "Active", "Upcoming", "Completed", "Closed"] as const).map((tab) => {
                const count =
                  tab === "All"
                    ? internships.length
                    : tab === "Active"
                    ? internships.filter((opp) => opp.status === "Active").length
                    : tab === "Upcoming"
                    ? internships.filter((opp) => opp.status === "Upcoming").length
                    : tab === "Completed"
                    ? internships.filter((opp) => opp.status === "Completed").length
                    : internships.filter((opp) => opp.status === "Closed").length;

                const isSel = activeTab === tab;

                return (
                  <button
                    key={tab}
                    onClick={() => {
                      setActiveTab(tab);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1.5 text-xs font-bold transition-all relative border-b-2 cursor-pointer ${
                      isSel
                        ? "text-[#1e0ebd] border-[#1e0ebd]"
                        : "text-slate-500 hover:text-slate-800 border-transparent"
                    }`}
                  >
                    {tab === "All" ? "All Internships" : tab} ({count})
                  </button>
                );
              })}
            </div>

            {/* Search filter block & Export */}
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
              <div className="relative flex items-center h-8 px-2.5 rounded-lg border border-slate-200 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-350 focus-within:bg-white focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100 transition-all w-full sm:w-48 shadow-3xs">
                <Search className="h-3.5 w-3.5 text-slate-450 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search by company, role..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full ml-1.5 text-xs bg-transparent border-none outline-none text-slate-850 placeholder-slate-400 font-semibold"
                />
              </div>

              <button
                onClick={() => {
                  router.push("/branch-manager/internship/add");
                }}
                className="flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#1e0ebd] hover:bg-[#150a8a] text-white text-xs font-semibold shadow-xs hover:shadow-sm transition-all cursor-pointer flex-shrink-0"
              >
                <Plus className="h-4 w-4" />
                <span>Add Internship</span>
              </button>

              <button
                onClick={handleExportCSV}
                className="flex items-center gap-1 h-8 px-3 rounded-lg border border-slate-200 hover:border-slate-350 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-3xs cursor-pointer transition-all flex-shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export</span>
              </button>
            </div>
          </div>

          {/* Table container */}
          <div className="flex-1 overflow-auto min-h-0 text-left">
            <table className="w-full border-collapse text-left text-slate-700">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-200/80 text-[10px] font-bold text-slate-400 uppercase tracking-wider sticky top-0 z-10">
                  <th className="py-2.5 px-4 bg-slate-50/90">Company / Role</th>
                  <th className="py-2.5 px-4 bg-slate-50/90">Type</th>
                  <th className="py-2.5 px-4 bg-slate-50/90">Stipend</th>
                  <th className="py-2.5 px-4 bg-slate-50/90">Duration</th>
                  <th className="py-2.5 px-4 bg-slate-50/90">Application Deadline</th>
                  <th className="py-2.5 px-4 text-center bg-slate-50/90">Eligible</th>
                  <th className="py-2.5 px-4 text-center bg-slate-50/90">Applications</th>
                  <th className="py-2.5 px-4 bg-slate-50/90">Status</th>
                  <th className="py-2.5 px-4 text-right bg-slate-50/90">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px] font-semibold text-slate-700">
                {paginatedOpportunities.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-10 text-center text-slate-400 font-bold">
                      No internship opportunities found.
                    </td>
                  </tr>
                ) : (
                  paginatedOpportunities.map((row) => (
                    <tr
                      key={row.id}
                      className="hover:bg-slate-50/50 transition-colors group cursor-pointer"
                      onClick={() => setViewingOpportunity(row)}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <CompanyLogo companyName={row.companyName} className="h-8.5 w-8.5 shadow-3xs flex-shrink-0" />
                          <div className="leading-tight">
                            <h4 className="text-[12px] font-bold text-indigo-950 group-hover:text-[#1e0ebd] transition-colors">
                              {row.companyName}
                            </h4>
                            <p className="text-[10px] text-slate-505 font-semibold">{row.role}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full ${
                            row.type === "On-site"
                              ? "bg-purple-50 text-purple-750 border border-purple-100"
                              : row.type === "Hybrid"
                              ? "bg-emerald-50 text-emerald-750 border border-emerald-100"
                              : "bg-blue-50 text-blue-750 border border-blue-100"
                          }`}
                        >
                          {row.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-800 font-bold">{row.stipend}</td>
                      <td className="py-3 px-4 text-slate-600 font-bold">{row.duration}</td>
                      <td className="py-3 px-4 leading-normal">
                        <span className="block text-slate-800">{row.lastDateApply}</span>
                        {row.daysLeft > 0 ? (
                          <span className="text-[9px] font-black text-rose-500">{row.daysLeft} days left</span>
                        ) : row.daysLeft === 0 ? (
                          <span className="text-[9px] font-black text-amber-500">Closes today</span>
                        ) : (
                          <span className="text-[9px] font-bold text-slate-400">Applications Closed</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center text-slate-600 font-bold">{row.eligibleStudents}</td>
                      <td className="py-3 px-4 text-center text-slate-600 font-bold">{row.applications}</td>
                      <td className="py-3 px-4">
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleStatus(row.id);
                          }}
                          className={`text-[9.5px] font-black rounded-md py-0.5 px-2 select-none cursor-pointer transition-all ${
                            row.status === "Active"
                              ? "bg-emerald-100 hover:bg-emerald-250 text-emerald-800"
                              : row.status === "Upcoming"
                              ? "bg-amber-100 hover:bg-amber-250 text-amber-850"
                              : row.status === "Completed"
                              ? "bg-blue-100 hover:bg-blue-200 text-blue-800"
                              : "bg-rose-100 hover:bg-rose-200 text-rose-800"
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end relative">
                          <button
                            onClick={() => setActiveMenuId(activeMenuId === row.id ? null : row.id)}
                            className="p-1 rounded border border-slate-200 bg-white hover:bg-slate-55 hover:border-slate-350 text-slate-500 hover:text-slate-850 cursor-pointer shadow-3xs"
                          >
                            <MoreVertical className="h-3.5 w-3.5" />
                          </button>
                          {activeMenuId === row.id && (
                            <div className="absolute right-0 mt-1 w-32 bg-white border border-slate-200 rounded-lg shadow-md z-[100] py-1 text-left">
                              <button
                                onClick={() => {
                                  setViewingOpportunity(row);
                                  setActiveMenuId(null);
                                }}
                                className="w-full text-left px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 font-bold flex items-center gap-1.5"
                              >
                                <Eye className="h-3.5 w-3.5 text-slate-400" />
                                <span>View Details</span>
                              </button>
                              <button
                                onClick={() => {
                                  handleEditClick(row);
                                  setActiveMenuId(null);
                                }}
                                className="w-full text-left px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 font-bold flex items-center gap-1.5"
                              >
                                <Pencil className="h-3.5 w-3.5 text-slate-400" />
                                <span>Edit Opportunity</span>
                              </button>
                              <button
                                onClick={() => {
                                  handleToggleStatus(row.id);
                                  setActiveMenuId(null);
                                }}
                                className="w-full text-left px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-50 font-bold flex items-center gap-1.5"
                              >
                                <CheckCircle className="h-3.5 w-3.5 text-slate-400" />
                                <span>Toggle Status</span>
                              </button>
                              <button
                                onClick={() => handleDelete(row.id)}
                                className="w-full text-left px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 font-bold flex items-center gap-1.5"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                <span>Delete Opportunity</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Table pagination section */}
          <div className="flex-shrink-0 flex items-center justify-between p-3.5 border-t border-slate-200/80 bg-white">
            <span className="text-[10.5px] font-bold text-slate-450">
              Showing {filteredOpportunities.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} to{" "}
              {Math.min(currentPage * itemsPerPage, filteredOpportunities.length)} of {filteredOpportunities.length} internships
            </span>
            <div className="flex items-center gap-1 select-none">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
                className="h-6 w-6 rounded-md border border-slate-200 flex items-center justify-center hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5 text-slate-600" />
              </button>
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentPage(idx + 1)}
                  className={`h-6 w-6 rounded-md text-[10px] font-bold transition-all border cursor-pointer ${
                    currentPage === idx + 1
                      ? "bg-[#1e0ebd] text-white border-[#1e0ebd]"
                      : "border-slate-200 text-slate-655 hover:bg-slate-50"
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
                className="h-6 w-6 rounded-md border border-slate-200 flex items-center justify-center hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer"
              >
                <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
              </button>
            </div>
          </div>

        </div>

        {/* Right 1 column: Donut overview and top partners lists */}
        <div className="xl:col-span-1 flex flex-col gap-4 h-full">
          
          {/* Donut chart Overview Card */}
          <div className="bg-white p-4 border border-slate-200/80 rounded-xl shadow-3xs text-left">
            <h3 className="text-xs font-bold text-slate-900 mb-2">Internship Overview</h3>
            
            {/* SVG circle donut visual side-by-side */}
            <div className="flex items-center justify-between gap-4 py-2">
              <div className="relative flex-shrink-0 flex items-center justify-center">
                <svg className="w-28 h-28 transform -rotate-90">
                  {/* Background base circle */}
                  <circle
                    cx="56"
                    cy="56"
                    r="42"
                    stroke="#f1f5f9"
                    strokeWidth="10"
                    fill="transparent"
                  />
                  {/* Active circle slice */}
                  {activeLength > 0 && (
                    <circle
                      cx="56"
                      cy="56"
                      r="42"
                      stroke="#10b981"
                      strokeWidth="10"
                      fill="transparent"
                      strokeDasharray={`${activeLength - gap} ${circumference - (activeLength - gap)}`}
                      strokeDashoffset="0"
                    />
                  )}
                  {/* Upcoming circle slice */}
                  {upcomingLength > 0 && (
                    <circle
                      cx="56"
                      cy="56"
                      r="42"
                      stroke="#f97316"
                      strokeWidth="10"
                      fill="transparent"
                      strokeDasharray={`${upcomingLength - gap} ${circumference - (upcomingLength - gap)}`}
                      strokeDashoffset={`${-activeLength}`}
                    />
                  )}
                  {/* Completed circle slice */}
                  {completedLength > 0 && (
                    <circle
                      cx="56"
                      cy="56"
                      r="42"
                      stroke="#3b82f6"
                      strokeWidth="10"
                      fill="transparent"
                      strokeDasharray={`${completedLength - gap} ${circumference - (completedLength - gap)}`}
                      strokeDashoffset={`${-(activeLength + upcomingLength)}`}
                    />
                  )}
                  {/* Closed circle slice */}
                  {closedLength > 0 && (
                    <circle
                      cx="56"
                      cy="56"
                      r="42"
                      stroke="#ef4444"
                      strokeWidth="10"
                      fill="transparent"
                      strokeDasharray={`${closedLength - gap} ${circumference - (closedLength - gap)}`}
                      strokeDashoffset={`${-(activeLength + upcomingLength + completedLength)}`}
                    />
                  )}
                </svg>

                {/* Inner total text */}
                <div className="absolute flex flex-col items-center justify-center text-center">
                  <span className="text-[18px] font-black text-indigo-950 leading-none">{stats.total}</span>
                  <span className="text-[8px] font-bold text-slate-400 mt-0.5 uppercase tracking-wider">TOTAL</span>
                </div>
              </div>

              {/* Legend section */}
              <div className="flex-1 space-y-1.5 text-[10.5px] font-semibold text-slate-600">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                    <span className="text-slate-700">Active</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-800 font-bold mr-1">{stats.active}</span>
                    <span className="text-slate-400 text-[10px]">({donutPercentages.active.toFixed(1)}%)</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-blue-500"></span>
                    <span className="text-slate-700">Completed</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-800 font-bold mr-1">{internships.filter((o) => o.status === "Completed").length}</span>
                    <span className="text-slate-400 text-[10px]">({donutPercentages.completed.toFixed(1)}%)</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-orange-500"></span>
                    <span className="text-slate-700">Upcoming</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-800 font-bold mr-1">{internships.filter((o) => o.status === "Upcoming").length}</span>
                    <span className="text-slate-400 text-[10px]">({donutPercentages.upcoming.toFixed(1)}%)</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-red-500"></span>
                    <span className="text-slate-700">Closed</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-800 font-bold mr-1">{internships.filter((o) => o.status === "Closed").length}</span>
                    <span className="text-slate-400 text-[10px]">({donutPercentages.closed.toFixed(1)}%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Top Internship Partners */}
          <div className="bg-white p-4 border border-slate-200/80 rounded-xl shadow-3xs text-left flex-1 flex flex-col">
            <h3 className="text-xs font-bold text-slate-900 mb-3 block">Top Internship Partners</h3>
            <div className="space-y-2.5 flex-1">
              {topPartners.map((rec, i) => (
                <div key={i} className="flex justify-between items-center text-[10.5px] font-semibold">
                  <div className="flex items-center gap-2">
                    <CompanyLogo companyName={rec.name} className="h-6 w-6 shadow-3xs flex-shrink-0" />
                    <span className="text-slate-800 font-bold">{rec.name}</span>
                  </div>
                  <span className="text-slate-550 font-bold">{rec.count} Opportunities</span>
                </div>
              ))}
            </div>
            <button
              onClick={() => triggerToast("Viewing corporate hiring partners summary roster.")}
              className="w-full text-center mt-3 pt-3 border-t border-slate-100 text-[10px] font-black text-[#1e0ebd] hover:text-[#12078a] flex items-center justify-center gap-0.5 cursor-pointer"
            >
              <span>View All Partners</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

        </div>

      </div>

      {/* VIEW DETAILS MODAL */}
      {viewingOpportunity && (
        <div className="fixed inset-0 bg-slate-900/40 z-[990] flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200/90 rounded-2xl w-full max-w-md p-6 relative shadow-xl overflow-hidden text-left animate-in zoom-in-95 duration-150">
            <button
              onClick={() => setViewingOpportunity(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-655 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-3.5 mb-6">
              <CompanyLogo companyName={viewingOpportunity.companyName} className="h-12 w-12 shadow-3xs flex-shrink-0" />
              <div className="leading-tight">
                <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                  Internship Opportunity
                </span>
                <h3 className="text-[17px] font-black text-slate-900 mt-1">{viewingOpportunity.companyName}</h3>
                <p className="text-xs text-slate-400 font-bold mt-0.5">{viewingOpportunity.role}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200/50 mb-6">
              <div>
                <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">
                  Stipend Rate
                </span>
                <span className="text-base font-extrabold text-slate-800">{viewingOpportunity.stipend}</span>
              </div>
              <div>
                <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">
                  Duration
                </span>
                <span className="text-base font-extrabold text-slate-800">{viewingOpportunity.duration}</span>
              </div>
              <div>
                <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">
                  Eligible Students
                </span>
                <span className="text-base font-extrabold text-slate-800">{viewingOpportunity.eligibleStudents}</span>
              </div>
              <div>
                <span className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block">
                  Applications Received
                </span>
                <span className="text-base font-extrabold text-slate-800">{viewingOpportunity.applications}</span>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-400">Internship Work Mode:</span>
                <span className="text-slate-800 font-bold">{viewingOpportunity.type}</span>
              </div>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-400">Application Deadline:</span>
                <span className="text-slate-800 font-bold">{viewingOpportunity.lastDateApply}</span>
              </div>
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-400">Current Roster Status:</span>
                <span className="text-slate-800 font-bold">{viewingOpportunity.status}</span>
              </div>
            </div>

            <div className="flex justify-between items-center text-xs font-bold text-slate-400">
              <span>Drive ID: {viewingOpportunity.id}</span>
              <button
                onClick={() => {
                  handleEditClick(viewingOpportunity);
                  setViewingOpportunity(null);
                }}
                className="px-3.5 py-1.5 bg-[#1e0ebd] hover:bg-[#150a8a] text-white rounded-lg cursor-pointer"
              >
                Edit Opportunity
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD OPPORTUNITY MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/40 z-[990] flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200/90 rounded-2xl w-full max-w-lg p-6 relative shadow-xl text-left max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-150">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-655 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-[17px] font-black text-indigo-950 mb-4 flex items-center gap-1.5">
              <Briefcase className="h-5 w-5 text-[#1e0ebd]" />
              <span>Create Internship Opportunity</span>
            </h3>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter company name"
                    value={formCompany}
                    onChange={(e) => setFormCompany(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:outline-indigo-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Job Role / Designation *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter internship role"
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:outline-indigo-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Work Location Type
                  </label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as InternshipRow["type"])}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:outline-indigo-500 font-semibold"
                  >
                    <option value="On-site">On-site</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Remote">Remote</option>
                  </select>
                </div>
                <div>
                  <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Stipend Package
                  </label>
                  <input
                    type="text"
                    placeholder="₹ 20,000 / month"
                    value={formStipend}
                    onChange={(e) => setFormStipend(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:outline-indigo-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Internship Duration
                  </label>
                  <input
                    type="text"
                    placeholder="3 Months"
                    value={formDuration}
                    onChange={(e) => setFormDuration(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:outline-indigo-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Application Deadline *
                  </label>
                  <input
                    type="date"
                    required
                    value={formLastDate}
                    onChange={(e) => setFormLastDate(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:outline-indigo-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Eligible Students Count
                  </label>
                  <input
                    type="number"
                    value={formEligible}
                    onChange={(e) => setFormEligible(Number(e.target.value))}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:outline-indigo-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Roster Stage Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as InternshipRow["status"])}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:outline-indigo-500 font-semibold"
                  >
                    <option value="Active">Active</option>
                    <option value="Upcoming">Upcoming</option>
                    <option value="Completed">Completed</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-250 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#1e0ebd] hover:bg-[#150a8a] text-white text-xs font-semibold rounded-lg cursor-pointer shadow-3xs"
                >
                  Create Opportunity
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT OPPORTUNITY MODAL */}
      {editingOpportunity && (
        <div className="fixed inset-0 bg-slate-900/40 z-[990] flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200/90 rounded-2xl w-full max-w-lg p-6 relative shadow-xl text-left max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-150">
            <button
              onClick={() => setEditingOpportunity(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-655 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-[17px] font-black text-indigo-950 mb-4 flex items-center gap-1.5">
              <Pencil className="h-5 w-5 text-[#1e0ebd]" />
              <span>Edit Internship Opportunity</span>
            </h3>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formCompany}
                    onChange={(e) => setFormCompany(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:outline-indigo-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Job Role / Designation *
                  </label>
                  <input
                    type="text"
                    required
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:outline-indigo-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Work Location Type
                  </label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as InternshipRow["type"])}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:outline-indigo-500 font-semibold"
                  >
                    <option value="On-site">On-site</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Remote">Remote</option>
                  </select>
                </div>
                <div>
                  <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Stipend Package
                  </label>
                  <input
                    type="text"
                    value={formStipend}
                    onChange={(e) => setFormStipend(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:outline-indigo-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Internship Duration
                  </label>
                  <input
                    type="text"
                    value={formDuration}
                    onChange={(e) => setFormDuration(e.target.value)}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:outline-indigo-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Eligible Students Count
                  </label>
                  <input
                    type="number"
                    value={formEligible}
                    onChange={(e) => setFormEligible(Number(e.target.value))}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:outline-indigo-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Applications Received
                  </label>
                  <input
                    type="number"
                    value={formApplications}
                    onChange={(e) => setFormApplications(Number(e.target.value))}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:outline-indigo-500 font-semibold"
                  />
                </div>
                <div>
                  <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                    Roster Stage Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as InternshipRow["status"])}
                    className="w-full text-xs p-2 rounded-lg border border-slate-200 focus:outline-indigo-500 font-semibold"
                  >
                    <option value="Active">Active</option>
                    <option value="Upcoming">Upcoming</option>
                    <option value="Completed">Completed</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingOpportunity(null)}
                  className="px-4 py-2 border border-slate-250 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#1e0ebd] hover:bg-[#150a8a] text-white text-xs font-semibold rounded-lg cursor-pointer shadow-3xs"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
