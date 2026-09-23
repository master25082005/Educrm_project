"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import EduSelect from "@/components/ui/EduSelect";
import { cn } from "@/lib/utils/cn";
import AdmissionManagerKPICard from "@/components/admission-manager/AdmissionManagerKPICard";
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
  BarChart3,
  Check,
  Filter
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
      <svg className={className} viewBox="0 0 23 23" fill="none">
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
  department?: string;
  mode?: string;
  internshipType?: string;
  startDate?: string;
  endDate?: string;
  stipendAmount?: string;
  stipendFrequency?: string;
  openings?: number;
  jobDesc?: string;
  eligibleCourses?: string;
  yearSemester?: string;
  minCgpa?: string;
  skills?: string;
  eligibleBatches?: string;
  appUrl?: string;
  compWebsite?: string;
  hrName?: string;
  hrEmail?: string;
  hrPhone?: string;
  addContact?: string;
  attachments?: string;
  location?: string;
  updatedAt?: string;
}

interface Toast {
  id: number;
  message: string;
  type: "success" | "info" | "warning";
}

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
      {children}{required && <span className="text-rose-500 ml-0.5">*</span>}
    </label>
  );
}

const inputCls = () =>
  `w-full h-8 bg-white border border-slate-200 rounded-lg px-3 text-[12px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-500 transition-colors`;

