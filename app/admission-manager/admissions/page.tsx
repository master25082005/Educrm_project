"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import {
  Search,
  Plus,
  Phone,
  MoreVertical,
  X,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  Users,
  ClipboardList,
  Trash2,
  ToggleLeft,
  Edit,
  Check,
  Key,
  Upload,
  Eye,
  EyeOff,
  Filter,
} from "lucide-react";
import { supabase } from "@/lib/supabaseClient";
import { cn } from "@/lib/utils/cn";
import AdmissionManagerKPICard from "@/components/admission-manager/AdmissionManagerKPICard";



// ─── Static geographic data (mirrors add/page.tsx) ────────────────────────────

const indiaStatesList = [
  "Andaman and Nicobar Islands","Andhra Pradesh","Arunachal Pradesh","Assam","Bihar",
  "Chandigarh","Chhattisgarh","Dadra and Nagar Haveli and Daman and Diu","Delhi","Goa",
  "Gujarat","Haryana","Himachal Pradesh","Jammu and Kashmir","Jharkhand","Karnataka",
  "Kerala","Ladakh","Lakshadweep","Madhya Pradesh","Maharashtra","Manipur","Meghalaya",
  "Mizoram","Nagaland","Odisha","Puducherry","Punjab","Rajasthan","Sikkim","Tamil Nadu",
  "Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal",
];

const indiaStateDistrictsMap: Record<string, string[]> = {
  "Andhra Pradesh": ["Visakhapatnam","Vijayawada","Guntur","Nellore","Kurnool","Kakinada","Tirupati","Rajamahendravaram","Kadapa","Anantapur","Eluru"],
  "Arunachal Pradesh": ["Itanagar","Naharlagun","Pasighat","Namsai","Ziro"],
  "Assam": ["Guwahati","Silchar","Dibrugarh","Jorhat","Nagaon","Tinsukia","Tezpur"],
  "Bihar": ["Patna","Gaya","Bhagalpur","Muzaffarpur","Darbhanga","Purnia","Arrah","Bihar Sharif"],
  "Chhattisgarh": ["Raipur","Bhilai","Bilaspur","Korba","Durg","Rajnandgaon","Jagdalpur"],
  "Goa": ["North Goa","South Goa"],
  "Gujarat": ["Ahmedabad","Surat","Vadodara","Rajkot","Bhavnagar","Jamnagar","Gandhinagar","Junagadh","Anand","Navsari"],
  "Haryana": ["Faridabad","Gurugram","Hisar","Rohtak","Panipat","Ambala","Karnal","Sonipat","Yamunanagar","Panchkula"],
  "Himachal Pradesh": ["Shimla","Manali","Dharamsala","Solan","Mandi","Kangra","Kullu"],
  "Jharkhand": ["Ranchi","Jamshedpur","Dhanbad","Bokaro","Deoghar","Hazaribagh","Giridih"],
  "Karnataka": ["Bengaluru","Mysuru","Mangaluru","Hubballi","Belagavi","Kalaburagi","Davangere","Ballari","Tumakuru","Shivamogga"],
  "Kerala": ["Thiruvananthapuram","Kochi","Kozhikode","Thrissur","Kollam","Kannur","Alappuzha","Palakkad","Malappuram","Kottayam"],
  "Madhya Pradesh": ["Indore","Bhopal","Jabalpur","Gwalior","Ujjain","Sagar","Dewas","Satna","Ratlam","Rewa"],
  "Maharashtra": ["Mumbai","Pune","Nagpur","Thane","Pimpri-Chinchwad","Nashik","Kalyan-Dombivli","Vasai-Virar","Aurangabad","Navi Mumbai","Solapur","Kolhapur"],
  "Manipur": ["Imphal East","Imphal West","Churachandpur","Thoubal","Kakching"],
  "Meghalaya": ["East Khasi Hills","West Khasi Hills","Ri Bhoi","East Jaintia Hills"],
  "Mizoram": ["Aizawl","Lunglei","Saiha","Champhai"],
  "Nagaland": ["Dimapur","Kohima","Mokokchung","Tuensang"],
  "Odisha": ["Bhubaneswar","Cuttack","Rourkela","Berhampur","Sambalpur","Puri","Balasore","Bhadrak"],
  "Punjab": ["Ludhiana","Amritsar","Jalandhar","Patiala","Bathinda","Mohali","Hoshiarpur","Pathankot"],
  "Rajasthan": ["Jaipur","Jodhpur","Kota","Bikaner","Ajmer","Udaipur","Bhilwara","Alwar","Sikar","Bharatpur"],
  "Sikkim": ["East Sikkim","West Sikkim","North Sikkim","South Sikkim"],
  "Tamil Nadu": ["Chennai","Coimbatore","Madurai","Tiruchirappalli","Salem","Tirunelveli","Erode","Vellore","Thoothukudi","Dindigul","Thanjavur","Nagercoil","Kanchipuram","Tiruppur","Cuddalore"],
  "Telangana": ["Hyderabad","Warangal","Nizamabad","Karimnagar","Ramagundam","Khammam","Mahbubnagar","Nalgonda"],
  "Tripura": ["West Tripura","East Tripura","North Tripura","South Tripura"],
  "Uttar Pradesh": ["Lucknow","Kanpur","Ghaziabad","Agra","Meerut","Varanasi","Prayagraj","Bareilly","Aligarh","Moradabad","Noida","Gorakhpur","Jhansi"],
  "Uttarakhand": ["Dehradun","Haridwar","Haldwani","Roorkee","Rudrapur","Kashipur","Rishikesh"],
  "West Bengal": ["Kolkata","Howrah","Darjeeling","Siliguri","Asansol","Durgapur","Bardhaman","Malda","Kharagpur","Haldia"],
  "Andaman and Nicobar Islands": ["North and Middle Andaman","South Andaman","Nicobar"],
  "Chandigarh": ["Chandigarh"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Dadra and Nagar Haveli","Daman","Diu"],
  "Delhi": ["Central Delhi","East Delhi","New Delhi","North Delhi","North East Delhi","North West Delhi","Shahdara","South Delhi","South East Delhi","South West Delhi","West Delhi"],
  "Jammu and Kashmir": ["Srinagar","Jammu","Anantnag","Baramulla","Kathua","Sopore"],
  "Ladakh": ["Leh","Kargil"],
  "Lakshadweep": ["Lakshadweep"],
  "Puducherry": ["Puducherry","Karaikal","Mahe","Yanam"],
};

const usStatesList = [
  "California","New York","Texas","Florida","Illinois","Pennsylvania",
  "Ohio","Georgia","North Carolina","Michigan","Washington","Virginia",
];

const usStateDistrictsMap: Record<string, string[]> = {
  "California": ["Los Angeles","San Francisco","San Diego","San Jose","Sacramento"],
  "New York": ["New York City","Buffalo","Rochester","Syracuse","Albany"],
  "Texas": ["Houston","San Antonio","Dallas","Austin","Fort Worth"],
  "Florida": ["Miami","Orlando","Tampa","Jacksonville","Tallahassee"],
  "Illinois": ["Chicago","Aurora","Naperville","Joliet","Rockford"],
  "Washington": ["Seattle","Spokane","Tacoma","Vancouver","Bellevue"],
};

const countriesList = ["India","United States","United Kingdom","Canada","Australia","Singapore","UAE","Germany","France","Other"];

const phoneCodes = [
  { code: "+91", label: "+91 India" },
  { code: "+1", label: "+1 USA/Canada" },
  { code: "+44", label: "+44 UK" },
  { code: "+61", label: "+61 Australia" },
  { code: "+65", label: "+65 Singapore" },
  { code: "+971", label: "+971 UAE" },
  { code: "+49", label: "+49 Germany" },
  { code: "+33", label: "+33 France" },
];

const genderOptions = ["Male","Female","Non-binary","Prefer not to say"];
const feesProgressOptions = [
  "Fully Paid","50% Paid","25% Paid","Not Paid","EMI - 1st Installment","EMI - 2nd Installment","Scholarship",
];
const referralOptions = ["Website","Social Media","Friend/Referral","Advertisement","Walk-in","Other"];
const contactTimeOptions = ["Anytime","Morning (9am-12pm)","Afternoon (12pm-4pm)","Evening (4pm-8pm)","Weekends Only"];
const admissionStatusOptions: ("Active" | "Inactive")[] = ["Active","Inactive"];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getInitials = (name: string) => {
  if (!name) return "S";
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return parts[0][0].toUpperCase();
};

const getAvatarStyle = (name: string) => {
  const char = (name ? name.toUpperCase() : "S")[0];
  const colors: Record<string, string> = {
    A: "bg-blue-50 text-blue-600 border-blue-100",
    R: "bg-purple-50 text-purple-600 border-purple-100",
    S: "bg-indigo-50 text-indigo-600 border-indigo-100",
    P: "bg-pink-50 text-pink-600 border-pink-100",
    K: "bg-amber-50 text-amber-600 border-amber-100",
    T: "bg-teal-50 text-teal-600 border-teal-100",
    D: "bg-emerald-50 text-emerald-600 border-emerald-100",
    M: "bg-rose-50 text-rose-600 border-rose-100",
  };
  return colors[char] || "bg-slate-50 text-slate-600 border-slate-100";
};

const isRealImageUrl = (url: string | null | undefined) => {
  if (!url) return false;
  if (url.startsWith("PWD:")) return false;
  return url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:image/");
};

// Parse a stored phone string like "+91 9876543210" into code + number
const parsePhone = (raw: string | null): { code: string; number: string } => {
  if (!raw) return { code: "+91", number: "" };
  const match = raw.match(/^(\+\d{1,4})\s*(.*)$/);
  if (match) return { code: match[1], number: match[2].trim() };
  return { code: "+91", number: raw.trim() };
};

// ─── Student Avatar Component ─────────────────────────────────────────────────

interface StudentAvatarProps { avatarUrl: string | null | undefined; name: string; }

function StudentAvatar({ avatarUrl, name }: StudentAvatarProps) {
  const [imageError, setImageError] = useState(false);
  if (isRealImageUrl(avatarUrl) && !imageError) {
    return (
      <div className="w-9 h-9 rounded-full overflow-hidden bg-slate-100 border border-slate-200">
        <img src={avatarUrl!} alt={name} className="w-full h-full object-cover" onError={() => setImageError(true)} />
      </div>
    );
  }
  return (
    <div className={`w-9 h-9 rounded-full border ${getAvatarStyle(name)} flex items-center justify-center text-[12px] font-bold`}>
      {getInitials(name)}
    </div>
  );
}

// ─── Field-label helper ───────────────────────────────────────────────────────

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
      {children}{required && <span className="text-rose-500 ml-0.5">*</span>}
    </label>
  );
}

