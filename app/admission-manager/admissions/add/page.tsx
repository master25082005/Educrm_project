"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronRight,
  Phone,
  Clock,
  ClipboardList,
  Check,
  HelpCircle,
  ExternalLink,
  Eye,
  EyeOff,
  Upload,
} from "lucide-react";

interface Student {
  id: number;
  name: string;
  username: string;
  course: string;
  batch: string;
  status: "Active" | "Inactive";
  phone: string;
  avatarUrl: string;
}

interface Toast {
  id: number;
  message: string;
  type: "success" | "info" | "warning";
}

const avatarsSeed = [
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&h=100&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&h=100&q=80",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=100&h=100&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&h=100&q=80",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100&q=80",
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=100&h=100&q=80",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&h=100&q=80",
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=100&h=100&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=100&h=100&q=80",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=100&h=100&q=80",
];

import { supabase } from "@/lib/supabaseClient";
import { createClient } from "@supabase/supabase-js";

export default function AddAdmissionPage() {
  const router = useRouter();
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Dynamic Portfolio States
  const [coursesList, setCoursesList] = useState<string[]>([
    "Python Full Stack", "Java Full Stack", "Data Science", "UI/UX Design", "Digital Marketing", "Cybersecurity"
  ]);
  const [batchesList, setBatchesList] = useState<string[]>([
    "Evening E2", "Morning M1", "Afternoon A1", "Weekend W1"
  ]);

  // Form State
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneCode, setPhoneCode] = useState("+91");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [altPhoneCode, setAltPhoneCode] = useState("+91");
  const [altPhoneNumber, setAltPhoneNumber] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [state, setState] = useState("");
  const [country, setCountry] = useState("");
  const [address, setAddress] = useState("");

  const [course, setCourse] = useState("Python Full Stack");
  const [batch, setBatch] = useState("Evening E2");
  const [trainersList, setTrainersList] = useState<string[]>([
    "Priya Mehta", "Kavita Joshi", "Ronish Trainer", "Donia Patel", "Anjali Verma", "Rahul Verma"
  ]);
  const [assignedTrainer, setAssignedTrainer] = useState("Priya Mehta");

  useEffect(() => {
    const fetchSettingsAndTrainers = async () => {
      try {
        // Fetch courses and batches settings
        const { data, error } = await supabase
          .from("admission_settings")
          .select("courses, batches")
          .eq("id", 1)
          .maybeSingle();
        if (data) {
          if (data.courses) {
            let parsedCourses = [] as any[];
            if (data.courses.trim().startsWith("[")) {
              try {
                parsedCourses = JSON.parse(data.courses);
              } catch (e) {
                console.error("Error parsing courses JSON in AddAdmissionPage:", e);
              }
            }
            const coursesNames = parsedCourses.length > 0
              ? parsedCourses.map((c: any) => c.name)
              : data.courses.split(",").map((s: string) => s.trim());
            setCoursesList(coursesNames);
            if (coursesNames.length > 0) {
              setCourse(coursesNames[0]);
            }
          }
          if (data.batches) {
            let parsedBatches = [] as any[];
            if (data.batches.trim().startsWith("[")) {
              try {
                parsedBatches = JSON.parse(data.batches);
              } catch (e) {
                console.error("Error parsing batches JSON in AddAdmissionPage:", e);
              }
            }
            const batchesNames = parsedBatches.length > 0
              ? parsedBatches.map((b: any) => b.name)
              : data.batches.split(",").map((s: string) => s.trim());
            setBatchesList(batchesNames);
            if (batchesNames.length > 0) {
              setBatch(batchesNames[0]);
            }
          }
        }

        // Fetch active trainers from public.users table
        const { data: usersData } = await supabase
          .from("users")
          .select("name, role")
          .or("role.ilike.%trainer%,role.ilike.%faculty%");
        if (usersData && usersData.length > 0) {
          const names = usersData.map((u: any) => u.name).filter(Boolean);
          if (names.length > 0) {
            setTrainersList((prev) => Array.from(new Set([...names, ...prev])));
            setAssignedTrainer(names[0]);
          }
        }
      } catch (err) {
        console.error("Error loading courses/batches/trainers:", err);
      }
    };
    fetchSettingsAndTrainers();
  }, []);
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");
  const [studentId, setStudentId] = useState("");
  const [feesProgress, setFeesProgress] = useState("Fully Paid ($3,500)");

  const [referralSource, setReferralSource] = useState("Website");
  const [contactTime, setContactTime] = useState("Anytime");
  const [followUpDate, setFollowUpDate] = useState("");
  const [notes, setNotes] = useState("");

  // New Profile Image & Password States
  const [avatarUrl, setAvatarUrl] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    // Generate an automatic student ID placeholder
    setStudentId(`ENR-2026-${Math.floor(1000 + Math.random() * 9000)}`);
  }, []);

  const addToast = (message: string, type: "success" | "info" | "warning" = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        addToast("Image size must be less than 5MB.", "warning");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarUrl(reader.result as string);
        addToast("Profile picture uploaded successfully!", "success");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveAdmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName) {
      addToast("Full Name is required.", "warning");
      return;
    }
    if (!phoneNumber) {
      addToast("Phone Number is required.", "warning");
      return;
    }
    if (password && password.length < 8) {
      addToast("Password must be at least 8 characters long.", "warning");
      return;
    }
    if (password !== confirmPassword) {
      addToast("Passwords do not match.", "warning");
      return;
    }

    const finalAvatar = avatarUrl || avatarsSeed[Math.floor(Math.random() * avatarsSeed.length)];
    
    try {
      // 1. Initialize temporary Supabase client with persistSession: false to avoid signing out the manager
      const tempClient = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL || "",
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
        {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false
          }
        }
      );

      // 2. Register the student in Supabase Auth
      let authUserId = `USR-STUDENT-${Math.floor(1000 + Math.random() * 9000)}`;
      if (email && password) {
        try {
          const { data: authData, error: authError } = await tempClient.auth.signUp({
            email: email,
            password: password,
            options: {
              data: {
                name: fullName,
                phone: `${phoneCode} ${phoneNumber}`,
                role: "Student"
              }
            }
          });

          if (authError) {
            console.warn("Supabase Auth sign-up failed for student:", authError.message);
          } else if (authData.user) {
            authUserId = authData.user.id;
          }
        } catch (authExc) {
          console.warn("Auth signup exception:", authExc);
        }
      }

      // 3. Sync to public.users table
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        const currentUserId = authUser?.id || "USR-AM-01";

        await supabase.from("users").insert([{
          id: authUserId,
          name: fullName,
          email: email,
          phone: `${phoneCode} ${phoneNumber}`,
          role: "Student",
          status: status,
          last_login: "Never",
          created_by_id: currentUserId,
          reporting_to_id: currentUserId,
          date_of_joining: new Date().toISOString().split("T")[0]
        }]);
      } catch (dbUserErr) {
        console.warn("Failed to sync student to users table:", dbUserErr);
      }

      // 4. Enroll in public.students table (using studentId as the unique username)
      const avatarWithPwd = password ? `PWD:${password}` : finalAvatar;
      const { error } = await supabase.from("students").insert({
        name: fullName,
        username: studentId,
        course: course,
        batch: batch,
        status: status,
        phone: `${phoneCode} ${phoneNumber}`,
        avatar_url: avatarWithPwd,
        email: email,
        dob: dob,
        gender: gender,
        city: city,
        pincode: pincode,
        state: state,
        country: country,
        address: address,
        fees_progress: feesProgress,
        referral_source: referralSource,
        contact_time: contactTime,
        admission_date: new Date().toLocaleDateString("en-GB"),
        notes: notes,
      });

      if (error) throw error;

      addToast("Student enrolled successfully! Redirecting...", "success");
      setTimeout(() => {
        router.push("/admission-manager/admissions");
      }, 1500);
    } catch (err: any) {
      addToast(`Error enrolling student: ${err.message}`, "warning");
    }
  };

  // Preview helper values
  const previewName = fullName || "Student Name";
  const previewEmail = email || "student@gmail.com";
  const previewPhone = phoneNumber ? `${phoneCode} ${phoneNumber}` : "Not Entered";
  const previewLetter = fullName ? fullName.charAt(0).toUpperCase() : "S";

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden font-sans">
      {/* Toast Alert Popups */}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-md text-white font-medium border text-[13px] animate-slide-in ${
              toast.type === "success"
                ? "bg-emerald-600 border-emerald-500"
                : toast.type === "warning"
                ? "bg-rose-500 border-rose-400"
                : "bg-blue-600 border-blue-500"
            }`}
          >
            {toast.type === "success" && <Check className="w-4 h-4 flex-shrink-0" />}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      {/* TOP HEADER / ACTION BAR */}
      <header className="px-6 py-4 bg-white border-b border-slate-100 flex items-center justify-between flex-shrink-0 z-35">
        <div className="flex items-center gap-4">
          <Link
            href="/admission-manager/admissions"
            className="p-2 border border-slate-200 hover:bg-slate-50 rounded-lg text-slate-500 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">
              <span>Admissions</span>
              <ChevronRight className="w-3 h-3" />
              <span>Add Admission</span>
            </div>
            <h1 className="text-[17px] font-extrabold text-slate-800 leading-none mt-1">
              Add New Admission
            </h1>
            <p className="text-[9.5px] text-slate-400 font-bold mt-1">
              Create a premium workspace for new student admission profile.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admission-manager/admissions"
            className="px-4 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-[11px] font-extrabold shadow-sm transition-colors cursor-pointer"
          >
            Cancel
          </Link>
          <button
            onClick={handleSaveAdmission}
            className="px-4 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-[11px] font-extrabold shadow-sm hover:shadow-md transition-all cursor-pointer"
          >
            Save Admission
          </button>
        </div>
      </header>

      {/* THREE-COLUMN GRID BODY */}
      <div className="flex-1 overflow-y-auto px-6 py-5 grid grid-cols-1 lg:grid-cols-10 gap-5">
        {/* Form Container (7/10 width) */}
        <form onSubmit={handleSaveAdmission} className="lg:col-span-7 space-y-5 bg-white border border-slate-100/80 rounded-2xl p-5 shadow-sm text-[11.5px] font-bold text-slate-500 h-fit">
          
          {/* SECTION 1: PERSONAL INFORMATION */}
          <div className="space-y-4">
            <h3 className="text-violet-600 text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <span>1. Personal Information</span>
            </h3>

            {/* PROFILE IMAGE UPLOAD */}
            <div className="flex items-center gap-4 bg-slate-50/50 p-3 rounded-xl border border-slate-100 mb-4">
              <div className="relative w-16 h-16 rounded-full overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0 cursor-pointer group">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Uploaded Avatar" className="w-full h-full object-cover" />
                ) : (
                  <Upload className="w-5 h-5 text-slate-400" />
                )}
                <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[9px] font-bold">
                  Upload
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>
              <div className="leading-tight">
                <p className="text-slate-800 font-extrabold text-[12px]">Profile Picture</p>
                <p className="text-slate-400 font-semibold text-[10px] mt-0.5">PNG, JPG up to 5MB. Click to upload.</p>
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setAvatarUrl("");
                      addToast("Profile picture removed.", "info");
                    }}
                    className="text-rose-500 font-bold text-[9px] hover:underline mt-1 block"
                  >
                    Remove Photo
                  </button>
                )}
              </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block">Full Name <span className="text-rose-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="Enter full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-700"
                />
              </div>

              <div className="space-y-1">
                <label className="block">Email Address</label>
                <input
                  type="email"
                  placeholder="Enter email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block">Phone Number <span className="text-rose-500">*</span></label>
                <div className="flex gap-2">
                  <select
                    value={phoneCode}
                    onChange={(e) => setPhoneCode(e.target.value)}
                    className="w-20 bg-white border border-slate-200 rounded-lg px-1.5 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-700 text-center text-[11px]"
                  >
                    <option value="+91">+91</option>
                    <option value="+1">+1</option>
                    <option value="+44">+44</option>
                    <option value="+971">+971</option>
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="98765 43210"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ""))}
                    className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-700"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block">Alternate Number</label>
                <div className="flex gap-2">
                  <select
                    value={altPhoneCode}
                    onChange={(e) => setAltPhoneCode(e.target.value)}
                    className="w-20 bg-white border border-slate-200 rounded-lg px-1.5 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-700 text-center text-[11px]"
                  >
                    <option value="+91">+91</option>
                    <option value="+1">+1</option>
                    <option value="+44">+44</option>
                    <option value="+971">+971</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Alternate number"
                    value={altPhoneNumber}
                    onChange={(e) => setAltPhoneNumber(e.target.value.replace(/\D/g, ""))}
                    className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-700"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="block">Date of Birth</label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-violet-500 font-semibold text-slate-700"
                />
              </div>

              <div className="space-y-1">
                <label className="block">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-700 text-[11px]"
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block">City</label>
                <input
                  type="text"
                  placeholder="Enter city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-700"
                />
              </div>

              <div className="space-y-1">
                <label className="block">Pincode</label>
                <input
                  type="text"
                  placeholder="Pincode"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block">State</label>
                <input
                  type="text"
                  placeholder="State"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-700"
                />
              </div>

              <div className="space-y-1">
                <label className="block">Country</label>
                <input
                  type="text"
                  placeholder="Country"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-700"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block">Address</label>
              <textarea
                placeholder="Enter full address"
                value={address}
                rows={2}
                onChange={(e) => setAddress(e.target.value)}
                maxLength={100}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-700 resize-none"
              />
              <span className="text-[9.5px] text-slate-400 block text-right mt-0.5">{address.length}/100</span>
            </div>

            {/* CREATE PASSWORD */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1 relative">
                <label className="block">Create Password <span className="text-rose-500">*</span></label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Min. 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg pl-3 pr-10 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-700"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block">Confirm Password <span className="text-rose-500">*</span></label>
                <input
                  type="password"
                  required
                  placeholder="Confirm password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`w-full bg-white border rounded-lg px-3 py-2 focus:outline-none font-semibold text-slate-700 ${
                    confirmPassword && password !== confirmPassword ? "border-rose-400 focus:border-rose-500" : "border-slate-200 focus:border-violet-500"
                  }`}
                />
                {confirmPassword && password !== confirmPassword && (
                  <span className="text-rose-600 text-[10px] block mt-0.5 font-bold">Passwords do not match</span>
                )}
              </div>
            </div>
          </div>

          {/* SECTION 2: ADMISSION DETAILS */}
          <div className="space-y-4 pt-2">
            <h3 className="text-violet-600 text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <span>2. Admission Details</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="block">Course Enrolled In <span className="text-rose-500">*</span></label>
                <select
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-700 text-[11px]"
                >
                  {coursesList.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block">Batch Allocated <span className="text-rose-500">*</span></label>
                <select
                  value={batch}
                  onChange={(e) => setBatch(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-700 text-[11px]"
                >
                  <option value="">Select batch</option>
                  {batchesList.map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block">Assign Trainer / Faculty <span className="text-rose-500">*</span></label>
                <select
                  value={assignedTrainer}
                  onChange={(e) => setAssignedTrainer(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-700 text-[11px]"
                >
                  {trainersList.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="block">Admission Status <span className="text-rose-500">*</span></label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "Active" | "Inactive")}
                  className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-700 text-[11px]"
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>

              <div className="space-y-1 sm:col-span-1 lg:col-span-2">
                <label className="block">Fees Paid Progress</label>
                <select
                  value={feesProgress}
                  onChange={(e) => setFeesProgress(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-700 text-[11px]"
                >
                  <option value="Fully Paid ($3,500)">Fully Paid ($3,500)</option>
                  <option value="Installment 1 ($1,200)">Installment 1 ($1,200)</option>
                  <option value="Installment 2 ($1,200)">Installment 2 ($1,200)</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block">Enrollment ID</label>
                <input
                  type="text"
                  disabled
                  value={studentId}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-slate-400 font-semibold cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: ADDITIONAL INFORMATION */}
          <div className="space-y-4 pt-2">
            <h3 className="text-violet-600 text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <span>3. Additional Information</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block">Referral / How did you hear about us?</label>
                <select
                  value={referralSource}
                  onChange={(e) => setReferralSource(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-700 text-[11px]"
                >
                  <option value="Website">Website</option>
                  <option value="Counsellor">Counsellor</option>
                  <option value="Referral">Referral</option>
                  <option value="Walk-in">Walk-in</option>
                  <option value="Social Media">Social Media</option>
                  <option value="Others">Others</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block">Preferred Contact Time</label>
                <select
                  value={contactTime}
                  onChange={(e) => setContactTime(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-700 text-[11px]"
                >
                  <option value="Anytime">Anytime</option>
                  <option value="Morning (9 AM - 12 PM)">Morning (9 AM - 12 PM)</option>
                  <option value="Afternoon (12 PM - 4 PM)">Afternoon (12 PM - 4 PM)</option>
                  <option value="Evening (4 PM - 7 PM)">Evening (4 PM - 7 PM)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block">Admission Date</label>
                <input
                  type="date"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-violet-500 font-semibold text-slate-700"
                />
              </div>

              <div className="space-y-1">
                <label className="block">Remarks / Notes</label>
                <textarea
                  placeholder="Enter notes..."
                  value={notes}
                  rows={2}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={200}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-700 resize-none"
                />
                <span className="text-[9.5px] text-slate-400 block text-right mt-0.5">{notes.length}/200</span>
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-400 font-semibold border-t border-slate-50 pt-2 flex items-center gap-1">
            <span className="text-rose-500">*</span>
            <span>Fields marked with * are required.</span>
          </div>

        </form>

        {/* Right Sidebar (3/10 width) */}
        <div className="lg:col-span-3 space-y-4">
          
          {/* ADMISSION PROFILE PREVIEW */}
          <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm text-[11px] font-bold text-slate-500 hover:border-violet-250 transition-colors">
            <h3 className="font-extrabold text-[12px] text-slate-800 border-b border-slate-100 pb-2 mb-3">
              ADMISSION PROFILE PREVIEW
            </h3>
            
            <div className="flex flex-col items-center py-2.5 border-b border-slate-100 mb-3">
              <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-extrabold flex items-center justify-center text-xl shadow-md shadow-violet-200 overflow-hidden">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Preview Avatar" className="w-full h-full object-cover" />
                ) : (
                  previewLetter
                )}
              </div>
              <h4 className="text-[13px] font-extrabold text-slate-800 mt-2 text-center truncate w-full">
                {previewName}
              </h4>
              <p className="text-[10px] text-slate-400 font-semibold text-center truncate w-full mt-0.5">
                {previewEmail}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center border-b border-slate-50 pb-1.5">
                <span>Phone</span>
                <span className="text-slate-800 font-extrabold">{previewPhone}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-50 pb-1.5">
                <span>Course</span>
                <span className="text-slate-800 font-extrabold">{course}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-50 pb-1.5">
                <span>Lead Source</span>
                <span className="text-slate-800 font-extrabold">{referralSource}</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-50 pb-1.5">
                <span>Status</span>
                <span className={`px-2 py-0.5 rounded-[4px] text-[8.5px] font-extrabold border ${status === "Active" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-rose-50 text-rose-700 border-rose-100"}`}>
                  {status}
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-50 pb-1.5">
                <span>Assigned Trainer</span>
                <span className="text-slate-800 font-extrabold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                  <span>{assignedTrainer}</span>
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-50 pb-1.5">
                <span>Fees Paid</span>
                <span className="text-slate-800 font-extrabold">{feesProgress}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>Batch</span>
                <span className="text-slate-800 font-extrabold">{batch || "Not Selected"}</span>
              </div>
            </div>
          </div>

          {/* QUICK TIPS */}
          <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-sm text-[11px] font-bold text-slate-500 hover:border-violet-250 transition-colors">
            <h3 className="font-extrabold text-[12px] text-slate-800 border-b border-slate-100 pb-2 mb-3">
              QUICK TIPS
            </h3>
            
            <div className="space-y-3 text-slate-500 font-semibold leading-normal">
              <div className="flex items-start gap-2">
                <div className="w-4 h-4 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Check className="w-2.5 h-2.5" />
                </div>
                <p>Verify primary contact details to ensure direct student reach.</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-4 h-4 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Check className="w-2.5 h-2.5" />
                </div>
                <p>Set a batch allocation to organize student lecture timetables.</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-4 h-4 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Check className="w-2.5 h-2.5" />
                </div>
                <p>Track fees payment progress for accurate finance logs.</p>
              </div>
              <div className="flex items-start gap-2">
                <div className="w-4 h-4 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Check className="w-2.5 h-2.5" />
                </div>
                <p>Assign to active staff members to trigger email updates.</p>
              </div>
            </div>
          </div>

          {/* HELP BANNER */}
          <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-4 shadow-sm text-[11px] font-bold text-blue-800 flex flex-col hover:bg-blue-50 transition-colors">
            <div className="flex items-center gap-2 mb-2">
              <HelpCircle className="w-4.5 h-4.5 text-blue-600" />
              <h3 className="font-extrabold text-[12px] text-slate-800">Need Help?</h3>
            </div>
            <p className="font-semibold leading-normal text-slate-500 mb-3">
              Refer to our documentation on admission workflow rules, statuses, or contact our support team.
            </p>
            <Link
              href="#"
              onClick={(e) => {
                e.preventDefault();
                addToast("Loading Admission Guide documentation...", "info");
              }}
              className="text-violet-600 font-extrabold flex items-center gap-1 hover:text-violet-700"
            >
              <span>Admission Guide</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}