export default function InternshipPage() {
  const router = useRouter();
  const [internships, setInternships] = useState<InternshipRow[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  // Filter/tab/search states
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"All" | "Active" | "Upcoming" | "Completed" | "Closed">("All");
  
  const [typeFilter, setTypeFilter] = useState("All");
  const [companyFilter, setCompanyFilter] = useState("All");
  const [tempTypeFilter, setTempTypeFilter] = useState("All");
  const [tempCompanyFilter, setTempCompanyFilter] = useState("All");
  
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;

  // Actions coordinates and ID
  const [activeActionsId, setActiveActionsId] = useState<string | null>(null);
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; left: number; openUpward: boolean } | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Modals state
  const [viewingOpportunity, setViewingOpportunity] = useState<InternshipRow | null>(null);
  const [editingOpportunity, setEditingOpportunity] = useState<InternshipRow | null>(null);
  const [deleteConfirmItem, setDeleteConfirmItem] = useState<InternshipRow | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Edit Opportunity Form states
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

  const [formDepartment, setFormDepartment] = useState("");
  const [formMode, setFormMode] = useState("Select mode");
  const [formInternshipType, setFormInternshipType] = useState("Select internship type");
  const [formStartDate, setFormStartDate] = useState("");
  const [formEndDate, setFormEndDate] = useState("");
  const [formStipendAmount, setFormStipendAmount] = useState("");
  const [formStipendFrequency, setFormStipendFrequency] = useState("Per Month");
  const [formOpenings, setFormOpenings] = useState("");
  const [formJobDesc, setFormJobDesc] = useState("");
  const [formEligibleCourses, setFormEligibleCourses] = useState("Select eligible courses");
  const [formYearSemester, setFormYearSemester] = useState("Select year / semester");
  const [formMinCgpa, setFormMinCgpa] = useState("");
  const [formSkills, setFormSkills] = useState("");
  const [formEligibleBatches, setFormEligibleBatches] = useState("");
  const [formAppUrl, setFormAppUrl] = useState("");
  const [formCompWebsite, setFormCompWebsite] = useState("");
  const [formHrName, setFormHrName] = useState("");
  const [formHrEmail, setFormHrEmail] = useState("");
  const [formHrPhone, setFormHrPhone] = useState("");
  const [formAddContact, setFormAddContact] = useState("");
  const [formAttachments, setFormAttachments] = useState("");
  const [formLocation, setFormLocation] = useState("");
  const [editErrors, setEditErrors] = useState<Record<string, string>>({});
  
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const addToast = (message: string, type: "success" | "info" | "warning" = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  };

  const fetchInternships = async () => {
    try {
      const { data, error } = await supabase
        .from("internships")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      if (data) {
        const mapped: InternshipRow[] = data.map((row: any) => ({
          id: row.id.toString(),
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
          createdAt: new Date(row.created_at).getTime(),
          department: row.department,
          mode: row.mode,
          internshipType: row.internship_type,
          startDate: row.start_date,
          endDate: row.end_date,
          stipendAmount: row.stipend_amount,
          stipendFrequency: row.stipend_frequency,
          openings: row.openings,
          jobDesc: row.job_desc,
          eligibleCourses: row.eligible_courses,
          yearSemester: row.year_semester,
          minCgpa: row.min_cgpa,
          skills: row.skills,
          eligibleBatches: row.eligible_batches,
          appUrl: row.app_url,
          compWebsite: row.comp_website,
          hrName: row.hr_name,
          hrEmail: row.hr_email,
          hrPhone: row.hr_phone,
          addContact: row.add_contact,
          attachments: row.attachments,
          location: row.location,
          updatedAt: row.updated_at
        }));
        setInternships(mapped);
      }
    } catch (err: any) {
      console.error("Error fetching internships:", err.message);
      addToast("Failed to fetch internships from database", "warning");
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

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, activeTab, typeFilter, companyFilter]);

  // Actions Popover Toggle
  const handleToggleActions = (e: React.MouseEvent<HTMLButtonElement>, opp: InternshipRow) => {
    e.stopPropagation();
    if (activeActionsId === opp.id) {
      setActiveActionsId(null);
      setDropdownCoords(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const popoverHeight = 120;
      const popoverWidth = 176;
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const openUpward = spaceBelow < popoverHeight && spaceAbove > spaceBelow;
      const top = openUpward ? rect.top - popoverHeight - 6 : rect.bottom + 6;
      let left = rect.right - popoverWidth;
      if (left < 12) left = 12;
      if (left + popoverWidth > window.innerWidth - 12) left = window.innerWidth - popoverWidth - 12;
      setDropdownCoords({ top, left, openUpward });
      setActiveActionsId(opp.id);
    }
  };

  useEffect(() => {
    if (activeActionsId !== null) {
      const handleClose = () => { setActiveActionsId(null); setDropdownCoords(null); };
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
  }, [activeActionsId]);

  // Parse formatted Indian date string to YYYY-MM-DD for input element
  const formatToInputDate = (displayDate: string) => {
    if (!displayDate) return "";
    try {
      const d = new Date(displayDate);
      if (isNaN(d.getTime())) {
        // Try parsing string manually
        const parts = displayDate.split(" ");
        if (parts.length === 3) {
          const months: Record<string, string> = {
            Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06",
            Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12"
          };
          const day = parts[0].padStart(2, "0");
          const month = months[parts[1]] || "01";
          const year = parts[2];
          return `${year}-${month}-${day}`;
        }
        return "";
      }
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    } catch {
      return "";
    }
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
    setFormLastDate(formatToInputDate(opportunity.lastDateApply) || "");
    
    setFormDepartment(opportunity.department || "Select eligible department / domain");
    setFormMode(opportunity.mode || "Select mode");
    setFormInternshipType(opportunity.internshipType || "Select internship type");
    setFormStartDate(opportunity.startDate ? formatToInputDate(opportunity.startDate) : "");
    setFormEndDate(opportunity.endDate ? formatToInputDate(opportunity.endDate) : "");
    setFormStipendAmount(opportunity.stipendAmount || "");
    setFormStipendFrequency(opportunity.stipendFrequency || "Per Month");
    setFormOpenings(opportunity.openings ? opportunity.openings.toString() : "");
    setFormJobDesc(opportunity.jobDesc || "");
    setFormEligibleCourses(opportunity.eligibleCourses || "Select eligible courses");
    setFormYearSemester(opportunity.yearSemester || "Select year / semester");
    setFormMinCgpa(opportunity.minCgpa || "");
    setFormSkills(opportunity.skills || "");
    setFormEligibleBatches(opportunity.eligibleBatches || "");
    setFormAppUrl(opportunity.appUrl || "");
    setFormCompWebsite(opportunity.compWebsite || "");
    setFormHrName(opportunity.hrName || "");
    setFormHrEmail(opportunity.hrEmail || "");
    setFormHrPhone(opportunity.hrPhone || "");
    setFormAddContact(opportunity.addContact || "");
    setFormAttachments(opportunity.attachments || "");
    setFormLocation(opportunity.location || "");
    setEditErrors({});

    setActiveActionsId(null);
    setDropdownCoords(null);
  };

  const validateEdit = () => {
    const errs: Record<string, string> = {};

    if (!formCompany.trim()) {
      errs.companyName = "Company name is required.";
    }
    if (formDepartment === "Select eligible department / domain" || !formDepartment) {
      errs.department = "Please select a department / domain.";
    }
    if (formMode === "Select mode" || !formMode) {
      errs.mode = "Please select a mode.";
    }
    if (!formRole.trim()) {
      errs.internshipRole = "Internship role / title is required.";
    }
    if (!formLocation.trim()) {
      errs.location = "Location is required.";
    }
    if (!formStartDate) {
      errs.startDate = "Start date is required.";
    }
    if (!formEndDate) {
      errs.endDate = "End date is required.";
    } else if (formStartDate && new Date(formEndDate) < new Date(formStartDate)) {
      errs.endDate = "End date cannot be earlier than the start date.";
    }
    if (formDuration === "Select duration" || !formDuration) {
      errs.duration = "Please select the internship duration.";
    }
    if (!formLastDate) {
      errs.appDeadline = "Application deadline is required.";
    }
    if (!formJobDesc.trim()) {
      errs.jobDesc = "Job description and responsibilities are required.";
    }
    if (formEligibleCourses === "Select eligible courses" || !formEligibleCourses) {
      errs.eligibleCourses = "Please select eligible courses.";
    }
    if (formYearSemester === "Select year / semester" || !formYearSemester) {
      errs.yearSemester = "Please select year / semester.";
    }
    if (formMinCgpa.trim()) {
      const gpa = Number(formMinCgpa);
      if (isNaN(gpa) || gpa < 0 || gpa > 10) {
        errs.minCgpa = "CGPA must be a number between 0 and 10.";
      }
    }
    if (formHrEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formHrEmail)) {
      errs.hrEmail = "Enter a valid email address.";
    }
    if (formHrPhone && formHrPhone.length !== 10) {
      errs.hrPhone = "HR phone number must be exactly 10 digits.";
    }
    if (formAddContact && formAddContact.length !== 10) {
      errs.addContact = "Additional contact must be exactly 10 digits.";
    }
    if (formAppUrl && !/^https?:\/\/.+/.test(formAppUrl)) {
      errs.appUrl = "Enter a valid URL (starting with http:// or https://).";
    }
    if (formCompWebsite && !/^https?:\/\/.+/.test(formCompWebsite)) {
      errs.compWebsite = "Enter a valid URL (starting with http:// or https://).";
    }

    setEditErrors(errs);
    if (Object.keys(errs).length > 0) {
      addToast("Please correct the validation errors on this step.", "warning");
      return false;
    }
    return true;
  };

  const handleEditDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleEditDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFormAttachments(e.dataTransfer.files[0].name);
      addToast("File attached successfully", "success");
    }
  };

  const handleEditFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFormAttachments(e.target.files[0].name);
      addToast("File attached successfully", "success");
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOpportunity) return;

    if (!validateEdit()) return;

    setIsSavingEdit(true);
    const lastDateObj = new Date(formLastDate);
    const timeDiff = lastDateObj.getTime() - new Date().getTime();
    const daysLeft = Math.ceil(timeDiff / (1000 * 3600 * 24));

    const formattedLastDate = lastDateObj.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });

    const displayStipend = formStipendAmount ? `₹ ${formStipendAmount} / ${formStipendFrequency === "Per Month" ? "month" : "one-time"}` : "₹ 0 (Unpaid)";

    try {
      const { error } = await supabase
        .from("internships")
        .update({
          company_name: formCompany,
          role: formRole,
          type: (formMode !== "Select mode" ? formMode : "On-site"),
          stipend: displayStipend,
          duration: formDuration,
          last_date_apply: formattedLastDate,
          days_left: daysLeft,
          eligible_students: formOpenings ? Number(formOpenings) * 12 : 120,
          applications: Number(formApplications),
          status: formStatus,
          logo_color: formLogoColor,
          department: formDepartment !== "Select eligible department / domain" ? formDepartment : "",
          mode: formMode !== "Select mode" ? formMode : "",
          internship_type: formInternshipType !== "Select internship type" ? formInternshipType : "",
          start_date: formStartDate,
          end_date: formEndDate,
          stipend_amount: formStipendAmount,
          stipend_frequency: formStipendFrequency,
          openings: formOpenings ? Number(formOpenings) : 0,
          job_desc: formJobDesc,
          eligible_courses: formEligibleCourses !== "Select eligible courses" ? formEligibleCourses : "",
          year_semester: formYearSemester !== "Select year / semester" ? formYearSemester : "",
          min_cgpa: formMinCgpa,
          skills: formSkills,
          eligible_batches: formEligibleBatches,
          app_url: formAppUrl,
          comp_website: formCompWebsite,
          hr_name: formHrName,
          hr_email: formHrEmail,
          hr_phone: formHrPhone,
          add_contact: formAddContact,
          attachments: formAttachments,
          location: formLocation,
          updated_at: new Date().toISOString()
        })
        .eq("id", Number(editingOpportunity.id));

      if (error) throw error;
      addToast("Internship details updated successfully!", "success");
      setEditingOpportunity(null);
      fetchInternships();
    } catch (err: any) {
      addToast(`Error updating internship: ${err.message}`, "warning");
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDelete = (opp: InternshipRow) => {
    setDeleteConfirmItem(opp);
    setActiveActionsId(null);
    setDropdownCoords(null);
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
        .eq("id", Number(id));

      if (error) throw error;
      addToast(`Status updated to ${nextStatus}`, "info");
      fetchInternships();
    } catch (err: any) {
      addToast(`Error updating status: ${err.message}`, "warning");
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    if (!internships || internships.length === 0) {
      addToast("No data available to export.", "warning");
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
    addToast("CSV Exported successfully.", "success");
  };

  // Dynamic Statistics
  const stats = useMemo(() => {
    const total = internships.length;
    const active = internships.filter((opp) => opp.status === "Active").length;
    const distinctCompanies = new Set(internships.map((opp) => opp.companyName));
    const partnerCompanies = distinctCompanies.size;
    const studentsApplied = internships.reduce((sum, opp) => sum + opp.applications, 0);
    const studentsSelected = Math.floor(studentsApplied * 0.4);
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

  // Donut chart percentages
  const donutPercentages = useMemo(() => {
    const total = internships.length;
    if (total === 0) return { active: 0, upcoming: 0, completed: 0, closed: 0 };
    const active = internships.filter((opp) => opp.status === "Active").length;
    const upcoming = internships.filter((opp) => opp.status === "Upcoming").length;
    const completed = internships.filter((opp) => opp.status === "Completed").length;
    const closed = internships.filter((opp) => opp.status === "Closed").length;

    return {
      active: (active / total) * 100,
      upcoming: (upcoming / total) * 100,
      completed: (completed / total) * 100,
      closed: (closed / total) * 100
    };
  }, [internships]);

  // Top Internship Partners calculation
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

      const matchTab = activeTab === "All" || opp.status === activeTab;
      const matchType = typeFilter === "All" || opp.type === typeFilter;
      const matchCompany = companyFilter === "All" || opp.companyName === companyFilter;

      return matchSearch && matchTab && matchType && matchCompany;
    });
  }, [internships, searchQuery, activeTab, typeFilter, companyFilter]);

  // Pagination logic
  const paginatedOpportunities = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return filteredOpportunities.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredOpportunities, currentPage]);

  const totalPages = Math.ceil(filteredOpportunities.length / itemsPerPage) || 1;

  // Donut chart geometry (r=42)
  const circumference = 2 * Math.PI * 42;
  const activeLength = donutPercentages.active > 0 ? (donutPercentages.active / 100) * circumference : 0;
  const upcomingLength = donutPercentages.upcoming > 0 ? (donutPercentages.upcoming / 100) * circumference : 0;
  const completedLength = donutPercentages.completed > 0 ? (donutPercentages.completed / 100) * circumference : 0;
  const closedLength = donutPercentages.closed > 0 ? (donutPercentages.closed / 100) * circumference : 0;
  const gap = 2.5;

  return (
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans">
      
      {/* Toast Alert */}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
        {toasts.map((toast) => (
          <div key={toast.id} className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold shadow-lg animate-in fade-in slide-in-from-bottom-4 ${toast.type === "success" ? "bg-emerald-50 text-emerald-800 border border-emerald-100" : toast.type === "warning" ? "bg-amber-50 text-amber-800 border border-amber-100" : "bg-blue-50 text-blue-800 border border-blue-100"}`}>
            {toast.type === "success" && <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      <div className="flex-grow p-4 flex flex-col space-y-4 w-full">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-3 mb-2 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/admission-manager/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">Dashboard</Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Internship</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Internship Console
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Manage internship opportunities, hiring partners, and student internship statuses.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0 self-end md:self-center">
            <button
              onClick={() => router.push("/admission-manager/internship/add")}
              className="h-10 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm hover:shadow-md active:scale-[0.98] transition-all"
            >
              <Plus className="w-4 h-4" /> Add Internship
            </button>
            <button
              onClick={handleExportCSV}
              className="h-10 px-4 border border-slate-200 rounded-xl text-slate-655 hover:text-slate-800 hover:bg-slate-55 text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm bg-white active:scale-[0.98] transition-all"
            >
              <Upload className="w-4 h-4" /> Export CSV
            </button>
          </div>
        </div>

        {/* KPI Cards Row */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 flex-shrink-0">
          <AdmissionManagerKPICard
            title="Active Internships"
            value={stats.active}
            icon={Briefcase}
            color="bg-violet-50 text-violet-600"
            hoverBorder="hover:border-violet-400"
          />
          <AdmissionManagerKPICard
            title="Partner Companies"
            value={stats.partnerCompanies}
            icon={Building2}
            color="bg-emerald-50 text-emerald-600"
            hoverBorder="hover:border-emerald-400"
          />
          <AdmissionManagerKPICard
            title="Students Applied"
            value={stats.studentsApplied}
            icon={Users}
            color="bg-blue-50 text-blue-600"
            hoverBorder="hover:border-blue-400"
          />
          <AdmissionManagerKPICard
            title="Students Selected"
            value={stats.studentsSelected}
            icon={CheckCircle}
            color="bg-amber-50 text-amber-600"
            hoverBorder="hover:border-amber-400"
          />
          <AdmissionManagerKPICard
            title="Completion Rate"
            value={`${stats.completionRate}%`}
            icon={Percent}
            color="bg-indigo-50 text-indigo-600"
            hoverBorder="hover:border-indigo-400"
          />
        </div>

        {/* Search Toolbar */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3.5 shadow-sm flex-shrink-0 relative">
          <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-3">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="Search by company, role..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
              />
            </div>

            {/* Status tabs */}
            <div className="flex items-center gap-1 border-b border-slate-100 sm:border-b-0 overflow-x-auto no-scrollbar py-1">
              {(["All", "Active", "Upcoming", "Completed", "Closed"] as const).map((tab) => {
                const isSel = activeTab === tab;

                return (
                  <button
                    key={tab}
                    onClick={() => {
                      setActiveTab(tab);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1.5 text-[12px] font-bold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
                      isSel
                        ? "bg-violet-50 text-[#613AF5]"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {tab === "All" ? "All" : tab}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px]">
              {filteredOpportunities.length} Opportunities
            </div>
          </div>
        </div>

        {/* Table container (Full width) */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden">
          <div className="overflow-x-auto flex-1">
            <table className="w-full border-collapse text-left text-slate-700">
              <thead>
                <tr className="bg-slate-55/60 border-b border-slate-200/80 text-[11px] font-bold text-slate-450 uppercase tracking-wider">
                  <th className="py-3 px-4 font-bold">#</th>
                  <th className="py-3 px-4 font-bold">Company & Role</th>
                  <th className="py-3 px-4 font-bold">Type</th>
                  <th className="py-3 px-4 font-bold">Stipend</th>
                  <th className="py-3 px-4 font-bold">Duration</th>
                  <th className="py-3 px-4 font-bold">Application Deadline</th>
                  <th className="py-3 px-4 text-center font-bold">Eligible</th>
                  <th className="py-3 px-4 text-center font-bold">Applications</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                  <th className="py-3 px-4 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[12px] text-slate-700 font-semibold">
                {paginatedOpportunities.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-slate-400 font-semibold text-[13px]">
                      No internship opportunities found.
                    </td>
                  </tr>
                ) : (
                  paginatedOpportunities.map((row, idx) => {
                    const serialNumber = (currentPage - 1) * itemsPerPage + idx + 1;
                    return (
                      <tr
                        key={row.id}
                        onClick={() => setViewingOpportunity(row)}
                        className="hover:bg-slate-50/40 transition-colors group cursor-pointer"
                      >
                        <td className="py-3 px-4 text-slate-450 font-bold">{serialNumber}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <CompanyLogo companyName={row.companyName} className="h-8.5 w-8.5 shadow-3xs flex-shrink-0" />
                            <div className="leading-tight">
                              <h4 className="text-[12px] font-bold text-indigo-955 group-hover:text-[#613AF5] transition-colors">
                                {row.companyName}
                              </h4>
                              <p className="text-[10px] text-slate-500 font-semibold">{row.role}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              row.type === "On-site"
                                ? "bg-purple-50 text-purple-700 border border-purple-100"
                                : row.type === "Hybrid"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                : "bg-blue-50 text-blue-700 border border-blue-100"
                            }`}
                          >
                            {row.type}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-855 font-bold">{row.stipend}</td>
                        <td className="py-3 px-4 text-slate-500 font-bold">{row.duration}</td>
                        <td className="py-3 px-4 leading-normal">
                          <span className="block text-slate-800 font-medium">{row.lastDateApply}</span>
                          {row.daysLeft > 0 ? (
                            <span className="text-[9.5px] font-bold text-rose-500">{row.daysLeft} days left</span>
                          ) : row.daysLeft === 0 ? (
                            <span className="text-[9.5px] font-bold text-amber-500">Closes today</span>
                          ) : (
                            <span className="text-[9.5px] font-semibold text-slate-400">Applications Closed</span>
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
                                ? "bg-emerald-100 hover:bg-emerald-200 text-emerald-800"
                                : row.status === "Upcoming"
                                ? "bg-amber-100 hover:bg-amber-200 text-amber-855"
                                : row.status === "Completed"
                                ? "bg-blue-100 hover:bg-blue-200 text-blue-800"
                                : "bg-rose-100 hover:bg-rose-250 text-rose-800"
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={(e) => handleToggleActions(e, row)}
                            className={`p-1 border rounded-lg cursor-pointer bg-white transition-all ${activeActionsId === row.id ? "border-[#613AF5] text-[#613AF5] bg-violet-50/50" : "border-slate-200 text-slate-500 hover:bg-slate-55 hover:text-slate-700"}`}
                          >
                            <MoreVertical className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0">
            <span className="text-[12px] font-semibold text-slate-500">
              Showing {filteredOpportunities.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} to{" "}
              {Math.min(currentPage * itemsPerPage, filteredOpportunities.length)} of {filteredOpportunities.length} opportunities
            </span>
            <div className="flex items-center gap-1 select-none">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
                className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5 text-slate-650" />
              </button>
              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentPage(idx + 1)}
                  className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors border ${
                    currentPage === idx + 1
                      ? "bg-violet-600 text-white border-violet-600 shadow-md shadow-violet-100"
                      : "border-slate-200 text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  {idx + 1}
                </button>
              ))}
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
                className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer"
              >
                <ChevronRight className="h-3.5 w-3.5 text-slate-650" />
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Row Actions Portal Dropdown Menu */}
      {activeActionsId !== null && dropdownCoords && isMounted && typeof document !== "undefined" && createPortal(
        <>
          <div 
            className="fixed inset-0 z-[9998] bg-transparent"
            onClick={(e) => { e.stopPropagation(); setActiveActionsId(null); setDropdownCoords(null); }} 
          />
          <div
            style={{ position: "fixed", top: dropdownCoords.top, left: dropdownCoords.left, width: "11rem" }}
            className="bg-white border border-slate-150 rounded-xl shadow-lg p-1.5 z-[9999] text-left space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const opp = internships.find((o) => o.id === activeActionsId);
              if (!opp) return null;
              return (
                <>
                  <button
                    onClick={() => {
                      setViewingOpportunity(opp);
                      setActiveActionsId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <Eye className="w-4 h-4 text-slate-400 animate-pulse" />
                    <span>View Details</span>
                  </button>
                  <button
                    onClick={() => handleEditClick(opp)}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <Pencil className="w-4 h-4 text-slate-400" />
                    <span>Edit Details</span>
                  </button>
                  <div className="border-t border-slate-100 my-1" />
                  <button
                    onClick={() => handleDelete(opp)}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <Trash2 className="w-4 h-4 text-rose-500" />
                    <span>Delete Opportunity</span>
                  </button>
                </>
              );
            })()}
          </div>
        </>,
        document.body
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirmItem && isMounted && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 bg-slate-900/40 z-[9999] flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border border-slate-200/90 rounded-2xl w-full max-w-md shadow-2xl p-6 text-left space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 flex-shrink-0">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">Delete Internship</h3>
                <p className="text-[12px] text-slate-500 font-semibold mt-0.5">Are you sure you want to delete this record?</p>
              </div>
            </div>
            <p className="text-[13px] text-slate-600 font-medium">
              This will permanently remove the internship opportunity for <strong className="text-slate-800">{deleteConfirmItem.companyName}</strong> ({deleteConfirmItem.role}). This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setDeleteConfirmItem(null)}
                className="h-10 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={async () => {
                  setIsDeleting(true);
                  try {
                    const { error } = await supabase
                      .from("internships")
                      .delete()
                      .eq("id", Number(deleteConfirmItem.id));

                    if (error) throw error;
                    setInternships((prev) => prev.filter((opp) => opp.id !== deleteConfirmItem.id));
                    addToast("Opportunity removed successfully.", "success");
                    setDeleteConfirmItem(null);
                  } catch (err: any) {
                    addToast(`Error deleting internship: ${err.message}`, "warning");
                  } finally {
                    setIsDeleting(false);
                  }
                }}
                className="h-10 px-5 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-[13px] shadow-sm cursor-pointer transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {isDeleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* VIEW DETAILS MODAL */}
      {viewingOpportunity && (
        <div className="fixed inset-0 bg-slate-900/40 z-[990] flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white border border-slate-200/90 rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden text-left flex flex-col animate-in zoom-in-95 duration-150" style={{ maxHeight: "90vh" }}>
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60 flex-shrink-0 relative">
              <div className="flex items-center gap-3.5 pr-8 text-left">
                <CompanyLogo companyName={viewingOpportunity.companyName} className="h-12 w-12 shadow-3xs flex-shrink-0" />
                <div className="leading-tight text-left">
                  <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                    Internship Details
                  </span>
                  <h3 className="text-[17px] font-black text-slate-900 mt-1">{viewingOpportunity.companyName}</h3>
                  <p className="text-xs text-slate-500 font-bold mt-0.5">{viewingOpportunity.role}</p>
                </div>
              </div>
              <button
                onClick={() => setViewingOpportunity(null)}
                className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-655 cursor-pointer border border-transparent hover:border-slate-200 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body (Scrollable) */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-700 text-[12px]">
              
              {/* 1. Company & Opportunity */}
              <div>
                <h4 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-2.5 pb-1 border-b border-slate-100">
                  1. Company & Opportunity
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5">
                  <div className="text-left">
                    <span className="text-slate-450 font-bold block mb-0.5">Company Name:</span>
                    <span className="text-slate-800 font-extrabold block text-sm">{viewingOpportunity.companyName || "Not provided"}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-slate-450 font-bold block mb-0.5">Department / Domain:</span>
                    <span className="text-slate-800 font-extrabold block text-sm">{viewingOpportunity.department || "Not provided"}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-slate-450 font-bold block mb-0.5">Internship Role / Title:</span>
                    <span className="text-slate-800 font-extrabold block text-sm">{viewingOpportunity.role || "Not provided"}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-slate-450 font-bold block mb-0.5">Mode:</span>
                    <span className="text-slate-800 font-extrabold block text-sm">{viewingOpportunity.mode || viewingOpportunity.type || "Not provided"}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-slate-450 font-bold block mb-0.5">Location:</span>
                    <span className="text-slate-800 font-extrabold block text-sm">{viewingOpportunity.location || "Not provided"}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-slate-450 font-bold block mb-0.5">Internship Type:</span>
                    <span className="text-slate-800 font-extrabold block text-sm">{viewingOpportunity.internshipType || "Not provided"}</span>
                  </div>
                </div>
              </div>

              {/* 2. Internship Schedule & Compensation */}
              <div>
                <h4 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-2.5 pb-1 border-b border-slate-100">
                  2. Internship Schedule & Compensation
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-2.5">
                  <div className="text-left">
                    <span className="text-slate-450 font-bold block mb-0.5">Start Date:</span>
                    <span className="text-slate-800 font-extrabold block text-sm">
                      {viewingOpportunity.startDate ? new Date(viewingOpportunity.startDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "Not provided"}
                    </span>
                  </div>
                  <div className="text-left">
                    <span className="text-slate-450 font-bold block mb-0.5">End Date:</span>
                    <span className="text-slate-800 font-extrabold block text-sm">
                      {viewingOpportunity.endDate ? new Date(viewingOpportunity.endDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "Not provided"}
                    </span>
                  </div>
                  <div className="text-left">
                    <span className="text-slate-450 font-bold block mb-0.5">Duration:</span>
                    <span className="text-slate-800 font-extrabold block text-sm">{viewingOpportunity.duration || "Not provided"}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-slate-450 font-bold block mb-0.5">Stipend Rate:</span>
                    <span className="text-slate-800 font-extrabold block text-sm">{viewingOpportunity.stipend || "Not provided"}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-slate-450 font-bold block mb-0.5">Stipend Amount:</span>
                    <span className="text-slate-800 font-extrabold block text-sm">{viewingOpportunity.stipendAmount ? `₹ ${viewingOpportunity.stipendAmount}` : "Not provided"}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-slate-450 font-bold block mb-0.5">Stipend Frequency:</span>
                    <span className="text-slate-800 font-extrabold block text-sm">{viewingOpportunity.stipendFrequency || "Not provided"}</span>
                  </div>
                </div>
              </div>

              {/* 3. Job Description & Responsibilities */}
              <div>
                <h4 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-2.5 pb-1 border-b border-slate-100">
                  3. Job Description & Responsibilities
                </h4>
                <div className="bg-slate-55 border border-slate-200/50 rounded-xl p-3.5 text-slate-700 leading-relaxed font-semibold whitespace-pre-wrap max-h-48 overflow-y-auto text-left">
                  {viewingOpportunity.jobDesc || "Not provided"}
                </div>
              </div>

              {/* 4. Eligibility & Requirements */}
              <div>
                <h4 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-2.5 pb-1 border-b border-slate-100">
                  4. Eligibility & Requirements
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5">
                  <div className="text-left">
                    <span className="text-slate-455 font-bold block mb-0.5">Eligible Courses:</span>
                    <span className="text-slate-800 font-extrabold block text-sm">{viewingOpportunity.eligibleCourses || "Not provided"}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-slate-455 font-bold block mb-0.5">Year / Semester:</span>
                    <span className="text-slate-800 font-extrabold block text-sm">{viewingOpportunity.yearSemester || "Not provided"}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-slate-455 font-bold block mb-0.5">Minimum CGPA:</span>
                    <span className="text-slate-800 font-extrabold block text-sm">{viewingOpportunity.minCgpa || "Not provided"}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-slate-455 font-bold block mb-0.5">Skills / Technologies:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {viewingOpportunity.skills ? (
                        viewingOpportunity.skills.split(",").map((s, i) => (
                          <span key={i} className="bg-indigo-50 border border-indigo-100 text-[#613AF5] px-2 py-0.5 rounded text-[10px] font-bold">
                            {s.trim()}
                          </span>
                        ))
                      ) : (
                        <span className="text-slate-800 font-bold">Not provided</span>
                      )}
                    </div>
                  </div>
                  <div className="sm:col-span-2 text-left">
                    <span className="text-slate-455 font-bold block mb-0.5">Eligible Batches:</span>
                    <span className="text-slate-800 font-extrabold block text-sm">{viewingOpportunity.eligibleBatches || "Not provided"}</span>
                  </div>
                </div>
              </div>

              {/* 5. Application & Contact */}
              <div>
                <h4 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-2.5 pb-1 border-b border-slate-100">
                  5. Application & Contact
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5">
                  <div className="text-left">
                    <span className="text-slate-455 font-bold block mb-0.5">Application URL:</span>
                    {viewingOpportunity.appUrl ? (
                      <a href={viewingOpportunity.appUrl} target="_blank" rel="noopener noreferrer" className="text-[#613AF5] hover:text-[#4f2de8] font-bold block mt-0.5 hover:underline truncate">
                        {viewingOpportunity.appUrl}
                      </a>
                    ) : (
                      <span className="text-slate-800 font-extrabold block text-sm">Not provided</span>
                    )}
                  </div>
                  <div className="text-left">
                    <span className="text-slate-455 font-bold block mb-0.5">Company Website:</span>
                    {viewingOpportunity.compWebsite ? (
                      <a href={viewingOpportunity.compWebsite} target="_blank" rel="noopener noreferrer" className="text-[#613AF5] hover:text-[#4f2de8] font-bold block mt-0.5 hover:underline truncate">
                        {viewingOpportunity.compWebsite}
                      </a>
                    ) : (
                      <span className="text-slate-800 font-extrabold block text-sm">Not provided</span>
                    )}
                  </div>
                  <div className="text-left">
                    <span className="text-slate-455 font-bold block mb-0.5">HR / Contact Person:</span>
                    <span className="text-slate-800 font-extrabold block text-sm">{viewingOpportunity.hrName || "Not provided"}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-slate-455 font-bold block mb-0.5">HR Email:</span>
                    <span className="text-slate-800 font-extrabold block text-sm">{viewingOpportunity.hrEmail || "Not provided"}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-slate-455 font-bold block mb-0.5">HR Phone:</span>
                    <span className="text-slate-800 font-extrabold block text-sm">{viewingOpportunity.hrPhone ? `+91 ${viewingOpportunity.hrPhone}` : "Not provided"}</span>
                  </div>
                  <div className="text-left">
                    <span className="text-slate-455 font-bold block mb-0.5">Additional Contact:</span>
                    <span className="text-slate-800 font-extrabold block text-sm">{viewingOpportunity.addContact || "Not provided"}</span>
                  </div>
                </div>
              </div>

              {/* 6. Attachments */}
              <div>
                <h4 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-2.5 pb-1 border-b border-slate-100">
                  6. Attachments
                </h4>
                {viewingOpportunity.attachments ? (
                  <div className="flex items-center justify-between p-2 bg-slate-50 border border-slate-200 rounded-xl max-w-sm mt-1">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-[#613AF5]" />
                      <span className="font-bold text-slate-800 truncate max-w-[200px]">{viewingOpportunity.attachments}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-bold">Attached</span>
                  </div>
                ) : (
                  <span className="text-slate-450 italic font-semibold block text-left">No attachments</span>
                )}
              </div>

              {/* 7. Status & Statistics */}
              <div>
                <h4 className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider mb-2.5 pb-1 border-b border-slate-100">
                  7. Status & Statistics
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-left">
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/50">
                    <span className="text-[10.5px] text-slate-455 font-bold block uppercase">Current Status</span>
                    <span className={`inline-block text-[9.5px] font-black rounded-md py-0.5 px-2 mt-1 ${
                      viewingOpportunity.status === "Active"
                        ? "bg-emerald-100 text-emerald-800"
                        : viewingOpportunity.status === "Upcoming"
                        ? "bg-amber-100 text-amber-855"
                        : viewingOpportunity.status === "Completed"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-rose-100 text-rose-800"
                    }`}>
                      {viewingOpportunity.status}
                    </span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/50">
                    <span className="text-[10.5px] text-slate-455 font-bold block uppercase">Applications</span>
                    <span className="text-base font-extrabold text-slate-800 block mt-0.5">{viewingOpportunity.applications}</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/50">
                    <span className="text-[10.5px] text-slate-455 font-bold block uppercase">Eligible Students</span>
                    <span className="text-base font-extrabold text-slate-800 block mt-0.5">{viewingOpportunity.eligibleStudents}</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200/50">
                    <span className="text-[10.5px] text-slate-455 font-bold block uppercase">Openings</span>
                    <span className="text-base font-extrabold text-slate-800 block mt-0.5">{viewingOpportunity.openings || 0}</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-4 text-[10.5px] font-bold text-slate-400 bg-slate-50/50 p-3 rounded-xl border border-dashed border-slate-200 text-left">
                  <div>
                    <span>Opportunity ID: </span>
                    <span className="text-slate-600">{viewingOpportunity.id}</span>
                  </div>
                  <div>
                    <span>Created Date: </span>
                    <span className="text-slate-600">
                      {viewingOpportunity.createdAt ? new Date(viewingOpportunity.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "N/A"}
                    </span>
                  </div>
                  <div>
                    <span>Last Updated: </span>
                    <span className="text-slate-600">
                      {viewingOpportunity.updatedAt ? new Date(viewingOpportunity.updatedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "N/A"}
                    </span>
                  </div>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/60 flex justify-end gap-3 flex-shrink-0">
              <button
                onClick={() => setViewingOpportunity(null)}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-655 rounded-xl text-[12px] font-semibold transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => {
                  handleEditClick(viewingOpportunity);
                  setViewingOpportunity(null);
                }}
                className="px-5 py-2 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[12px] font-bold transition-all cursor-pointer shadow-sm hover:scale-[1.02] active:scale-[0.98] flex items-center gap-1.5"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit Opportunity
              </button>
            </div>
            
          </div>
        </div>
      )}

      {/* EDIT OPPORTUNITY MODAL */}
      {editingOpportunity && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-3 sm:p-4">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-scale-in" style={{ maxHeight: "90vh" }}>
            
            {/* Modal Header */}
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60 flex-shrink-0">
              <div className="flex items-center gap-2.5 text-left">
                <div className="w-7 h-7 rounded-lg bg-violet-100 flex items-center justify-center">
                  <Pencil className="w-3.5 h-3.5 text-violet-600" />
                </div>
                <div>
                  <h3 className="font-extrabold text-[13.5px] text-slate-800">Edit Internship Opportunity</h3>
                  <p className="text-[11px] text-slate-500 font-medium">Opportunity ID: {editingOpportunity.id}</p>
                </div>
              </div>
              <button 
                onClick={() => setEditingOpportunity(null)}
                className="p-1 rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-655 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleEditSubmit} className="overflow-y-auto flex-1">
              <div className="px-6 py-5 space-y-6">
                
                {/* Section 1: Company & Opportunity */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-px flex-1 bg-slate-100" />
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-2">1. Company & Opportunity</span>
                    <div className="h-px flex-1 bg-slate-100" />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1 text-left">
                      <FieldLabel required>Company Name</FieldLabel>
                      <input
                        type="text"
                        placeholder="Enter company name"
                        value={formCompany}
                        onChange={(e) => {
                          setFormCompany(e.target.value);
                          if (editErrors.companyName) {
                            setEditErrors(prev => { const copy = { ...prev }; delete copy.companyName; return copy; });
                          }
                        }}
                        className={cn(inputCls(), editErrors.companyName && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                      />
                      {editErrors.companyName && (
                        <span className="text-rose-500 text-[10px] block mt-1 font-bold">{editErrors.companyName}</span>
                      )}
                    </div>
                    <div className="flex flex-col gap-1 text-left">
                      <FieldLabel required>Department / Domain</FieldLabel>
                      <EduSelect
                        value={formDepartment}
                        onChange={(val) => {
                          setFormDepartment(val);
                          if (editErrors.department) {
                            setEditErrors(prev => { const copy = { ...prev }; delete copy.department; return copy; });
                          }
                        }}
                        options={[
                          { value: "Select eligible department / domain", label: "Select eligible department / domain" },
                          { value: "Software Development", label: "Software Development" },
                          { value: "AI / Machine Learning", label: "AI / Machine Learning" },
                          { value: "Product Management", label: "Product Management" },
                          { value: "Data Analytics", label: "Data Analytics" },
                          { value: "Marketing", label: "Marketing" },
                          { value: "Business Development", label: "Business Development" }
                        ]}
                        error={editErrors.department}
                      />
                    </div>
                    <div className="flex flex-col gap-1 text-left">
                      <FieldLabel required>Internship Role / Title</FieldLabel>
                      <input
                        type="text"
                        placeholder="Enter job role"
                        value={formRole}
                        onChange={(e) => {
                          setFormRole(e.target.value);
                          if (editErrors.internshipRole) {
                            setEditErrors(prev => { const copy = { ...prev }; delete copy.internshipRole; return copy; });
                          }
                        }}
                        className={cn(inputCls(), editErrors.internshipRole && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                      />
                      {editErrors.internshipRole && (
                        <span className="text-rose-500 text-[10px] block mt-1 font-bold">{editErrors.internshipRole}</span>
                      )}
                    </div>
                    <div className="flex flex-col gap-1 text-left">
                      <FieldLabel required>Mode</FieldLabel>
                      <EduSelect
                        value={formMode}
                        onChange={(val) => {
                          setFormMode(val);
                          if (editErrors.mode) {
                            setEditErrors(prev => { const copy = { ...prev }; delete copy.mode; return copy; });
                          }
                        }}
                        options={[
                          { value: "Select mode", label: "Select mode" },
                          { value: "On-site", label: "On-site" },
                          { value: "Hybrid", label: "Hybrid" },
                          { value: "Remote", label: "Remote" }
                        ]}
                        error={editErrors.mode}
                      />
                    </div>
                    <div className="flex flex-col gap-1 text-left">
                      <FieldLabel required>Location</FieldLabel>
                      <input
                        type="text"
                        placeholder="e.g. Bangalore, Remote"
                        value={formLocation}
                        onChange={(e) => {
                          setFormLocation(e.target.value);
                          if (editErrors.location) {
                            setEditErrors(prev => { const copy = { ...prev }; delete copy.location; return copy; });
                          }
                        }}
                        className={cn(inputCls(), editErrors.location && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                      />
                      {editErrors.location && (
                        <span className="text-rose-500 text-[10px] block mt-1 font-bold">{editErrors.location}</span>
                      )}
                    </div>
                    <div className="flex flex-col gap-1 text-left">
                      <FieldLabel required>Internship Type</FieldLabel>
                      <EduSelect
                        value={formInternshipType}
                        onChange={(val) => setFormInternshipType(val)}
                        options={[
                          { value: "Select internship type", label: "Select internship type" },
                          { value: "Full-time", label: "Full-time" },
                          { value: "Part-time", label: "Part-time" },
                          { value: "Contract", label: "Contract" },
                          { value: "Seasonal", label: "Seasonal" }
                        ]}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: Internship Schedule & Compensation */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-px flex-1 bg-slate-100" />
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-2">2. Internship Schedule & Compensation</span>
                    <div className="h-px flex-1 bg-slate-100" />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex flex-col gap-1 text-left">
                      <FieldLabel required>Start Date</FieldLabel>
                      <input
                        type="date"
                        value={formStartDate}
                        onChange={(e) => {
                          setFormStartDate(e.target.value);
                          if (editErrors.startDate) {
                            setEditErrors(prev => { const copy = { ...prev }; delete copy.startDate; return copy; });
                          }
                        }}
                        className={cn(inputCls(), editErrors.startDate && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                      />
                      {editErrors.startDate && (
                        <span className="text-rose-500 text-[10px] block mt-1 font-bold">{editErrors.startDate}</span>
                      )}
                    </div>
                    <div className="flex flex-col gap-1 text-left">
                      <FieldLabel required>End Date</FieldLabel>
                      <input
                        type="date"
                        value={formEndDate}
                        onChange={(e) => {
                          setFormEndDate(e.target.value);
                          if (editErrors.endDate) {
                            setEditErrors(prev => { const copy = { ...prev }; delete copy.endDate; return copy; });
                          }
                        }}
                        className={cn(inputCls(), editErrors.endDate && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                      />
                      {editErrors.endDate && (
                        <span className="text-rose-500 text-[10px] block mt-1 font-bold">{editErrors.endDate}</span>
                      )}
                    </div>
                    <div className="flex flex-col gap-1 text-left">
                      <FieldLabel required>Duration</FieldLabel>
                      <EduSelect
                        value={formDuration}
                        onChange={(val) => {
                          setFormDuration(val);
                          if (editErrors.duration) {
                            setEditErrors(prev => { const copy = { ...prev }; delete copy.duration; return copy; });
                          }
                        }}
                        options={[
                          { value: "Select duration", label: "Select duration" },
                          { value: "1 Month", label: "1 Month" },
                          { value: "2 Months", label: "2 Months" },
                          { value: "3 Months", label: "3 Months" },
                          { value: "6 Months", label: "6 Months" },
                          { value: "12 Months", label: "12 Months" }
                        ]}
                        error={editErrors.duration}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                    <div className="flex flex-col gap-1 text-left md:col-span-2">
                      <FieldLabel>Stipend Package Amount (Optional)</FieldLabel>
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">₹</span>
                          <input
                            type="number"
                            placeholder="Enter amount"
                            value={formStipendAmount}
                            disabled={formInternshipType === "Unpaid"}
                            onChange={(e) => setFormStipendAmount(e.target.value)}
                            className="w-full h-8 bg-white border border-slate-200 rounded-lg pl-7 pr-3 text-[12px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-500 transition-colors disabled:opacity-50"
                          />
                        </div>
                        <EduSelect
                          value={formStipendFrequency}
                          onChange={(val) => setFormStipendFrequency(val)}
                          options={[
                            { value: "Per Month", label: "Per Month" },
                            { value: "One-time", label: "One-time" }
                          ]}
                          className="w-28"
                        />
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 text-left">
                      <FieldLabel>Number of Openings</FieldLabel>
                      <input
                        type="number"
                        placeholder="Enter openings"
                        value={formOpenings}
                        onChange={(e) => setFormOpenings(e.target.value)}
                        className={inputCls()}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div className="flex flex-col gap-1 text-left">
                      <FieldLabel required>Application Deadline</FieldLabel>
                      <input
                        type="date"
                        value={formLastDate}
                        onChange={(e) => {
                          setFormLastDate(e.target.value);
                          if (editErrors.appDeadline) {
                            setEditErrors(prev => { const copy = { ...prev }; delete copy.appDeadline; return copy; });
                          }
                        }}
                        className={cn(inputCls(), editErrors.appDeadline && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                      />
                      {editErrors.appDeadline && (
                        <span className="text-rose-500 text-[10px] block mt-1 font-bold">{editErrors.appDeadline}</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Section 3: Job Description & Responsibilities */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-px flex-1 bg-slate-100" />
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-2">3. Job Description & Responsibilities</span>
                    <div className="h-px flex-1 bg-slate-100" />
                  </div>
                  
                  <div className="space-y-3 text-left">
                    <FieldLabel required>Job Description & Responsibilities</FieldLabel>
                    <div>
                      <div className="border border-slate-200 rounded-t-lg bg-slate-50/50 p-2 flex items-center gap-3.5 text-slate-400 text-[10.5px] font-bold select-none border-b-none">
                        <span className="text-[10px] font-bold text-slate-700 hover:text-slate-900 cursor-pointer">Paragraph</span>
                        <div className="h-3 w-px bg-slate-200"></div>
                        <span className="font-extrabold text-slate-700 hover:text-slate-900 cursor-pointer">B</span>
                        <span className="italic text-slate-650 hover:text-slate-900 cursor-pointer">I</span>
                        <span className="underline text-slate-655 hover:text-slate-900 cursor-pointer">U</span>
                        <div className="h-3 w-px bg-slate-200"></div>
                        <span className="hover:text-slate-900 cursor-pointer">Unordered List</span>
                        <span className="hover:text-slate-900 cursor-pointer">Ordered List</span>
                      </div>
                      <textarea
                        rows={6}
                        placeholder="Enter job description..."
                        value={formJobDesc}
                        onChange={(e) => {
                          setFormJobDesc(e.target.value.substring(0, 5000));
                          if (editErrors.jobDesc) {
                            setEditErrors(prev => { const copy = { ...prev }; delete copy.jobDesc; return copy; });
                          }
                        }}
                        className={cn("w-full text-xs font-semibold border-x border-b border-slate-200 rounded-b-lg p-3 outline-none focus:border-indigo-500 bg-white", editErrors.jobDesc && "border-rose-500 focus:border-rose-500")}
                      />
                      {editErrors.jobDesc && (
                        <span className="text-rose-500 text-[10.5px] block mt-1 font-bold text-left">{editErrors.jobDesc}</span>
                      )}
                      <span className="text-[9px] font-bold text-slate-400 text-right block mt-1">
                        {formJobDesc.length} / 5000
                      </span>
                    </div>
                  </div>
                </div>

                {/* Section 4: Eligibility & Requirements */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-px flex-1 bg-slate-100" />
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-2">4. Eligibility & Requirements</span>
                    <div className="h-px flex-1 bg-slate-100" />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1 text-left">
                      <FieldLabel required>Eligible Courses</FieldLabel>
                      <EduSelect
                        value={formEligibleCourses}
                        onChange={(val) => {
                          setFormEligibleCourses(val);
                          if (editErrors.eligibleCourses) {
                            setEditErrors(prev => { const copy = { ...prev }; delete copy.eligibleCourses; return copy; });
                          }
                        }}
                        options={[
                          { value: "Select eligible courses", label: "Select eligible courses" },
                          { value: "B.Tech Computer Science", label: "B.Tech Computer Science" },
                          { value: "B.Sc Data Science", label: "B.Sc Data Science" },
                          { value: "BCA", label: "BCA" },
                          { value: "MCA", label: "MCA" }
                        ]}
                        error={editErrors.eligibleCourses}
                      />
                    </div>
                    <div className="flex flex-col gap-1 text-left">
                      <FieldLabel required>Year / Semester</FieldLabel>
                      <EduSelect
                        value={formYearSemester}
                        onChange={(val) => {
                          setFormYearSemester(val);
                          if (editErrors.yearSemester) {
                            setEditErrors(prev => { const copy = { ...prev }; delete copy.yearSemester; return copy; });
                          }
                        }}
                        options={[
                          { value: "Select year / semester", label: "Select year / semester" },
                          { value: "3rd Year / 5th Sem", label: "3rd Year / 5th Sem" },
                          { value: "3rd Year / 6th Sem", label: "3rd Year / 6th Sem" },
                          { value: "4th Year / 7th Sem", label: "4th Year / 7th Sem" },
                          { value: "4th Year / 8th Sem", label: "4th Year / 8th Sem" }
                        ]}
                        error={editErrors.yearSemester}
                      />
                    </div>
                    <div className="flex flex-col gap-1 text-left">
                      <FieldLabel>Minimum CGPA (Optional)</FieldLabel>
                      <input
                        type="text"
                        placeholder="Enter minimum CGPA"
                        value={formMinCgpa}
                        onChange={(e) => {
                          setFormMinCgpa(e.target.value);
                          if (editErrors.minCgpa) {
                            setEditErrors(prev => { const copy = { ...prev }; delete copy.minCgpa; return copy; });
                          }
                        }}
                        className={cn(inputCls(), editErrors.minCgpa && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                      />
                      {editErrors.minCgpa && (
                        <span className="text-rose-500 text-[10px] block mt-1 font-bold">{editErrors.minCgpa}</span>
                      )}
                    </div>
                    <div className="flex flex-col gap-1 text-left">
                      <FieldLabel>Skills / Technologies (Optional)</FieldLabel>
                      <input
                        type="text"
                        placeholder="e.g. Python, SQL"
                        value={formSkills}
                        onChange={(e) => setFormSkills(e.target.value)}
                        className={inputCls()}
                      />
                    </div>
                    <div className="flex flex-col gap-1 text-left md:col-span-2">
                      <FieldLabel>Eligible Batches (Optional)</FieldLabel>
                      <input
                        type="text"
                        placeholder="e.g. Batch 2024, Batch 2025"
                        value={formEligibleBatches}
                        onChange={(e) => setFormEligibleBatches(e.target.value)}
                        className={inputCls()}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 5: Application & Contact */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-px flex-1 bg-slate-100" />
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-2">5. Application & Contact</span>
                    <div className="h-px flex-1 bg-slate-100" />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1 text-left">
                      <FieldLabel>Application URL (Optional)</FieldLabel>
                      <input
                        type="text"
                        placeholder="https://careers.company.com"
                        value={formAppUrl}
                        onChange={(e) => {
                          setFormAppUrl(e.target.value);
                          if (editErrors.appUrl) {
                            setEditErrors(prev => { const copy = { ...prev }; delete copy.appUrl; return copy; });
                          }
                        }}
                        className={cn(inputCls(), editErrors.appUrl && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                      />
                      {editErrors.appUrl && (
                        <span className="text-rose-500 text-[10px] block mt-1 font-bold">{editErrors.appUrl}</span>
                      )}
                    </div>
                    <div className="flex flex-col gap-1 text-left">
                      <FieldLabel>Company Website (Optional)</FieldLabel>
                      <input
                        type="text"
                        placeholder="https://www.company.com"
                        value={formCompWebsite}
                        onChange={(e) => {
                          setFormCompWebsite(e.target.value);
                          if (editErrors.compWebsite) {
                            setEditErrors(prev => { const copy = { ...prev }; delete copy.compWebsite; return copy; });
                          }
                        }}
                        className={cn(inputCls(), editErrors.compWebsite && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                      />
                      {editErrors.compWebsite && (
                        <span className="text-rose-500 text-[10px] block mt-1 font-bold">{editErrors.compWebsite}</span>
                      )}
                    </div>
                    <div className="flex flex-col gap-1 text-left">
                      <FieldLabel>HR / Contact Person (Optional)</FieldLabel>
                      <input
                        type="text"
                        placeholder="Enter contact name"
                        value={formHrName}
                        onChange={(e) => setFormHrName(e.target.value)}
                        className={inputCls()}
                      />
                    </div>
                    <div className="flex flex-col gap-1 text-left">
                      <FieldLabel>HR Email (Optional)</FieldLabel>
                      <input
                        type="email"
                        placeholder="Enter email address"
                        value={formHrEmail}
                        onChange={(e) => {
                          setFormHrEmail(e.target.value);
                          if (editErrors.hrEmail) {
                            setEditErrors(prev => { const copy = { ...prev }; delete copy.hrEmail; return copy; });
                          }
                        }}
                        className={cn(inputCls(), editErrors.hrEmail && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                      />
                      {editErrors.hrEmail && (
                        <span className="text-rose-500 text-[10px] block mt-1 font-bold">{editErrors.hrEmail}</span>
                      )}
                    </div>
                    <div className="flex flex-col gap-1 text-left">
                      <FieldLabel>HR Phone (Optional)</FieldLabel>
                      <div className="relative flex items-center">
                        <span className="absolute left-3 text-[10px] font-bold text-slate-550 select-none">🇮🇳 +91</span>
                        <input
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          placeholder="Enter 10 digits"
                          value={formHrPhone}
                          onChange={(e) => {
                            const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                            setFormHrPhone(digits);
                            if (editErrors.hrPhone) {
                              setEditErrors(prev => { const copy = { ...prev }; delete copy.hrPhone; return copy; });
                            }
                          }}
                          className={cn("w-full h-8 bg-white border border-slate-200 rounded-lg pl-14 pr-3 text-[12px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-500 transition-colors", editErrors.hrPhone && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                        />
                      </div>
                      {editErrors.hrPhone && (
                        <span className="text-rose-500 text-[10.5px] block mt-1 font-bold">{editErrors.hrPhone}</span>
                      )}
                    </div>
                    <div className="flex flex-col gap-1 text-left">
                      <FieldLabel>Additional Contact (Optional)</FieldLabel>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        placeholder="Enter 10 digits"
                        value={formAddContact}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                          setFormAddContact(digits);
                          if (editErrors.addContact) {
                            setEditErrors(prev => { const copy = { ...prev }; delete copy.addContact; return copy; });
                          }
                        }}
                        className={cn(inputCls(), editErrors.addContact && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                      />
                      {editErrors.addContact && (
                        <span className="text-rose-500 text-[10.5px] block mt-1 font-bold">{editErrors.addContact}</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Section 6: Attachments */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-px flex-1 bg-slate-100" />
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-2">6. Attachments</span>
                    <div className="h-px flex-1 bg-slate-100" />
                  </div>
                  
                  <div className="space-y-3 text-left">
                    <FieldLabel>Attachments (Optional)</FieldLabel>
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
                      <div
                        onDragOver={handleEditDragOver}
                        onDrop={handleEditDrop}
                        className="md:col-span-3 border-2 border-dashed border-slate-200 hover:border-[#613AF5]/50 rounded-xl p-4 bg-slate-50/20 flex flex-col items-center justify-center text-center cursor-pointer transition-all relative"
                      >
                        <input
                          type="file"
                          id="edit-brochure-file"
                          onChange={handleEditFileChange}
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                        />
                        <Upload className="h-6 w-6 text-slate-400 mb-1" />
                        <span className="text-[11px] font-bold text-[#613AF5] hover:text-[#4f2de8]">
                          Drag & drop files here or click to browse
                        </span>
                        {formAttachments && (
                          <div className="mt-2 text-[10px] bg-indigo-50 border border-indigo-100 text-[#613AF5] px-2 py-0.5 rounded font-bold flex items-center gap-1 leading-none">
                            <FileText className="h-3 w-3" />
                            <span>Selected: {formAttachments}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="md:col-span-2 text-[10px] text-slate-400 leading-normal font-semibold space-y-1">
                        <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">Attachment Info</span>
                        <p>Upload new brochure or JD to replace the current one. Max size: 10MB.</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 7: Status & System Fields */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-px flex-1 bg-slate-100" />
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-2">7. Status & System Fields</span>
                    <div className="h-px flex-1 bg-slate-100" />
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                    <div className="flex flex-col gap-1">
                      <FieldLabel required>Opportunity Status</FieldLabel>
                      <EduSelect
                        value={formStatus}
                        onChange={(val) => setFormStatus(val as any)}
                        options={[
                          { value: "Active", label: "Active" },
                          { value: "Upcoming", label: "Upcoming" },
                          { value: "Completed", label: "Completed" },
                          { value: "Closed", label: "Closed" }
                        ]}
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 bg-slate-50/70 border border-slate-200/50 p-3 rounded-xl text-[10.5px] font-bold text-slate-400 md:col-span-2">
                      <div>
                        <span>Applications: </span>
                        <span className="text-slate-700 block mt-0.5 text-xs">{formApplications}</span>
                      </div>
                      <div>
                        <span>Eligible Students: </span>
                        <span className="text-slate-700 block mt-0.5 text-xs">{formEligible}</span>
                      </div>
                      <div>
                        <span>Created At: </span>
                        <span className="text-slate-700 block mt-0.5 text-xs">
                          {editingOpportunity.createdAt ? new Date(editingOpportunity.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "N/A"}
                        </span>
                      </div>
                      <div>
                        <span>Last Updated: </span>
                        <span className="text-slate-700 block mt-0.5 text-xs">
                          {editingOpportunity.updatedAt ? new Date(editingOpportunity.updatedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Modal Footer */}
              <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50/60 flex justify-end gap-3 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setEditingOpportunity(null)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-655 rounded-xl text-[12px] font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="px-5 py-2 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[12px] font-bold transition-all cursor-pointer shadow-sm disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-1.5"
                >
                  {isSavingEdit ? (
                    <>
                      <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