function FieldError({ msg }: { msg?: string }) {
  if (!msg) return null;
  return <p className="text-[11px] text-rose-500 mt-0.5 font-medium">{msg}</p>;
}

const inputCls = (err?: string) =>
  `w-full h-8 bg-white border ${err ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200" : "border-slate-200 focus:border-violet-500 focus:ring-violet-200"} rounded-lg px-3 text-[12px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors`;

// ─── Interfaces ───────────────────────────────────────────────────────────────

interface Student {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string;
  course: string;
  batch: string;
  trainer: string;
  status: "Active" | "Inactive";
  avatarUrl: string | null;
  admissionDate: string;
  // extended fields for edit modal
  dob: string;
  gender: string;
  city: string;        // district/city field in DB
  pincode: string;
  state: string;
  country: string;
  address: string;
  feesProgress: string;
  referralSource: string;
  contactTime: string;
  notes: string;
}

interface EditForm {
  name: string;
  email: string;
  phoneCode: string;
  phoneNumber: string;
  altPhoneCode: string;
  altPhoneNumber: string;
  dob: string;
  gender: string;
  pincode: string;
  country: string;
  state: string;
  district: string;
  address: string;
  course: string;
  batch: string;
  trainer: string;
  status: "Active" | "Inactive";
  feesProgress: string;
  referralSource: string;
  contactTime: string;
  admissionDate: string;
  notes: string;
}

interface Toast { id: number; message: string; type: "success" | "info" | "warning"; }

// ─── Main Component ───────────────────────────────────────────────────────────

