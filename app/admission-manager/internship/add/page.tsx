"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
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
  Link as LinkIcon
} from "lucide-react";

import { supabase } from "@/lib/supabaseClient";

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

export default function AddInternshipOpportunityPage() {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);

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

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Submit drive
  const handleSubmitInternship = async (status: "Active" | "Upcoming" | "Closed") => {
    if (!companyName.trim() || !internshipRole.trim() || !location.trim() || !appDeadline) {
      alert("Please fill in all the required fields marked with *");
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

    // Pick a logo bg color randomly or based on name
    const colors = [
      "bg-red-50 text-red-655 border border-red-100/60 font-black",
      "bg-emerald-50 text-emerald-655 border border-emerald-100/60 font-black",
      "bg-blue-50 text-blue-700 border border-blue-100/60 font-black",
      "bg-amber-50 text-amber-655 border border-amber-100/60 font-black",
      "bg-slate-50 text-slate-800 border border-slate-200/60 font-black",
      "bg-purple-50 text-purple-655 border border-purple-100/60 font-black",
      "bg-indigo-50 text-indigo-655 border border-indigo-100/60 font-black",
      "bg-sky-50 text-sky-600 border border-sky-100/60 font-black"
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
          stipend: stipend ? `₹ ${stipend} / month` : "₹ 0 (Unpaid)",
          duration: duration !== "Select duration" ? duration : "3 Months",
          last_date_apply: formattedDeadline,
          days_left: daysLeft,
          eligible_students: 120,
          applications: 0,
          status
        });

      if (error) throw error;
      router.push("/admission-manager/internship");
    } catch (err: any) {
      alert(`Error creating internship: ${err.message}`);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setUploadedFile(e.dataTransfer.files[0].name);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setUploadedFile(e.target.files[0].name);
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
    <div className="flex-1 flex flex-col bg-[#f8fafc] px-6 py-4 overflow-y-auto select-none font-sans min-h-0 text-left">
      
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-slate-400 mb-2">
        <span className="hover:text-slate-600 cursor-pointer" onClick={() => router.push("/admission-manager/internship")}>
          Internship
        </span>
        <ChevronRight className="h-3 w-3" />
        <span className="text-[#1e0ebd]">Add Internship Opportunity</span>
      </div>

      {/* Header section */}
      <div className="flex-shrink-0 flex items-center gap-3.5 mb-5">
        <button
          onClick={() => router.push("/admission-manager/internship")}
          className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-55 cursor-pointer shadow-3xs"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-[20px] font-bold text-slate-900 tracking-tight leading-none">Add Internship Opportunity</h2>
            <div className="bg-indigo-50 text-indigo-700 p-1.5 rounded-md flex items-center justify-center">
              <Briefcase className="h-4 w-4" />
            </div>
          </div>
          <p className="text-[11.5px] text-slate-500 mt-1.5 font-medium">
            Create a new internship opportunity for students.
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 items-stretch">
        
        {/* Left Form Column */}
        <div className="lg:col-span-4 space-y-5">
          
          {/* Company & Opportunity Details */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-3xs space-y-4">
            <h3 className="text-xs font-black text-indigo-950 border-b border-slate-100 pb-2.5">
              Company & Opportunity Details
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Company Name *
                </label>
                <input
                  type="text"
                  placeholder="Enter company name"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 bg-slate-50/20 focus:bg-white transition-all"
                />
              </div>
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Department / Domain *
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 bg-slate-50/20 cursor-pointer text-slate-600"
                >
                  <option value="Select eligible department / domain">Select eligible department / domain</option>
                  <option value="Software Development">Software Development</option>
                  <option value="AI / Machine Learning">AI / Machine Learning</option>
                  <option value="Product Management">Product Management</option>
                  <option value="Data Analytics">Data Analytics</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Business Development">Business Development</option>
                </select>
              </div>
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Mode *
                </label>
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 bg-slate-50/20 cursor-pointer text-slate-600"
                >
                  <option value="Select mode">Select mode</option>
                  <option value="On-site">On-site</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Remote">Remote</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Internship Role / Title *
                </label>
                <input
                  type="text"
                  placeholder="Enter internship role / title"
                  value={internshipRole}
                  onChange={(e) => setInternshipRole(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 bg-slate-50/20 focus:bg-white transition-all"
                />
              </div>
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Location *
                </label>
                <input
                  type="text"
                  placeholder="Enter location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 bg-slate-50/20 focus:bg-white transition-all"
                />
              </div>
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Start Date *
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 bg-slate-50/20 cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Internship Type
                </label>
                <select
                  value={internshipType}
                  onChange={(e) => setInternshipType(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 bg-slate-50/20 cursor-pointer text-slate-600"
                >
                  <option value="Select internship type">Select internship type</option>
                  <option value="Paid">Paid</option>
                  <option value="Unpaid">Unpaid</option>
                </select>
              </div>
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Duration *
                </label>
                <select
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 bg-slate-50/20 cursor-pointer text-slate-600"
                >
                  <option value="Select duration">Select duration</option>
                  <option value="1 Month">1 Month</option>
                  <option value="2 Months">2 Months</option>
                  <option value="3 Months">3 Months</option>
                  <option value="6 Months">6 Months</option>
                </select>
              </div>
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  End Date *
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 bg-slate-50/20 cursor-pointer"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Stipend (Monthly)
                </label>
                <div className="flex gap-2">
                  <div className="relative flex items-center flex-1">
                    <span className="absolute left-3 text-[10px] font-black text-slate-400">₹</span>
                    <input
                      type="number"
                      placeholder="Enter stipend amount"
                      value={stipend}
                      onChange={(e) => setStipend(e.target.value)}
                      disabled={internshipType === "Unpaid"}
                      className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 pl-7 outline-none focus:border-indigo-500 bg-slate-50/20 focus:bg-white transition-all disabled:opacity-50"
                    />
                  </div>
                  <select
                    value={stipendPeriod}
                    onChange={(e) => setStipendPeriod(e.target.value)}
                    className="text-xs font-semibold border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 bg-slate-50/20 cursor-pointer text-slate-650"
                  >
                    <option value="Per Month">Per Month</option>
                    <option value="One-time">One-time</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Number of Openings
                </label>
                <input
                  type="number"
                  placeholder="Enter number of openings"
                  value={openings}
                  onChange={(e) => setOpenings(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 bg-slate-50/20"
                />
              </div>
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Application Deadline *
                </label>
                <input
                  type="date"
                  value={appDeadline}
                  onChange={(e) => setAppDeadline(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 bg-slate-50/20 cursor-pointer"
                />
              </div>
            </div>

          </div>

          {/* Job Description & Responsibilities */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-3xs space-y-4">
            <h3 className="text-xs font-black text-indigo-950 border-b border-slate-100 pb-2.5">
              Job Description & Responsibilities *
            </h3>
            
            <div>
              <div className="border border-slate-200 rounded-t-lg bg-slate-50 p-2 flex items-center gap-3.5 text-slate-400 text-xs font-bold select-none border-b-none">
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
                onChange={(e) => setJobDesc(e.target.value.substring(0, 5000))}
                className="w-full text-xs font-semibold border-x border-b border-slate-200 rounded-b-lg p-3 outline-none focus:border-indigo-500 bg-white"
              />
              <span className="text-[9px] font-bold text-slate-400 text-right block mt-1">
                {jobDesc.length} / 5000
              </span>
            </div>
          </div>

          {/* Eligibility Criteria */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-3xs space-y-4">
            <h3 className="text-xs font-black text-indigo-950 border-b border-slate-100 pb-2.5">
              Eligibility Criteria *
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Eligible Courses
                </label>
                <select
                  value={eligibleCourses}
                  onChange={(e) => setEligibleCourses(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 bg-slate-50/20 cursor-pointer text-slate-655"
                >
                  <option value="Select eligible courses">Select eligible courses</option>
                  <option value="B.Tech Computer Science">B.Tech Computer Science</option>
                  <option value="B.Sc Data Science">B.Sc Data Science</option>
                  <option value="BCA">BCA</option>
                  <option value="MCA">MCA</option>
                </select>
              </div>
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Year / Semester
                </label>
                <select
                  value={yearSemester}
                  onChange={(e) => setYearSemester(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 bg-slate-50/20 cursor-pointer text-slate-655"
                >
                  <option value="Select year / semester">Select year / semester</option>
                  <option value="3rd Year / 5th Sem">3rd Year / 5th Sem</option>
                  <option value="3rd Year / 6th Sem">3rd Year / 6th Sem</option>
                  <option value="4th Year / 7th Sem">4th Year / 7th Sem</option>
                  <option value="4th Year / 8th Sem">4th Year / 8th Sem</option>
                </select>
              </div>
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Minimum CGPA (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Enter minimum CGPA"
                  value={minCgpa}
                  onChange={(e) => setMinCgpa(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 bg-slate-50/20"
                />
              </div>
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Skills / Technologies (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Enter skills (e.g. Python, SQL)"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 bg-slate-50/20"
                />
                <span className="text-[9px] font-bold text-slate-400 mt-1 block">Enter skills separated by comma</span>
              </div>
            </div>
          </div>

          {/* Application & Contact Information */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-3xs space-y-4">
            <h3 className="text-xs font-black text-indigo-950 border-b border-slate-100 pb-2.5">
              Application & Contact Information (Optional)
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Application URL (Optional)
                </label>
                <input
                  type="text"
                  placeholder="https://careers.company.com/internship"
                  value={appUrl}
                  onChange={(e) => setAppUrl(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 bg-slate-50/20 focus:bg-white transition-all"
                />
              </div>
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Company Website (Optional)
                </label>
                <input
                  type="text"
                  placeholder="https://www.company.com"
                  value={compWebsite}
                  onChange={(e) => setCompWebsite(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 bg-slate-50/20 focus:bg-white transition-all"
                />
              </div>
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  HR / Contact Person (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Enter contact person name"
                  value={hrName}
                  onChange={(e) => setHrName(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 bg-slate-50/20 focus:bg-white transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  HR Email (Optional)
                </label>
                <input
                  type="email"
                  placeholder="Enter email address"
                  value={hrEmail}
                  onChange={(e) => setHrEmail(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 bg-slate-50/20 focus:bg-white transition-all"
                />
              </div>
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  HR Phone (Optional)
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-[10px] font-black text-slate-500 flex items-center gap-0.5 select-none">
                    🇮🇳 +91
                  </span>
                  <input
                    type="text"
                    placeholder="Enter phone number"
                    value={hrPhone}
                    onChange={(e) => setHrPhone(e.target.value)}
                    className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 pl-14 outline-none focus:border-indigo-500 bg-slate-50/20 focus:bg-white transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="text-[9.5px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Additional Contact (Optional)
                </label>
                <input
                  type="text"
                  placeholder="Enter any additional contact"
                  value={addContact}
                  onChange={(e) => setAddContact(e.target.value)}
                  className="w-full text-xs font-semibold border border-slate-200 rounded-lg p-2.5 outline-none focus:border-indigo-500 bg-slate-50/20 focus:bg-white transition-all"
                />
              </div>
            </div>

          </div>

          {/* Attachments */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-3xs space-y-4">
            <h3 className="text-xs font-black text-indigo-950 border-b border-slate-100 pb-2.5">
              Attachments (Optional)
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className="md:col-span-3 border-2 border-dashed border-slate-200 hover:border-[#1e0ebd]/50 rounded-xl p-6 bg-slate-50/30 flex flex-col items-center justify-center text-center cursor-pointer transition-all relative"
              >
                <input
                  type="file"
                  id="brochure-file"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <Upload className="h-7 w-7 text-slate-400 mb-2" />
                <span className="text-[11.5px] font-bold text-[#1e0ebd] hover:text-[#12078a]">
                  Drag & drop files here or click to browse
                </span>
                <p className="text-[9px] text-slate-400 mt-1 font-semibold">
                  Supported formats: PDF, DOC, DOCX, PPT, PPTX (Max 10MB each)
                </p>
                {uploadedFile && (
                  <div className="mt-3 text-[10px] bg-indigo-50 border border-indigo-100 text-[#1e0ebd] px-3 py-1 rounded-md font-bold flex items-center gap-1 leading-none">
                    <FileText className="h-3 w-3" />
                    <span>Selected: {uploadedFile}</span>
                  </div>
                )}
              </div>

              <div className="md:col-span-2 space-y-2 text-[10.5px] leading-relaxed">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                  Attachment Guidelines
                </span>
                <div className="flex gap-1.5 items-start">
                  <span className="text-emerald-500 font-extrabold">✓</span>
                  <p className="text-slate-455 font-bold">Upload internship brochure, JD or any other relevant document.</p>
                </div>
                <div className="flex gap-1.5 items-start">
                  <span className="text-emerald-500 font-extrabold">✓</span>
                  <p className="text-slate-455 font-bold">Max file size: 10MB per file.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3.5 pt-3">
            <button
              onClick={() => router.push("/admission-manager/internship")}
              className="px-5 py-2.5 border border-slate-200 hover:bg-slate-55 text-slate-500 text-xs font-bold rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={() => handleSubmitInternship("Closed")}
              className="px-5 py-2.5 border border-slate-200 hover:bg-slate-55 text-slate-700 text-xs font-bold rounded-lg cursor-pointer"
            >
              Save as Draft
            </button>
            <button
              onClick={() => handleSubmitInternship("Active")}
              className="px-5 py-2.5 bg-[#1e0ebd] hover:bg-[#150a8a] text-white text-xs font-bold rounded-lg cursor-pointer shadow-3xs"
            >
              Publish Opportunity
            </button>
          </div>

        </div>

        {/* Right Sidebar Columns */}
        <div className="lg:col-span-1 flex flex-col gap-4 h-full">
          
          {/* Opportunity Preview */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-3xs text-left">
            <div className="flex items-center gap-2 text-indigo-950 font-black text-xs uppercase border-b border-slate-100 pb-2.5 mb-4">
              <Briefcase className="h-4 w-4 text-[#1e0ebd]" />
              <span>Opportunity Preview</span>
            </div>
            
            {/* Center icon */}
            <div className="flex justify-center mb-5">
              <div className="h-12 w-12 rounded-full bg-indigo-50 flex items-center justify-center text-[#1e0ebd]">
                <Briefcase className="h-5 w-5" />
              </div>
            </div>

            {/* Fields list */}
            <div className="space-y-3.5 text-[11px] font-semibold text-slate-600">
              {[
                { label: "Company Name", value: companyName.trim() || "---" },
                { label: "Internship Role", value: internshipRole.trim() || "---" },
                { label: "Department", value: department !== "Select eligible department / domain" ? department : "---" },
                { label: "Mode", value: mode !== "Select mode" ? mode : "---" },
                { label: "Stipend", value: stipend ? `₹ ${stipend} (${stipendPeriod})` : (internshipType === "Unpaid" ? "Unpaid" : "---") },
                { label: "Duration", value: duration !== "Select duration" ? duration : "---" },
                { label: "Eligible Courses", value: eligibleCourses !== "Select eligible courses" ? eligibleCourses : "---" },
                { label: "Eligible Batches", value: yearSemester !== "Select year / semester" ? yearSemester : "---" },
                { label: "Location", value: location.trim() || "---" },
                { label: "Start Date", value: startDate ? (() => {
                  try {
                    const d = new Date(startDate);
                    return isNaN(d.getTime()) ? startDate : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
                  } catch (e) {
                    return startDate;
                  }
                })() : "---" },
                { label: "End Date", value: endDate ? (() => {
                  try {
                    const d = new Date(endDate);
                    return isNaN(d.getTime()) ? endDate : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
                  } catch (e) {
                    return endDate;
                  }
                })() : "---" },
                { label: "Deadline", value: appDeadline ? (() => {
                  try {
                    const d = new Date(appDeadline);
                    return isNaN(d.getTime()) ? appDeadline : d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
                  } catch (e) {
                    return appDeadline;
                  }
                })() : "---" }
              ].map((field, idx) => (
                <div key={idx} className="flex justify-between items-center border-b border-dashed border-slate-100 pb-1.5 last:border-0 last:pb-0">
                  <span className="text-slate-400 font-bold">{field.label}:</span>
                  <span className="text-slate-700 font-bold text-right ml-2">{field.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tips for Better Reach */}
          <div className="bg-white border border-slate-200/90 rounded-xl p-4 shadow-3xs text-left space-y-3 flex-1 flex flex-col">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block border-b border-slate-100 pb-1.5">
              Tips for Better Reach
            </span>
            <div className="space-y-7 flex-1">
              {[
                {
                  title: "Add complete details",
                  desc: "Provide clear role, duration, stipend and eligibility."
                },
                {
                  title: "Add application URL",
                  desc: "Students can apply directly through the link."
                },
                {
                  title: "Upload internship brochure",
                  desc: "Help students understand the opportunity better."
                },
                {
                  title: "Set early deadline",
                  desc: "Receive more relevant applications on time."
                }
              ].map((tip, idx) => (
                <div key={idx} className="flex gap-2.5 items-start">
                  <div className="h-1.5 w-1.5 rounded-full bg-[#1e0ebd] mt-1.5 flex-shrink-0"></div>
                  <div className="leading-tight">
                    <h5 className="text-[11px] font-black text-slate-800">{tip.title}</h5>
                    <p className="text-[9.5px] text-slate-455 font-bold mt-0.5 leading-normal">{tip.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
