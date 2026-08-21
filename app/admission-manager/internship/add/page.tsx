"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import {
  Briefcase,
  ChevronRight,
  Eye,
  CheckCircle,
  FileText,
  Users,
  Award,
  ArrowLeft,
  X,
  Upload,
  Calendar,
  DollarSign,
  MapPin,
  Building2,
  Phone,
  Mail,
  ArrowUpRight,
  Check,
  Link as LinkIcon,
  Pencil
} from "lucide-react";

import { supabase } from "@/lib/supabaseClient";
import EduSelect from "@/components/ui/EduSelect";

interface Toast {
  id: number;
  message: string;
  type: "success" | "info" | "warning";
}

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-[13px] font-semibold text-slate-700 mb-1.5 text-left">
      {children}{required && <span className="text-rose-500 ml-0.5">*</span>}
    </label>
  );
}

const inputCls = () =>
  "w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors";

export default function AddInternshipOpportunityPage() {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [formStep, setFormStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Form states
  const [companyName, setCompanyName] = useState("");
  const [department, setDepartment] = useState("Select eligible department / domain");
  const [mode, setMode] = useState("Select mode");
  const [internshipRole, setInternshipRole] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [internshipType, setInternshipType] = useState("Select internship type");
  const [duration, setDuration] = useState("Select duration");
  const [endDate, setEndDate] = useState("");
  const [stipend, setStipend] = useState("");
  const [stipendPeriod, setStipendPeriod] = useState("Per Month");
  const [openings, setOpenings] = useState("");
  const [appDeadline, setAppDeadline] = useState("");
  const [jobDesc, setJobDesc] = useState("");

  // Eligibility states
  const [eligibleCourses, setEligibleCourses] = useState("Select eligible courses");
  const [yearSemester, setYearSemester] = useState("Select year / semester");
  const [minCgpa, setMinCgpa] = useState("");
  const [skills, setSkills] = useState("");

  // Application & Contact states
  const [appUrl, setAppUrl] = useState("");
  const [compWebsite, setCompWebsite] = useState("");
  const [hrName, setHrName] = useState("");
  const [hrEmail, setHrEmail] = useState("");
  const [hrPhone, setHrPhone] = useState("");
  const [addContact, setAddContact] = useState("");

  // Attachment state
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);

  const addToast = (message: string, type: "success" | "info" | "warning" = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  };

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const validateStep1 = () => {
    const errs: Record<string, string> = {};

    if (!companyName.trim()) {
      errs.companyName = "Company name is required.";
    }
    if (department === "Select eligible department / domain") {
      errs.department = "Please select a department / domain.";
    }
    if (mode === "Select mode") {
      errs.mode = "Please select a mode.";
    }
    if (!internshipRole.trim()) {
      errs.internshipRole = "Internship role / title is required.";
    }
    if (!location.trim()) {
      errs.location = "Location is required.";
    }
    if (!startDate) {
      errs.startDate = "Start date is required.";
    }
    if (!endDate) {
      errs.endDate = "End date is required.";
    } else if (startDate && new Date(endDate) < new Date(startDate)) {
      errs.endDate = "End date cannot be earlier than the start date.";
    }
    if (duration === "Select duration") {
      errs.duration = "Please select the internship duration.";
    }
    if (!appDeadline) {
      errs.appDeadline = "Application deadline is required.";
    }
    if (!jobDesc.trim()) {
      errs.jobDesc = "Job description and responsibilities are required.";
    }

    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      addToast("Please correct the validation errors on this step.", "warning");
      return false;
    }
    return true;
  };

  const validateStep1Silent = () => {
    if (!companyName.trim()) return false;
    if (department === "Select eligible department / domain") return false;
    if (mode === "Select mode") return false;
    if (!internshipRole.trim()) return false;
    if (!location.trim()) return false;
    if (!startDate) return false;
    if (!endDate) return false;
    if (startDate && endDate && new Date(endDate) < new Date(startDate)) return false;
    if (duration === "Select duration") return false;
    if (!appDeadline) return false;
    if (!jobDesc.trim()) return false;
    return true;
  };

  const validateStep2 = () => {
    const errs: Record<string, string> = {};

    if (eligibleCourses === "Select eligible courses") {
      errs.eligibleCourses = "Please select eligible courses.";
    }
    if (yearSemester === "Select year / semester") {
      errs.yearSemester = "Please select year / semester.";
    }
    if (minCgpa.trim()) {
      const gpa = Number(minCgpa);
      if (isNaN(gpa) || gpa < 0 || gpa > 10) {
        errs.minCgpa = "CGPA must be a number between 0 and 10.";
      }
    }

    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      addToast("Please correct the validation errors on this step.", "warning");
      return false;
    }
    return true;
  };

  const validateStep2Silent = () => {
    if (eligibleCourses === "Select eligible courses") return false;
    if (yearSemester === "Select year / semester") return false;
    if (minCgpa.trim()) {
      const gpa = Number(minCgpa);
      if (isNaN(gpa) || gpa < 0 || gpa > 10) return false;
    }
    return true;
  };

  const validateStep3 = () => {
    const errs: Record<string, string> = {};

    if (hrEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(hrEmail)) {
      errs.hrEmail = "Enter a valid email address.";
    }
    if (hrPhone && hrPhone.length !== 10) {
      errs.hrPhone = "HR phone number must be exactly 10 digits.";
    }
    if (addContact && addContact.length !== 10) {
      errs.addContact = "Additional contact must be exactly 10 digits.";
    }
    if (appUrl && !/^https?:\/\/.+/.test(appUrl)) {
      errs.appUrl = "Enter a valid URL (starting with http:// or https://).";
    }
    if (compWebsite && !/^https?:\/\/.+/.test(compWebsite)) {
      errs.compWebsite = "Enter a valid URL (starting with http:// or https://).";
    }

    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      addToast("Please correct the validation errors on this step.", "warning");
      return false;
    }
    return true;
  };

  const validateStep3Silent = () => {
    if (hrEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(hrEmail)) return false;
    if (hrPhone && hrPhone.length !== 10) return false;
    if (addContact && addContact.length !== 10) return false;
    if (appUrl && !/^https?:\/\/.+/.test(appUrl)) return false;
    if (compWebsite && !/^https?:\/\/.+/.test(compWebsite)) return false;
    return true;
  };

  const validateAllSteps = () => {
    if (!validateStep1()) {
      setFormStep(1);
      return false;
    }
    if (!validateStep2()) {
      setFormStep(2);
      return false;
    }
    if (!validateStep3()) {
      setFormStep(3);
      return false;
    }
    return true;
  };

  const handleStepClick = (stepNum: number) => {
    if (stepNum === 1) {
      setFormStep(1);
      setErrors({});
    } else if (stepNum === 2) {
      if (validateStep1()) {
        setFormStep(2);
      }
    } else if (stepNum === 3) {
      if (validateStep1()) {
        if (validateStep2()) {
          setFormStep(3);
        } else {
          setFormStep(2);
        }
      } else {
        setFormStep(1);
      }
    } else if (stepNum === 4) {
      if (validateStep1()) {
        if (validateStep2()) {
          if (validateStep3()) {
            setFormStep(4);
          } else {
            setFormStep(3);
          }
        } else {
          setFormStep(2);
        }
      } else {
        setFormStep(1);
      }
    }
  };

  const handleSubmitInternship = async (status: "Active" | "Upcoming" | "Closed") => {
    if (!validateAllSteps()) {
      return;
    }

    const deadlineObj = new Date(appDeadline);
    const timeDiff = deadlineObj.getTime() - new Date().getTime();
    const daysLeft = Math.ceil(timeDiff / (1000 * 3600 * 24));

    const formattedDeadline = deadlineObj.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });

    const colors = [
      "bg-red-50 text-red-655 border border-red-100/60 font-black",
      "bg-emerald-50 text-emerald-655 border border-emerald-100/60 font-black",
      "bg-blue-50 text-blue-700 border border-blue-100/60 font-black",
      "bg-amber-50 text-amber-655 border border-amber-100/60 font-black",
      "bg-slate-50 text-slate-800 border border-slate-200/60 font-black",
      "bg-purple-50 text-purple-655 border border-purple-100/60 font-black",
      "bg-indigo-50 text-indigo-655 border border-indigo-100/60 font-black",
      "bg-sky-50 text-[#613AF5] border border-sky-100 font-black"
    ];
    const logoColor = colors[Math.floor(Math.random() * colors.length)];

    try {
      const { error } = await supabase
        .from("internships")
        .insert({
          company_name: companyName,
          logo_color: logoColor,
          role: internshipRole,
          type: (mode !== "Select mode" ? mode : "On-site"),
          stipend: stipend ? `₹ ${stipend} / ${stipendPeriod === "Per Month" ? "month" : "one-time"}` : "₹ 0 (Unpaid)",
          duration: duration !== "Select duration" ? duration : "3 Months",
          last_date_apply: formattedDeadline,
          days_left: daysLeft,
          eligible_students: openings ? Number(openings) * 12 : 120,
          applications: 0,
          status,
          department: department !== "Select eligible department / domain" ? department : "",
          mode: mode !== "Select mode" ? mode : "",
          internship_type: internshipType !== "Select internship type" ? internshipType : "",
          start_date: startDate,
          end_date: endDate,
          stipend_amount: stipend,
          stipend_frequency: stipendPeriod,
          openings: openings ? Number(openings) : 0,
          job_desc: jobDesc,
          eligible_courses: eligibleCourses !== "Select eligible courses" ? eligibleCourses : "",
          year_semester: yearSemester !== "Select year / semester" ? yearSemester : "",
          min_cgpa: minCgpa,
          skills: skills,
          eligible_batches: "",
          app_url: appUrl,
          comp_website: compWebsite,
          hr_name: hrName,
          hr_email: hrEmail,
          hr_phone: hrPhone,
          add_contact: addContact,
          attachments: uploadedFile || "",
          location: location,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;
      addToast(status === "Active" ? "Internship opportunity published successfully!" : "Draft saved successfully!", "success");
      setTimeout(() => {
        router.push("/admission-manager/internship");
      }, 1500);
    } catch (err: any) {
      addToast(`Error creating internship: ${err.message}`, "warning");
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setUploadedFile(e.dataTransfer.files[0].name);
      addToast("File attached successfully", "success");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setUploadedFile(e.target.files[0].name);
      addToast("File attached successfully", "success");
    }
  };

  if (!isMounted) {
    return (
      <div className="h-full flex items-center justify-center bg-[#f8fafc]">
        <span className="text-[12px] font-bold text-slate-455 animate-pulse">Loading Internship Console...</span>
      </div>
    );
  }

  return (
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans">
      {/* Toast Alert */}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
        {toasts.map((toast) => (
          <div key={toast.id} className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold shadow-lg animate-in fade-in slide-in-from-bottom-4 ${toast.type === "success" ? "bg-emerald-50 text-emerald-800 border border-emerald-100" : toast.type === "warning" ? "bg-rose-50 text-rose-700 border border-rose-100" : "bg-blue-50 text-blue-800 border border-blue-100"}`}>
            {toast.type === "success" && <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      <div className="flex-grow p-4 flex flex-col space-y-4 w-full">
        
        {/* Breadcrumb Navigation */}
        <div className="flex-shrink-0 flex items-center justify-between py-3 mb-2 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/admission-manager/internship" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">Internship</Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Add Internship Opportunity</span>
            </nav>
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push("/admission-manager/internship")}
                className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-55 cursor-pointer shadow-sm active:scale-[0.98] transition-all"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div>
                <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">Add Internship Opportunity</h1>
                <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
                  Create a new internship opportunity for students.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Center alignment container */}
        <div className="max-w-4xl mx-auto w-full flex flex-col gap-4 text-[13px] text-slate-700">
          
          {/* Step Indicator */}
          <div className="flex items-center justify-between w-full mb-2 bg-white border border-slate-200/60 p-4 rounded-xl shadow-xs">
            {[
              { num: 1, label: "Opportunity Details", isCompleted: completedSteps[1] || validateStep1Silent() },
              { num: 2, label: "Eligibility & Requirements", isCompleted: completedSteps[2] || validateStep2Silent() },
              { num: 3, label: "Application & Contact", isCompleted: completedSteps[3] || validateStep3Silent() },
              { num: 4, label: "Review", isCompleted: false }
            ].map((s, idx, arr) => {
              const isActive = formStep === s.num;
              const isCompleted = s.isCompleted;
              
              return (
                <React.Fragment key={s.num}>
                  <div 
                    onClick={() => handleStepClick(s.num)}
                    className={`flex items-center gap-2 text-left ${
                      s.num <= formStep || (s.num === 2 && validateStep1Silent()) || (s.num === 3 && validateStep1Silent() && validateStep2Silent()) || (s.num === 4 && validateStep1Silent() && validateStep2Silent() && validateStep3Silent())
                        ? "cursor-pointer hover:opacity-85"
                        : "cursor-not-allowed opacity-60"
                    }`}
                  >
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-bold border transition-colors ${
                      isActive
                        ? "bg-[#613AF5] text-white border-[#613AF5]"
                        : isCompleted
                        ? "bg-violet-100 text-[#613AF5] border-violet-200"
                        : "bg-slate-50 text-slate-400 border-slate-200"
                    }`}>
                      {isCompleted ? "✓" : s.num}
                    </div>
                    <span className={`text-[13px] font-semibold hidden sm:inline ${
                      isActive
                        ? "text-slate-800 font-bold"
                        : isCompleted
                        ? "text-[#613AF5]"
                        : "text-slate-400"
                    }`}>
                      {s.label}
                    </span>
                  </div>
                  {idx < arr.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-2 md:mx-4 ${
                      isCompleted ? "bg-violet-200" : "bg-slate-100"
                    }`} />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Form Card Body */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 flex flex-col shadow-sm text-[12px] font-bold text-slate-500">

            {/* STEP 1: OPPORTUNITY DETAILS */}
            {formStep === 1 && (
              <div className="space-y-6 text-left">
                <div>
                  <h3 className="text-[16px] font-bold text-slate-800">1. Opportunity Details</h3>
                  <p className="text-[12px] text-slate-500 mt-1 font-semibold">
                    Provide the company, role, internship schedule, and compensation details.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex flex-col gap-1">
                    <FieldLabel required>Company Name</FieldLabel>
                    <input
                      type="text"
                      placeholder="Enter company name"
                      value={companyName}
                      onChange={(e) => {
                        setCompanyName(e.target.value);
                        if (errors.companyName) {
                          setErrors(prev => { const copy = { ...prev }; delete copy.companyName; return copy; });
                        }
                      }}
                      className={cn(inputCls(), errors.companyName && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                    />
                    {errors.companyName && (
                      <span className="text-rose-500 text-[10.5px] block mt-1 font-bold">{errors.companyName}</span>
                    )}
                  </div>
                  <div className="flex flex-col gap-1">
                    <FieldLabel required>Department / Domain</FieldLabel>
                    <EduSelect
                      value={department}
                      onChange={(val) => {
                        setDepartment(val);
                        if (errors.department) {
                          setErrors(prev => { const copy = { ...prev }; delete copy.department; return copy; });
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
                      error={errors.department}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <FieldLabel required>Mode</FieldLabel>
                    <EduSelect
                      value={mode}
                      onChange={(val) => {
                        setMode(val);
                        if (errors.mode) {
                          setErrors(prev => { const copy = { ...prev }; delete copy.mode; return copy; });
                        }
                      }}
                      options={[
                        { value: "Select mode", label: "Select mode" },
                        { value: "On-site", label: "On-site" },
                        { value: "Hybrid", label: "Hybrid" },
                        { value: "Remote", label: "Remote" }
                      ]}
                      error={errors.mode}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex flex-col gap-1">
                    <FieldLabel required>Internship Role / Title</FieldLabel>
                    <input
                      type="text"
                      placeholder="Enter internship role / title"
                      value={internshipRole}
                      onChange={(e) => {
                        setInternshipRole(e.target.value);
                        if (errors.internshipRole) {
                          setErrors(prev => { const copy = { ...prev }; delete copy.internshipRole; return copy; });
                        }
                      }}
                      className={cn(inputCls(), errors.internshipRole && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                    />
                    {errors.internshipRole && (
                      <span className="text-rose-500 text-[10.5px] block mt-1 font-bold">{errors.internshipRole}</span>
                    )}
                  </div>
                  <div className="flex flex-col gap-1">
                    <FieldLabel required>Location</FieldLabel>
                    <input
                      type="text"
                      placeholder="Enter location"
                      value={location}
                      onChange={(e) => {
                        setLocation(e.target.value);
                        if (errors.location) {
                          setErrors(prev => { const copy = { ...prev }; delete copy.location; return copy; });
                        }
                      }}
                      className={cn(inputCls(), errors.location && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                    />
                    {errors.location && (
                      <span className="text-rose-500 text-[10.5px] block mt-1 font-bold">{errors.location}</span>
                    )}
                  </div>
                  <div className="flex flex-col gap-1">
                    <FieldLabel required>Start Date</FieldLabel>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => {
                        setStartDate(e.target.value);
                        if (errors.startDate) {
                          setErrors(prev => { const copy = { ...prev }; delete copy.startDate; return copy; });
                        }
                      }}
                      className={cn(inputCls(), errors.startDate && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                    />
                    {errors.startDate && (
                      <span className="text-rose-500 text-[10.5px] block mt-1 font-bold">{errors.startDate}</span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex flex-col gap-1">
                    <FieldLabel>Internship Type</FieldLabel>
                    <EduSelect
                      value={internshipType}
                      onChange={(val) => setInternshipType(val)}
                      options={[
                        { value: "Select internship type", label: "Select internship type" },
                        { value: "Paid", label: "Paid" },
                        { value: "Unpaid", label: "Unpaid" }
                      ]}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <FieldLabel required>Duration</FieldLabel>
                    <EduSelect
                      value={duration}
                      onChange={(val) => {
                        setDuration(val);
                        if (errors.duration) {
                          setErrors(prev => { const copy = { ...prev }; delete copy.duration; return copy; });
                        }
                      }}
                      options={[
                        { value: "Select duration", label: "Select duration" },
                        { value: "1 Month", label: "1 Month" },
                        { value: "2 Months", label: "2 Months" },
                        { value: "3 Months", label: "3 Months" },
                        { value: "6 Months", label: "6 Months" }
                      ]}
                      error={errors.duration}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <FieldLabel required>End Date</FieldLabel>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => {
                        setEndDate(e.target.value);
                        if (errors.endDate) {
                          setErrors(prev => { const copy = { ...prev }; delete copy.endDate; return copy; });
                        }
                      }}
                      className={cn(inputCls(), errors.endDate && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                    />
                    {errors.endDate && (
                      <span className="text-rose-500 text-[10.5px] block mt-1 font-bold">{errors.endDate}</span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex flex-col gap-1">
                    <FieldLabel>Stipend (Monthly)</FieldLabel>
                    <div className="flex gap-2">
                      <div className="relative flex items-center flex-1">
                        <span className="absolute left-3 text-[10px] font-black text-slate-400">₹</span>
                        <input
                          type="number"
                          placeholder="Amount"
                          value={stipend}
                          onChange={(e) => setStipend(e.target.value)}
                          disabled={internshipType === "Unpaid"}
                          className="w-full h-8 bg-white border border-slate-200 rounded-lg pl-7 pr-3 text-[12px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-500 transition-colors disabled:opacity-50"
                        />
                      </div>
                      <EduSelect
                        value={stipendPeriod}
                        onChange={(val) => setStipendPeriod(val)}
                        options={[
                          { value: "Per Month", label: "Per Month" },
                          { value: "One-time", label: "One-time" }
                        ]}
                        className="w-28"
                      />
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <FieldLabel>Number of Openings</FieldLabel>
                    <input
                      type="number"
                      placeholder="Enter number of openings"
                      value={openings}
                      onChange={(e) => setOpenings(e.target.value)}
                      className={inputCls()}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <FieldLabel required>Application Deadline</FieldLabel>
                    <input
                      type="date"
                      value={appDeadline}
                      onChange={(e) => {
                        setAppDeadline(e.target.value);
                        if (errors.appDeadline) {
                          setErrors(prev => { const copy = { ...prev }; delete copy.appDeadline; return copy; });
                        }
                      }}
                      className={cn(inputCls(), errors.appDeadline && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                    />
                    {errors.appDeadline && (
                      <span className="text-rose-500 text-[10.5px] block mt-1 font-bold">{errors.appDeadline}</span>
                    )}
                  </div>
                </div>

                <div className="space-y-3 text-left">
                  <FieldLabel required>Job Description & Responsibilities</FieldLabel>
                  <div>
                    <div className="border border-slate-200 rounded-t-lg bg-slate-50/50 p-2 flex items-center gap-3.5 text-slate-400 text-xs font-bold select-none border-b-none">
                      <span className="text-[10px] font-bold text-slate-700 hover:text-slate-900 cursor-pointer">Paragraph</span>
                      <div className="h-3 w-px bg-slate-200"></div>
                      <span className="font-extrabold text-slate-700 hover:text-slate-900 cursor-pointer">B</span>
                      <span className="italic text-slate-650 hover:text-slate-900 cursor-pointer">I</span>
                      <span className="underline text-slate-655 hover:text-slate-900 cursor-pointer">U</span>
                      <div className="h-3 w-px bg-slate-200"></div>
                      <span className="hover:text-slate-900 cursor-pointer">Unordered List</span>
                      <span className="hover:text-slate-900 cursor-pointer">Ordered List</span>
                      <div className="h-3 w-px bg-slate-200"></div>
                      <span className="hover:text-slate-900 cursor-pointer">Insert Link</span>
                      <span className="hover:text-slate-900 cursor-pointer">Clear Formatting</span>
                    </div>
                    <textarea
                      rows={6}
                      placeholder="Enter job description, responsibilities and other details..."
                      value={jobDesc}
                      onChange={(e) => {
                        setJobDesc(e.target.value.substring(0, 5000));
                        if (errors.jobDesc) {
                          setErrors(prev => { const copy = { ...prev }; delete copy.jobDesc; return copy; });
                        }
                      }}
                      className={cn("w-full text-xs font-semibold border-x border-b border-slate-200 rounded-b-lg p-3 outline-none focus:border-indigo-500 bg-white", errors.jobDesc && "border-rose-500 focus:border-rose-500")}
                    />
                    {errors.jobDesc && (
                      <span className="text-rose-500 text-[10.5px] block mt-1 font-bold text-left">{errors.jobDesc}</span>
                    )}
                    <span className="text-[9px] font-bold text-slate-400 text-right block mt-1">
                      {jobDesc.length} / 5000
                    </span>
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      if (validateStep1()) {
                        setCompletedSteps(prev => ({ ...prev, 1: true }));
                        setFormStep(2);
                      }
                    }}
                    className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: ELIGIBILITY & REQUIREMENTS */}
            {formStep === 2 && (
              <div className="space-y-6 text-left">
                <div>
                  <h3 className="text-[16px] font-bold text-slate-800">2. Eligibility & Requirements</h3>
                  <p className="text-[12px] text-slate-500 mt-1 font-semibold">
                    Define the students who are eligible to apply for this internship.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <FieldLabel required>Eligible Courses</FieldLabel>
                    <EduSelect
                      value={eligibleCourses}
                      onChange={(val) => {
                        setEligibleCourses(val);
                        if (errors.eligibleCourses) {
                          setErrors(prev => { const copy = { ...prev }; delete copy.eligibleCourses; return copy; });
                        }
                      }}
                      options={[
                        { value: "Select eligible courses", label: "Select eligible courses" },
                        { value: "B.Tech Computer Science", label: "B.Tech Computer Science" },
                        { value: "B.Sc Data Science", label: "B.Sc Data Science" },
                        { value: "BCA", label: "BCA" },
                        { value: "MCA", label: "MCA" }
                      ]}
                      error={errors.eligibleCourses}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <FieldLabel required>Year / Semester</FieldLabel>
                    <EduSelect
                      value={yearSemester}
                      onChange={(val) => {
                        setYearSemester(val);
                        if (errors.yearSemester) {
                          setErrors(prev => { const copy = { ...prev }; delete copy.yearSemester; return copy; });
                        }
                      }}
                      options={[
                        { value: "Select year / semester", label: "Select year / semester" },
                        { value: "3rd Year / 5th Sem", label: "3rd Year / 5th Sem" },
                        { value: "3rd Year / 6th Sem", label: "3rd Year / 6th Sem" },
                        { value: "4th Year / 7th Sem", label: "4th Year / 7th Sem" },
                        { value: "4th Year / 8th Sem", label: "4th Year / 8th Sem" }
                      ]}
                      error={errors.yearSemester}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <FieldLabel>Minimum CGPA (Optional)</FieldLabel>
                    <input
                      type="text"
                      placeholder="Enter minimum CGPA"
                      value={minCgpa}
                      onChange={(e) => {
                        setMinCgpa(e.target.value);
                        if (errors.minCgpa) {
                          setErrors(prev => { const copy = { ...prev }; delete copy.minCgpa; return copy; });
                        }
                      }}
                      className={cn(inputCls(), errors.minCgpa && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                    />
                    {errors.minCgpa && (
                      <span className="text-rose-500 text-[10.5px] block mt-1 font-bold">{errors.minCgpa}</span>
                    )}
                  </div>
                  <div className="flex flex-col gap-1">
                    <FieldLabel>Skills / Technologies (Optional)</FieldLabel>
                    <input
                      type="text"
                      placeholder="e.g. Python, SQL"
                      value={skills}
                      onChange={(e) => setSkills(e.target.value)}
                      className={inputCls()}
                    />
                    <span className="text-[9px] font-bold text-slate-400 mt-1">Enter skills separated by comma</span>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => { setErrors({}); setFormStep(1); }}
                    className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-55 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95 flex items-center justify-center"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (validateStep2()) {
                        setCompletedSteps(prev => ({ ...prev, 2: true }));
                        setFormStep(3);
                      }
                    }}
                    className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: APPLICATION & CONTACT */}
            {formStep === 3 && (
              <div className="space-y-6 text-left">
                <div>
                  <h3 className="text-[16px] font-bold text-slate-800">3. Application & Contact</h3>
                  <p className="text-[12px] text-slate-500 mt-1 font-semibold">
                    Provide application instructions and internship contact details.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <FieldLabel>Application URL</FieldLabel>
                    <input
                      type="text"
                      placeholder="https://careers.company.com/internship"
                      value={appUrl}
                      onChange={(e) => {
                        setAppUrl(e.target.value);
                        if (errors.appUrl) {
                          setErrors(prev => { const copy = { ...prev }; delete copy.appUrl; return copy; });
                        }
                      }}
                      className={cn(inputCls(), errors.appUrl && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                    />
                    {errors.appUrl && (
                      <span className="text-rose-500 text-[10.5px] block mt-1 font-bold">{errors.appUrl}</span>
                    )}
                  </div>
                  <div className="flex flex-col gap-1">
                    <FieldLabel>Company Website</FieldLabel>
                    <input
                      type="text"
                      placeholder="https://www.company.com"
                      value={compWebsite}
                      onChange={(e) => {
                        setCompWebsite(e.target.value);
                        if (errors.compWebsite) {
                          setErrors(prev => { const copy = { ...prev }; delete copy.compWebsite; return copy; });
                        }
                      }}
                      className={cn(inputCls(), errors.compWebsite && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                    />
                    {errors.compWebsite && (
                      <span className="text-rose-500 text-[10.5px] block mt-1 font-bold">{errors.compWebsite}</span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <FieldLabel>HR / Contact Person</FieldLabel>
                    <input
                      type="text"
                      placeholder="Enter contact person name"
                      value={hrName}
                      onChange={(e) => setHrName(e.target.value)}
                      className={inputCls()}
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <FieldLabel>HR Email</FieldLabel>
                    <input
                      type="email"
                      placeholder="Enter email address"
                      value={hrEmail}
                      onChange={(e) => {
                        setHrEmail(e.target.value);
                        if (errors.hrEmail) {
                          setErrors(prev => { const copy = { ...prev }; delete copy.hrEmail; return copy; });
                        }
                      }}
                      className={cn(inputCls(), errors.hrEmail && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                    />
                    {errors.hrEmail && (
                      <span className="text-rose-500 text-[10.5px] block mt-1 font-bold">{errors.hrEmail}</span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <FieldLabel>HR Phone</FieldLabel>
                    <div className="relative flex items-center">
                      <span className="absolute left-3 text-[10px] font-bold text-slate-550 select-none">
                        🇮🇳 +91
                      </span>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        placeholder="Enter 10-digit number"
                        value={hrPhone}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                          setHrPhone(digits);
                          if (errors.hrPhone) {
                            setErrors(prev => { const copy = { ...prev }; delete copy.hrPhone; return copy; });
                          }
                        }}
                        className={cn("w-full h-[42px] bg-white border border-slate-200 rounded-xl pl-14 pr-3 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-500 transition-colors", errors.hrPhone && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                      />
                    </div>
                    {errors.hrPhone && (
                      <span className="text-rose-500 text-[10.5px] block mt-1 font-bold">{errors.hrPhone}</span>
                    )}
                  </div>
                  <div className="flex flex-col gap-1">
                    <FieldLabel>Additional Contact</FieldLabel>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      placeholder="Enter 10-digit number"
                      value={addContact}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                        setAddContact(digits);
                        if (errors.addContact) {
                          setErrors(prev => { const copy = { ...prev }; delete copy.addContact; return copy; });
                        }
                      }}
                      className={cn(inputCls(), errors.addContact && "border-rose-500 focus:ring-rose-500/20 focus:border-rose-500")}
                    />
                    {errors.addContact && (
                      <span className="text-rose-500 text-[10.5px] block mt-1 font-bold">{errors.addContact}</span>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <FieldLabel>Attachments (Optional)</FieldLabel>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
                    <div
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                      className="md:col-span-3 border-2 border-dashed border-slate-200 hover:border-[#613AF5]/50 rounded-xl p-6 bg-slate-50/20 flex flex-col items-center justify-center text-center cursor-pointer transition-all relative"
                    >
                      <input
                        type="file"
                        id="brochure-file"
                        onChange={handleFileChange}
                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      />
                      <Upload className="h-7 w-7 text-slate-400 mb-2" />
                      <span className="text-[11.5px] font-bold text-[#613AF5] hover:text-[#4f2de8]">
                        Drag & drop files here or click to browse
                      </span>
                      <p className="text-[9px] text-slate-400 mt-1 font-semibold">
                        Supported formats: PDF, DOC, DOCX, PPT, PPTX (Max 10MB each)
                      </p>
                      {uploadedFile && (
                        <div className="mt-3 text-[10px] bg-indigo-50 border border-indigo-100 text-[#613AF5] px-3 py-1 rounded-md font-bold flex items-center gap-1 leading-none">
                          <FileText className="h-3 w-3" />
                          <span>Selected: {uploadedFile}</span>
                        </div>
                      )}
                    </div>

                    <div className="md:col-span-2 space-y-2 text-[11px] leading-relaxed text-slate-505">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block text-left">
                        Attachment Guidelines
                      </span>
                      <div className="flex gap-1.5 items-start text-left">
                        <span className="text-emerald-500 font-extrabold">✓</span>
                        <p className="font-bold">Upload internship brochure, JD or any other relevant document.</p>
                      </div>
                      <div className="flex gap-1.5 items-start text-left">
                        <span className="text-emerald-500 font-extrabold">✓</span>
                        <p className="font-bold">Max file size: 10MB per file.</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => { setErrors({}); setFormStep(2); }}
                    className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-55 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95 flex items-center justify-center"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (validateStep3()) {
                        setCompletedSteps(prev => ({ ...prev, 3: true }));
                        setFormStep(4);
                      }
                    }}
                    className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: REVIEW */}
            {formStep === 4 && (
              <div className="space-y-6 text-left">
                <div>
                  <h3 className="text-[16px] font-bold text-slate-800">4. Review</h3>
                  <p className="text-[12px] text-slate-500 mt-1 font-semibold">
                    Review the internship opportunity details before publishing.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-[13px] font-semibold text-slate-655">
                  
                  {/* Opportunity Details Review */}
                  <div className="bg-slate-50/50 border border-slate-150 rounded-2xl p-5 space-y-3">
                    <h4 className="text-[12px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-200 pb-1.5">
                      Opportunity Details
                    </h4>
                    <div className="space-y-2">
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-400">Company Name</span>
                        <span className="text-slate-800 font-bold">{companyName || "---"}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-400">Internship Role / Title</span>
                        <span className="text-slate-800 font-bold">{internshipRole || "---"}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-400">Department / Domain</span>
                        <span className="text-slate-800 font-bold">{department !== "Select eligible department / domain" ? department : "---"}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-400">Mode</span>
                        <span className="text-slate-800 font-bold">{mode !== "Select mode" ? mode : "---"}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-400">Location</span>
                        <span className="text-slate-800 font-bold">{location || "---"}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-400">Internship Type</span>
                        <span className="text-slate-800 font-bold">{internshipType !== "Select internship type" ? internshipType : "---"}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-400">Duration</span>
                        <span className="text-slate-800 font-bold">{duration !== "Select duration" ? duration : "---"}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-400">Start Date</span>
                        <span className="text-slate-800 font-bold">{startDate || "---"}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-400">End Date</span>
                        <span className="text-slate-800 font-bold">{endDate || "---"}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-400">Stipend</span>
                        <span className="text-slate-800 font-bold">{stipend ? `₹ ${stipend} (${stipendPeriod})` : "Unpaid / Not Specified"}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-400">Number of Openings</span>
                        <span className="text-slate-800 font-bold">{openings || "---"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Application Deadline</span>
                        <span className="text-slate-800 font-bold">{appDeadline || "---"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Eligibility & Requirements Review */}
                  <div className="bg-slate-50/50 border border-slate-150 rounded-2xl p-5 space-y-3">
                    <h4 className="text-[12px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-200 pb-1.5">
                      Eligibility & Requirements
                    </h4>
                    <div className="space-y-2">
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-400">Eligible Courses</span>
                        <span className="text-slate-800 font-bold">{eligibleCourses !== "Select eligible courses" ? eligibleCourses : "---"}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-400">Year / Semester</span>
                        <span className="text-slate-800 font-bold">{yearSemester !== "Select year / semester" ? yearSemester : "---"}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-400">Minimum CGPA</span>
                        <span className="text-slate-800 font-bold">{minCgpa || "---"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Skills / Technologies</span>
                        <span className="text-slate-800 font-bold">{skills || "---"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Application & Contact Review */}
                  <div className="bg-slate-50/50 border border-slate-150 rounded-2xl p-5 col-span-full space-y-3">
                    <h4 className="text-[12px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-200 pb-1.5">
                      Application & Contact
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-400">Application URL</span>
                        <span className="text-slate-800 font-bold truncate max-w-[200px]" title={appUrl}>{appUrl || "---"}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-400">Company Website</span>
                        <span className="text-slate-800 font-bold truncate max-w-[200px]" title={compWebsite}>{compWebsite || "---"}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-400">HR / Contact Person</span>
                        <span className="text-slate-800 font-bold">{hrName || "---"}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-400">HR Email</span>
                        <span className="text-slate-800 font-bold">{hrEmail || "---"}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-400">HR Phone</span>
                        <span className="text-slate-800 font-bold">{hrPhone ? `+91 ${hrPhone}` : "---"}</span>
                      </div>
                      <div className="flex justify-between border-b border-slate-100 pb-1">
                        <span className="text-slate-400">Additional Contact</span>
                        <span className="text-slate-800 font-bold">{addContact || "---"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Attachments Review */}
                  <div className="bg-slate-50/50 border border-slate-150 rounded-2xl p-5 col-span-full space-y-3">
                    <h4 className="text-[12px] font-extrabold text-[#613AF5] uppercase tracking-wider border-b border-slate-200 pb-1.5">
                      Attachments
                    </h4>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">Uploaded File</span>
                      {uploadedFile ? (
                        <span className="text-slate-800 font-bold flex items-center gap-1">
                          <FileText className="h-3.5 w-3.5 text-slate-400" />
                          {uploadedFile}
                        </span>
                      ) : (
                        <span className="text-slate-400 font-bold">No file uploaded</span>
                      )}
                    </div>
                  </div>

                </div>

                <div className="flex justify-end gap-3 pt-5 border-t border-slate-100 mt-6">
                  <button
                    type="button"
                    onClick={() => { setErrors({}); setFormStep(3); }}
                    className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-55 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95 flex items-center justify-center"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSubmitInternship("Closed")}
                    className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-55 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95 flex items-center justify-center"
                  >
                    Save as Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSubmitInternship("Active")}
                    className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer"
                  >
                    Publish Opportunity
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