export default function AdmissionsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Table Filters
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All"); // "All" or "Today"

  // Temporary filter states for popover
  const [tempStatusFilter, setTempStatusFilter] = useState("All");
  const [tempDateFilter, setTempDateFilter] = useState("All");

  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [deleteConfirmStudent, setDeleteConfirmStudent] = useState<Student | null>(null);
  const [isDeletingAdmission, setIsDeletingAdmission] = useState(false);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter, dateFilter]);

  const [activeActionsId, setActiveActionsId] = useState<number | null>(null);
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; left: number; openUpward: boolean } | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Dynamic Portfolio & Trainer States
  const [coursesSeed, setCoursesSeed] = useState<string[]>([]);
  const [batchesSeed, setBatchesSeed] = useState<string[]>([]);
  const [trainersList, setTrainersList] = useState<string[]>([]);

  // Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editStudentId, setEditStudentId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<EditForm>({
    name: "", email: "", phoneCode: "+91", phoneNumber: "", altPhoneCode: "+91", altPhoneNumber: "",
    dob: "", gender: "", pincode: "", country: "", state: "", district: "", address: "",
    course: "", batch: "", trainer: "", status: "Active", feesProgress: "",
    referralSource: "", contactTime: "", admissionDate: "", notes: "",
  });
  const [editAvatarFile, setEditAvatarFile] = useState<File | null>(null);
  const [editAvatarPreview, setEditAvatarPreview] = useState<string | null>(null);
  const [editFormErrors, setEditFormErrors] = useState<Record<string, string>>({});
  const [duplicateErrors, setDuplicateErrors] = useState<{ phone?: string; email?: string }>({});
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const editStudentUsername = useRef<string>("");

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
  const [selectedTrainer, setSelectedTrainer] = useState("");

  const searchInputRef = useRef<HTMLInputElement>(null);
  const itemsPerPage = 7;

  // ── Toast ──────────────────────────────────────────────────────────────────

  const addToast = (message: string, type: "success" | "info" | "warning" = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  };

  // ── Settings & Trainers Fetch ──────────────────────────────────────────────

  useEffect(() => {
    const fetchSettingsAndTrainers = async () => {
      try {
        const { data } = await supabase
          .from("admission_settings")
          .select("courses, batches")
          .eq("id", 1)
          .maybeSingle();
        if (data) {
          if (data.courses) {
            let parsed: any[] = [];
            if (data.courses.trim().startsWith("[")) {
              try { parsed = JSON.parse(data.courses); } catch { /* ignore */ }
            }
            const names = parsed.length > 0
              ? parsed.map((c: any) => c.name)
              : data.courses.split(",").map((s: string) => s.trim());
            setCoursesSeed(names);
          }
          if (data.batches) {
            let parsed: any[] = [];
            if (data.batches.trim().startsWith("[")) {
              try { parsed = JSON.parse(data.batches); } catch { /* ignore */ }
            }
            const names = parsed.length > 0
              ? parsed.map((b: any) => b.name)
              : data.batches.split(",").map((s: string) => s.trim());
            setBatchesSeed(names);
          }
        }
        const { data: usersData } = await supabase
          .from("users")
          .select("name, role")
          .or("role.ilike.%trainer%,role.ilike.%faculty%");
        if (usersData && usersData.length > 0) {
          const names = usersData.map((u: any) => u.name).filter(Boolean);
          if (names.length > 0) setTrainersList((prev) => Array.from(new Set([...names, ...prev])));
        }
      } catch (err) {
        console.error("Error loading settings/trainers:", err);
      }
    };
    fetchSettingsAndTrainers();
  }, []);

  // ── Students Fetch ─────────────────────────────────────────────────────────

  const fetchStudents = async () => {
    try {
      setLoading(true);

      const { data: { user } } = await supabase.auth.getUser();
      let userInstId: number | null = null;
      if (user) {
        const { data: profile } = await supabase
          .from("users")
          .select("institute_id")
          .eq("id", user.id)
          .single();
        if (profile?.institute_id) userInstId = profile.institute_id;
      }

      let query = supabase.from("students").select("*").order("created_at", { ascending: false });
      if (userInstId) {
        query = query.or(`institute_id.eq.${userInstId},institute_id.is.null`);
      }

      const { data, error } = await query;
      if (error) throw error;
      if (data) {
        const mapped: Student[] = data.map((row: any) => {
          let trainerName = row.trainer || row.instructor_name || "";
          if (!trainerName && row.notes) {
            const match = row.notes.match(/Trainer:\s*([^;,\n|]+)/);
            if (match) trainerName = match[1].trim();
          }

          let resolvedStatus: "Active" | "Inactive" = "Active";
          if (row.status === "Active" || row.status === "Inactive") {
            resolvedStatus = row.status;
          } else if (row.joining_date) {
            const cleanDate = String(row.joining_date).split("T")[0];
            const [y, m, d] = cleanDate.split("-").map(Number);
            if (y && m && d) {
              const jDate = new Date(y, m - 1, d);
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              resolvedStatus = jDate > today ? "Inactive" : "Active";
            }
          }

          return {
            id: row.id,
            name: row.name || "",
            username: row.username || "",
            email: row.email || "",
            phone: row.phone || "",
            course: row.course || "",
            batch: row.batch || "",
            trainer: trainerName,
            status: resolvedStatus,
            avatarUrl: row.avatar_url || null,
            admissionDate: row.admission_date || "",
            dob: row.dob || "",
            gender: row.gender || "",
            city: row.city || "",
            pincode: row.pincode || "",
            state: row.state || "",
            country: row.country || "",
            address: row.address || "",
            feesProgress: row.fees_progress || "",
            referralSource: row.referral_source || "",
            contactTime: row.contact_time || "",
            notes: row.notes || "",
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
      .on("postgres_changes", { event: "*", schema: "public", table: "students" }, () => fetchStudents())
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

  // ── Actions Dropdown ───────────────────────────────────────────────────────

  const handleToggleActions = (e: React.MouseEvent<HTMLButtonElement>, student: Student) => {
    e.stopPropagation();
    if (activeActionsId === student.id) {
      setActiveActionsId(null);
      setDropdownCoords(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const popoverHeight = 188;
      const popoverWidth = 176;
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const openUpward = spaceBelow < popoverHeight && spaceAbove > spaceBelow;
      const top = openUpward ? rect.top - popoverHeight - 6 : rect.bottom + 6;
      let left = rect.right - popoverWidth;
      if (left < 12) left = 12;
      if (left + popoverWidth > window.innerWidth - 12) left = window.innerWidth - popoverWidth - 12;
      setDropdownCoords({ top, left, openUpward });
      setActiveActionsId(student.id);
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

  // ── Status Toggle ──────────────────────────────────────────────────────────

  const handleToggleStatus = async (id: number) => {
    const student = students.find((s) => s.id === id);
    if (!student) return;
    const newStatus = student.status === "Active" ? "Inactive" : "Active";
    try {
      const { error } = await supabase.from("students").update({ status: newStatus }).eq("id", id);
      if (error) throw error;
      // Update local state immediately so the UI reflects the change without waiting for realtime
      setStudents(prev => prev.map(s => s.id === id ? { ...s, status: newStatus } : s));
      addToast(`Updated status for ${student.name} to ${newStatus}`, "info");
    } catch (err: any) {
      addToast(`Error updating status: ${err.message}`, "warning");
    }
    setActiveActionsId(null);
    setDropdownCoords(null);
  };

  // ── Delete ─────────────────────────────────────────────────────────────────

  const handleDeleteAdmission = (student: Student) => {
    setDeleteConfirmStudent(student);
    setActiveActionsId(null);
    setDropdownCoords(null);
  };

  const confirmDeleteAdmission = async () => {
    if (!deleteConfirmStudent) return;
    setIsDeletingAdmission(true);
    try {
      const { error } = await supabase
        .from("admissions")
        .delete()
        .eq("id", deleteConfirmStudent.id);

      if (error) throw error;

      setStudents((prev) => prev.filter((s) => s.id !== deleteConfirmStudent.id));
      addToast(`Admission record for "${deleteConfirmStudent.name}" deleted successfully.`, "success");
      setDeleteConfirmStudent(null);
    } catch (err: any) {
      console.error("Error deleting admission:", err);
      addToast("Failed to delete admission record. Please try again.", "warning");
    } finally {
      setIsDeletingAdmission(false);
    }
  };

  // ── Open Edit Modal ────────────────────────────────────────────────────────

  const handleOpenEditModal = (student: Student) => {
    const phone = parsePhone(student.phone);
    editStudentUsername.current = student.username;
    setEditStudentId(student.id);
    setEditForm({
      name: student.name,
      email: student.email,
      phoneCode: phone.code,
      phoneNumber: phone.number,
      altPhoneCode: "+91",
      altPhoneNumber: "",
      dob: student.dob,
      gender: student.gender,
      pincode: student.pincode,
      country: student.country,
      state: student.state,
      district: student.city,
      address: student.address,
      course: student.course,
      batch: student.batch,
      trainer: student.trainer,
      status: student.status,
      feesProgress: student.feesProgress,
      referralSource: student.referralSource,
      contactTime: student.contactTime,
      admissionDate: student.admissionDate,
      notes: student.notes,
    });
    setEditAvatarFile(null);
    setEditAvatarPreview(isRealImageUrl(student.avatarUrl) ? student.avatarUrl! : null);
    setEditFormErrors({});
    setIsEditModalOpen(true);
    setActiveActionsId(null);
    setDropdownCoords(null);
  };

  // ── Edit Form — Derived state for dependent dropdowns ─────────────────────

  const editStatesList = (() => {
    if (editForm.country === "India") return indiaStatesList;
    if (editForm.country === "United States") return usStatesList;
    return [];
  })();

  const editDistrictsList = (() => {
    if (editForm.country === "India") return indiaStateDistrictsMap[editForm.state] || [];
    if (editForm.country === "United States") return usStateDistrictsMap[editForm.state] || [];
    return [];
  })();

  // ── Edit Form Validation ───────────────────────────────────────────────────

  const validateEditForm = (): boolean => {
    const errors: Record<string, string> = {};
    const trimName = editForm.name.trim();
    if (!trimName) errors.name = "Full Name is required.";
    else if (!/^[a-zA-Z\s'.]+$/.test(trimName)) errors.name = "Name should contain letters and spaces only.";

    if (editForm.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email))
      errors.email = "Enter a valid email address.";

    if (!editForm.phoneNumber) {
      errors.phone = "Phone Number is required.";
    } else if (editForm.phoneCode === "+91" && editForm.phoneNumber.length !== 10) {
      errors.phone = "Enter a valid 10-digit phone number.";
    } else if (editForm.phoneNumber.length < 7 || editForm.phoneNumber.length > 15) {
      errors.phone = "Enter a valid phone number.";
    }

    if (editForm.altPhoneNumber) {
      if (editForm.altPhoneCode === "+91" && editForm.altPhoneNumber.length !== 10)
        errors.altPhone = "Enter a valid 10-digit alternate number.";
      else if (editForm.altPhoneNumber.length < 7 || editForm.altPhoneNumber.length > 15)
        errors.altPhone = "Enter a valid alternate phone number.";
    }

    if (editForm.dob) {
      const dobDate = new Date(editForm.dob);
      const offset = new Date().getTimezoneOffset();
      const localTodayStr = new Date(Date.now() - offset * 60 * 1000).toISOString().split("T")[0];
      if (isNaN(dobDate.getTime())) errors.dob = "Enter a valid date of birth.";
      else if (editForm.dob > localTodayStr) errors.dob = "Date of birth cannot be in the future.";
      else if (dobDate.getFullYear() < 1900) errors.dob = "Enter a valid date of birth.";
    }

    if (editForm.pincode && editForm.country === "India" && !/^\d{6}$/.test(editForm.pincode))
      errors.pincode = "Pincode must be exactly 6 digits.";

    if (editForm.address && editForm.address.length > 100)
      errors.address = "Address cannot exceed 100 characters.";

    if (!editForm.course) errors.course = "Course is required.";
    if (!editForm.batch) errors.batch = "Batch is required.";

    setEditFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const checkEditEmailExists = async (emailVal: string) => {
    if (!emailVal.trim() || !editStudentId) return false;
    const { data } = await supabase
      .from("students")
      .select("id")
      .ilike("email", emailVal.trim().toLowerCase())
      .neq("id", editStudentId);
    return !!(data && data.length > 0);
  };

  const checkEditPhoneExists = async (code: string, num: string) => {
    if (!num.trim() || !editStudentId) return false;
    const fullPhone = `${code} ${num.trim()}`;
    const { data } = await supabase
      .from("students")
      .select("id")
      .eq("phone", fullPhone)
      .neq("id", editStudentId);
    return !!(data && data.length > 0);
  };


  // ── Save Edit ──────────────────────────────────────────────────────────────

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editStudentId) return;
    if (!validateEditForm()) {
      addToast("Please fix the errors below.", "warning");
      return;
    }

    const isDupEmail = await checkEditEmailExists(editForm.email);
    const isDupPhone = await checkEditPhoneExists(editForm.phoneCode, editForm.phoneNumber);
    if (isDupEmail || isDupPhone) {
      const newDups: any = {};
      if (isDupEmail) newDups.email = "This email address already exists.";
      if (isDupPhone) newDups.phone = "This phone number already exists.";
      setDuplicateErrors(newDups);
      addToast("Please correct duplicate values.", "warning");
      return;
    }

    setIsSavingEdit(true);
    try {
      // Upload new avatar if selected
      let avatarUrl: string | null = editAvatarPreview;
      if (editAvatarFile) {
        try {
          const fileExt = editAvatarFile.name.split(".").pop() || "png";
          const filePath = `student-avatars/${editStudentId}_${Date.now()}.${fileExt}`;
          const { error: uploadErr } = await supabase.storage
            .from("trainer-profile-images")
            .upload(filePath, editAvatarFile, { upsert: true });
          if (uploadErr) throw uploadErr;
          const { data: urlData } = supabase.storage.from("trainer-profile-images").getPublicUrl(filePath);
          avatarUrl = urlData.publicUrl;
        } catch (uploadExc: any) {
          console.error("Avatar upload error:", uploadExc);
          addToast("Failed to upload profile picture. Other changes will still be saved.", "warning");
        }
      }

      const primaryPhone = `${editForm.phoneCode} ${editForm.phoneNumber}`.trim();

      // Build notes — preserve existing Trainer prefix
      const existingStudent = students.find((s) => s.id === editStudentId);
      let newNotes = editForm.notes;
      if (editForm.trainer) {
        // Prepend/replace trainer in notes
        if (existingStudent?.notes && existingStudent.notes.includes("Trainer:")) {
          newNotes = existingStudent.notes.replace(/Trainer:\s*[^;,\n|]+/, `Trainer: ${editForm.trainer}`);
          // Append user-provided notes if different
          if (editForm.notes && !newNotes.includes(editForm.notes)) {
            newNotes = `Trainer: ${editForm.trainer}; ${editForm.notes}`;
          }
        } else {
          newNotes = editForm.notes
            ? `Trainer: ${editForm.trainer}; ${editForm.notes}`
            : `Trainer: ${editForm.trainer}`;
        }
      }

      const { error } = await supabase.from("students").update({
        name: editForm.name.trim(),
        email: editForm.email.trim(),
        phone: primaryPhone,
        dob: editForm.dob,
        gender: editForm.gender,
        city: editForm.district,
        pincode: editForm.pincode,
        state: editForm.state,
        country: editForm.country,
        address: editForm.address,
        course: editForm.course,
        batch: editForm.batch,
        status: editForm.status,
        fees_progress: editForm.feesProgress,
        referral_source: editForm.referralSource,
        contact_time: editForm.contactTime,
        admission_date: editForm.admissionDate,
        notes: newNotes,
        avatar_url: avatarUrl,
      }).eq("id", editStudentId);

      if (error) throw error;

      // Optimistically update the row in state
      setStudents((prev) => prev.map((s) =>
        s.id === editStudentId
          ? {
              ...s,
              name: editForm.name.trim(),
              email: editForm.email.trim(),
              phone: primaryPhone,
              dob: editForm.dob,
              gender: editForm.gender,
              city: editForm.district,
              pincode: editForm.pincode,
              state: editForm.state,
              country: editForm.country,
              address: editForm.address,
              course: editForm.course,
              batch: editForm.batch,
              trainer: editForm.trainer,
              status: editForm.status,
              feesProgress: editForm.feesProgress,
              referralSource: editForm.referralSource,
              contactTime: editForm.contactTime,
              admissionDate: editForm.admissionDate,
              notes: newNotes,
              avatarUrl: avatarUrl,
            }
          : s
      ));

      addToast(`Updated admission details for ${editForm.name}`, "success");
      setIsEditModalOpen(false);
      setEditStudentId(null);
    } catch (err: any) {
      console.error("Error saving edit:", err);
      addToast(`Error saving changes: ${err.message}`, "warning");
    } finally {
      setIsSavingEdit(false);
    }
  };

  // ── Login Modal ────────────────────────────────────────────────────────────

  const handleOpenLoginModal = (student: Student) => {
    setCurrentLoginStudent(student);
    setLoginEmail(`${student.username.toLowerCase().replace(/[^a-z0-9]/g, "")}@student.com`);
    setLoginPassword("student123");
    setIsLoginModalOpen(true);
    setActiveActionsId(null);
    setDropdownCoords(null);
  };

  const handleSaveStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentLoginStudent || !loginEmail || !loginPassword) return;
    setIsSavingLogin(true);
    const emailLower = loginEmail.trim().toLowerCase();
    const pwd = loginPassword.trim();
    try {
      try {
        await supabase.auth.signUp({ email: emailLower, password: pwd, options: { data: { name: currentLoginStudent.name, role: "Student" } } });
      } catch (authErr) {
        console.warn("Auth signup notice:", authErr);
      }
      await supabase.from("students").update({ email: emailLower }).eq("id", currentLoginStudent.id);
      await supabase.from("users").upsert([{ name: currentLoginStudent.name, email: emailLower, phone: currentLoginStudent.phone || "", role: "Student", status: "Active" }], { onConflict: "email" });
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

  // ── Assign Trainer Modal ───────────────────────────────────────────────────

  const handleOpenTrainerModal = (student: Student) => {
    setCurrentTrainerStudent(student);
    setSelectedTrainer(student.trainer || trainersList[0] || "");
    setIsTrainerModalOpen(true);
    setActiveActionsId(null);
    setDropdownCoords(null);
  };

  const handleSaveAssignedTrainer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTrainerStudent) return;
    try {
      const updatedNotes = `Trainer: ${selectedTrainer}`;
      const { error } = await supabase.from("students").update({ notes: updatedNotes }).eq("id", currentTrainerStudent.id);
      if (error) console.warn("Notice updating student trainer:", error);
      setStudents((prev) => prev.map((s) => s.id === currentTrainerStudent.id ? { ...s, trainer: selectedTrainer } : s));
      addToast(`Assigned trainer ${selectedTrainer} to ${currentTrainerStudent.name}!`, "success");
      setIsTrainerModalOpen(false);
      setCurrentTrainerStudent(null);
    } catch (err: any) {
      addToast(`Failed to assign trainer: ${err.message}`, "warning");
    }
  };

  // ── Filtering & Pagination ─────────────────────────────────────────────────

  const todayStr = new Date().toLocaleDateString("en-GB");

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      // 1. Search Query
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchesSearch =
          student.name.toLowerCase().includes(q) ||
          student.username.toLowerCase().includes(q) ||
          student.course.toLowerCase().includes(q) ||
          (student.trainer && student.trainer.toLowerCase().includes(q)) ||
          student.phone.includes(q);
        if (!matchesSearch) return false;
      }

      // 2. Status Filter
      if (statusFilter !== "All" && student.status !== statusFilter) return false;

      // 3. Date Filter
      if (dateFilter === "Today") {
        if (student.admissionDate !== todayStr) return false;
      }

      return true;
    });
  }, [students, searchQuery, statusFilter, dateFilter, todayStr]);

  const totalCount = students.length;
  const activeCount = students.filter((s) => s.status === "Active").length;
  const inactiveCount = students.filter((s) => s.status === "Inactive").length;
  const todaysAdmissionsCount = students.filter((s) => s.admissionDate === todayStr).length;

  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredStudents.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      setActiveActionsId(null);
      setDropdownCoords(null);
    }
  };

  const renderPaginationLinks = () => {
    const links: React.ReactNode[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        links.push(
          <button key={i} onClick={() => handlePageChange(i)}
            className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${currentPage === i ? "bg-violet-600 text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"}`}>
            {i}
          </button>
        );
      }
    } else {
      for (let i = 1; i <= 3; i++) {
        links.push(
          <button key={i} onClick={() => handlePageChange(i)}
            className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${currentPage === i ? "bg-violet-600 text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"}`}>
            {i}
          </button>
        );
      }
      if (currentPage > 3 && currentPage < totalPages) {
        links.push(<span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
        links.push(
          <button key={currentPage} onClick={() => handlePageChange(currentPage)}
            className="w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center bg-violet-600 text-white shadow-md shadow-violet-100 cursor-pointer">
            {currentPage}
          </button>
        );
      } else {
        links.push(<span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
      }
      links.push(
        <button key={totalPages} onClick={() => handlePageChange(totalPages)}
          className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${currentPage === totalPages ? "bg-violet-600 text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"}`}>
          {totalPages}
        </button>
      );
    }
    return links;
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────────

  return (
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans">

      {/* Toast */}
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
              <span className="text-[10px] font-bold text-[#64748B]">Admissions</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Admissions &amp; Faculty Allocations
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Manage student admission records, monitor status, and allocate active faculty trainers.
            </p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0 self-end md:self-center">
            <Link href="/admission-manager/admissions/add"
              className="h-10 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm hover:shadow-md active:scale-[0.98] transition-all">
              <Plus className="w-4 h-4" /> Add Admission
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 flex-shrink-0">
          <AdmissionManagerKPICard
            title="Total Students"
            value={totalCount}
            icon={Users}
            color="violet"
          />
          <AdmissionManagerKPICard
            title="Active Students"
            value={activeCount}
            icon={UserCheck}
            color="emerald"
          />
          <AdmissionManagerKPICard
            title="Inactive Students"
            value={inactiveCount}
            icon={X}
            color="rose"
          />
          <AdmissionManagerKPICard
            title="Today's Admissions"
            value={todaysAdmissionsCount}
            icon={ClipboardList}
            color="blue"
          />
        </div>

        {/* Search Toolbar */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search by student name, email, phone or course..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
            />
          </div>

          <div className="relative">
            <button
              onClick={() => {
                if (!showFilterPanel) {
                  setTempStatusFilter(statusFilter);
                  setTempDateFilter(dateFilter);
                }
                setShowFilterPanel(!showFilterPanel);
              }}
              className={`h-9 px-3 border rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors ${
                showFilterPanel 
                  ? "bg-violet-50 text-[#613AF5] border-[#613AF5]/20" 
                  : "bg-white hover:bg-slate-50 text-[#613AF5] border-slate-200"
              }`}
            >
              <Filter className="w-3.5 h-3.5 text-slate-400" /> Filter
            </button>

            {/* Filter Popover overlay dropdown */}
            {showFilterPanel && (
              <div className="absolute right-0 mt-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xl w-72 z-[100] space-y-4 animate-in fade-in slide-in-from-top-2 duration-150">
                <h4 className="text-[13px] font-bold text-slate-800 border-b border-slate-100 pb-2">Filter Admissions</h4>
                
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Status</label>
                  <EduSelect
                    value={tempStatusFilter}
                    onChange={(val) => setTempStatusFilter(val)}
                    placeholder="All Statuses"
                    options={[
                      { value: "All", label: "All Statuses" },
                      { value: "Active", label: "Active" },
                      { value: "Inactive", label: "Inactive" }
                    ]}
                    className="w-full"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Date Filter</label>
                  <EduSelect
                    value={tempDateFilter}
                    onChange={(val) => setTempDateFilter(val)}
                    placeholder="All Dates"
                    options={[
                      { value: "All", label: "All Dates" },
                      { value: "Today", label: "Today's Admissions" }
                    ]}
                    className="w-full"
                  />
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTempStatusFilter("All");
                      setTempDateFilter("All");
                      setStatusFilter("All");
                      setDateFilter("All");
                      setShowFilterPanel(false);
                      addToast("Filters cleared!", "info");
                    }}
                    className="px-3 py-2 text-slate-550 hover:text-rose-600 font-semibold text-[12px] hover:underline cursor-pointer"
                  >
                    Clear Filters
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStatusFilter(tempStatusFilter);
                      setDateFilter(tempDateFilter);
                      setShowFilterPanel(false);
                      addToast("Filters applied!", "success");
                    }}
                    className="bg-[#613AF5] hover:bg-[#4f2de8] text-white font-bold text-[12px] px-3.5 py-2 rounded-xl shadow-sm transition-colors cursor-pointer"
                  >
                    Apply Filters
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px]">
            {filteredStudents.length} Admissions
          </div>
        </div>

        {/* Table */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                  <th className="py-2.5 px-4 w-10 text-center rounded-tl-2xl">#</th>
                  <th className="py-2.5 px-3 w-[68px]">Photo</th>
                  <th className="py-2.5 px-3 min-w-[110px]">Roll No</th>
                  <th className="py-2.5 px-3 min-w-[140px]">Course</th>
                  <th className="py-2.5 px-3 min-w-[100px]">Batch</th>
                  <th className="py-2.5 px-3 min-w-[130px]">Trainer</th>
                  <th className="py-2.5 px-3 w-[88px]">Status</th>
                  <th className="py-2.5 px-3 min-w-[130px]">Student Name</th>
                  <th className="py-2.5 px-3 min-w-[120px]">Phone</th>
                  <th className="py-2.5 px-3 text-center w-[60px] rounded-tr-2xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {currentItems.map((student, index) => {
                  const absoluteIndex = indexOfFirstItem + index + 1;
                  return (
                    <tr key={student.id} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px]">
                      <td className="py-3 px-4 text-center text-slate-400 font-semibold">{absoluteIndex}</td>
                      <td className="py-3 px-3">
                        <StudentAvatar avatarUrl={student.avatarUrl} name={student.name} />
                      </td>
                      <td className="py-3 px-3 text-slate-800 font-semibold">{student.username}</td>
                      <td className="py-3 px-3 font-semibold text-slate-700">{student.course}</td>
                      <td className="py-3 px-3 font-semibold text-slate-500">{student.batch}</td>
                      <td className="py-3 px-3">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-violet-50 text-[#613AF5] rounded-lg text-[11px] font-bold border border-violet-100/60">
                          <UserCheck className="w-3 h-3 text-violet-500" />
                          {student.trainer || "Not Assigned"}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border ${student.status === "Active" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"}`}>
                          {student.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-800 font-semibold">{student.name}</td>
                      <td className="py-3 px-3 text-slate-500 font-medium">
                        <div className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400 flex-shrink-0" />
                          <span>{student.phone}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={(e) => handleToggleActions(e, student)}
                          className={`p-1 border rounded-lg cursor-pointer bg-white transition-all ${activeActionsId === student.id ? "border-[#613AF5] text-[#613AF5] bg-violet-50/50" : "border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-700"}`}>
                          <MoreVertical className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={10} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                      No student records match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0">
            <span className="text-[12px] font-semibold text-slate-500">
              Showing {filteredStudents.length === 0 ? 0 : indexOfFirstItem + 1}–{Math.min(indexOfLastItem, filteredStudents.length)} of {filteredStudents.length} students
            </span>
            <div className="flex items-center gap-1.5">
              <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}
                className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs">
                <ChevronLeft className="w-4 h-4 text-slate-600" />
              </button>
              <div className="flex items-center gap-1">{renderPaginationLinks()}</div>
              <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages || totalPages === 0}
                className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs">
                <ChevronRight className="w-4 h-4 text-slate-600" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── EDIT STUDENT DETAILS MODAL ──────────────────────────────────────── */}
      {isEditModalOpen && editStudentId !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-3 sm:p-4">
          <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl flex flex-col overflow-hidden" style={{ maxHeight: "90vh" }}>

            {/* Modal Header */}
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/60 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-violet-100 flex items-center justify-center">
                  <Edit className="w-3.5 h-3.5 text-violet-600" />
                </div>
                <div>
                  <h3 className="font-extrabold text-[13.5px] text-slate-800">Edit Student Details</h3>
                  <p className="text-[11px] text-slate-500 font-medium">Enrollment ID: {editStudentUsername.current}</p>
                </div>
              </div>
              <button onClick={() => { setIsEditModalOpen(false); setEditStudentId(null); }}
                className="p-1 rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-all cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body — scrollable */}
            <form onSubmit={handleSaveEdit} className="overflow-y-auto flex-1">
              <div className="px-5 py-4 space-y-6">

                {/* ── SECTION A: PERSONAL INFORMATION ───────────────────── */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-px flex-1 bg-slate-100" />
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-2">Personal Information</span>
                    <div className="h-px flex-1 bg-slate-100" />
                  </div>

                  {/* Avatar Upload */}
                  <div className="flex items-center gap-4 mb-4">
                    <div className="relative flex-shrink-0">
                      {isRealImageUrl(editAvatarPreview) ? (
                        <img src={editAvatarPreview!} alt="Avatar"
                          className="w-16 h-16 rounded-full object-cover border-2 border-violet-200 shadow-sm" />
                      ) : (
                        <div className={`w-16 h-16 rounded-full border-2 border-violet-200 ${getAvatarStyle(editForm.name)} flex items-center justify-center text-[20px] font-bold`}>
                          {getInitials(editForm.name)}
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-violet-50 hover:bg-violet-100 text-violet-700 border border-violet-200 rounded-lg text-[11px] font-semibold transition-colors">
                        <Upload className="w-3 h-3" />
                        {editAvatarFile ? "Change Photo" : "Upload Photo"}
                        <input type="file" accept="image/png,image/jpeg,image/jpg" className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            if (file.size > 5 * 1024 * 1024) { addToast("Image must be under 5MB.", "warning"); return; }
                            if (!["image/png","image/jpeg","image/jpg"].includes(file.type)) { addToast("Only PNG/JPG supported.", "warning"); return; }
                            setEditAvatarFile(file);
                            const reader = new FileReader();
                            reader.onloadend = () => setEditAvatarPreview(reader.result as string);
                            reader.readAsDataURL(file);
                          }} />
                      </label>
                      {editAvatarFile && (
                        <button type="button" onClick={() => { setEditAvatarFile(null); setEditAvatarPreview(null); }}
                          className="ml-2 text-[11px] text-rose-500 hover:text-rose-700 font-semibold cursor-pointer">
                          Remove
                        </button>
                      )}
                      <p className="text-[11px] text-slate-400 mt-1">PNG or JPG, max 5MB</p>
                    </div>
                  </div>

                  {/* Full Name + Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                    <div>
                      <FieldLabel required>Full Name</FieldLabel>
                      <input type="text" value={editForm.name} placeholder="Full student name"
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        className={inputCls(editFormErrors.name)} />
                      <FieldError msg={editFormErrors.name} />
                    </div>
                    <div>
                      <FieldLabel>Email Address</FieldLabel>
                      <input type="email" value={editForm.email} placeholder="student@email.com"
                        onChange={(e) => {
                          setEditForm({ ...editForm, email: e.target.value });
                          if (duplicateErrors.email) {
                            setDuplicateErrors(prev => ({ ...prev, email: undefined }));
                          }
                        }}
                        onBlur={async () => {
                          const isDup = await checkEditEmailExists(editForm.email);
                          if (isDup) {
                            setDuplicateErrors(prev => ({ ...prev, email: "This email address already exists." }));
                          } else {
                            setDuplicateErrors(prev => ({ ...prev, email: undefined }));
                          }
                        }}
                        className={inputCls(editFormErrors.email || duplicateErrors.email)} />
                      <FieldError msg={editFormErrors.email || duplicateErrors.email} />
                    </div>
                  </div>

                  {/* Phone + Alt Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                    <div>
                      <FieldLabel required>Phone Number</FieldLabel>
                      <div className="flex gap-1.5">
                        <div className="w-[130px] flex-shrink-0">
                          <EduSelect
                            value={editForm.phoneCode}
                            options={phoneCodes.map((p) => ({ value: p.code, label: p.label }))}
                            onChange={(v) => {
                              setEditForm({ ...editForm, phoneCode: v });
                              if (duplicateErrors.phone) {
                                setDuplicateErrors(prev => ({ ...prev, phone: undefined }));
                              }
                            }}
                            placeholder="+91"
                          />
                        </div>
                        <input type="tel" value={editForm.phoneNumber} placeholder="Phone number"
                          onChange={(e) => {
                            setEditForm({ ...editForm, phoneNumber: e.target.value.replace(/\D/g, "") });
                            if (duplicateErrors.phone) {
                              setDuplicateErrors(prev => ({ ...prev, phone: undefined }));
                            }
                          }}
                          onBlur={async () => {
                            const isDup = await checkEditPhoneExists(editForm.phoneCode, editForm.phoneNumber);
                            if (isDup) {
                              setDuplicateErrors(prev => ({ ...prev, phone: "This phone number already exists." }));
                            } else {
                              setDuplicateErrors(prev => ({ ...prev, phone: undefined }));
                            }
                          }}
                          className={`flex-1 h-8 bg-white border ${(editFormErrors.phone || duplicateErrors.phone) ? "border-rose-400 focus:ring-rose-200" : "border-slate-200 focus:border-violet-500 focus:ring-violet-200"} rounded-lg px-3 text-[12px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors`} />
                      </div>
                      <FieldError msg={editFormErrors.phone || duplicateErrors.phone} />
                    </div>
                    <div>
                      <FieldLabel>Alternate Number</FieldLabel>
                      <div className="flex gap-1.5">
                        <div className="w-[130px] flex-shrink-0">
                          <EduSelect
                            value={editForm.altPhoneCode}
                            options={phoneCodes.map((p) => ({ value: p.code, label: p.label }))}
                            onChange={(v) => setEditForm({ ...editForm, altPhoneCode: v })}
                            placeholder="+91"
                          />
                        </div>
                        <input type="tel" value={editForm.altPhoneNumber} placeholder="Alternate number"
                          onChange={(e) => setEditForm({ ...editForm, altPhoneNumber: e.target.value.replace(/\D/g, "") })}
                          className={`flex-1 h-8 bg-white border ${editFormErrors.altPhone ? "border-rose-400" : "border-slate-200 focus:border-violet-500"} rounded-lg px-3 text-[12px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 ${editFormErrors.altPhone ? "focus:ring-rose-200" : "focus:ring-violet-200"} transition-colors`} />
                      </div>
                      <FieldError msg={editFormErrors.altPhone} />
                    </div>
                  </div>

                  {/* DOB + Gender + Pincode */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                    <div>
                      <FieldLabel required>Date of Birth</FieldLabel>
                      <input type="date" value={editForm.dob}
                        onChange={(e) => {
                          setEditForm({ ...editForm, dob: e.target.value });
                          if (editFormErrors.dob) {
                            setEditFormErrors(prev => { const copy = { ...prev }; delete copy.dob; return copy; });
                          }
                        }}
                        className={inputCls(editFormErrors.dob)} />
                      <FieldError msg={editFormErrors.dob} />
                    </div>
                    <div>
                      <FieldLabel required>Gender</FieldLabel>
                      <EduSelect
                        value={editForm.gender}
                        options={genderOptions.map((g) => ({ value: g, label: g }))}
                        onChange={(v) => {
                          setEditForm({ ...editForm, gender: v });
                          if (editFormErrors.gender) {
                            setEditFormErrors(prev => { const copy = { ...prev }; delete copy.gender; return copy; });
                          }
                        }}
                        placeholder="Select gender"
                        error={editFormErrors.gender}
                      />
                    </div>
                    <div>
                      <FieldLabel required>Pincode</FieldLabel>
                      <input type="text" value={editForm.pincode} placeholder="6-digit pincode"
                        maxLength={6}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, "").slice(0, 6);
                          setEditForm({ ...editForm, pincode: val });
                          if (editFormErrors.pincode) {
                            setEditFormErrors(prev => { const copy = { ...prev }; delete copy.pincode; return copy; });
                          }
                        }}
                        className={inputCls(editFormErrors.pincode)} />
                      <FieldError msg={editFormErrors.pincode} />
                    </div>
                  </div>

                  {/* Country + State + District */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                    <div>
                      <FieldLabel required>Country</FieldLabel>
                      <EduSelect
                        value={editForm.country}
                        options={countriesList.map((c) => ({ value: c, label: c }))}
                        onChange={(v) => {
                          setEditForm({ ...editForm, country: v, state: "", district: "" });
                          setEditFormErrors(prev => {
                            const copy = { ...prev };
                            delete copy.country;
                            delete copy.state;
                            delete copy.district;
                            return copy;
                          });
                        }}
                        placeholder="Select country"
                        error={editFormErrors.country}
                      />
                    </div>
                    <div>
                      <FieldLabel required>State</FieldLabel>
                      <EduSelect
                        value={editForm.state}
                        options={editStatesList.map((s) => ({ value: s, label: s }))}
                        onChange={(v) => {
                          setEditForm({ ...editForm, state: v, district: "" });
                          setEditFormErrors(prev => {
                            const copy = { ...prev };
                            delete copy.state;
                            delete copy.district;
                            return copy;
                          });
                        }}
                        placeholder={editForm.country ? "Select state" : "Select country first"}
                        disabled={editStatesList.length === 0}
                        error={editFormErrors.state}
                      />
                    </div>
                    <div>
                      <FieldLabel required>District / City</FieldLabel>
                      <EduSelect
                        value={editForm.district}
                        options={editDistrictsList.map((d) => ({ value: d, label: d }))}
                        onChange={(v) => {
                          setEditForm({ ...editForm, district: v });
                          setEditFormErrors(prev => {
                            const copy = { ...prev };
                            delete copy.district;
                            return copy;
                          });
                        }}
                        placeholder={editForm.state ? "Select district" : "Select state first"}
                        disabled={editDistrictsList.length === 0}
                        error={editFormErrors.district}
                      />
                    </div>
                  </div>


                  {/* Address */}
                  <div>
                    <FieldLabel required>Address</FieldLabel>

                    <textarea value={editForm.address} rows={2} placeholder="Full address..."
                      onChange={(e) => {
                        const val = e.target.value;
                        setEditForm({ ...editForm, address: val });
                        if (val.length <= 100) {
                          setEditFormErrors((prev) => {
                            const copy = { ...prev };
                            delete copy.address;
                            return copy;
                          });
                        } else {
                          setEditFormErrors((prev) => ({
                            ...prev,
                            address: "Address cannot exceed 100 characters.",
                          }));
                        }
                      }}
                      className={cn(
                        "w-full bg-white border rounded-lg px-3 py-2 text-[12px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors resize-none",
                        editFormErrors.address
                          ? "border-rose-400 focus:ring-rose-200 focus:border-rose-500"
                          : "border-slate-200 focus:ring-violet-200 focus:border-violet-500"
                      )}
                    />
                    <FieldError msg={editFormErrors.address} />
                  </div>

                </div>

                {/* ── SECTION B: ADMISSION DETAILS ──────────────────────── */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-px flex-1 bg-slate-100" />
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-2">Admission Details</span>
                    <div className="h-px flex-1 bg-slate-100" />
                  </div>

                  {/* Course + Batch + Trainer */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                    <div>
                      <FieldLabel required>Course Enrolled</FieldLabel>
                      <EduSelect
                        value={editForm.course}
                        options={coursesSeed.map((c) => ({ value: c, label: c }))}
                        onChange={(v) => setEditForm({ ...editForm, course: v })}
                        placeholder="Select course"
                      />
                      <FieldError msg={editFormErrors.course} />
                    </div>
                    <div>
                      <FieldLabel required>Batch Allocated</FieldLabel>
                      <EduSelect
                        value={editForm.batch}
                        options={batchesSeed.map((b) => ({ value: b, label: b }))}
                        onChange={(v) => setEditForm({ ...editForm, batch: v })}
                        placeholder="Select batch"
                      />
                      <FieldError msg={editFormErrors.batch} />
                    </div>
                    <div>
                      <FieldLabel>Assign Trainer</FieldLabel>
                      <EduSelect
                        value={editForm.trainer}
                        options={trainersList.map((t) => ({ value: t, label: t }))}
                        onChange={(v) => setEditForm({ ...editForm, trainer: v })}
                        placeholder="Select trainer"
                      />
                    </div>
                  </div>

                  {/* Status + Fees + Enrollment ID */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <FieldLabel>Admission Status</FieldLabel>
                      <EduSelect
                        value={editForm.status}
                        options={admissionStatusOptions.map((s) => ({ value: s, label: s }))}
                        onChange={(v) => setEditForm({ ...editForm, status: v as "Active" | "Inactive" })}
                        placeholder="Select status"
                      />
                    </div>
                    <div>
                      <FieldLabel>Fees Paid Progress</FieldLabel>
                      <EduSelect
                        value={editForm.feesProgress}
                        options={feesProgressOptions.map((f) => ({ value: f, label: f }))}
                        onChange={(v) => setEditForm({ ...editForm, feesProgress: v })}
                        placeholder="Select fees status"
                      />
                    </div>
                    <div>
                      <FieldLabel>Enrollment ID</FieldLabel>
                      <input type="text" value={editStudentUsername.current} readOnly
                        className="w-full h-8 bg-slate-50 border border-slate-200 rounded-lg px-3 text-[12px] text-slate-500 font-mono cursor-not-allowed" />
                      <p className="text-[10px] text-slate-400 mt-0.5 font-medium">Read-only</p>
                    </div>
                  </div>
                </div>

                {/* ── SECTION C: ADDITIONAL INFORMATION ─────────────────── */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-px flex-1 bg-slate-100" />
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest px-2">Additional Information</span>
                    <div className="h-px flex-1 bg-slate-100" />
                  </div>

                  {/* Referral + Contact Time */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                    <div>
                      <FieldLabel>Referral Source</FieldLabel>
                      <EduSelect
                        value={editForm.referralSource}
                        options={referralOptions.map((r) => ({ value: r, label: r }))}
                        onChange={(v) => setEditForm({ ...editForm, referralSource: v })}
                        placeholder="How did they hear about us?"
                      />
                    </div>
                    <div>
                      <FieldLabel>Preferred Contact Time</FieldLabel>
                      <EduSelect
                        value={editForm.contactTime}
                        options={contactTimeOptions.map((c) => ({ value: c, label: c }))}
                        onChange={(v) => setEditForm({ ...editForm, contactTime: v })}
                        placeholder="When to contact?"
                      />
                    </div>
                  </div>

                  {/* Admission Date + Notes */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <FieldLabel>Admission Date</FieldLabel>
                      <input type="text" value={editForm.admissionDate} placeholder="e.g. 15/08/2026"
                        onChange={(e) => setEditForm({ ...editForm, admissionDate: e.target.value })}
                        className={inputCls()} />
                    </div>
                    <div>
                      <FieldLabel>Remarks / Notes</FieldLabel>
                      <textarea value={editForm.notes} rows={2} placeholder="Any additional notes..."
                        onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-[12px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-500 transition-colors resize-none" />
                    </div>
                  </div>
                </div>

              </div>

              {/* Modal Footer */}
              <div className="px-5 py-3 border-t border-slate-100 flex justify-end gap-2 bg-slate-50/60 flex-shrink-0">
                <button type="button" onClick={() => { setIsEditModalOpen(false); setEditStudentId(null); }}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-100 text-slate-600 rounded-xl text-[12px] font-semibold transition-colors cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={isSavingEdit}
                  className="px-5 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-[12px] font-semibold transition-all cursor-pointer shadow-sm disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-1.5">
                  {isSavingEdit ? (
                    <><span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving...</>
                  ) : (
                    <><Check className="w-3.5 h-3.5" /> Save Changes</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── ASSIGN TRAINER MODAL ────────────────────────────────────────────── */}
      {isTrainerModalOpen && currentTrainerStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden border border-slate-100">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-indigo-600" />
                <h3 className="font-extrabold text-[13.5px] text-slate-800">Assign Trainer / Faculty</h3>
              </div>
              <button onClick={() => { setIsTrainerModalOpen(false); setCurrentTrainerStudent(null); }}
                className="p-1 rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-all cursor-pointer">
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
                  Currently Assigned: <span className="underline">{currentTrainerStudent.trainer || "None"}</span>
                </p>
              </div>
              <div className="space-y-1.5 text-left">
                <label className="block text-slate-700">Select Trainer / Faculty *</label>
                <EduSelect
                  placeholder="Select Trainer"
                  value={selectedTrainer}
                  options={trainersList.map((t) => ({ value: t, label: t }))}
                  onChange={(val) => setSelectedTrainer(val)}
                />
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setIsTrainerModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-600 font-extrabold text-xs transition-colors cursor-pointer">
                  Cancel
                </button>
                <button type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-xs transition-all cursor-pointer">
                  Assign Trainer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── LOGIN SETUP MODAL ────────────────────────────────────────────────── */}
      {isLoginModalOpen && currentLoginStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden border border-slate-100">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-violet-600" />
                <h3 className="font-extrabold text-[13.5px] text-slate-800">Setup Student Portal Login</h3>
              </div>
              <button onClick={() => { setIsLoginModalOpen(false); setCurrentLoginStudent(null); }}
                className="p-1 rounded-full text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-all cursor-pointer">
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
                <input type="email" required value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="student@example.com"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-violet-500 font-semibold text-slate-800 text-[12px]" />
              </div>
              <div className="space-y-1.5">
                <label className="block text-slate-700">Set Login Password *</label>
                <div className="relative">
                  <input type={showLoginPassword ? "text" : "password"} required value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)} placeholder="Enter password"
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 pr-10 focus:outline-none focus:border-violet-500 font-semibold text-slate-800 text-[12px]" />
                  <button type="button" onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer">
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setIsLoginModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-600 font-extrabold text-xs transition-colors cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={isSavingLogin}
                  className="px-5 py-2 bg-violet-600 hover:bg-violet-700 text-white font-extrabold text-xs rounded-xl shadow-xs transition-all cursor-pointer disabled:opacity-60 flex items-center gap-2">
                  {isSavingLogin ? "Saving..." : "Save Login Credentials"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── PORTAL ACTION MENU ───────────────────────────────────────────────── */}
      {activeActionsId !== null && dropdownCoords && mounted && typeof document !== "undefined" && createPortal(
        <>
          <div className="fixed inset-0 z-[9998] bg-transparent"
            onClick={(e) => { e.stopPropagation(); setActiveActionsId(null); setDropdownCoords(null); }} />
          <div
            style={{ position: "fixed", top: dropdownCoords.top, left: dropdownCoords.left, width: "11rem" }}
            className="bg-white border border-slate-150 rounded-xl shadow-lg p-1.5 z-[9999] text-left space-y-0.5 animate-in fade-in slide-in-from-top-2 duration-150"
            onClick={(e) => e.stopPropagation()}>
            {(() => {
              const student = students.find((s) => s.id === activeActionsId);
              if (!student) return null;
              return (
                <>
                  <button onClick={() => handleOpenTrainerModal(student)}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors">
                    <UserCheck className="w-4 h-4 text-indigo-500" /><span>Assign Trainer</span>
                  </button>
                  <button onClick={() => handleOpenEditModal(student)}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors">
                    <Edit className="w-4 h-4 text-slate-400" /><span>Edit Details</span>
                  </button>
                  <button onClick={() => handleOpenLoginModal(student)}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-violet-50 hover:text-[#613AF5] rounded-lg cursor-pointer font-semibold text-[12px] transition-colors">
                    <Key className="w-4 h-4 text-violet-500" /><span>Setup Login</span>
                  </button>
                  <div className="border-t border-slate-100 my-1" />
                  <button onClick={() => handleDeleteAdmission(student)}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors">
                    <Trash2 className="w-4 h-4 text-rose-500" /><span>Delete Record</span>
                  </button>
                </>
              );
            })()}
          </div>
        </>,
        document.body
      )}

      {deleteConfirmStudent && mounted && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 bg-slate-900/40 z-[9999] flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border border-slate-200/90 rounded-2xl w-full max-w-md shadow-2xl p-6 text-left space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 flex-shrink-0">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">Delete Admission Record</h3>
                <p className="text-[12px] text-slate-500 font-semibold mt-0.5">Are you sure you want to delete this record?</p>
              </div>
            </div>
            <p className="text-[13px] text-slate-600 font-medium">
              This will permanently remove the admission record for <strong className="text-slate-800">{deleteConfirmStudent.name}</strong> ({deleteConfirmStudent.course}). This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isDeletingAdmission}
                onClick={() => setDeleteConfirmStudent(null)}
                className="h-10 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingAdmission}
                onClick={confirmDeleteAdmission}
                className="h-10 px-5 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-[13px] shadow-sm cursor-pointer transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {isDeletingAdmission ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
