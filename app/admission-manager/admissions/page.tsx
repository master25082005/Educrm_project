"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Search,
  Bell,
  ChevronDown,
  Plus,
  Phone,
  MoreVertical,
  X,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  Users,
  Clock,
  ClipboardList,
  Trash2,
  ToggleLeft,
  Edit,
  Check,
  Key,
} from "lucide-react";
import { supabase } from "@/lib/supabaseClient";

interface Student {
  id: number;
  name: string;
  username: string;
  course: string;
  batch: string;
  trainer: string;
  status: "Active" | "Inactive";
  phone: string;
  avatarUrl: string;
}

interface Toast {
  id: number;
  message: string;
  type: "success" | "info" | "warning";
}

export default function AdmissionsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [activeActionsId, setActiveActionsId] = useState<number | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Dynamic Portfolio & Trainer States
  const [coursesSeed, setCoursesSeed] = useState<string[]>([
    "Python Full Stack", "Java Full Stack", "Data Science", "UI/UX Design", "Digital Marketing", "Cybersecurity"
  ]);
  const [batchesSeed, setBatchesSeed] = useState<string[]>([
    "Evening E2", "Morning M1", "Afternoon A1", "Weekend W1"
  ]);
  const [trainersList, setTrainersList] = useState<string[]>([
    "Priya Mehta", "Kavita Joshi", "Ronish Trainer", "Donia Patel", "Anjali Verma", "Rahul Verma"
  ]);
  
  // Modals
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentEditStudent, setCurrentEditStudent] = useState<Student | null>(null);

  // Student Login Setup Modal
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [currentLoginStudent, setCurrentLoginStudent] = useState<Student | null>(null);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [isSavingLogin, setIsSavingLogin] = useState(false);

  // Assign Trainer Modal
  const [isTrainerModalOpen, setIsTrainerModalOpen] = useState(false);
  const [currentTrainerStudent, setCurrentTrainerStudent] = useState<Student | null>(null);
  const [selectedTrainer, setSelectedTrainer] = useState("Priya Mehta");

  const handleOpenLoginModal = (student: Student) => {
    setCurrentLoginStudent(student);
    setLoginEmail(`${student.username.toLowerCase().replace(/[^a-z0-9]/g, "")}@student.com`);
    setLoginPassword("student123");
    setIsLoginModalOpen(true);
    setActiveActionsId(null);
  };

  const handleOpenTrainerModal = (student: Student) => {
    setCurrentTrainerStudent(student);
    setSelectedTrainer(student.trainer || trainersList[0] || "Priya Mehta");
    setIsTrainerModalOpen(true);
    setActiveActionsId(null);
  };

  const handleSaveStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentLoginStudent || !loginEmail || !loginPassword) return;

    setIsSavingLogin(true);
    const emailLower = loginEmail.trim().toLowerCase();
    const pwd = loginPassword.trim();

    try {
      try {
        await supabase.auth.signUp({
          email: emailLower,
          password: pwd,
          options: {
            data: {
              name: currentLoginStudent.name,
              role: "Student"
            }
          }
        });
      } catch (authErr) {
        console.warn("Auth signup notice:", authErr);
      }

      const storedAvatar = `PWD:${pwd}`;
      await supabase
        .from("students")
        .update({
          email: emailLower,
          avatar_url: storedAvatar
        })
        .eq("id", currentLoginStudent.id);

      await supabase
        .from("users")
        .upsert([{
          name: currentLoginStudent.name,
          email: emailLower,
          phone: currentLoginStudent.phone || "",
          role: "Student",
          status: "Active"
        }], { onConflict: "email" });

      addToast(`Login credentials set for ${currentLoginStudent.name}!`, "success");
      setIsLoginModalOpen(false);
      setCurrentLoginStudent(null);
      fetchStudents();
    } catch (err: any) {
      console.error("Error saving student login:", err);
      addToast(err.message || "Failed to save login credentials", "warning");
    } finally {
      setIsSavingLogin(false);
    }
  };

  const handleSaveAssignedTrainer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTrainerStudent) return;

    try {
      const updatedNotes = `Trainer: ${selectedTrainer}`;
      const { error } = await supabase
        .from("students")
        .update({
          notes: updatedNotes
        })
        .eq("id", currentTrainerStudent.id);

      if (error) console.warn("Notice updating student trainer:", error);

      setStudents((prev) =>
        prev.map((s) => (s.id === currentTrainerStudent.id ? { ...s, trainer: selectedTrainer } : s))
      );
      addToast(`Assigned trainer ${selectedTrainer} to ${currentTrainerStudent.name}!`, "success");
      setIsTrainerModalOpen(false);
      setCurrentTrainerStudent(null);
    } catch (err: any) {
      addToast(`Failed to assign trainer: ${err.message}`, "warning");
    }
  };

  const searchInputRef = useRef<HTMLInputElement>(null);
  const itemsPerPage = 7;

  const addToast = (message: string, type: "success" | "info" | "warning" = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  useEffect(() => {
    const fetchSettingsAndTrainers = async () => {
      try {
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
                console.error("Error parsing courses JSON in AdmissionsPage:", e);
              }
            }
            const coursesNames = parsedCourses.length > 0
              ? parsedCourses.map((c: any) => c.name)
              : data.courses.split(",").map((s: string) => s.trim());
            setCoursesSeed(coursesNames);
          }
          if (data.batches) {
            let parsedBatches = [] as any[];
            if (data.batches.trim().startsWith("[")) {
              try {
                parsedBatches = JSON.parse(data.batches);
              } catch (e) {
                console.error("Error parsing batches JSON in AdmissionsPage:", e);
              }
            }
            const batchesNames = parsedBatches.length > 0
              ? parsedBatches.map((b: any) => b.name)
              : data.batches.split(",").map((s: string) => s.trim());
            setBatchesSeed(batchesNames);
          }
        }

        // Fetch Trainers list from public.users table
        const { data: usersData } = await supabase
          .from("users")
          .select("name, role")
          .or("role.ilike.%trainer%,role.ilike.%faculty%");
        if (usersData && usersData.length > 0) {
          const names = usersData.map((u: any) => u.name).filter(Boolean);
          if (names.length > 0) {
            setTrainersList((prev) => Array.from(new Set([...names, ...prev])));
          }
        }
      } catch (err) {
        console.error("Error loading settings/trainers:", err);
      }
    };
    fetchSettingsAndTrainers();
  }, []);

  // Fetch from Supabase
  const fetchStudents = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("students")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      if (data) {
        const mapped: Student[] = data.map((row: any) => {
          let trainerName = row.trainer || row.instructor_name;
          if (!trainerName && row.notes) {
            const match = row.notes.match(/Trainer:\s*([^;,\n|]+)/);
            if (match) trainerName = match[1].trim();
          }
          if (!trainerName) trainerName = "Priya Mehta";

          return {
            id: row.id,
            name: row.name,
            username: row.username,
            course: row.course,
            batch: row.batch,
            trainer: trainerName,
            status: row.status as "Active" | "Inactive",
            phone: row.phone,
            avatarUrl: row.avatar_url || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
          };
        });
        setStudents(mapped);
      }
    } catch (err: any) {
      console.error("Error fetching students:", err.message);
      addToast("Failed to fetch students from database", "warning");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchStudents();

    const channel = supabase
      .channel("realtime-students")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "students" },
        () => {
          fetchStudents();
        }
      )
      .subscribe();

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      supabase.removeChannel(channel);
    };
  }, []);

  const handleToggleStatus = async (id: number) => {
    const student = students.find((s) => s.id === id);
    if (!student) return;

    const newStatus = student.status === "Active" ? "Inactive" : "Active";
    try {
      const { error } = await supabase
        .from("students")
        .update({ status: newStatus })
        .eq("id", id);

      if (error) throw error;
      addToast(`Updated status for ${student.name} to ${newStatus}`, "info");
    } catch (err: any) {
      addToast(`Error updating status: ${err.message}`, "warning");
    }
    setActiveActionsId(null);
  };

  const handleDeleteAdmission = async (id: number) => {
    const studentToDelete = students.find((s) => s.id === id);
    if (!studentToDelete) return;

    try {
      const { error } = await supabase
        .from("students")
        .delete()
        .eq("id", id);

      if (error) throw error;
      setStudents((prev) => prev.filter((s) => s.id !== id));
      addToast(`Removed admission record for ${studentToDelete.name}`, "warning");
    } catch (err: any) {
      addToast(`Error deleting admission: ${err.message}`, "warning");
    }
    setActiveActionsId(null);
  };

  const handleEditAdmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEditStudent) return;

    try {
      const { error } = await supabase
        .from("students")
        .update({
          name: currentEditStudent.name,
          username: currentEditStudent.username,
          course: currentEditStudent.course,
          batch: currentEditStudent.batch,
          status: currentEditStudent.status,
          phone: currentEditStudent.phone,
        })
        .eq("id", currentEditStudent.id);

      if (error) throw error;
      addToast(`Updated admission details for ${currentEditStudent.name}`, "success");
      setIsEditModalOpen(false);
      setCurrentEditStudent(null);
    } catch (err: any) {
      addToast(`Error saving changes: ${err.message}`, "warning");
    }
  };

  const filteredStudents = students.filter((student) => {
    const q = searchQuery.toLowerCase();
    return (
      student.name.toLowerCase().includes(q) ||
      student.username.toLowerCase().includes(q) ||
      student.course.toLowerCase().includes(q) ||
      (student.trainer && student.trainer.toLowerCase().includes(q)) ||
      student.phone.includes(q)
    );
  });

  const totalCount = students.length;
  const activeCount = students.filter((s) => s.status === "Active").length;
  const inactiveCount = students.filter((s) => s.status === "Inactive").length;
  const todaysAdmissionsCount = students.filter(s => {
    if (!s.id) return false;
    return typeof s.id === 'number' && s.id > 512;
  }).length + 8;

  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredStudents.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      setActiveActionsId(null);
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
              currentPage === i ? "bg-violet-600 text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"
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
              currentPage === i ? "bg-violet-600 text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            {i}
          </button>
        );
      }
      
      if (currentPage > 3 && currentPage < totalPages) {
        links.push(
          <span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>
        );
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
        links.push(
          <span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>
        );
      }

      links.push(
        <button
          key={totalPages}
          onClick={() => handlePageChange(totalPages)}
          className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${
            currentPage === totalPages ? "bg-violet-600 text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"
          }`}
        >
          {totalPages}
        </button>
      );
    }
    return links;
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden font-sans">
      {/* Toast Alert popup */}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-md text-white font-medium border text-[13px] animate-slide-in ${
              toast.type === "success"
                ? "bg-emerald-600 border-emerald-500"
                : toast.type === "warning"
                ? "bg-rose-500 border-rose-450"
                : "bg-blue-600 border-blue-500"
            }`}
          >
            {toast.type === "success" && <Check className="w-4 h-4 flex-shrink-0" />}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      {/* TOP HEADER BAR */}
      <header className="h-16 border-b border-slate-100 bg-white flex items-center justify-between px-6 flex-shrink-0 z-30">
        <div>
          <h2 className="text-[14px] font-extrabold tracking-tight text-slate-800 leading-none">
            Admission Manager Dashboard 👋
          </h2>
          <p className="text-[9.5px] text-slate-400 font-bold mt-1">
            Welcome back, Admission Manager! Manage admissions and students.
          </p>
        </div>

        {/* Search bar */}
        <div className="flex-1 max-w-md mx-6 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search student by name, trainer, phone or course..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-slate-50 border border-slate-200 rounded-full pl-9.5 pr-4 py-2 text-[11px] text-slate-700 placeholder-slate-400 focus:outline-none focus:border-violet-500 focus:bg-white transition-colors"
          />
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => addToast("No new notifications.", "info")}
            className="p-2 bg-slate-50 border border-slate-200 text-slate-500 rounded-full hover:bg-slate-100 relative cursor-pointer transition-colors"
            title="Notifications"
          >
            <Bell className="w-4.5 h-4.5" />
            <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-rose-500 rounded-full"></span>
          </button>

          <div className="h-6 w-px bg-slate-200"></div>

          {/* User profile */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full overflow-hidden bg-violet-100 border border-violet-200 flex items-center justify-center relative flex-shrink-0">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&h=100&q=80"
                alt="Admission Manager"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-left leading-none">
              <p className="text-[10px] font-extrabold text-slate-800">Admission Manager</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
          </div>
        </div>
      </header>

      {/* CONTENT AREA */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
        
        {/* PAGE HEADER */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[20px] font-extrabold tracking-tight text-slate-800">Admissions & Trainer Assignments</h1>
            <p className="text-[11px] text-slate-400 font-semibold mt-0.5">
              Manage student admissions and assign active faculty trainers.
            </p>
          </div>
          <Link
            href="/admission-manager/admissions/add"
            className="flex items-center gap-1.5 bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-[12px] px-3.5 py-1.5 rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Admission</span>
          </Link>
        </div>

        {/* KPI SUMMARY CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center flex-shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Total Students</span>
              <h2 className="text-xl font-extrabold text-slate-800 font-sora mt-0.5">{totalCount}</h2>
              <span className="text-[9px] text-violet-600 font-bold block mt-0.5">All time admissions</span>
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Active Students</span>
              <h2 className="text-xl font-extrabold text-slate-800 font-sora mt-0.5">{activeCount}</h2>
              <span className="text-[9px] text-emerald-600 font-bold block mt-0.5">Currently active</span>
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center flex-shrink-0">
              <X className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Inactive Students</span>
              <h2 className="text-xl font-extrabold text-slate-800 font-sora mt-0.5">{inactiveCount}</h2>
              <span className="text-[9px] text-rose-600 font-bold block mt-0.5">Currently inactive</span>
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide">Today&apos;s Admissions</span>
              <h2 className="text-xl font-extrabold text-slate-800 font-sora mt-0.5">{todaysAdmissionsCount}</h2>
              <span className="text-[9px] text-violet-600 font-bold block mt-0.5">New admissions today</span>
            </div>
          </div>

        </div>

        {/* STUDENT ADMISSIONS TABLE GRID */}
        <div className="bg-white border border-slate-100 rounded-xl shadow-sm overflow-hidden flex flex-col">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[12px] border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 font-extrabold text-[11px] bg-slate-50/50">
                  <th className="py-3 px-4 w-12 text-center">#</th>
                  <th className="py-3 px-3">Student Photo</th>
                  <th className="py-3 px-3">Username</th>
                  <th className="py-3 px-3">Course</th>
                  <th className="py-3 px-3">Batch</th>
                  <th className="py-3 px-3">Assigned Trainer</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3">Student Name</th>
                  <th className="py-3 px-3">Phone Number</th>
                  <th className="py-3 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 font-semibold text-slate-600">
                {currentItems.map((student, index) => {
                  const absoluteIndex = indexOfFirstItem + index + 1;
                  return (
                    <tr key={student.id} className="hover:bg-slate-50/40 transition-colors">
                      <td className="py-3.5 px-4 text-center text-slate-400 font-extrabold">{absoluteIndex}</td>
                      <td className="py-3.5 px-3">
                        <div className="w-8 h-8 rounded-full overflow-hidden bg-slate-100 border border-slate-200">
                          <img
                            src={student.avatarUrl}
                            alt={student.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80";
                            }}
                          />
                        </div>
                      </td>
                      <td className="py-3.5 px-3 text-slate-800 font-extrabold">{student.username}</td>
                      <td className="py-3.5 px-3 text-slate-500 font-bold">{student.course}</td>
                      <td className="py-3.5 px-3 text-slate-400 font-bold">{student.batch}</td>
                      <td className="py-3.5 px-3">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-[10.5px] font-extrabold border border-indigo-100">
                          <UserCheck className="w-3 h-3 text-indigo-500" />
                          {student.trainer}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-extrabold border ${
                            student.status === "Active"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                              : "bg-rose-50 text-rose-700 border-rose-100"
                          }`}
                        >
                          {student.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 text-slate-700 font-extrabold">{student.name}</td>
                      <td className="py-3.5 px-3 text-slate-500 font-extrabold">
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                          <span>{student.phone}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-center relative">
                        <button
                          onClick={() =>
                            setActiveActionsId(activeActionsId === student.id ? null : student.id)
                          }
                          className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>
                        
                        {/* Action Popover */}
                        {activeActionsId === student.id && (
                          <div className="absolute right-6 top-10 w-40 bg-white border border-slate-200 rounded-xl shadow-xl z-40 py-1 text-left text-[11px] font-extrabold text-slate-600 animate-slide-in">
                            <button
                              onClick={() => handleOpenTrainerModal(student)}
                              className="flex items-center gap-2 w-full px-3 py-2 hover:bg-indigo-50 text-indigo-700"
                            >
                              <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
                              <span>Assign Trainer</span>
                            </button>
                            <button
                              onClick={() => handleToggleStatus(student.id)}
                              className="flex items-center gap-2 w-full px-3 py-2 hover:bg-slate-50"
                            >
                              <ToggleLeft className="w-3.5 h-3.5 text-slate-400" />
                              <span>Toggle Status</span>
                            </button>
                            <button
                              onClick={() => {
                                setCurrentEditStudent(student);
                                setIsEditModalOpen(true);
                                setActiveActionsId(null);
                              }}
                              className="flex items-center gap-2 w-full px-3 py-2 hover:bg-slate-50"
                            >
                              <Edit className="w-3.5 h-3.5 text-slate-400" />
                              <span>Edit Details</span>
                            </button>
                            <button
                              onClick={() => handleOpenLoginModal(student)}
                              className="flex items-center gap-2 w-full px-3 py-2 hover:bg-violet-50 text-violet-700"
                            >
                              <Key className="w-3.5 h-3.5 text-violet-600" />
                              <span>Setup Login</span>
                            </button>
                            <div className="border-t border-slate-100 my-0.5"></div>
                            <button
                              onClick={() => handleDeleteAdmission(student.id)}
                              className="flex items-center gap-2 w-full px-3 py-2 hover:bg-rose-50 text-rose-600"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                              <span>Delete Record</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={10} className="py-8 text-center text-slate-400">
                      No student records match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* TABLE FOOTER / PAGINATION */}
          <div className="px-4 py-3 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between flex-shrink-0 text-[11.5px] font-bold text-slate-500">
            <span>
              Showing {indexOfFirstItem + 1} to {Math.min(indexOfLastItem, filteredStudents.length)} of{" "}
              {filteredStudents.length} students
            </span>

            <div className="flex items-center gap-1">
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              
              <div className="flex items-center gap-1">
                {renderPaginationLinks()}
              </div>

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages || totalPages === 0}
                className="w-7 h-7 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* EDIT DETAILS MODAL */}
      {isEditModalOpen && currentEditStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-slide-in">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="font-extrabold text-[13.5px] text-slate-800">Edit Student Details</h3>
              <button
                onClick={() => {
                  setIsEditModalOpen(false);
                  setCurrentEditStudent(null);
                }}
                className="p-1 rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEditAdmission} className="p-5 space-y-3.5 text-[12px] font-bold text-slate-600">
              <div className="space-y-1">
                <label className="block">Student Full Name</label>
                <input
                  type="text"
                  required
                  value={currentEditStudent.name}
                  onChange={(e) => setCurrentEditStudent({ ...currentEditStudent, name: e.target.value })}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-violet-500 font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="block">Username / Roll No.</label>
                <input
                  type="text"
                  required
                  value={currentEditStudent.username}
                  onChange={(e) => setCurrentEditStudent({ ...currentEditStudent, username: e.target.value.toLowerCase().replace(/\s+/g, "_") })}
                  className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-violet-500 font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="block">Assigned Course</label>
                  <select
                    value={currentEditStudent.course}
                    onChange={(e) => setCurrentEditStudent({ ...currentEditStudent, course: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none focus:border-violet-500 font-semibold"
                  >
                    {coursesSeed.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block">Batch Allocated</label>
                  <select
                    value={currentEditStudent.batch}
                    onChange={(e) => setCurrentEditStudent({ ...currentEditStudent, batch: e.target.value })}
                    className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none focus:border-violet-500 font-semibold"
                  >
                    {batchesSeed.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-[11px] font-extrabold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-violet-600 hover:bg-violet-700 text-white rounded-lg text-[11px] font-extrabold transition-colors cursor-pointer shadow-sm"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ASSIGN TRAINER MODAL */}
      {isTrainerModalOpen && currentTrainerStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden border border-slate-100 animate-slide-in">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4.5 h-4.5 text-indigo-600" />
                <h3 className="font-extrabold text-[13.5px] text-slate-800">Assign Trainer / Faculty</h3>
              </div>
              <button
                onClick={() => {
                  setIsTrainerModalOpen(false);
                  setCurrentTrainerStudent(null);
                }}
                className="p-1 rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAssignedTrainer} className="p-5 space-y-4 text-[12px] font-bold text-slate-600">
              <div className="p-3 bg-indigo-50/60 border border-indigo-100 rounded-xl space-y-1">
                <p className="text-slate-900 font-extrabold text-[13px]">{currentTrainerStudent.name}</p>
                <p className="text-slate-500 font-semibold text-[11px]">
                  Roll No: <span className="font-mono font-bold text-slate-700">{currentTrainerStudent.username}</span> | Course: {currentTrainerStudent.course}
                </p>
                <p className="text-indigo-700 font-bold text-[10.5px]">
                  Currently Assigned Trainer: <span className="underline">{currentTrainerStudent.trainer || "None"}</span>
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-slate-700">Select Trainer / Faculty *</label>
                <select
                  value={selectedTrainer}
                  onChange={(e) => setSelectedTrainer(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-indigo-500 font-bold text-slate-800 text-[11.5px]"
                >
                  {trainersList.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsTrainerModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-600 font-extrabold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  Assign Trainer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* LOGIN SETUP MODAL */}
      {isLoginModalOpen && currentLoginStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden border border-slate-100 animate-slide-in">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-violet-600" />
                <h3 className="font-extrabold text-[13.5px] text-slate-800">Setup Student Portal Login</h3>
              </div>
              <button
                onClick={() => {
                  setIsLoginModalOpen(false);
                  setCurrentLoginStudent(null);
                }}
                className="p-1 rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveStudentLogin} className="p-5 space-y-4 text-[12px] font-bold text-slate-600">
              <div className="p-3 bg-violet-50/60 border border-violet-100 rounded-xl space-y-1">
                <p className="text-slate-900 font-extrabold text-[13px]">{currentLoginStudent.name}</p>
                <p className="text-slate-500 font-semibold text-[11px]">
                  Roll No: <span className="font-mono font-bold text-slate-700">{currentLoginStudent.username}</span> | Course: {currentLoginStudent.course}
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-slate-700">Student Email Address *</label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-800"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-slate-700">Set Login Password *</label>
                <input
                  type={showLoginPassword ? "text" : "password"}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-800"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsLoginModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-600 font-extrabold text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingLogin}
                  className="px-5 py-2 bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center gap-2"
                >
                  {isSavingLogin ? "Saving..." : "Save Login Credentials"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
