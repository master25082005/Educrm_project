"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import { useSearchParams } from "next/navigation";
import { jsPDF } from "jspdf";
import CSVImporter, { FieldDefinition } from "@/app/components/CSVImporter";
import { exportToCSV } from "@/app/components/csvUtils";
import { supabase } from "@/lib/supabaseClient";
import AdmissionManagerKPICard from "@/components/admission-manager/AdmissionManagerKPICard";

interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string;
  course: string;
  source: string;
  status: string;
  assigned: string;
  assigned_telecaller_id?: string | null;
  avatar: string;
  staffAvatar: string;
  created: string;
  created_at?: string;
  dob?: string;
  gender?: string;
  altPhone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
  batch?: string;
  score?: string;
  hearAboutUs?: string;
  preferredContactTime?: string;
  nextFollowUpDate?: string;
  notes?: string;
}

const getStaffInitials = (name: string) => {
  return name ? name.split(" ").map(n => n[0]).join("") : "ST";
};

const getAvatarStyle = (name: string) => {
  const char = name ? name[0].toUpperCase() : "A";
  const colors: Record<string, string> = {
    A: "bg-indigo-50 text-indigo-600 border-indigo-100/80",
    B: "bg-blue-50 text-blue-600 border-blue-100/80",
    C: "bg-cyan-50 text-cyan-600 border-cyan-100/80",
    D: "bg-teal-50 text-teal-600 border-teal-100/80",
    E: "bg-emerald-50 text-emerald-600 border-emerald-100/80",
    F: "bg-green-50 text-green-600 border-green-100/80",
    H: "bg-yellow-50 text-yellow-600 border-yellow-100/80",
    I: "bg-amber-50 text-amber-600 border-amber-100/80",
    K: "bg-orange-50 text-orange-600 border-orange-100/80",
    M: "bg-rose-50 text-rose-600 border-rose-100/80",
    P: "bg-purple-50 text-purple-600 border-purple-100/80",
    R: "bg-violet-50 text-violet-600 border-violet-100/80",
    S: "bg-indigo-50 text-indigo-600 border-indigo-100/80",
    V: "bg-pink-50 text-pink-600 border-pink-100/80",
  };
  return colors[char] || "bg-slate-50 text-slate-600 border-slate-100/80";
};

const getStaffAvatarBg = (name: string) => {
  if (name === "Neha Sharma") return "bg-rose-50 text-rose-600 border-rose-100/80";
  if (name === "Rahul Verma") return "bg-emerald-50 text-emerald-600 border-emerald-100/80";
  if (name === "Pooja Mehta") return "bg-amber-50 text-amber-600 border-amber-100/80";
  return "bg-violet-50 text-violet-600 border-violet-100/80";
};
import {
  Search,
  Plus,
  Download,
  Upload,
  Filter,
  Calendar,
  Eye,
  Pencil,
  Trash2,
  Users,
  UserPlus,
  Phone,
  Clock,
  Target,
  ChevronLeft,
  ChevronRight,
  GitBranch,
  FileText,
  UserCheck,
  X,
  Check,
  MoreVertical,
  Info,
  AlertCircle,
  MoreHorizontal,
  ArrowLeft,
  HelpCircle,
  ExternalLink,
  CheckCircle2,
  User
} from "lucide-react";

import EduSelect from "@/components/ui/EduSelect";

// Function to generate mock leads (cleared for Supabase)
const generateMockLeads = () => [];

const indiaStatesList = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal"
];

const indiaStateCitiesMap: Record<string, string[]> = {
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Kurnool", "Kakinada", "Tirupati", "Rajamahendravaram", "Kadapa", "Anantapur", "Eluru"],
  "Arunachal Pradesh": ["Itanagar", "Naharlagun", "Pasighat", "Namsai", "Ziro"],
  "Assam": ["Guwahati", "Silchar", "Dibrugarh", "Jorhat", "Nagaon", "Tinsukia", "Tezpur"],
  "Bihar": ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Purnia", "Darbhanga", "Bihar Sharif", "Arrah", "Begusarai"],
  "Chhattisgarh": ["Raipur", "Bhilai", "Bilaspur", "Korba", "Rajnandgaon", "Jagdalpur", "Durg"],
  "Goa": ["Panaji", "Margao", "Vasco da Gama", "Mapusa", "Ponda"],
  "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar", "Junagadh", "Gandhinagar", "Nadiad", "Anand"],
  "Haryana": ["Faridabad", "Gurugram", "Panipat", "Ambala", "Yamunanagar", "Rohtak", "Hisar", "Karnal", "Sonipat"],
  "Himachal Pradesh": ["Shimla", "Dharamshala", "Solan", "Mandi", "Bilaspur", "Kullu", "Hamirpur"],
  "Jharkhand": ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro Steel City", "Deoghar", "Hazaribagh", "Giridih"],
  "Karnataka": ["Bengaluru", "Mysuru", "Hubballi-Dharwad", "Mangaluru", "Belagavi", "Davanagere", "Ballari", "Tumakuru", "Shivamogga", "Kalaburagi"],
  "Kerala": ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Kollam", "Alappuzha", "Palakkad", "Kottayam", "Kannur", "Manjeri"],
  "Madhya Pradesh": ["Indore", "Bhopal", "Jabalpur", "Gwalior", "Ujjain", "Sagar", "Dewas", "Satna", "Ratlam", "Rewa"],
  "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Thane", "Pimpri-Chinchwad", "Nashik", "Kalyan-Dombivli", "Vasai-Virar", "Aurangabad", "Navi Mumbai", "Solapur", "Kolhapur"],
  "Manipur": ["Imphal", "Churachandpur", "Thoubal", "Kakching"],
  "Meghalaya": ["Shillong", "Tura", "Nongstoin", "Jowai"],
  "Mizoram": ["Aizawl", "Lunglei", "Saiha", "Champhai"],
  "Nagaland": ["Dimapur", "Kohima", "Mokokchung", "Tuensang"],
  "Odisha": ["Bhubaneswar", "Cuttack", "Rourkela", "Berhampur", "Sambalpur", "Puri", "Balasore", "Bhadrak"],
  "Punjab": ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda", "Mohali", "Hoshiarpur", "Pathankot"],
  "Rajasthan": ["Jaipur", "Jodhpur", "Kota", "Bikaner", "Ajmer", "Udaipur", "Bhilwara", "Alwar", "Sikar", "Bharatpur"],
  "Sikkim": ["Gangtok", "Namchi", "Geyzing", "Mangan"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Erode", "Vellore", "Thoothukudi", "Dindigul", "Thanjavur", "Nagercoil", "Kanchipuram", "Tiruppur", "Cuddalore"],
  "Telangana": ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Ramagundam", "Khammam", "Mahbubnagar", "Nalgonda"],
  "Tripura": ["Agartala", "Dharmanagar", "Udaipur", "Kailasahar"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Ghaziabad", "Agra", "Meerut", "Varanasi", "Prayagraj", "Bareilly", "Aligarh", "Moradabad", "Noida", "Gorakhpur", "Jhansi"],
  "Uttarakhand": ["Dehradun", "Haridwar", "Haldwani", "Roorkee", "Rudrapur", "Kashipur", "Rishikesh"],
  "West Bengal": ["Kolkata", "Howrah", "Darjeeling", "Siliguri", "Asansol", "Durgapur", "Bardhaman", "Malda", "Kharagpur", "Haldia"],
  "Andaman and Nicobar Islands": ["Port Blair", "Garacharma", "Bambooflat"],
  "Chandigarh": ["Chandigarh"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Silvassa", "Daman", "Diu"],
  "Delhi": ["New Delhi", "Dwarka", "Rohini", "Vasant Kunj", "Karol Bagh", "Shahdara", "Saket", "Pitampura"],
  "Jammu and Kashmir": ["Srinagar", "Jammu", "Anantnag", "Baramulla", "Kathua", "Sopore"],
  "Ladakh": ["Leh", "Kargil"],
  "Lakshadweep": ["Kavaratti", "Agatti", "Minicoy"],
  "Puducherry": ["Puducherry", "Karaikal", "Ozhukarai", "Mahe", "Yanam"]
};

const usStatesList = [
  "California", "New York", "Texas", "Florida", "Illinois", "Pennsylvania", "Ohio", "Georgia", 
  "North Carolina", "Michigan", "Washington", "Virginia"
];

const usStateCitiesMap: Record<string, string[]> = {
  "California": ["Los Angeles", "San Francisco", "San Diego", "San Jose", "Sacramento"],
  "New York": ["New York City", "Buffalo", "Rochester", "Syracuse", "Albany"],
  "Texas": ["Houston", "San Antonio", "Dallas", "Austin", "Fort Worth"],
  "Florida": ["Miami", "Orlando", "Tampa", "Jacksonville", "Tallahassee"],
  "Illinois": ["Chicago", "Aurora", "Naperville", "Joliet", "Rockford"],
  "Washington": ["Seattle", "Spokane", "Tacoma", "Vancouver", "Bellevue"]
};

function LeadsContent() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [dateRange, setDateRange] = useState<{ from: string; to: string } | undefined>(undefined);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [editFormErrors, setEditFormErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const readDateRange = () => {
      try {
        const f = sessionStorage.getItem("role_layout_start_date");
        const t = sessionStorage.getItem("role_layout_end_date");
        if (f && t && f !== "" && t !== "") return { from: f, to: t };
      } catch {}
      return undefined;
    };
    setDateRange(readDateRange());

    const drInterval = setInterval(() => {
      const newRange = readDateRange();
      setDateRange(prev => {
        if (JSON.stringify(prev) !== JSON.stringify(newRange)) {
          return newRange;
        }
        return prev;
      });
    }, 2000);

    return () => clearInterval(drInterval);
  }, []);

  // Dynamic Telecallers list and map (moved to top of LeadsContent to prevent TS2448)
  const [telecallersList, setTelecallersList] = useState<{ id: string; name: string }[]>([]);
  const [loadingTelecallers, setLoadingTelecallers] = useState<boolean>(true);
  const [telecallersError, setTelecallersError] = useState<string | null>(null);
  const [usersMap, setUsersMap] = useState<Record<string, string>>({});

  const leadFields: FieldDefinition[] = [
    { key: "name", label: "Full Name", required: true },
    { key: "email", label: "Email Address" },
    { key: "phone", label: "Phone Number", required: true },
    { key: "course", label: "Preferred Course", defaultValue: "B.Tech (CSE)" },
    { key: "source", label: "Lead Source", defaultValue: "Website" },
    { key: "status", label: "Lead Status", defaultValue: "New" },
    { key: "assigned", label: "Assigned Counsellor", defaultValue: "Neha Sharma" }
  ];

  const formatDate = (isoString?: string) => {
    if (!isoString) return "Today";
    const date = new Date(isoString);
    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  // Shared lead mapper — used for both initial fetch and realtime events
  const mapLeadRow = useCallback((l: any): Lead => ({
    id: l.id,
    name: l.name,
    email: l.email || "",
    phone: l.phone || "",
    course: l.course,
    source: l.source,
    status: l.status,
    assigned: l.counsellor,
    avatar: l.avatar || (l.name ? l.name[0].toUpperCase() : "L"),
    staffAvatar: getStaffInitials(l.counsellor || "Neha Sharma"),
    created: formatDate(l.created_at),
    dob: l.dob || "",
    gender: l.gender || "",
    altPhone: l.alt_phone || "",
    address: l.address || "",
    city: l.city || "",
    state: l.state || "",
    country: l.country || "",
    pincode: l.pincode || "",
    batch: l.batch || "",
    score: l.score || "",
    hearAboutUs: l.hear_about_us || "",
    preferredContactTime: l.preferred_contact_time || "",
    nextFollowUpDate: l.next_follow_up_date || "",
    notes: l.notes || "",
    created_at: l.created_at
  }), []);

  // Reusable fetch — call after any successful mutation to guarantee UI sync
  const fetchLeads = useCallback(async (currentUsersMap?: Record<string, string>) => {
    const { data } = await supabase
      .from("leads")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) {
      const mapToUse = currentUsersMap || usersMap;
      setLeads(data.map(l => ({
        id: l.id,
        name: l.name,
        email: l.email || "",
        phone: l.phone || "",
        course: l.course,
        source: l.source,
        status: l.status,
        assigned: l.assigned_telecaller_id ? (mapToUse[l.assigned_telecaller_id] || l.counsellor || "Unassigned") : (l.counsellor || "Unassigned"),
        assigned_telecaller_id: l.assigned_telecaller_id,
        avatar: l.avatar || (l.name ? l.name[0].toUpperCase() : "L"),
        staffAvatar: getStaffInitials(l.assigned_telecaller_id ? (mapToUse[l.assigned_telecaller_id] || l.counsellor || "Unassigned") : (l.counsellor || "Unassigned")),
        created: formatDate(l.created_at),
        dob: l.dob || "",
        gender: l.gender || "",
        altPhone: l.alt_phone || "",
        address: l.address || "",
        city: l.city || "",
        state: l.state || "",
        country: l.country || "",
        pincode: l.pincode || "",
        batch: l.batch || "",
        score: l.score || "",
        hearAboutUs: l.hear_about_us || "",
        preferredContactTime: l.preferred_contact_time || "",
        nextFollowUpDate: l.next_follow_up_date || "",
        notes: l.notes || "",
        created_at: l.created_at
      })));
    }
  }, [usersMap]);

  const loadUsersAndLeads = useCallback(async () => {
    try {
      setLoadingTelecallers(true);
      setTelecallersError(null);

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

      let usersQuery = supabase
        .from("users")
        .select("id, name, email, role, status, institute_id");

      if (userInstId) {
        usersQuery = usersQuery.or(`institute_id.eq.${userInstId},institute_id.is.null`);
      }

      const { data: usersData, error: usersErr } = await usersQuery;
      if (usersErr) {
        console.error("Error loading users for telecallers:", usersErr);
        setTelecallersError("Unable to load telecallers");
      }

      let activeTelecallers: { id: string; name: string }[] = [];
      const newMap: Record<string, string> = {};
      if (usersData) {
        usersData.forEach(u => {
          const displayName = u.name || u.email || "Telecaller";
          newMap[u.id] = displayName;
          if (u.role === "Telecaller") {
            activeTelecallers.push({ id: u.id, name: displayName });
          }
        });
      }
      setUsersMap(newMap);
      setTelecallersList(activeTelecallers);

      await fetchLeads(newMap);
    } catch (err) {
      console.error("loadUsersAndLeads exception:", err);
      setTelecallersError("Unable to load telecallers");
    } finally {
      setLoadingTelecallers(false);
    }
  }, [fetchLeads]);

  useEffect(() => {
    loadUsersAndLeads();

    const leadsChannel = supabase
      .channel("leads_page_realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "leads" }, () => {
        loadUsersAndLeads();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(leadsChannel);
    };
  }, [loadUsersAndLeads]);

  const handleImportLeads = async (data: any[]) => {
    const sanitizeLeadStatus = (st?: string) => {
      if (!st || st === "New" || st === "New Leads") return "New Leads";
      if (st === "In Progress") return "Follow up";
      return st;
    };

    const leadsToInsert = data.map((item) => ({
      name: item.name,
      email: item.email || `${item.name.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
      phone: item.phone,
      course: item.course || "B.Tech (CSE)",
      source: item.source || "Website",
      status: sanitizeLeadStatus(item.status),
      counsellor: item.assigned || "Neha Sharma",
      last_contact: "Just now"
    }));

    const { error: err } = await supabase.from("leads").insert(leadsToInsert);
    if (err) {
      addToast(`Error importing leads: ${err.message}`, "warning");
    } else {
      addToast(`${leadsToInsert.length} leads imported successfully!`);
      setIsImportOpen(false);
    }
  };

  const handleExportLeads = () => {
    if (!leads || leads.length === 0) {
      addToast("No data available. There is no data to export.", "warning");
      return;
    }
    const exportHeaders = [
      { key: "name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "course", label: "Course" },
      { key: "source", label: "Source" },
      { key: "status", label: "Status" },
      { key: "assigned", label: "Assigned" },
      { key: "created", label: "Created Date" }
    ];
    exportToCSV(leads, exportHeaders, "Leads_export.csv");
  };

  const searchParams = useSearchParams();
  const searchQuery = searchParams?.get("search") || "";

  const [statusFilter, setStatusFilter] = useState("All");
  const [sourceFilter, setSourceFilter] = useState("All");
  const [courseFilter, setCourseFilter] = useState("All");
  const [branchFilter, setBranchFilter] = useState("All");

  const [selectedpopupLeads, setSelectedpopupLeads] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // Stats computed dynamically from leads
  const stats = useMemo(() => {
    const total = leads.length;
    const newLeads = leads.filter(l => l.status === "New" || l.status === "New Leads").length;
    const contacted = leads.filter(l => l.status === "Contacted").length;
    const inProgress = leads.filter(l => l.status === "In Progress" || l.status === "Follow up").length;
    const converted = leads.filter(l => l.status === "Converted").length;
    return { total, newLeads, contacted, inProgress, converted };
  }, [leads]);

  // Modal State
  const [isAddLeadOpen, setIsAddLeadOpen] = useState(false);
  const [formStep, setFormStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [duplicateErrors, setDuplicateErrors] = useState<{ phone?: string; email?: string }>({});
  const [showCard, setShowCard] = useState<boolean>(false);
  const [editcard,seteditcard] = useState<boolean>(false);
  const [newLeadName, setNewLeadName] = useState("");
  const [newLeadEmail, setNewLeadEmail] = useState("");
  const [newLeadPhone, setNewLeadPhone] = useState("");
  const [newLeadCourse, setNewLeadCourse] = useState("B.Tech (CSE)");
  const [newLeadSource, setNewLeadSource] = useState("Website");
  const [newLeadStatus, setNewLeadStatus] = useState("New Leads");
  const [newLeadAssigned, setNewLeadAssigned] = useState("");


  // Assign Telecaller Modal
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [assignLeadItem, setAssignLeadItem] = useState<Lead | null>(null);
  const [selectedTelecallerId, setSelectedTelecallerId] = useState("");

  // Create Follow Up Modal
  const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false);
  const [followUpLeadItem, setFollowUpLeadItem] = useState<Lead | null>(null);
  const [followUpType, setFollowUpType] = useState<"Call" | "WhatsApp" | "Email" | "Meeting">("Call");
  const [followUpDate, setFollowUpDate] = useState("");
  const [followUpTime, setFollowUpTime] = useState("");
  const [followUpRemarks, setFollowUpRemarks] = useState("");
  const [followUpAssignedTo, setFollowUpAssignedTo] = useState("");

  // Redesigned Add Lead Field States
  const [newLeadPhonePrefix, setNewLeadPhonePrefix] = useState("+91");
  const [newLeadDob, setNewLeadDob] = useState("");
  const [newLeadGender, setNewLeadGender] = useState("");
  const [newLeadAltPhonePrefix, setNewLeadAltPhonePrefix] = useState("+91");
  const [newLeadAltPhone, setNewLeadAltPhone] = useState("");
  const [newLeadAddress, setNewLeadAddress] = useState("");
  const [newLeadCity, setNewLeadCity] = useState("");
  const [newLeadState, setNewLeadState] = useState("");
  const [newLeadCountry, setNewLeadCountry] = useState("");
  const [newLeadPincode, setNewLeadPincode] = useState("");
  const [newLeadBatch, setNewLeadBatch] = useState("");
  const [newLeadScore, setNewLeadScore] = useState("");
  const [newLeadHearAboutUs, setNewLeadHearAboutUs] = useState("");
  const [newLeadPreferredContactTime, setNewLeadPreferredContactTime] = useState("");
  const [newLeadNextFollowUpDate, setNewLeadNextFollowUpDate] = useState("");
  const [newLeadNotes, setNewLeadNotes] = useState("");
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);

  // Edit Lead State — mirrors all fields from Add Lead
  const [editLeadId, setEditLeadId] = useState<number | null>(null);
  const [editLeadName, setEditLeadName] = useState("");
  const [editLeadEmail, setEditLeadEmail] = useState("");
  const [editLeadPhone, setEditLeadPhone] = useState("");
  const [editLeadCourse, setEditLeadCourse] = useState("");
  const [editLeadSource, setEditLeadSource] = useState("");
  const [editLeadStatus, setEditLeadStatus] = useState("");
  const [editLeadAssigned, setEditLeadAssigned] = useState("");
  // Extended edit fields (mirrors Add Lead steps 1 & 3)
  const [editLeadDob, setEditLeadDob] = useState("");
  const [editLeadGender, setEditLeadGender] = useState("");
  const [editLeadAltPhone, setEditLeadAltPhone] = useState("");
  const [editLeadAddress, setEditLeadAddress] = useState("");
  const [editLeadCity, setEditLeadCity] = useState("");
  const [editLeadState, setEditLeadState] = useState("");
  const [editLeadCountry, setEditLeadCountry] = useState("");
  const [editLeadPincode, setEditLeadPincode] = useState("");
  const [editLeadBatch, setEditLeadBatch] = useState("");
  const [editLeadScore, setEditLeadScore] = useState("");
  const [editLeadHearAboutUs, setEditLeadHearAboutUs] = useState("");
  const [editLeadPreferredContactTime, setEditLeadPreferredContactTime] = useState("");
  const [editLeadNextFollowUpDate, setEditLeadNextFollowUpDate] = useState("");
  const [editLeadNotes, setEditLeadNotes] = useState("");
  const [editLeadAvatar, setEditLeadAvatar] = useState("");
  const [editProfileImage, setEditProfileImage] = useState<File | null>(null);
  const [editProfileImagePreview, setEditProfileImagePreview] = useState<string | null>(null);

  // Toast Notification
  const [toast, setToast] = useState<{ id: number; message: string; type: string } | null>(null);
  const addToast = (message: string, type = "success") => {
    setToast({ id: Date.now(), message, type });
  };
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; left: number; openUpward: boolean } | null>(null);
  const [mounted, setMounted] = useState(false);
  const [deleteConfirmLead, setDeleteConfirmLead] = useState<Lead | null>(null);
  const [isDeletingLead, setIsDeletingLead] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleToggleActions = (e: React.MouseEvent<HTMLButtonElement>, lead: Lead) => {
    e.stopPropagation();
    if (activeDropdownId === lead.id) {
      setActiveDropdownId(null);
      setDropdownCoords(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const popoverHeight = 260;
      const popoverWidth = 190;
      const spaceBelow = window.innerHeight - rect.bottom - 12;
      const spaceAbove = rect.top - 12;
      const openUpward = spaceBelow < popoverHeight && spaceAbove > spaceBelow;
      const top = openUpward ? rect.top - popoverHeight - 6 : rect.bottom + 6;
      let left = rect.right - popoverWidth;
      if (left < 12) left = 12;
      if (left + popoverWidth > window.innerWidth - 12) left = window.innerWidth - popoverWidth - 12;
      setDropdownCoords({ top, left, openUpward });
      setActiveDropdownId(lead.id);
    }
  };

  const confirmDeleteLead = async () => {
    if (!deleteConfirmLead) return;
    setIsDeletingLead(true);
    try {
      const { error: err } = await supabase
        .from("leads")
        .delete()
        .eq("id", deleteConfirmLead.id);
      if (err) {
        addToast(`Error deleting lead: ${err.message}`, "warning");
        return;
      }
      setLeads((prev) => prev.filter((item) => item.id !== deleteConfirmLead.id));
      addToast(`Lead "${deleteConfirmLead.name}" deleted successfully.`, "info");
      setDeleteConfirmLead(null);
    } catch (err: any) {
      console.error("Delete exception:", err);
      addToast("Failed to delete lead.", "warning");
    } finally {
      setIsDeletingLead(false);
    }
  };

  React.useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);
 

  // Avatar style helper functions moved to module level to prevent closure dependencies

  // Filtering Logic
  const filteredLeadsList = useMemo(() => {
    return leads.filter((lead) => {
      const matchesSearch =
        lead.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lead.phone.includes(searchQuery);

      const matchesStatus = statusFilter === "All" || 
        (statusFilter === "New" && (lead.status === "New" || lead.status === "New Leads")) ||
        (statusFilter === "In Progress" && (lead.status === "In Progress" || lead.status === "Follow up")) ||
        lead.status === statusFilter;
      const matchesSource = sourceFilter === "All" || lead.source === sourceFilter;
      const matchesCourse = courseFilter === "All" || lead.course === courseFilter;

      // Date filter on lead creation
      if (dateRange) {
        const leadDate = lead.created_at ? new Date(lead.created_at) : new Date();
        const start = new Date(`${dateRange.from}T00:00:00.000Z`);
        const end = new Date(`${dateRange.to}T23:59:59.999Z`);
        if (leadDate < start || leadDate > end) return false;
      }

      return matchesSearch && matchesStatus && matchesSource && matchesCourse;
    });
  }, [leads, searchQuery, statusFilter, sourceFilter, courseFilter, dateRange]);

  // Pagination Slicing
  const paginatedLeadsList = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredLeadsList.slice(start, start + pageSize);
  }, [filteredLeadsList, currentPage, pageSize]);
 //show card
  const handleshowcard = (id: number) => {
    const lead = leads.find((item) => item.id === id);
    if (!lead) return; 
    setShowCard(true);
    setSelectedpopupLeads(lead);
  };
//Edit Card
const handleEditLead = (id: number) => {
  const lead = leads.find((item) => item.id === id);
  if (!lead) return;
  setEditLeadId(lead.id);
  setEditLeadName(lead.name);
  setEditLeadEmail(lead.email || "");
  setEditLeadPhone(lead.phone || "");
  setEditLeadCourse(lead.course || "");
  setEditLeadSource(lead.source || "");
  setEditLeadStatus(lead.status || "");
  setEditLeadAssigned(lead.assigned_telecaller_id || "");
  // Populate all extended fields from the stored lead record
  setEditLeadDob(lead.dob || "");
  setEditLeadGender(lead.gender || "");
  setEditLeadAltPhone(lead.altPhone || "");
  setEditLeadAddress(lead.address || "");
  setEditLeadCountry(lead.country || "");
  setEditLeadState(lead.state || "");
  setEditLeadCity(lead.city || "");
  setEditLeadPincode(lead.pincode || "");
  setEditLeadBatch(lead.batch || "");
  setEditLeadScore(lead.score || "");
  setEditLeadHearAboutUs(lead.hearAboutUs || "");
  setEditLeadPreferredContactTime(lead.preferredContactTime || "");
  setEditLeadNextFollowUpDate(lead.nextFollowUpDate || "");
  setEditLeadNotes(lead.notes || "");
  setEditLeadAvatar(lead.avatar || "");
  setEditProfileImage(null);
  setEditProfileImagePreview(lead.avatar || null);
  setEditFormErrors({});
  setDuplicateErrors({});
  seteditcard(true);
};

const handleSaveEditLead = async (e: React.FormEvent) => {
  e.preventDefault();
  if (isSaving) return;

  // Validate Edit Form
  const errors: Record<string, string> = {};
  if (!editLeadName.trim()) {
    errors.name = "Full Name is required.";
  }
  const trimmedPhone = editLeadPhone.trim().replace(/[\s-]/g, "");
  if (!trimmedPhone) {
    errors.phone = "Phone Number is required.";
  } else if (!/^\d{5,15}$/.test(trimmedPhone)) {
    errors.phone = "Please enter a valid phone number (5 to 15 digits).";
  }
  if (editLeadEmail.trim()) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editLeadEmail.trim())) {
      errors.email = "Please enter a valid email address.";
    }
  }
  if (!editLeadCourse) {
    errors.course = "Course is required.";
  }
  if (!editLeadSource) {
    errors.source = "Lead Source is required.";
  }
  if (!editLeadStatus) {
    errors.status = "Status is required.";
  }
  if (!editLeadAssigned) {
    errors.assigned = "Please select a Telecaller.";
  }
  if (!editLeadCountry) {
    errors.country = "Country is required.";
  }
  if (editLeadPincode.trim()) {
    if (editLeadPincode.trim().length !== 6) {
      errors.pincode = "Pincode must be exactly 6 numeric digits.";
    }
  }

  setEditFormErrors(errors);
  if (Object.keys(errors).length > 0) {
    addToast("Please fix the validation errors in the form.", "warning");
    return;
  }

  const isDupEmail = await checkLeadEmailExists(editLeadEmail, editLeadId);
  const isDupPhone = await checkLeadPhoneExists(editLeadPhone, undefined, editLeadId);
  if (isDupEmail || isDupPhone) {
    const newDups: any = {};
    if (isDupEmail) newDups.email = "This email address already exists.";
    if (isDupPhone) newDups.phone = "This phone number already exists.";
    setDuplicateErrors(newDups);
    addToast("Please correct duplicate values.", "warning");
    return;
  }

  setIsSaving(true);

  let uploadedAvatarUrl = editLeadAvatar;
  if (editProfileImage) {
    try {
      const fileExt = editProfileImage.name.split('.').pop() || 'png';
      const filePath = `lead-avatars/${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from("trainer-profile-images")
        .upload(filePath, editProfileImage, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("trainer-profile-images")
        .getPublicUrl(filePath);

      uploadedAvatarUrl = urlData.publicUrl;
    } catch (uploadExc: any) {
      console.error("Error uploading avatar:", uploadExc);
      addToast("Failed to upload profile picture, updating lead without new avatar.", "warning");
    }
  }

  const avatarToSave = editProfileImagePreview ? uploadedAvatarUrl : null;

  if (editLeadAssigned) {
    const { error: fuErr } = await supabase
      .from("follow_ups")
      .update({ assigned_to: editLeadAssigned })
      .eq("lead_id", editLeadId)
      .in("status", ["Pending", "Upcoming", "Overdue"]);

    if (fuErr) {
      console.error("Warning: Failed to reassign active follow-ups in edit:", fuErr);
    }
  }

  const { error: err } = await supabase
    .from("leads")
    .update({
      name: editLeadName.trim(),
      email: editLeadEmail.trim() || null,
      phone: editLeadPhone.trim(),
      course: editLeadCourse,
      source: editLeadSource,
      status: editLeadStatus,
      counsellor: usersMap[editLeadAssigned] || editLeadAssigned,
      assigned_telecaller_id: editLeadAssigned,
      // Extended fields
      dob: editLeadDob || null,
      gender: editLeadGender || null,
      alt_phone: editLeadAltPhone.trim() || null,
      address: editLeadAddress.trim() || null,
      city: editLeadCity || null,
      state: editLeadState || null,
      country: editLeadCountry || null,
      pincode: editLeadPincode.trim() || null,
      batch: editLeadBatch || null,
      score: editLeadScore || null,
      hear_about_us: editLeadHearAboutUs || null,
      preferred_contact_time: editLeadPreferredContactTime || null,
      next_follow_up_date: editLeadNextFollowUpDate || null,
      notes: editLeadNotes.trim() || null,
      avatar: avatarToSave
    })
    .eq("id", editLeadId);

  setIsSaving(false);

  if (err) {
    addToast(`Error updating lead: ${err.message}`, "warning");
    return;
  }

  // Re-fetch to guarantee the table reflects the saved data immediately
  await fetchLeads();

  addToast("Lead details updated successfully!");
  seteditcard(false);
  setEditFormErrors({});
  setDuplicateErrors({});
  if (editProfileImagePreview && !editProfileImagePreview.startsWith("http")) {
    URL.revokeObjectURL(editProfileImagePreview);
  }
  setEditProfileImage(null);
  setEditProfileImagePreview(null);
};

// Convert Lead to Student (System Workflow Action)
const handleConvertToStudent = async (lead: Lead) => {
  try {
    const enrId = `ENR-2025-${Math.floor(1000 + Math.random() * 9000)}`;
    const studentEmail = lead.email || `${lead.name.toLowerCase().replace(/[^a-z0-9]/g, ".")}@gmail.com`;

    // 1. Insert into public.students table
    const { error: studentErr } = await supabase
      .from("students")
      .insert({
        name: lead.name,
        username: enrId,
        course: lead.course || "B.Tech (CSE)",
        batch: lead.batch || "Morning M1",
        status: "Active",
        phone: lead.phone,
        email: studentEmail,
        dob: lead.dob || "",
        gender: lead.gender || "",
        city: lead.city || "",
        state: lead.state || "",
        country: lead.country || "India",
        pincode: lead.pincode || "",
        address: lead.address || "",
        referral_source: lead.source || "Website",
        contact_time: lead.preferredContactTime || "Morning",
        notes: lead.notes || `Converted from Lead #${lead.id} by Admission Manager.`
      });

    if (studentErr) {
      addToast(`Error converting lead to student: ${studentErr.message}`, "warning");
      return;
    }

    // 2. Provision User account for Student Portal
    await supabase.from("users").upsert([
      {
        id: crypto.randomUUID(),
        name: lead.name,
        email: studentEmail,
        phone: lead.phone || "",
        role: "Student",
        status: "Active"
      }
    ], { onConflict: "email" });

    // 3. Update status in leads table to 'Converted'
    await supabase
      .from("leads")
      .update({ status: "Converted" })
      .eq("id", lead.id);

    setLeads((prev) =>
      prev.map((l) => (l.id === lead.id ? { ...l, status: "Converted" } : l))
    );

    addToast(`Successfully converted ${lead.name} to Student (${enrId})!`, "success");
  } catch (err: any) {
    console.error("Error converting lead:", err);
    addToast(`Conversion failed: ${err.message || "Unknown error"}`, "warning");
  }
};

// Assign Counsellor / Telecaller to Lead
const handleAssignCounsellor = async (leadId: number, counsellorName: string) => {
  const { error: err } = await supabase
    .from("leads")
    .update({ counsellor: counsellorName })
    .eq("id", leadId);

  if (err) {
    addToast(`Error assigning telecaller: ${err.message}`, "warning");
    return;
  }

  setLeads((prev) =>
    prev.map((l) => (l.id === leadId ? { ...l, assigned: counsellorName, staffAvatar: getStaffInitials(counsellorName) } : l))
  );
  addToast(`Assigned Lead #${leadId} to Telecaller ${counsellorName}!`, "success");
};





  const validateForm = () => {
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

  const checkLeadEmailExists = async (emailVal: string, excludeId?: number | null) => {
    if (!emailVal.trim()) return false;
    let query = supabase
      .from("leads")
      .select("id")
      .ilike("email", emailVal.trim().toLowerCase());
    if (excludeId) {
      query = query.neq("id", excludeId);
    }
    const { data } = await query;
    return !!(data && data.length > 0);
  };

  const checkLeadPhoneExists = async (codeOrFull: string, num?: string, excludeId?: number | null) => {
    let fullPhone = "";
    if (num) {
      fullPhone = `${codeOrFull} ${num.trim()}`;
    } else {
      fullPhone = codeOrFull.trim();
    }
    if (!fullPhone) return false;
    let query = supabase
      .from("leads")
      .select("id")
      .eq("phone", fullPhone);
    if (excludeId) {
      query = query.neq("id", excludeId);
    }
    const { data } = await query;
    return !!(data && data.length > 0);
  };

  const validateStep1Silent = () => {
    const trimmedName = newLeadName.trim();
    if (!trimmedName) return false;
    const trimmedPhone = newLeadPhone.trim();
    if (!trimmedPhone || trimmedPhone.length !== 10) return false;
    if (newLeadEmail.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(newLeadEmail.trim())) return false;
    }
    if (newLeadAltPhone.trim() && newLeadAltPhone.trim().length !== 10) return false;
    if (newLeadDob) {
      const dobDate = new Date(newLeadDob);
      const today = new Date();
      if (isNaN(dobDate.getTime()) || dobDate > today) return false;
    }
    if (!newLeadCountry) return false;
    if (newLeadPincode.trim() && newLeadCountry === "India") {
      if (!/^\d{6}$/.test(newLeadPincode.trim())) return false;
    }
    if (duplicateErrors.phone || duplicateErrors.email) return false;
    return true;
  };

  const validateStep2Silent = () => {
    if (!newLeadCourse || !newLeadBatch || !newLeadSource || !newLeadAssigned) return false;
    if (newLeadScore === null || newLeadScore === undefined || newLeadScore.trim() === "") return false;
    const scoreNum = Number(newLeadScore);
    if (isNaN(scoreNum) || scoreNum < 0 || scoreNum > 100) return false;
    return true;
  };

  const validateStep3Silent = () => {
    if (!newLeadHearAboutUs || !newLeadPreferredContactTime || !newLeadNextFollowUpDate || !newLeadNotes || !newLeadNotes.trim()) return false;
    const followUpDate = new Date(newLeadNextFollowUpDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (isNaN(followUpDate.getTime()) || followUpDate < today) return false;
    return true;
  };

  const validateStep1 = () => {
    const errors: Record<string, string> = {};

    // Name
    const trimmedName = newLeadName.trim();
    if (!trimmedName) {
      errors.name = "Full Name is required.";
    }

    // Phone
    const trimmedPhone = newLeadPhone.trim();
    if (!trimmedPhone) {
      errors.phone = "Phone Number is required.";
    } else if (trimmedPhone.length !== 10) {
      errors.phone = "Enter a valid 10-digit phone number.";
    }

    // Email
    if (newLeadEmail.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(newLeadEmail.trim())) {
        errors.email = "Please enter a valid email address.";
      }
    }

    // Alternate Number
    if (newLeadAltPhone.trim()) {
      const trimmedAltPhone = newLeadAltPhone.trim();
      if (trimmedAltPhone.length !== 10) {
        errors.altPhone = "Enter a valid 10-digit alternate number.";
      }
    }

    // DOB
    if (newLeadDob) {
      const dobDate = new Date(newLeadDob);
      const today = new Date();
      if (isNaN(dobDate.getTime())) {
        errors.dob = "Please enter a valid date of birth.";
      } else if (dobDate > today) {
        errors.dob = "Date of Birth cannot be in the future.";
      }
    }

    // Country
    if (!newLeadCountry) {
      errors.country = "Country is required.";
    }

    // Pincode
    if (newLeadPincode.trim() && newLeadCountry === "India") {
      if (!/^\d{6}$/.test(newLeadPincode.trim())) {
        errors.pincode = "Enter a valid 6-digit PIN code.";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep2 = () => {
    const errors: Record<string, string> = {};

    // Course
    if (!newLeadCourse) {
      errors.course = "Please select a course.";
    }

    // Batch
    if (!newLeadBatch) {
      errors.batch = "Please select a batch.";
    }

    // Source
    if (!newLeadSource) {
      errors.source = "Please select a source.";
    }

    if (!newLeadAssigned) {
      errors.assigned = "Please select a Telecaller.";
    }

    // Score
    if (newLeadScore === null || newLeadScore === undefined || newLeadScore.trim() === "") {
      errors.score = "Lead score is required.";
    } else {
      const scoreNum = Number(newLeadScore);
      if (isNaN(scoreNum) || scoreNum < 0 || scoreNum > 100) {
        errors.score = "Lead Score must be between 0 and 100.";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep3 = () => {
    const errors: Record<string, string> = {};

    // How did you hear about us
    if (!newLeadHearAboutUs) {
      errors.hearAboutUs = "Please select how you heard about us.";
    }

    // Preferred Contact Time
    if (!newLeadPreferredContactTime) {
      errors.preferredContactTime = "Please select a preferred contact time.";
    }

    // Next Follow Up Date
    if (!newLeadNextFollowUpDate) {
      errors.nextFollowUp = "Please select a follow-up date.";
    } else {
      const followUpDate = new Date(newLeadNextFollowUpDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (isNaN(followUpDate.getTime())) {
        errors.nextFollowUp = "Please enter a valid follow up date.";
      } else if (followUpDate < today) {
        errors.nextFollowUp = "Follow up date cannot be in the past.";
      }
    }

    // Notes
    if (!newLeadNotes || !newLeadNotes.trim()) {
      errors.notes = "Notes / Remarks are required.";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        addToast("Image size must be less than 5MB.", "warning");
        return;
      }
      if (!["image/png", "image/jpeg", "image/jpg"].includes(file.type)) {
        addToast("Only PNG, JPG, and JPEG formats are supported.", "warning");
        return;
      }
      setProfileImage(file);
      if (profileImagePreview) {
        URL.revokeObjectURL(profileImagePreview);
      }
      const previewUrl = URL.createObjectURL(file);
      setProfileImagePreview(previewUrl);
      addToast("Profile picture selected successfully!", "success");
    }
  };

  const handleDownloadPDF = (lead: Lead, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    try {
      const doc = new jsPDF();

      // Title & Header
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.setTextColor(79, 70, 229); // Indigo theme color
      doc.text("EduCRM AI - LEAD REPORT", 105, 20, { align: "center" });

      doc.setFontSize(11);
      doc.setTextColor(100, 116, 139); // Slate-500
      doc.text("Official Prospective Student Profile", 105, 27, { align: "center" });

      // Divider Line
      doc.setDrawColor(226, 232, 240); // Slate-200
      doc.setLineWidth(0.5);
      doc.line(15, 33, 195, 33);

      // Lead Details Block
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(30, 41, 59); // Slate-800

      // Column 1
      doc.text("Full Name:", 15, 45);
      doc.text("Email:", 15, 53);
      doc.text("Phone Number:", 15, 61);
      doc.text("Alternate Phone:", 15, 69);
      doc.text("Date of Birth:", 15, 77);
      doc.text("Gender:", 15, 85);

      // Column 2
      doc.text("Course Interested:", 110, 45);
      doc.text("Batch Preference:", 110, 53);
      doc.text("Lead Source:", 110, 61);
      doc.text("Current Status:", 110, 69);
      doc.text("Assigned Counsellor:", 110, 77);
      doc.text("Lead Score:", 110, 85);

      // Values Column 1
      doc.setFont("helvetica", "normal");
      doc.text(lead.name || "N/A", 48, 45);
      doc.text(lead.email || "N/A", 48, 53);
      doc.text(lead.phone || "N/A", 48, 61);
      doc.text(lead.altPhone || "N/A", 48, 69);
      doc.text(lead.dob || "N/A", 48, 77);
      doc.text(lead.gender || "N/A", 48, 85);

      // Values Column 2
      doc.text(lead.course || "N/A", 152, 45);
      doc.text(lead.batch || "N/A", 152, 53);
      doc.text(lead.source || "N/A", 152, 61);
      doc.text(lead.status || "N/A", 152, 69);
      doc.text(lead.assigned || "N/A", 152, 77);
      doc.text(lead.score ? `${lead.score}/100` : "N/A", 152, 85);

      // Divider Line
      doc.line(15, 93, 195, 93);

      // Address & Geography
      doc.setFont("helvetica", "bold");
      doc.text("ADDRESS & GEOGRAPHY", 15, 103);
      
      doc.setFont("helvetica", "normal");
      doc.text(`Street Address: ${lead.address || "N/A"}`, 15, 111);
      doc.text(`District: ${lead.city || "N/A"}`, 15, 117);
      doc.text(`State: ${lead.state || "N/A"}`, 15, 123);
      doc.text(`Country: ${lead.country || "N/A"}`, 120, 123);
      doc.text(`Pincode: ${lead.pincode || "N/A"}`, 15, 129);

      // Divider Line
      doc.line(15, 137, 195, 137);

      // Notes Section
      doc.setFont("helvetica", "bold");
      doc.text("COUNSELLOR REMARKS & NOTES", 15, 147);

      doc.setFont("helvetica", "normal");
      const splitNotes = doc.splitTextToSize(lead.notes || "No remarks or notes provided by counsellor.", 175);
      doc.text(splitNotes, 15, 155);

      // Footer
      doc.setDrawColor(226, 232, 240);
      doc.line(15, 275, 195, 275);
      
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184); // Slate-400
      doc.text("Generated via EduCRM AI system portal. Confidential document.", 15, 281);
      doc.text(`Report Date: ${new Date().toLocaleDateString()}`, 195, 281, { align: "right" });

      doc.save(`Lead_Report_${lead.name.replace(/\s+/g, "_")}.pdf`);
      addToast(`Downloaded PDF for ${lead.name}`);
    } catch (error: any) {
      console.error("PDF generation error:", error);
      addToast("Failed to generate PDF. Check console.", "warning");
    }
  };

  // Add Lead Submit
  const handleAddLead = async (e?: React.FormEvent | React.MouseEvent) => {
    if (e) e.preventDefault();
    if (isSaving) return;

    if (!validateForm()) {
      addToast("Please fill in all required fields correctly", "warning");
      return;
    }

    const isDupEmail = await checkLeadEmailExists(newLeadEmail);
    const isDupPhone = await checkLeadPhoneExists(newLeadPhonePrefix, newLeadPhone);
    if (isDupEmail || isDupPhone) {
      const newDups: any = {};
      if (isDupEmail) newDups.email = "This email address already exists.";
      if (isDupPhone) newDups.phone = "This phone number already exists.";
      setDuplicateErrors(newDups);
      addToast("Please correct duplicate values.", "warning");
      setFormStep(1);
      return;
    }

    setIsSaving(true);

    let uploadedAvatarUrl = null;
    if (profileImage) {
      try {
        const fileExt = profileImage.name.split('.').pop() || 'png';
        const filePath = `lead-avatars/${Date.now()}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from("trainer-profile-images")
          .upload(filePath, profileImage, { upsert: true });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from("trainer-profile-images")
          .getPublicUrl(filePath);

        uploadedAvatarUrl = urlData.publicUrl;
      } catch (uploadExc: any) {
        console.error("Error uploading avatar:", uploadExc);
        addToast("Failed to upload profile picture, creating lead without avatar.", "warning");
      }
    }

    const { error: err } = await supabase
      .from("leads")
      .insert({
        name: newLeadName.trim(),
        email: newLeadEmail.trim() || null,
        phone: `${newLeadPhonePrefix} ${newLeadPhone.trim()}`,
        course: newLeadCourse,
        source: newLeadSource,
        status: "New Leads",
        counsellor: usersMap[newLeadAssigned] || newLeadAssigned,
        assigned_telecaller_id: newLeadAssigned,
        dob: newLeadDob || null,
        gender: newLeadGender || null,
        alt_phone: newLeadAltPhone ? `${newLeadAltPhonePrefix} ${newLeadAltPhone.trim()}` : null,
        address: newLeadAddress || null,
        city: newLeadCity || null,
        state: newLeadState || null,
        country: newLeadCountry || "India",
        pincode: newLeadPincode || null,
        batch: newLeadBatch || null,
        score: newLeadScore || null,
        hear_about_us: newLeadHearAboutUs || null,
        preferred_contact_time: newLeadPreferredContactTime || null,
        next_follow_up_date: newLeadNextFollowUpDate || null,
        notes: newLeadNotes || null,
        last_contact: "Just now",
        avatar: uploadedAvatarUrl
      });

    setIsSaving(false);

    if (err) {
      addToast(`Error adding lead: ${err.message}`, "warning");
      return;
    }

    // Re-fetch leads to guarantee the table shows the new record immediately
    await fetchLeads();

    addToast("Lead added successfully!");
    setIsAddLeadOpen(false);
    setFormStep(1);

    // Reset Form
    setNewLeadName("");
    setNewLeadEmail("");
    setNewLeadPhone("");
    setNewLeadPhonePrefix("+91");
    setNewLeadDob("");
    setNewLeadGender("");
    setNewLeadAltPhonePrefix("+91");
    setNewLeadAltPhone("");
    setNewLeadAddress("");
    setNewLeadCity("");
    setNewLeadState("");
    setNewLeadCountry("");
    setNewLeadPincode("");
    setNewLeadCourse("B.Tech (CSE)");
    setNewLeadBatch("");
    setNewLeadSource("Website");
    setNewLeadStatus("New Leads");
    setNewLeadScore("");
    setNewLeadAssigned("Neha Sharma");
    setNewLeadHearAboutUs("");
    setNewLeadPreferredContactTime("");
    setNewLeadNextFollowUpDate("");
    setNewLeadNotes("");
    if (profileImagePreview) {
      URL.revokeObjectURL(profileImagePreview);
    }
    setProfileImage(null);
    setProfileImagePreview(null);
    setCompletedSteps({});
    setDuplicateErrors({});
    setFormErrors({});
    setFormStep(1);
  };

  // Delete Lead
  const handleDeleteLead = async (id: number, status: string, source: string) => {
    const { error: err } = await supabase
      .from("leads")
      .delete()
      .eq("id", id);
    if (err) {
      addToast(`Error deleting lead: ${err.message}`, "warning");
      return;
    }
    setLeads((prev) => prev.filter((item) => item.id !== id));
    addToast("Lead deleted successfully.", "info");
  };

  const totalPages = Math.ceil(filteredLeadsList.length / pageSize);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      if (currentPage > 3) {
        pages.push("...");
      }
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) {
        if (i !== 1 && i !== totalPages) {
          pages.push(i);
        }
      }
      if (currentPage < totalPages - 2) {
        pages.push("...");
      }
      pages.push(totalPages);
    }
    return pages;
  };

  if (isAddLeadOpen) {
    return (
      <div className="flex-grow flex flex-col bg-slate-50/40 font-sans p-4 lg:p-6 text-[13px] text-slate-700">
        
        {/* Toast notification */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-[100]">
            <div
              key={toast.id}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-md text-white font-semibold border text-[12.5px] animate-slide-in ${
                toast.type === "success"
                  ? "bg-emerald-600 border-emerald-500"
                  : toast.type === "warning"
                  ? "bg-amber-600 border-amber-500"
                  : "bg-blue-600 border-blue-500"
              }`}
            >
              {toast.type === "success" && <Check className="w-4 h-4 flex-shrink-0" />}
              <span>{toast.message}</span>
              <button 
                onClick={() => setToast(null)} 
                className="ml-2 hover:opacity-85 text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* FULL PAGE ADD LEAD WORKSPACE */}
        <div className="max-w-4xl mx-auto w-full flex flex-col gap-4">
          
          {/* HEADER ACTION BAR */}
          <div className="flex justify-between items-center flex-shrink-0 mb-2">
            <div>
              <div className="flex items-center gap-1.5 text-slate-400 font-bold text-[9px] uppercase tracking-wider">
                <span className="hover:text-blue-600 cursor-pointer" onClick={() => { setIsAddLeadOpen(false); setFormStep(1); }}>Leads</span>
                <span>&gt;</span>
                <span className="text-slate-500 font-extrabold">Add Lead</span>
              </div>
              <h1 className="text-[20px] font-bold text-slate-800 leading-none mt-1">Add New Lead</h1>
              <p className="text-[12px] text-slate-400 font-semibold mt-1 tracking-wide">
                {formStep === 4
                  ? "Review the lead details before saving."
                  : "Fill in the details below to create a new lead profile."}
              </p>
            </div>
          </div>

          {/* Step Indicator */}
          <div className="flex items-center justify-between w-full mb-2 bg-white border border-slate-200/60 p-4 rounded-xl shadow-xs">
            {[
              { num: 1, label: "Personal Info", isCompleted: completedSteps[1] && validateStep1Silent() },
              { num: 2, label: "Lead Details", isCompleted: completedSteps[2] && validateStep2Silent() },
              { num: 3, label: "Additional Info", isCompleted: completedSteps[3] && validateStep3Silent() },
              { num: 4, label: "Preview", isCompleted: false }
            ].map((s, idx, arr) => {
              const isCompleted = s.isCompleted;
              return (
                <React.Fragment key={s.num}>
                  <div 
                    onClick={() => {
                      if (s.num <= formStep) {
                        setFormStep(s.num);
                      }
                    }}
                    className={`flex items-center gap-2 ${s.num <= formStep ? "cursor-pointer hover:opacity-80" : ""}`}
                  >
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[12px] font-bold border transition-colors ${
                      formStep === s.num
                        ? "bg-[#613AF5] text-white border-[#613AF5]"
                        : isCompleted
                        ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                        : "bg-slate-50 text-slate-400 border-slate-200"
                    }`}>
                      {isCompleted ? "✓" : s.num}
                    </div>
                    <span className={`text-[13px] font-semibold hidden sm:inline ${
                      formStep === s.num
                        ? "text-slate-800"
                        : isCompleted
                        ? "text-emerald-600"
                        : "text-slate-400"
                    }`}>
                      {s.label}
                    </span>
                  </div>
                  {idx < arr.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-2 md:mx-4 ${
                      isCompleted ? "bg-emerald-200" : "bg-slate-100"
                    }`} />
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* MAIN WIZARD CONTAINER CARD */}
          <div className="bg-white border border-slate-200/60 rounded-2xl p-6 flex flex-col shadow-sm">
            
            {formStep === 1 && (
              /* ==================== STEP 1: PERSONAL INFORMATION ==================== */
              <div className="space-y-6">
                <div>
                  <h4 className="text-[14px] font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
                    <User className="w-4 h-4 text-blue-600" />
                    <span>Personal Information</span>
                  </h4>

                  {/* PROFILE IMAGE UPLOAD */}
                  <div className="flex items-center gap-4 bg-slate-50/50 p-3 rounded-xl border border-slate-150 mb-5">
                    <div className="relative w-16 h-16 rounded-full overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0 cursor-pointer group">
                      {profileImagePreview ? (
                        <img src={profileImagePreview} alt="Uploaded Avatar" className="w-full h-full object-cover rounded-full" />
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
                    <div className="leading-tight text-left">
                      <p className="text-slate-800 font-extrabold text-[12px]">Profile Picture</p>
                      <p className="text-slate-400 font-semibold text-[10px] mt-0.5">PNG, JPG up to 5MB. Click to upload.</p>
                      {profileImagePreview && (
                        <button
                          type="button"
                          onClick={() => {
                            if (profileImagePreview) {
                              URL.revokeObjectURL(profileImagePreview);
                            }
                            setProfileImagePreview(null);
                            setProfileImage(null);
                            addToast("Profile picture removed.", "info");
                          }}
                          className="text-rose-500 font-bold text-[9px] hover:underline mt-1 block"
                        >
                          Remove Photo
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                    {/* Row 1: Full Name (col-span-2) & Email Address (col-span-2) */}
                    <div className="col-span-1 md:col-span-2 space-y-1.5">
                      <label className="text-[12px] font-semibold text-slate-700 block">Full Name *</label>
                      <input
                        type="text"
                        placeholder="Enter full name"
                        value={newLeadName}
                        onChange={(e) => {
                          setNewLeadName(e.target.value);
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.name; return copy; });
                        }}
                        className={`w-full h-10 border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors ${
                          formErrors.name ? "border-rose-450 bg-rose-50/5" : "border-slate-200 bg-slate-50/50"
                        }`}
                        required
                      />
                      {formErrors.name && (
                        <p className="text-[10px] font-bold text-rose-500 block leading-none">{formErrors.name}</p>
                      )}
                    </div>
                    <div className="col-span-1 md:col-span-2 space-y-1.5">
                      <label className="text-[12px] font-semibold text-slate-700 block">Email Address</label>
                      <input
                        type="email"
                        placeholder="Enter email address"
                        value={newLeadEmail}
                        onChange={(e) => {
                          setNewLeadEmail(e.target.value);
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.email; return copy; });
                          if (duplicateErrors.email) {
                            setDuplicateErrors(prev => ({ ...prev, email: undefined }));
                          }
                        }}
                        onBlur={async () => {
                          const isDup = await checkLeadEmailExists(newLeadEmail);
                          if (isDup) {
                            setDuplicateErrors(prev => ({ ...prev, email: "This email address already exists." }));
                          } else {
                            setDuplicateErrors(prev => ({ ...prev, email: undefined }));
                          }
                        }}
                        className={`w-full h-10 border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors ${
                          (formErrors.email || duplicateErrors.email) ? "border-rose-450 bg-rose-50/5 focus:ring-rose-200" : "border-slate-200 bg-slate-50/50"
                        }`}
                      />
                      {formErrors.email && (
                        <p className="text-[10px] font-bold text-rose-500 block leading-none">{formErrors.email}</p>
                      )}
                      {duplicateErrors.email && !formErrors.email && (
                        <p className="text-[10px] font-bold text-rose-500 block leading-none">{duplicateErrors.email}</p>
                      )}
                    </div>

                    {/* Row 2: Phone Number (col-span-2) & Alternate Number (col-span-2) */}
                    <div className="col-span-1 md:col-span-2 space-y-1.5">
                      <label className="text-[12px] font-semibold text-slate-700 block">Phone Number *</label>
                      <div className="flex gap-2">
                        <EduSelect
                          value={newLeadPhonePrefix}
                          options={[
                            { value: "+91", label: "+91" },
                            { value: "+1", label: "+1" },
                            { value: "+44", label: "+44" },
                            { value: "+971", label: "+971" }
                          ]}
                          onChange={(val) => {
                            setNewLeadPhonePrefix(val);
                            if (duplicateErrors.phone) {
                              setDuplicateErrors(prev => ({ ...prev, phone: undefined }));
                            }
                          }}
                          className="w-[85px] shrink-0"
                        />
                        <input
                          type="text"
                          maxLength={10}
                          placeholder="9876543210"
                          value={newLeadPhone}
                          onChange={(e) => {
                            let digits = e.target.value.replace(/\D/g, "");
                            if (digits.startsWith("91") && digits.length === 12) {
                              digits = digits.substring(2);
                            }
                            if (digits.length <= 10) {
                              setNewLeadPhone(digits);
                              setFormErrors(prev => { const copy = { ...prev }; delete copy.phone; return copy; });
                              if (duplicateErrors.phone) {
                                setDuplicateErrors(prev => ({ ...prev, phone: undefined }));
                              }
                            }
                          }}
                          onBlur={async () => {
                            const isDup = await checkLeadPhoneExists(newLeadPhonePrefix, newLeadPhone);
                            if (isDup) {
                              setDuplicateErrors(prev => ({ ...prev, phone: "This phone number already exists." }));
                            } else {
                              setDuplicateErrors(prev => ({ ...prev, phone: undefined }));
                            }
                          }}
                          className={`h-10 text-[14px] flex-grow border rounded-xl px-3.5 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors font-sans ${
                            (formErrors.phone || duplicateErrors.phone) ? "border-rose-450 bg-rose-50/5 focus:ring-rose-200" : "border-slate-200 bg-slate-50/50"
                          }`}
                          required
                        />
                      </div>
                      {formErrors.phone && (
                        <p className="text-[10px] font-bold text-rose-500 block leading-none">{formErrors.phone}</p>
                      )}
                      {duplicateErrors.phone && !formErrors.phone && (
                        <p className="text-[10px] font-bold text-rose-500 block leading-none">{duplicateErrors.phone}</p>
                      )}
                    </div>
                    <div className="col-span-1 md:col-span-2 space-y-1.5">
                      <label className="text-[12px] font-semibold text-slate-700 block">Alternate Number</label>
                      <div className="flex gap-2">
                        <EduSelect
                          value={newLeadAltPhonePrefix}
                          options={[
                            { value: "+91", label: "+91" },
                            { value: "+1", label: "+1" },
                            { value: "+44", label: "+44" },
                            { value: "+971", label: "+971" }
                          ]}
                          onChange={(val) => setNewLeadAltPhonePrefix(val)}
                          className="w-[85px] shrink-0"
                        />
                        <input
                          type="text"
                          maxLength={10}
                          placeholder="Alternate number"
                          value={newLeadAltPhone}
                          onChange={(e) => {
                            let digits = e.target.value.replace(/\D/g, "");
                            if (digits.startsWith("91") && digits.length === 12) {
                              digits = digits.substring(2);
                            }
                            if (digits.length <= 10) {
                              setNewLeadAltPhone(digits);
                              setFormErrors(prev => { const copy = { ...prev }; delete copy.altPhone; return copy; });
                            }
                          }}
                          className={`h-10 text-[14px] flex-grow border rounded-xl px-3.5 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors font-sans ${
                            formErrors.altPhone ? "border-rose-450 bg-rose-50/5" : "border-slate-200 bg-slate-50/50"
                          }`}
                        />
                      </div>
                      {formErrors.altPhone && (
                        <p className="text-[10px] font-bold text-rose-500 block leading-none">{formErrors.altPhone}</p>
                      )}
                    </div>

                    {/* Row 3: Date of Birth (col-span-2) & Gender (col-span-2) */}
                    <div className="col-span-1 md:col-span-2 space-y-1.5">
                      <label className="text-[12px] font-semibold text-slate-700 block">Date of Birth</label>
                      <input
                        type="date"
                        value={newLeadDob}
                        onChange={(e) => {
                          setNewLeadDob(e.target.value);
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.dob; return copy; });
                        }}
                        className={`w-full h-10 border rounded-xl px-3.5 text-[14px] font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors cursor-pointer ${
                          formErrors.dob ? "border-rose-450 bg-rose-50/5" : "border-slate-200 bg-slate-50/50"
                        }`}
                      />
                      {formErrors.dob && (
                        <p className="text-[10px] font-bold text-rose-500 block leading-none">{formErrors.dob}</p>
                      )}
                    </div>
                    <div className="col-span-1 md:col-span-2 space-y-1.5 text-left">
                      <label className="text-[12px] font-semibold text-slate-700 block">Gender</label>
                      <EduSelect
                        placeholder="Select gender"
                        value={newLeadGender}
                        options={[
                          { value: "Male", label: "Male" },
                          { value: "Female", label: "Female" },
                          { value: "Other", label: "Other" }
                        ]}
                        onChange={(val) => setNewLeadGender(val)}
                      />
                    </div>

                    {/* Row 4: Country (col-span-1), State (col-span-1), City (col-span-1), Pincode (col-span-1) */}
                    <div className="col-span-1 space-y-1.5 text-left">
                      <label className="text-[12px] font-semibold text-slate-700 block">Country *</label>
                      <EduSelect
                        placeholder="Select country"
                        value={newLeadCountry}
                        options={[
                          { value: "India", label: "India" },
                          { value: "United States", label: "United States" }
                        ]}
                        onChange={(val) => {
                          setNewLeadCountry(val);
                          setNewLeadState("");
                          setNewLeadCity("");
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.country; delete copy.state; delete copy.city; return copy; });
                        }}
                        error={formErrors.country}
                      />
                    </div>
                    <div className="col-span-1 space-y-1.5 text-left">
                      <label className="text-[12px] font-semibold text-slate-700 block">State</label>
                      <EduSelect
                        placeholder={newLeadCountry ? "Select State" : "Select country first"}
                        searchable={true}
                        disabled={!newLeadCountry}
                        value={newLeadState}
                        options={(newLeadCountry === "United States" ? usStatesList : indiaStatesList).map(s => ({ value: s, label: s }))}
                        onChange={(val) => {
                          setNewLeadState(val);
                          setNewLeadCity("");
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.state; delete copy.city; return copy; });
                        }}
                      />
                    </div>
                    <div className="col-span-1 space-y-1.5 text-left">
                      <label className="text-[12px] font-semibold text-slate-700 block">District</label>
                      <EduSelect
                        placeholder={newLeadState ? "Select District" : "Select State First"}
                        searchable={true}
                        disabled={!newLeadState}
                        value={newLeadCity}
                        options={(newLeadState ? (newLeadCountry === "United States" ? (usStateCitiesMap[newLeadState] || []) : (indiaStateCitiesMap[newLeadState] || [])) : []).map(c => ({ value: c, label: c }))}
                        onChange={(val) => {
                          setNewLeadCity(val);
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.city; return copy; });
                        }}
                        emptyMessage={newLeadState ? "District database unavailable" : "Select a state first"}
                      />
                    </div>
                    <div className="col-span-1 space-y-1.5">
                      <label className="text-[12px] font-semibold text-slate-700 block">Pincode</label>
                      <input
                        type="text"
                        maxLength={6}
                        placeholder={newLeadCountry === "India" ? "6-digit PIN" : "Pincode"}
                        value={newLeadPincode}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/\D/g, "").substring(0, 6);
                          setNewLeadPincode(digits);
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.pincode; return copy; });
                        }}
                        className={`w-full h-10 border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors font-sans ${
                          formErrors.pincode ? "border-rose-455 bg-rose-50/5" : "border-slate-200 bg-slate-50/50"
                        }`}
                      />
                      {formErrors.pincode && (
                        <p className="text-[10px] font-bold text-rose-500 block leading-none">{formErrors.pincode}</p>
                      )}
                    </div>

                    {/* Row 5: Address (col-span-4) */}
                    <div className="col-span-1 md:col-span-4 space-y-1.5">
                      <div className="flex justify-between items-center mb-0.5">
                        <label className="text-[12px] font-semibold text-slate-700 block">Address</label>
                        <span className="text-[10px] text-slate-400 font-bold">{(newLeadAddress || "").length}/100</span>
                      </div>
                      <input
                        type="text"
                        placeholder="Enter full address"
                        value={newLeadAddress}
                        onChange={(e) => {
                          if (e.target.value.length <= 100) setNewLeadAddress(e.target.value);
                        }}
                        className="w-full h-10 border border-slate-200 bg-slate-50/50 rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors"
                      />
                    </div>
                  </div>

                </div>

                {/* Form Buttons */}
                {/* Form Buttons */}
                <div className="flex justify-end gap-3 pt-5 border-t border-slate-100 mt-6 flex-shrink-0">
                  <button 
                    type="button" 
                    onClick={() => { 
                      setIsAddLeadOpen(false); 
                      setFormStep(1); 
                      if (profileImagePreview) {
                        URL.revokeObjectURL(profileImagePreview);
                      }
                      setProfileImage(null);
                      setProfileImagePreview(null);
                    }}
                    className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95"
                  >
                    Cancel
                  </button>
                  <button 
                    type="button" 
                    onClick={async () => {
                      const isDupEmail = await checkLeadEmailExists(newLeadEmail);
                      const isDupPhone = await checkLeadPhoneExists(newLeadPhonePrefix, newLeadPhone);
                      if (isDupEmail || isDupPhone) {
                        const newDups: any = {};
                        if (isDupEmail) newDups.email = "This email address already exists.";
                        if (isDupPhone) newDups.phone = "This phone number already exists.";
                        setDuplicateErrors(newDups);
                        addToast("Please correct duplicate values.", "warning");
                        return;
                      }
                      if (validateStep1()) {
                        setCompletedSteps(prev => ({ ...prev, 1: true }));
                        setFormStep(2);
                      } else {
                        addToast("Please correct the form fields highlighted in red", "warning");
                        setTimeout(() => {
                          const firstErrorEl = document.querySelector('.text-rose-500, .border-rose-455, .border-rose-400');
                          if (firstErrorEl) {
                            firstErrorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            const inputEl = firstErrorEl.querySelector('input, textarea') || firstErrorEl;
                            if (inputEl instanceof HTMLElement) inputEl.focus();
                          }
                        }, 50);
                      }
                    }}
                    className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}

            {formStep === 2 && (
              /* ==================== STEP 2: LEAD DETAILS ==================== */
              <div className="space-y-6">
                <div>
                  <h4 className="text-[14px] font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
                    <Target className="w-4 h-4 text-blue-600" />
                    <span>Lead Details</span>
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-1.5 text-left">
                      <label className="text-[12px] font-semibold text-slate-700 block">Course Interested In <span className="text-rose-500">*</span></label>
                      <EduSelect
                        placeholder="Select course"
                        value={newLeadCourse}
                        options={[
                          { value: "B.Tech (CSE)", label: "B.Tech (CSE)" },
                          { value: "MBA", label: "MBA" },
                          { value: "BBA", label: "BBA" },
                          { value: "B.Sc (Data Science)", label: "B.Sc (Data Science)" },
                          { value: "BCA", label: "BCA" },
                          { value: "B.Com (Hons.)", label: "B.Com (Hons.)" },
                          { value: "B.Tech (ECE)", label: "B.Tech (ECE)" },
                          { value: "B.Sc (Biotech)", label: "B.Sc (Biotech)" }
                        ]}
                        onChange={(val) => {
                          setNewLeadCourse(val);
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.course; return copy; });
                        }}
                        error={formErrors.course}
                      />
                    </div>
                    <div className="space-y-1.5 text-left">
                      <label className="text-[12px] font-semibold text-slate-700 block">Batch Interested In <span className="text-rose-500">*</span></label>
                      <EduSelect
                        placeholder="Select batch"
                        value={newLeadBatch}
                        options={[
                          { value: "Morning Batch", label: "Morning Batch" },
                          { value: "Afternoon Batch", label: "Afternoon Batch" },
                          { value: "Evening Batch", label: "Evening Batch" },
                          { value: "Weekend Batch", label: "Weekend Batch" }
                        ]}
                        onChange={(val) => {
                          setNewLeadBatch(val);
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.batch; return copy; });
                        }}
                        error={formErrors.batch}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
                    <div className="space-y-1.5 text-left">
                      <label className="text-[12px] font-semibold text-slate-700 block">Source <span className="text-rose-500">*</span></label>
                      <EduSelect
                        placeholder="Select source"
                        value={newLeadSource}
                        options={[
                          { value: "Website", label: "Website" },
                          { value: "Facebook", label: "Facebook" },
                          { value: "Instagram", label: "Instagram" },
                          { value: "Walk-in", label: "Walk-in" },
                          { value: "Google Ads", label: "Google Ads" },
                          { value: "Referral", label: "Referral" }
                        ]}
                        onChange={(val) => {
                          setNewLeadSource(val);
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.source; return copy; });
                        }}
                        error={formErrors.source}
                      />
                    </div>
                    <div className="space-y-1.5 text-left">
                      <label className="text-[12px] font-semibold text-slate-700 block">Assigned Telecaller <span className="text-rose-500">*</span></label>
                      <EduSelect
                        placeholder={loadingTelecallers ? "Loading telecallers..." : telecallersError || (telecallersList.length === 0 ? "No telecallers available" : "Select Telecaller")}
                        value={newLeadAssigned}
                        options={telecallersList.map(t => ({ value: t.id, label: t.name }))}
                        onChange={(val) => {
                          setNewLeadAssigned(val);
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.assigned; return copy; });
                        }}
                        error={formErrors.assigned || telecallersError || undefined}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
                    <div className="space-y-1.5">
                      <label className="text-[12px] font-semibold text-slate-700 block">Lead Score <span className="text-rose-500">*</span></label>
                      <input
                        type="number"
                        placeholder="e.g. 85"
                        min="0"
                        max="100"
                        value={newLeadScore}
                        onChange={(e) => {
                          setNewLeadScore(e.target.value);
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.score; return copy; });
                        }}
                        className={`w-full h-10 border rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors ${
                          formErrors.score ? "border-rose-455 bg-rose-50/5" : "border-slate-200 bg-slate-50/50"
                        }`}
                      />
                      {formErrors.score && (
                        <p className="text-[10px] font-bold text-rose-500 block leading-none">{formErrors.score}</p>
                      )}
                    </div>
                  </div>

                </div>

                {/* Form Buttons */}
                <div className="flex justify-end gap-3 pt-5 border-t border-slate-100 mt-6 flex-shrink-0">
                  <button 
                    type="button" 
                    onClick={() => setFormStep(1)}
                    className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95"
                  >
                    Back
                  </button>
                  <button 
                    type="button" 
                    onClick={() => {
                      if (validateStep2()) {
                        setCompletedSteps(prev => ({ ...prev, 2: true }));
                        setFormStep(3);
                      } else {
                        addToast("Please correct the form fields highlighted in red", "warning");
                        setTimeout(() => {
                          const firstErrorEl = document.querySelector('.text-rose-500, .border-rose-455, .border-rose-400');
                          if (firstErrorEl) {
                            firstErrorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            const inputEl = firstErrorEl.querySelector('input, textarea') || firstErrorEl;
                            if (inputEl instanceof HTMLElement) inputEl.focus();
                          }
                        }, 50);
                      }
                    }}
                    className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}

            {formStep === 3 && (
              /* ==================== STEP 3: ADDITIONAL INFORMATION ==================== */
              <div className="space-y-6">
                <div>
                  <h4 className="text-[14px] font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2 mb-4 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <span>Additional Information</span>
                  </h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="space-y-1.5 text-left">
                      <label className="text-[12px] font-semibold text-slate-700 block">How did you hear about us <span className="text-rose-500">*</span></label>
                      <EduSelect
                        placeholder="Select option"
                        value={newLeadHearAboutUs}
                        options={[
                          { value: "Social Media", label: "Social Media" },
                          { value: "Friend / Family", label: "Friend / Family" },
                          { value: "Newspaper Ad", label: "Newspaper Ad" },
                          { value: "Billboard", label: "Billboard" },
                          { value: "Search Engine", label: "Search Engine" },
                          { value: "Other", label: "Other" }
                        ]}
                        onChange={(val) => {
                          setNewLeadHearAboutUs(val);
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.hearAboutUs; return copy; });
                        }}
                        error={formErrors.hearAboutUs}
                      />
                    </div>
                    <div className="space-y-1.5 text-left">
                      <label className="text-[12px] font-semibold text-slate-700 block">Preferred Contact Time <span className="text-rose-500">*</span></label>
                      <EduSelect
                        placeholder="Select time slot"
                        value={newLeadPreferredContactTime}
                        options={[
                          { value: "Morning (9 AM - 12 PM)", label: "Morning (9 AM - 12 PM)" },
                          { value: "Afternoon (12 PM - 4 PM)", label: "Afternoon (12 PM - 4 PM)" },
                          { value: "Evening (4 PM - 7 PM)", label: "Evening (4 PM - 7 PM)" }
                        ]}
                        onChange={(val) => {
                          setNewLeadPreferredContactTime(val);
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.preferredContactTime; return copy; });
                        }}
                        error={formErrors.preferredContactTime}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
                    <div className="space-y-1.5">
                      <label className="text-[12px] font-semibold text-slate-700 block">Next Follow Up Date <span className="text-rose-500">*</span></label>
                      <input
                        type="date"
                        value={newLeadNextFollowUpDate}
                        onChange={(e) => {
                          setNewLeadNextFollowUpDate(e.target.value);
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.nextFollowUp; return copy; });
                        }}
                        className={`w-full h-10 border rounded-xl px-3.5 text-[14px] font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors cursor-pointer ${
                          formErrors.nextFollowUp ? "border-rose-455 bg-rose-50/5" : "border-slate-200 bg-slate-50/50"
                        }`}
                      />
                      {formErrors.nextFollowUp && (
                        <p className="text-[10px] font-bold text-rose-500 block leading-none">{formErrors.nextFollowUp}</p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center mb-0.5">
                        <label className="text-[12px] font-semibold text-slate-700 block">Notes / Remarks <span className="text-rose-500">*</span></label>
                        <span className="text-[10px] text-slate-400 font-bold">{(newLeadNotes || "").length}/200</span>
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Enter notes..."
                        value={newLeadNotes}
                        onChange={(e) => {
                          if (e.target.value.length <= 200) {
                            setNewLeadNotes(e.target.value);
                            setFormErrors(prev => { const copy = { ...prev }; delete copy.notes; return copy; });
                          }
                        }}
                        className={`w-full bg-slate-50/50 border rounded-xl px-3.5 py-2 text-[14px] font-medium text-slate-800 placeholder-slate-450 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/15 focus:border-[#613AF5] transition-colors min-h-[60px] resize-none ${
                          formErrors.notes ? "border-rose-455 bg-rose-50/5" : "border-slate-200 bg-slate-50/50"
                        }`}
                      />
                      {formErrors.notes && (
                        <p className="text-[10px] font-bold text-rose-500 block leading-none">{formErrors.notes}</p>
                      )}
                    </div>
                  </div>

                </div>

                {/* Form Buttons */}
                <div className="flex justify-end gap-3 pt-5 border-t border-slate-100 mt-6 flex-shrink-0">
                  <button 
                    type="button" 
                    onClick={() => setFormStep(2)}
                    className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95"
                  >
                    Back
                  </button>
                  <button 
                    type="button" 
                    onClick={() => {
                      if (validateStep3()) {
                        setCompletedSteps(prev => ({ ...prev, 3: true }));
                        setFormStep(4);
                      } else {
                        addToast("Please correct the form fields highlighted in red", "warning");
                        setTimeout(() => {
                          const firstErrorEl = document.querySelector('.text-rose-500, .border-rose-455, .border-rose-400');
                          if (firstErrorEl) {
                            firstErrorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            const inputEl = firstErrorEl.querySelector('input, textarea') || firstErrorEl;
                            if (inputEl instanceof HTMLElement) inputEl.focus();
                          }
                        }, 50);
                      }
                    }}
                    className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}

            {formStep === 4 && (
              /* ==================== STEP 4: LEAD PREVIEW / REVIEW ==================== */
              <div className="space-y-6">
                
                {/* Section 1: Personal Info */}
                <div className="bg-slate-50/50 border border-slate-150 rounded-2xl p-5 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                    <h4 className="text-[13px] font-extrabold text-[#613AF5] uppercase tracking-wider">Personal Information</h4>
                    <button
                      type="button"
                      onClick={() => setFormStep(1)}
                      className="text-[12px] font-bold text-[#613AF5] hover:text-[#4f2de8] flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                  </div>
                  
                  {/* Profile Picture Preview Card */}
                  <div className="flex items-center gap-4 bg-white/60 p-3 rounded-xl border border-slate-150/80 mb-3">
                    <div className="w-16 h-16 rounded-full overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center flex-shrink-0">
                      {profileImagePreview ? (
                        <img src={profileImagePreview} alt="Preview Avatar" className="w-full h-full object-cover" />
                      ) : (
                        <div className={`w-full h-full flex items-center justify-center text-[18px] font-bold ${getAvatarStyle(newLeadName)}`}>
                          {newLeadName ? newLeadName[0].toUpperCase() : "L"}
                        </div>
                      )}
                    </div>
                    <div className="leading-tight text-left">
                      <p className="text-slate-800 font-extrabold text-[13px]">{newLeadName || "---"}</p>
                      <p className="text-slate-500 font-semibold text-[11px] mt-0.5">{newLeadEmail || "No email"}</p>
                      <p className="text-slate-500 font-semibold text-[11px] font-sans mt-0.5">{newLeadPhonePrefix} {newLeadPhone || "---"}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-y-4 gap-x-6 text-[13px]">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Full Name</span>
                      <span className="text-slate-800 font-bold block mt-0.5">{newLeadName || "---"}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Email Address</span>
                      <span className="text-slate-800 font-bold block mt-0.5">{newLeadEmail || "---"}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Phone Number</span>
                      <span className="text-slate-800 font-bold block mt-0.5 font-sans">{newLeadPhonePrefix} {newLeadPhone || "---"}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Alternate Number</span>
                      <span className="text-slate-800 font-bold block mt-0.5 font-sans">{newLeadAltPhone ? `${newLeadAltPhonePrefix} ${newLeadAltPhone}` : "---"}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Date of Birth</span>
                      <span className="text-slate-800 font-bold block mt-0.5">{newLeadDob || "---"}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Gender</span>
                      <span className="text-slate-800 font-bold block mt-0.5">{newLeadGender || "---"}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">State &amp; District</span>
                      <span className="text-slate-800 font-bold block mt-0.5">{newLeadState ? `${newLeadState}, ${newLeadCity}` : "---"}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Pincode</span>
                      <span className="text-slate-800 font-bold block mt-0.5 font-sans">{newLeadPincode || "---"}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Country</span>
                      <span className="text-slate-800 font-bold block mt-0.5">{newLeadCountry || "---"}</span>
                    </div>
                    <div className="col-span-1 md:col-span-3">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Address</span>
                      <span className="text-slate-800 font-bold block mt-0.5">{newLeadAddress || "---"}</span>
                    </div>
                  </div>
                </div>

                {/* Section 2: Lead Details */}
                <div className="bg-slate-50/50 border border-slate-150 rounded-2xl p-5 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                    <h4 className="text-[13px] font-extrabold text-[#613AF5] uppercase tracking-wider">Lead Details</h4>
                    <button
                      type="button"
                      onClick={() => setFormStep(2)}
                      className="text-[12px] font-bold text-[#613AF5] hover:text-[#4f2de8] flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-y-4 gap-x-6 text-[13px]">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Course Interested In</span>
                      <span className="text-slate-800 font-bold block mt-0.5">{newLeadCourse || "---"}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Batch Interested In</span>
                      <span className="text-slate-800 font-bold block mt-0.5">{newLeadBatch || "---"}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Source</span>
                      <span className="text-slate-800 font-bold block mt-0.5">{newLeadSource || "---"}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Status</span>
                      <span className="text-slate-800 font-bold block mt-0.5">{newLeadStatus || "---"}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Assigned Counsellor</span>
                      <span className="text-slate-800 font-bold block mt-0.5">{newLeadAssigned || "---"}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Lead Score</span>
                      <span className="text-slate-800 font-bold block mt-0.5 font-sans">{newLeadScore || "---"}</span>
                    </div>
                  </div>
                </div>

                {/* Section 3: Additional Information */}
                <div className="bg-slate-50/50 border border-slate-150 rounded-2xl p-5 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                    <h4 className="text-[13px] font-extrabold text-[#613AF5] uppercase tracking-wider">Additional Information</h4>
                    <button
                      type="button"
                      onClick={() => setFormStep(3)}
                      className="text-[12px] font-bold text-[#613AF5] hover:text-[#4f2de8] flex items-center gap-1 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-6 text-[13px]">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">How did you hear about us</span>
                      <span className="text-slate-800 font-bold block mt-0.5">{newLeadHearAboutUs || "---"}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Preferred Contact Time</span>
                      <span className="text-slate-800 font-bold block mt-0.5">{newLeadPreferredContactTime || "---"}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Next Follow Up Date</span>
                      <span className="text-slate-800 font-bold block mt-0.5">{newLeadNextFollowUpDate || "---"}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase">Notes / Remarks</span>
                      <span className="text-slate-800 font-bold block mt-0.5 italic">{newLeadNotes || "No notes added."}</span>
                    </div>
                  </div>
                </div>

                {/* Wizard Footer Buttons */}
                <div className="flex justify-end gap-3 pt-5 border-t border-slate-100 mt-6 flex-shrink-0">
                  <button 
                    type="button" 
                    onClick={() => setFormStep(3)}
                    className="h-11 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[14px] shadow-xs cursor-pointer transition-all active:scale-95"
                  >
                    Back
                  </button>
                  <button 
                    type="button" 
                    disabled={isSaving}
                    onClick={() => handleAddLead()}
                    className="h-11 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[14px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSaving ? "Creating Lead..." : "Submit Lead"}
                  </button>
                </div>

              </div>
            )}

          </div>

        </div>
      </div>
    );
  }
  return (
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans">
      
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed bottom-4 right-4 z-50 flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold shadow-lg transition-all duration-300 animate-in fade-in slide-in-from-bottom-4 ${
          toast.type === "success" ? "bg-emerald-50 text-emerald-800 border border-emerald-100" :
          toast.type === "warning" ? "bg-amber-50 text-amber-800 border border-amber-100" :
          "bg-blue-50 text-blue-800 border border-blue-100"
        }`}>
          <AlertCircle className="w-4 h-4 text-slate-500" />
          <span>{toast.message}</span>
        </div>
      )}

      <div className="flex-grow p-4 flex flex-col min-h-0 overflow-hidden space-y-4">
        
        {/* Breadcrumb & Header Title placed directly on the page background */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-3 mb-2 text-left">
          <div className="flex-1 min-w-0">
            {/* Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link
                  href="/admission-manager/dashboard"
                  className="text-[#613AF5] hover:text-[#4f2de8] transition-colors"
                >
                  Dashboard
                </Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <div className="flex items-center text-[10px] font-bold">
                <span className="text-[#64748B]">Leads</span>
              </div>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Leads
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Manage and track all your prospective student leads.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0 self-end md:self-center">
            <button 
              onClick={() => setIsImportOpen(true)}
              className="h-10 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-655 rounded-xl text-[14px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <Download className="w-4 h-4 text-slate-400" /> Import Leads
            </button>
            <button 
              onClick={handleExportLeads}
              className="h-10 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-655 rounded-xl text-[14px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <Upload className="w-4 h-4 text-slate-400" /> Export Leads
            </button>
            <button 
              onClick={() => setIsAddLeadOpen(true)}
              className="h-10 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[14px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              <Plus className="w-4 h-4" /> Add Lead
            </button>
          </div>
        </div>

        {/* KPI Summary Row — display-only metric cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-5 flex-shrink-0">
          <AdmissionManagerKPICard
            title="Total Leads"
            value={stats.total.toLocaleString()}
            icon={Users}
            color="bg-violet-50 text-violet-600"
            hoverBorder="hover:border-violet-400"
          />
          <AdmissionManagerKPICard
            title="New Leads"
            value={stats.newLeads.toLocaleString()}
            icon={UserPlus}
            color="bg-emerald-50 text-emerald-600"
            hoverBorder="hover:border-emerald-400"
          />
          <AdmissionManagerKPICard
            title="Contacted"
            value={stats.contacted.toLocaleString()}
            icon={Phone}
            color="bg-blue-50 text-blue-600"
            hoverBorder="hover:border-blue-400"
          />
          <AdmissionManagerKPICard
            title="In Progress"
            value={stats.inProgress.toLocaleString()}
            icon={Clock}
            color="bg-amber-50 text-amber-600"
            hoverBorder="hover:border-amber-400"
          />
          <AdmissionManagerKPICard
            title="Converted"
            value={stats.converted.toLocaleString()}
            icon={Target}
            color="bg-rose-50 text-rose-600"
            hoverBorder="hover:border-rose-400"
          />
        </div>

        {/* Main Content Panel - Expanded to Full Width */}
        <div className="flex-grow flex flex-col gap-3 overflow-hidden min-h-0">

          {/* SEARCH AND FILTERS BAR */}
          <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-wrap gap-3 items-center justify-between shadow-sm flex-shrink-0">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input 
                type="text"
                placeholder="Search leads by name, email or phone..."
                value={searchQuery}
                onChange={(e) => {
                  const params = new URLSearchParams(window.location.search);
                  if (e.target.value) params.set("search", e.target.value);
                  else params.delete("search");
                  window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}`);
                  // Trigger dynamic re-render
                  setCurrentPage(1);
                }}
                className="w-full h-11 bg-white border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-[14px] text-slate-850 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
              />
            </div>

            <div className="flex items-center gap-2.5 flex-wrap">
              {/* Status Filter */}
              <EduSelect
                value={statusFilter}
                onChange={(val) => { setStatusFilter(val); setCurrentPage(1); }}
                options={[
                  { value: "All", label: "All Statuses" },
                  { value: "New", label: "New" },
                  { value: "Contacted", label: "Contacted" },
                  { value: "In Progress", label: "In Progress" },
                  { value: "Converted", label: "Converted" }
                ]}
                placeholder="All Statuses"
                className="w-[160px]"
              />

              {/* Source Filter */}
              <EduSelect
                value={sourceFilter}
                onChange={(val) => { setSourceFilter(val); setCurrentPage(1); }}
                options={[
                  { value: "All", label: "All Sources" },
                  { value: "Website", label: "Website" },
                  { value: "Facebook", label: "Facebook" },
                  { value: "Instagram", label: "Instagram" },
                  { value: "Walk-in", label: "Walk-in" },
                  { value: "Google Ads", label: "Google Ads" },
                  { value: "Referral", label: "Referral" }
                ]}
                placeholder="All Sources"
                className="w-[160px]"
              />

              {/* Course Filter */}
              <EduSelect
                value={courseFilter}
                onChange={(val) => { setCourseFilter(val); setCurrentPage(1); }}
                options={[
                  { value: "All", label: "All Courses" },
                  { value: "B.Tech (CSE)", label: "B.Tech (CSE)" },
                  { value: "MBA", label: "MBA" },
                  { value: "BBA", label: "BBA" },
                  { value: "B.Sc (Data Science)", label: "B.Sc (Data Science)" },
                  { value: "BCA", label: "BCA" },
                  { value: "B.Com (Hons.)", label: "B.Com (Hons.)" },
                  { value: "B.Tech (ECE)", label: "B.Tech (ECE)" },
                  { value: "B.Sc (Biotech)", label: "B.Sc (Biotech)" }
                ]}
                placeholder="All Courses"
                className="w-[180px]"
              />

              <div className="bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-xl px-4 h-10 flex items-center justify-center font-semibold text-[13px] flex-shrink-0">
                {filteredLeadsList.length} Leads
              </div>
            </div>
          </div>

          {/* TABLE CONTAINER CARD */}
          <div className="flex-grow min-h-0 bg-white border border-slate-200/80 rounded-2xl flex flex-col overflow-hidden shadow-sm">
            <div className="flex-grow overflow-x-auto min-h-0">
              <table className="w-full text-left border-collapse min-w-[1000px]">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase text-[12px] font-semibold tracking-wider bg-[#F8FAFC]">
                    <th className="py-4 px-5 w-12 text-center">#</th>
                    <th className="py-4 px-5 w-[250px]">Lead Name</th>
                    <th className="py-4 px-5">Contact</th>
                    <th className="py-4 px-5">Course Interested</th>
                    <th className="py-4 px-5">Source</th>
                    <th className="py-4 px-5">Status</th>
                    <th className="py-4 px-5">Assigned To</th>
                    <th className="py-4 px-5">Created On</th>
                    <th className="py-4 px-5 text-center w-[80px]">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedLeadsList.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-slate-400 font-semibold text-[14px]">
                        No leads found matching the filters.
                      </td>
                    </tr>
                  ) : (
                    paginatedLeadsList.map((lead, index) => {
                      const absoluteIndex = (currentPage - 1) * pageSize + index + 1;
                      return (
                        <tr 
                          key={lead.id} 
                          onClick={() => handleshowcard(lead.id)}
                          className="hover:bg-[#F8FAFC] text-slate-655 transition-colors duration-150 text-[14px] cursor-pointer"
                        >
                          <td className="py-4 px-5 text-center text-slate-400 font-semibold">{absoluteIndex}</td>
                          <td className="py-4 px-5">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full overflow-hidden border border-slate-200 flex items-center justify-center text-[12px] font-bold flex-shrink-0">
                                {lead.avatar && lead.avatar.startsWith("http") ? (
                                  <img src={lead.avatar} alt={lead.name} className="w-full h-full object-cover" />
                                ) : (
                                  <div className={`w-full h-full flex items-center justify-center ${getAvatarStyle(lead.name)}`}>
                                    {lead.avatar}
                                  </div>
                                )}
                              </div>
                              <div className="leading-tight min-w-0">
                                <span className="font-semibold text-slate-800 block text-[14px] truncate">{lead.name}</span>
                                <span className="text-slate-500 text-[12px] font-normal block mt-0.5 truncate">{lead.email}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-5">
                            <div className="flex items-center gap-1.5 text-slate-600 font-medium">
                              <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                              <span>{lead.phone}</span>
                            </div>
                          </td>
                        <td className="py-4 px-5">
                          <span className="font-semibold text-slate-800">{lead.course}</span>
                        </td>
                        <td className="py-4 px-5">
                          <span className="text-slate-600 font-medium">{lead.source}</span>
                        </td>
                        <td className="py-4 px-5">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[12px] font-medium border ${
                            lead.status === "New" || lead.status === "New Leads"
                              ? "bg-blue-50 text-blue-700 border-blue-100"
                              : lead.status === "Contacted"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                              : lead.status === "In Progress" || lead.status === "Follow up"
                              ? "bg-amber-50 text-amber-700 border-amber-100"
                              : "bg-rose-50 text-rose-700 border-rose-100"
                          }`}>
                            {lead.status === "New Leads" ? "New" : lead.status === "Follow up" ? "In Progress" : lead.status}
                          </span>
                        </td>
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-2">
                            <div className={`w-6 h-6 rounded-full border ${getStaffAvatarBg(lead.assigned)} flex items-center justify-center text-[9px] font-bold flex-shrink-0`}>
                              {lead.staffAvatar}
                            </div>
                            <span className="text-slate-700 font-medium">{lead.assigned}</span>
                          </div>
                        </td>
                        <td className="py-4 px-5">
                          <span className="text-slate-500 font-medium">{lead.created}</span>
                        </td>
                        <td className="py-4 px-5 text-center relative" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-center">
                            <button 
                              onClick={(e) => handleToggleActions(e, lead)}
                              className={`p-1.5 border rounded-lg hover:bg-slate-50 text-slate-500 hover:text-slate-700 cursor-pointer shadow-xs bg-white transition-all active:scale-95 ${activeDropdownId === lead.id ? "border-[#613AF5] text-[#613AF5] bg-violet-50/50" : "border-slate-200"}`}
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
                </tbody>
              </table>
            </div>

            {/* Table Footer */}
            <div className="flex items-center justify-between p-4 border-t border-slate-150 bg-[#F8FAFC] flex-shrink-0">
              <span className="text-[13px] font-semibold text-slate-500">
                Showing {filteredLeadsList.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filteredLeadsList.length)} of {filteredLeadsList.length} entries
              </span>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                  >
                    <ChevronLeft className="w-4 h-4 text-slate-655" />
                  </button>
                  <span className="text-[13px] font-semibold px-3 py-1 text-slate-700 bg-white border border-slate-200 rounded-xl shadow-xs">
                    {currentPage}
                  </span>
                  <button
                    disabled={currentPage * pageSize >= filteredLeadsList.length}
                    onClick={() => setCurrentPage(p => p + 1)}
                    className="p-2 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
                  >
                    <ChevronRight className="w-4 h-4 text-slate-655" />
                  </button>
                </div>

                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="h-10 bg-white border border-slate-200 rounded-xl px-2.5 text-[13px] font-medium text-slate-655 focus:outline-none cursor-pointer hover:bg-slate-50 transition-colors shadow-xs"
                >
                  <option value={10}>10 / page</option>
                  <option value={20}>20 / page</option>
                  <option value={50}>50 / page</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* showcard popup modal */}
      {showCard && (() => {
        const displayValue = (val?: string | number | null) => {
          if (val === null || val === undefined || String(val).trim() === "") {
            return <span className="text-slate-400 font-normal italic">Not provided</span>;
          }
          return <span className="text-slate-800 font-bold">{String(val)}</span>;
        };

        const displayDateValue = (dateStr?: string | null) => {
          if (!dateStr || dateStr.trim() === "") {
            return <span className="text-slate-400 font-normal italic">Not provided</span>;
          }
          const date = new Date(dateStr);
          if (isNaN(date.getTime())) {
            return <span className="text-slate-800 font-bold">{dateStr}</span>;
          }
          const formatted = date.toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric"
          });
          return <span className="text-slate-800 font-bold">{formatted}</span>;
        };

        return (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            {/* Background overlay */}
            <div 
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setShowCard(false)}
            />
            
            {/* Modal Content container */}
            <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl shadow-xl overflow-hidden flex flex-col font-sans z-10 animate-scale-in max-h-[90vh]">
              {/* Modal Header */}
              <div className="flex items-center justify-between px-5 py-3.5 bg-slate-50/80 border-b border-slate-100 flex-shrink-0">
                <span className="font-extrabold text-[13px] text-slate-800">Lead Details</span>
                <button 
                  onClick={() => setShowCard(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-6 overflow-y-auto flex-grow no-scrollbar">
                {/* Profile summary */}
                <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-slate-200 flex items-center justify-center text-[15px] font-bold shadow-sm flex-shrink-0">
                    {selectedpopupLeads?.avatar && selectedpopupLeads.avatar.startsWith("http") ? (
                      <img src={selectedpopupLeads.avatar} alt={selectedpopupLeads.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className={`w-full h-full flex items-center justify-center ${getAvatarStyle(selectedpopupLeads?.name || "")}`}>
                        {selectedpopupLeads?.name?.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-slate-800 leading-tight">{selectedpopupLeads?.name}</h3>
                    <p className="text-[12px] font-medium text-slate-500 mt-1">{selectedpopupLeads?.email || "No email"}</p>
                    <p className="text-[12px] font-medium text-slate-500 font-sans mt-0.5">{selectedpopupLeads?.phone || "No phone"}</p>
                  </div>
                </div>

                {/* ── SECTION 1: Personal Information ── */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#613AF5]">
                    <User className="w-4 h-4" />
                    <h4 className="text-[12px] font-extrabold uppercase tracking-wider">Personal Information</h4>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/50 border border-slate-100 rounded-xl p-4 text-[13px]">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">Full Name</span>
                      {displayValue(selectedpopupLeads?.name)}
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">Email Address</span>
                      {displayValue(selectedpopupLeads?.email)}
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">Phone Number</span>
                      {displayValue(selectedpopupLeads?.phone)}
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">Alternate Phone</span>
                      {displayValue(selectedpopupLeads?.altPhone)}
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">Date of Birth</span>
                      {displayDateValue(selectedpopupLeads?.dob)}
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">Gender</span>
                      {displayValue(selectedpopupLeads?.gender)}
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">Address</span>
                      {displayValue(selectedpopupLeads?.address)}
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">City &amp; District</span>
                      {displayValue(selectedpopupLeads?.city)}
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">State &amp; Pincode</span>
                      <span className="text-slate-800 font-bold">
                        {selectedpopupLeads?.state ? selectedpopupLeads.state : <span className="text-slate-400 font-normal italic">Not provided</span>}
                        {selectedpopupLeads?.pincode ? ` - ${selectedpopupLeads.pincode}` : ""}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">Country</span>
                      {displayValue(selectedpopupLeads?.country)}
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">Created On</span>
                      <span className="text-slate-800 font-bold">{selectedpopupLeads?.created || "Not provided"}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">Last Updated</span>
                      <span className="text-slate-400 font-normal italic">Not provided</span>
                    </div>
                  </div>
                </div>

                {/* ── SECTION 2: Lead Details ── */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#613AF5]">
                    <Target className="w-4 h-4" />
                    <h4 className="text-[12px] font-extrabold uppercase tracking-wider">Lead Details</h4>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/50 border border-slate-100 rounded-xl p-4 text-[13px]">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">Course Interested In</span>
                      {displayValue(selectedpopupLeads?.course)}
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">Batch Preference</span>
                      {displayValue(selectedpopupLeads?.batch)}
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">Lead Source</span>
                      {displayValue(selectedpopupLeads?.source)}
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">Lead Status</span>
                      <div className="mt-1">
                        <span className={`inline-block px-2.5 py-0.5 rounded-full text-[12px] font-medium border ${
                          selectedpopupLeads?.status === "New" || selectedpopupLeads?.status === "New Leads"
                            ? "bg-blue-50 text-blue-700 border-blue-100"
                            : selectedpopupLeads?.status === "Contacted"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                            : selectedpopupLeads?.status === "In Progress" || selectedpopupLeads?.status === "Follow up"
                            ? "bg-amber-50 text-amber-700 border-amber-100"
                            : "bg-rose-50 text-rose-700 border-rose-100"
                        }`}>
                          {selectedpopupLeads?.status === "New Leads" ? "New" : selectedpopupLeads?.status === "Follow up" ? "In Progress" : selectedpopupLeads?.status}
                        </span>
                      </div>
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">Assigned To</span>
                      {displayValue(selectedpopupLeads?.assigned)}
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">Lead Score</span>
                      {selectedpopupLeads?.score !== null && selectedpopupLeads?.score !== undefined && String(selectedpopupLeads.score).trim() !== "" ? (
                        <span className="text-slate-800 font-bold">{selectedpopupLeads.score} <span className="text-slate-400 font-normal">/ 100</span></span>
                      ) : (
                        <span className="text-slate-400 font-normal italic">Not provided</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* ── SECTION 3: Additional Information ── */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#613AF5]">
                    <Calendar className="w-4 h-4" />
                    <h4 className="text-[12px] font-extrabold uppercase tracking-wider">Additional Information</h4>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50/50 border border-slate-100 rounded-xl p-4 text-[13px]">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">How did you hear about us</span>
                      {displayValue(selectedpopupLeads?.hearAboutUs)}
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">Preferred Contact Time</span>
                      {displayValue(selectedpopupLeads?.preferredContactTime)}
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">Next Follow-Up Date</span>
                      {displayDateValue(selectedpopupLeads?.nextFollowUpDate)}
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-[11px] font-semibold text-slate-400 uppercase block">Notes / Remarks</span>
                      <p className="mt-0.5 text-slate-700 whitespace-pre-wrap leading-relaxed">
                        {selectedpopupLeads?.notes && selectedpopupLeads.notes.trim() !== "" ? (
                          selectedpopupLeads.notes
                        ) : (
                          <span className="text-slate-400 font-normal italic">Not provided</span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>

              </div>

              {/* Form Actions */}
              <div className="p-4 bg-slate-50 border-t border-slate-150 flex items-center justify-end gap-3 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setShowCard(false)}
                  className="h-10 px-5 border border-slate-200 text-slate-655 bg-white rounded-xl text-[13px] font-semibold hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleEditLead(selectedpopupLeads.id);
                    setShowCard(false);
                  }}
                  className="h-10 px-5 bg-white border border-slate-200 text-[#613AF5] font-semibold rounded-xl text-[13px] hover:bg-slate-50 cursor-pointer transition-colors shadow-xs"
                >
                  Edit Lead
                </button>
                <button
                  type="button"
                  onClick={() => {
                    addToast(`Contacting ${selectedpopupLeads?.name} at ${selectedpopupLeads?.phone || selectedpopupLeads?.email}...`, "success");
                    setShowCard(false);
                  }}
                  className="h-10 px-5 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm cursor-pointer transition-colors"
                >
                  Contact Lead
                </button>
              </div>
            </div>
          </div>
        );
      })()}
      {/* editcard popup modal */}
      {editcard && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          {/* Background overlay */}
          <div 
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => seteditcard(false)}
          />
          
          {/* Modal Content container */}
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md shadow-xl flex flex-col font-sans z-10 animate-scale-in max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-4 py-3 bg-slate-50/80 border-b border-[#e2e8f0] flex-shrink-0 rounded-t-2xl">
              <span className="font-bold text-[14px] text-slate-800">Edit Lead</span>
              <button 
                type="button"
                onClick={() => seteditcard(false)}
                className="p-1 text-slate-400 hover:text-slate-655 hover:bg-slate-100 rounded-lg cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveEditLead} className="flex flex-col flex-grow min-h-0 overflow-hidden">
              {/* Scrollable Form Body */}
              <div className="p-5 space-y-5 overflow-y-auto flex-grow max-h-[calc(90vh-120px)] no-scrollbar">
              {/* Profile summary */}
              <div className="flex items-center gap-3 pb-3.5 border-b border-slate-100">
                <div className={`w-10 h-10 rounded-full border ${getAvatarStyle(editLeadName)} flex items-center justify-center text-[13px] font-bold shadow-sm`}>
                  {editLeadName ? editLeadName.charAt(0) : "A"}
                </div>
                <div>
                  <h3 className="text-[14px] font-bold text-slate-800 leading-tight">Edit Lead Info</h3>
                  <span className="text-[12px] md:text-[13px] font-medium text-slate-400 block mt-0.5 uppercase tracking-wider">Prospective Student</span>
                </div>
              </div>

              {/* PROFILE IMAGE UPLOAD */}
              <div className="flex items-center gap-4 bg-slate-50/50 p-3 rounded-xl border border-slate-150">
                <div className="relative w-16 h-16 rounded-full overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0 cursor-pointer group">
                  {editProfileImagePreview ? (
                    <img src={editProfileImagePreview} alt="Uploaded Avatar" className="w-full h-full object-cover rounded-full" />
                  ) : (
                    <div className={`w-full h-full rounded-full border ${getAvatarStyle(editLeadName)} flex items-center justify-center text-[18px] font-bold shadow-sm`}>
                      {editLeadName ? editLeadName.charAt(0) : "A"}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[9px] font-bold">
                    Upload
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        if (file.size > 5 * 1024 * 1024) {
                          addToast("Image size must be less than 5MB.", "warning");
                          return;
                        }
                        if (!["image/png", "image/jpeg", "image/jpg"].includes(file.type)) {
                          addToast("Only PNG, JPG, and JPEG formats are supported.", "warning");
                          return;
                        }
                        setEditProfileImage(file);
                        if (editProfileImagePreview && !editProfileImagePreview.startsWith("http")) {
                          URL.revokeObjectURL(editProfileImagePreview);
                        }
                        const previewUrl = URL.createObjectURL(file);
                        setEditProfileImagePreview(previewUrl);
                        addToast("Profile picture selected successfully!", "success");
                      }
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
                <div className="leading-tight text-left">
                  <p className="text-slate-800 font-extrabold text-[12px]">Profile Picture</p>
                  <p className="text-slate-400 font-semibold text-[10px] mt-0.5">PNG, JPG up to 5MB. Click to upload.</p>
                  {editProfileImagePreview && (
                    <button
                      type="button"
                      onClick={() => {
                        if (editProfileImagePreview && !editProfileImagePreview.startsWith("http")) {
                          URL.revokeObjectURL(editProfileImagePreview);
                        }
                        setEditProfileImagePreview(null);
                        setEditProfileImage(null);
                        setEditLeadAvatar("");
                        addToast("Profile picture removed.", "info");
                      }}
                      className="text-rose-500 font-bold text-[9px] hover:underline mt-1 block"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>
              </div>

              {/* ── SECTION 1: Personal Info ── */}
              <div>
                <p className="text-[11px] font-bold text-[#613AF5] uppercase tracking-wider mb-3">Personal Information</p>
                <div className="space-y-3">
                  {/* Student Name */}
                  <div className="space-y-1.5">
                    <label className="block text-[13px] font-semibold text-slate-655 mb-1">Student Name *</label>
                    <input
                      type="text"
                      required
                      value={editLeadName}
                      onChange={(e) => {
                        setEditLeadName(e.target.value);
                        setEditFormErrors(prev => { const copy = { ...prev }; delete copy.name; return copy; });
                      }}
                      className={`w-full border px-3 text-[13px] font-medium text-slate-800 placeholder-slate-400 focus:outline-none bg-white h-[40px] rounded-lg transition-colors ${editFormErrors.name ? "border-rose-400 focus:border-rose-500" : "border-slate-200 focus:border-[#613AF5]"}`}
                    />
                    {editFormErrors.name && (<p className="text-[11px] font-medium text-rose-500 mt-0.5">{editFormErrors.name}</p>)}
                  </div>

                  {/* Email & Phone */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="block text-[13px] font-semibold text-slate-655 mb-1">Email Address</label>
                      <input
                        type="email"
                        value={editLeadEmail}
                        onChange={(e) => {
                          setEditLeadEmail(e.target.value);
                          setEditFormErrors(prev => { const copy = { ...prev }; delete copy.email; return copy; });
                          if (duplicateErrors.email) setDuplicateErrors(prev => ({ ...prev, email: undefined }));
                        }}
                        onBlur={async () => {
                          const isDup = await checkLeadEmailExists(editLeadEmail, editLeadId);
                          setDuplicateErrors(prev => ({ ...prev, email: isDup ? "This email address already exists." : undefined }));
                        }}
                        className={`w-full border px-3 text-[13px] font-medium text-slate-800 focus:outline-none bg-white h-[40px] rounded-lg transition-colors ${(editFormErrors.email || duplicateErrors.email) ? "border-rose-400" : "border-slate-200 focus:border-[#613AF5]"}`}
                      />
                      {(editFormErrors.email || duplicateErrors.email) && (
                        <p className="text-[11px] font-medium text-rose-500 mt-0.5">{editFormErrors.email || duplicateErrors.email}</p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-[13px] font-semibold text-slate-655 mb-1">Phone Number *</label>
                      <input
                        type="text"
                        required
                        value={editLeadPhone}
                        onChange={(e) => {
                          setEditLeadPhone(e.target.value);
                          setEditFormErrors(prev => { const copy = { ...prev }; delete copy.phone; return copy; });
                          if (duplicateErrors.phone) setDuplicateErrors(prev => ({ ...prev, phone: undefined }));
                        }}
                        onBlur={async () => {
                          const isDup = await checkLeadPhoneExists(editLeadPhone, undefined, editLeadId);
                          setDuplicateErrors(prev => ({ ...prev, phone: isDup ? "This phone number already exists." : undefined }));
                        }}
                        className={`w-full border px-3 text-[13px] font-medium text-slate-800 focus:outline-none bg-white h-[40px] rounded-lg transition-colors ${(editFormErrors.phone || duplicateErrors.phone) ? "border-rose-400" : "border-slate-200 focus:border-[#613AF5]"}`}
                      />
                      {(editFormErrors.phone || duplicateErrors.phone) && (
                        <p className="text-[11px] font-medium text-rose-500 mt-0.5">{editFormErrors.phone || duplicateErrors.phone}</p>
                      )}
                    </div>
                  </div>

                  {/* Alt Phone, DOB, Gender */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="space-y-1.5">
                      <label className="block text-[13px] font-semibold text-slate-655 mb-1">Alternate Phone</label>
                      <input
                        type="text"
                        value={editLeadAltPhone}
                        onChange={(e) => setEditLeadAltPhone(e.target.value)}
                        placeholder="e.g. +91 9876543210"
                        className="w-full border border-slate-200 px-3 text-[13px] font-medium text-slate-800 focus:outline-none focus:border-[#613AF5] bg-white h-[40px] rounded-lg transition-colors"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-[13px] font-semibold text-slate-655 mb-1">Date of Birth</label>
                      <input
                        type="date"
                        value={editLeadDob}
                        onChange={(e) => setEditLeadDob(e.target.value)}
                        className="w-full border border-slate-200 px-3 text-[13px] font-medium text-slate-800 focus:outline-none focus:border-[#613AF5] bg-white h-[40px] rounded-lg transition-colors cursor-pointer"
                      />
                    </div>
                    <div className="space-y-1.5 text-left">
                      <label className="block text-[13px] font-semibold text-slate-655 mb-1">Gender</label>
                      <EduSelect
                        value={editLeadGender}
                        options={[
                          { value: "Male", label: "Male" },
                          { value: "Female", label: "Female" },
                          { value: "Non-binary", label: "Non-binary" },
                          { value: "Prefer not to say", label: "Prefer not to say" }
                        ]}
                        placeholder="Select gender"
                        onChange={(val) => setEditLeadGender(val)}
                      />
                    </div>
                  </div>

                  {/* Address, City, State, Country, Pincode */}
                  <div className="space-y-1.5">
                    <label className="block text-[13px] font-semibold text-slate-655 mb-1">Address</label>
                    <input
                      type="text"
                      value={editLeadAddress}
                      onChange={(e) => setEditLeadAddress(e.target.value)}
                      placeholder="Street address"
                      className="w-full border border-slate-200 px-3 text-[13px] font-medium text-slate-800 focus:outline-none focus:border-[#613AF5] bg-white h-[40px] rounded-lg transition-colors"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5 text-left">
                      <label className="block text-[13px] font-semibold text-slate-655 mb-1">Country *</label>
                      <EduSelect
                        placeholder="Select country"
                        value={editLeadCountry}
                        options={[
                          { value: "India", label: "India" },
                          { value: "United States", label: "United States" }
                        ]}
                        onChange={(val) => {
                          setEditLeadCountry(val);
                          setEditLeadState("");
                          setEditLeadCity("");
                          setEditFormErrors(prev => { const copy = { ...prev }; delete copy.country; delete copy.state; delete copy.city; return copy; });
                        }}
                        error={editFormErrors.country}
                      />
                    </div>
                    <div className="space-y-1.5 text-left">
                      <label className="block text-[13px] font-semibold text-slate-655 mb-1">State</label>
                      <EduSelect
                        placeholder={editLeadCountry ? "Select State" : "Select country first"}
                        searchable={true}
                        disabled={!editLeadCountry}
                        value={editLeadState}
                        options={(editLeadCountry === "United States" ? usStatesList : indiaStatesList).map(s => ({ value: s, label: s }))}
                        onChange={(val) => {
                          setEditLeadState(val);
                          setEditLeadCity("");
                          setEditFormErrors(prev => { const copy = { ...prev }; delete copy.state; delete copy.city; return copy; });
                        }}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5 text-left">
                      <label className="block text-[13px] font-semibold text-slate-655 mb-1">City</label>
                      <EduSelect
                        placeholder={editLeadState ? "Select City" : "Select State First"}
                        searchable={true}
                        disabled={!editLeadState}
                        value={editLeadCity}
                        options={(editLeadState ? (editLeadCountry === "United States" ? (usStateCitiesMap[editLeadState] || []) : (indiaStateCitiesMap[editLeadState] || [])) : []).map(c => ({ value: c, label: c }))}
                        onChange={(val) => {
                          setEditLeadCity(val);
                          setEditFormErrors(prev => { const copy = { ...prev }; delete copy.city; return copy; });
                        }}
                        emptyMessage={editLeadState ? "City database unavailable" : "Select a state first"}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-[13px] font-semibold text-slate-655 mb-1">Pincode</label>
                      <input
                        type="text"
                        maxLength={6}
                        placeholder={editLeadCountry === "India" ? "6-digit PIN" : "Pincode"}
                        value={editLeadPincode}
                        onChange={(e) => {
                          const digits = e.target.value.replace(/\D/g, "").substring(0, 6);
                          setEditLeadPincode(digits);
                          setEditFormErrors(prev => { const copy = { ...prev }; delete copy.pincode; return copy; });
                        }}
                        className={`w-full border px-3 text-[13px] font-medium text-slate-800 placeholder-slate-450 focus:outline-none bg-white h-[40px] rounded-lg transition-colors font-sans ${
                          editFormErrors.pincode ? "border-rose-400 focus:border-rose-500" : "border-slate-200 focus:border-[#613AF5]"
                        }`}
                      />
                      {editFormErrors.pincode && (
                        <p className="text-[11px] font-medium text-rose-500 mt-0.5">{editFormErrors.pincode}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* ── SECTION 2: Lead Details ── */}
              <div className="border-t border-slate-100 pt-4">
                <p className="text-[11px] font-bold text-[#613AF5] uppercase tracking-wider mb-3">Lead Details</p>
                <div className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1.5 text-left">
                      <label className="block text-[13px] font-semibold text-slate-655 mb-1">Course *</label>
                      <EduSelect
                        value={editLeadCourse}
                        options={[
                          { value: "B.Tech (CSE)", label: "B.Tech (CSE)" },
                          { value: "MBA", label: "MBA" },
                          { value: "BBA", label: "BBA" },
                          { value: "B.Sc (Data Science)", label: "B.Sc (Data Science)" },
                          { value: "BCA", label: "BCA" },
                          { value: "B.Com (Hons.)", label: "B.Com (Hons.)" },
                          { value: "B.Tech (ECE)", label: "B.Tech (ECE)" },
                          { value: "B.Sc (Biotech)", label: "B.Sc (Biotech)" }
                        ]}
                        placeholder="Select course"
                        onChange={(val) => {
                          setEditLeadCourse(val);
                          setEditFormErrors(prev => { const copy = { ...prev }; delete copy.course; return copy; });
                        }}
                      />
                      {editFormErrors.course && (<p className="text-[11px] font-medium text-rose-500 mt-0.5">{editFormErrors.course}</p>)}
                    </div>
                    <div className="space-y-1.5 text-left">
                      <label className="block text-[13px] font-semibold text-slate-655 mb-1">Batch Preference</label>
                      <EduSelect
                        value={editLeadBatch}
                        options={[
                          { value: "Morning M1", label: "Morning M1" },
                          { value: "Morning M2", label: "Morning M2" },
                          { value: "Evening E1", label: "Evening E1" },
                          { value: "Evening E2", label: "Evening E2" },
                          { value: "Weekend", label: "Weekend" }
                        ]}
                        placeholder="Select batch"
                        onChange={(val) => setEditLeadBatch(val)}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1.5 text-left">
                      <label className="block text-[13px] font-semibold text-slate-655 mb-1">Lead Source *</label>
                      <EduSelect
                        value={editLeadSource}
                        options={[
                          { value: "Website", label: "Website" },
                          { value: "Facebook", label: "Facebook" },
                          { value: "Instagram", label: "Instagram" },
                          { value: "Walk-in", label: "Walk-in" },
                          { value: "Google Ads", label: "Google Ads" },
                          { value: "Referral", label: "Referral" }
                        ]}
                        placeholder="Select source"
                        onChange={(val) => {
                          setEditLeadSource(val);
                          setEditFormErrors(prev => { const copy = { ...prev }; delete copy.source; return copy; });
                        }}
                      />
                      {editFormErrors.source && (<p className="text-[11px] font-medium text-rose-500 mt-0.5">{editFormErrors.source}</p>)}
                    </div>
                    <div className="space-y-1.5 text-left">
                      <label className="block text-[13px] font-semibold text-slate-655 mb-1">Status *</label>
                      <EduSelect
                        value={editLeadStatus}
                        options={[
                          { value: "New Leads", label: "New Leads" },
                          { value: "Contacted", label: "Contacted" },
                          { value: "Follow up", label: "Follow up / In Progress" },
                          { value: "Converted", label: "Converted" }
                        ]}
                        placeholder="Select status"
                        onChange={(val) => {
                          setEditLeadStatus(val);
                          setEditFormErrors(prev => { const copy = { ...prev }; delete copy.status; return copy; });
                        }}
                      />
                      {editFormErrors.status && (<p className="text-[11px] font-medium text-rose-500 mt-0.5">{editFormErrors.status}</p>)}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1.5 text-left">
                      <label className="block text-[13px] font-semibold text-slate-655 mb-1">Assigned Telecaller *</label>
                      <EduSelect
                        value={editLeadAssigned}
                        options={telecallersList.map(t => ({ value: t.id, label: t.name }))}
                        placeholder="Select Telecaller"
                        onChange={(val) => {
                          setEditLeadAssigned(val);
                          setEditFormErrors(prev => { const copy = { ...prev }; delete copy.assigned; return copy; });
                        }}
                      />
                      {editFormErrors.assigned && (<p className="text-[11px] font-medium text-rose-500 mt-0.5">{editFormErrors.assigned}</p>)}
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-[13px] font-semibold text-slate-655 mb-1">Lead Score (0–100)</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={editLeadScore}
                        onChange={(e) => setEditLeadScore(e.target.value)}
                        placeholder="e.g. 75"
                        className="w-full border border-slate-200 px-3 text-[13px] font-medium text-slate-800 focus:outline-none focus:border-[#613AF5] bg-white h-[40px] rounded-lg transition-colors"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* ── SECTION 3: Additional Info ── */}
              <div className="border-t border-slate-100 pt-4">
                <p className="text-[11px] font-bold text-[#613AF5] uppercase tracking-wider mb-3">Additional Information</p>
                <div className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1.5 text-left">
                      <label className="block text-[13px] font-semibold text-slate-655 mb-1">How did you hear about us</label>
                      <EduSelect
                        value={editLeadHearAboutUs}
                        options={[
                          { value: "Social Media", label: "Social Media" },
                          { value: "Friend / Family", label: "Friend / Family" },
                          { value: "Newspaper Ad", label: "Newspaper Ad" },
                          { value: "Billboard", label: "Billboard" },
                          { value: "Search Engine", label: "Search Engine" },
                          { value: "Other", label: "Other" }
                        ]}
                        placeholder="Select option"
                        onChange={(val) => setEditLeadHearAboutUs(val)}
                      />
                    </div>
                    <div className="space-y-1.5 text-left">
                      <label className="block text-[13px] font-semibold text-slate-655 mb-1">Preferred Contact Time</label>
                      <EduSelect
                        value={editLeadPreferredContactTime}
                        options={[
                          { value: "Morning (9 AM - 12 PM)", label: "Morning (9 AM - 12 PM)" },
                          { value: "Afternoon (12 PM - 4 PM)", label: "Afternoon (12 PM - 4 PM)" },
                          { value: "Evening (4 PM - 7 PM)", label: "Evening (4 PM - 7 PM)" }
                        ]}
                        placeholder="Select time slot"
                        onChange={(val) => setEditLeadPreferredContactTime(val)}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-[13px] font-semibold text-slate-655 mb-1">Next Follow-Up Date</label>
                    <input
                      type="date"
                      value={editLeadNextFollowUpDate}
                      onChange={(e) => setEditLeadNextFollowUpDate(e.target.value)}
                      className="w-full border border-slate-200 px-3 text-[13px] font-medium text-slate-800 focus:outline-none focus:border-[#613AF5] bg-white h-[40px] rounded-lg transition-colors cursor-pointer"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center mb-0.5">
                      <label className="block text-[13px] font-semibold text-slate-655">Notes / Remarks</label>
                      <span className="text-[10px] text-slate-400 font-bold">{editLeadNotes.length}/200</span>
                    </div>
                    <textarea
                      rows={3}
                      value={editLeadNotes}
                      onChange={(e) => { if (e.target.value.length <= 200) setEditLeadNotes(e.target.value); }}
                      placeholder="Enter notes..."
                      className="w-full border border-slate-200 rounded-lg px-3 py-2 text-[13px] font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#613AF5] bg-white transition-colors resize-none"
                    />
                  </div>
                </div>
              </div>

              </div>

              {/* Form Actions */}
              <div className="p-4 bg-slate-50 border-t border-[#e2e8f0] flex items-center justify-end gap-2.5 flex-shrink-0 rounded-b-2xl">
                <button
                  type="button"
                  onClick={() => { seteditcard(false); setDuplicateErrors({}); setEditFormErrors({}); }}
                  className="h-[40px] px-5 border border-slate-200 text-slate-655 bg-white rounded-lg text-[13px] font-semibold hover:bg-slate-50 cursor-pointer transition-colors flex items-center justify-center"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving || !!(duplicateErrors.email || duplicateErrors.phone)}
                  className="h-[40px] px-5 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-lg text-[13px] font-semibold shadow-sm cursor-pointer transition-colors disabled:opacity-50 flex items-center justify-center"
                >
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      {/* ── ASSIGN TELECALLER POPUP ── */}
      {isAssignModalOpen && assignLeadItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-[13px] text-slate-700">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-white">
              <h3 className="text-[15px] font-bold text-slate-800">Assign Lead</h3>
              <button 
                onClick={() => { setIsAssignModalOpen(false); setAssignLeadItem(null); }}
                className="p-1 rounded-lg hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {/* Body */}
            <div className="p-5 space-y-4 text-left">
              <div className="space-y-2 bg-slate-50/50 border border-slate-100 rounded-xl p-3.5">
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold text-[11px] uppercase">Lead Name</span>
                  <span className="font-bold text-slate-800">{assignLeadItem.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold text-[11px] uppercase">Course</span>
                  <span className="font-bold text-slate-800">{assignLeadItem.course}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400 font-semibold text-[11px] uppercase">Current Telecaller</span>
                  <span className="font-bold text-slate-800">{assignLeadItem.assigned || "Unassigned"}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[12px] font-semibold text-slate-700 block">Assign Telecaller <span className="text-rose-500">*</span></label>
                <EduSelect
                  placeholder="Select Telecaller"
                  value={selectedTelecallerId}
                  options={telecallersList.map(t => ({ value: t.id, label: t.name }))}
                  onChange={(val) => setSelectedTelecallerId(val)}
                />
              </div>
            </div>
            {/* Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => { setIsAssignModalOpen(false); setAssignLeadItem(null); }}
                className="h-9 px-4 border border-slate-200 text-slate-655 bg-white rounded-lg font-semibold hover:bg-slate-50 cursor-pointer transition-colors flex items-center justify-center"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!selectedTelecallerId}
                onClick={async () => {
                  const targetTelecaller = telecallersList.find(t => t.id === selectedTelecallerId);
                  
                  // Reassign active follow-ups to the new Telecaller
                  const { error: fuErr } = await supabase
                    .from("follow_ups")
                    .update({ assigned_to: selectedTelecallerId })
                    .eq("lead_id", assignLeadItem.id)
                    .in("status", ["Pending", "Upcoming", "Overdue"]);

                  if (fuErr) {
                    console.error("Warning: Failed to reassign active follow-ups:", fuErr);
                  }

                  const { error } = await supabase
                    .from("leads")
                    .update({
                      assigned_telecaller_id: selectedTelecallerId,
                      counsellor: targetTelecaller ? targetTelecaller.name : null
                    })
                    .eq("id", assignLeadItem.id);

                  if (error) {
                    addToast(`Assignment failed: ${error.message}`, "warning");
                  } else {
                    addToast(`Lead successfully assigned to ${targetTelecaller ? targetTelecaller.name : "Telecaller"}!`);
                    setIsAssignModalOpen(false);
                    setAssignLeadItem(null);
                    await loadUsersAndLeads();
                  }
                }}
                className="h-9 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-lg font-semibold shadow-xs cursor-pointer transition-colors disabled:opacity-50 flex items-center justify-center"
              >
                Assign Lead
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── SCHEDULE FOLLOW UP POPUP ── */}
      {isFollowUpModalOpen && followUpLeadItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-[13px] text-slate-700">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-white">
              <h3 className="text-[15px] font-bold text-slate-800">Schedule Follow Up</h3>
              <button 
                onClick={() => { setIsFollowUpModalOpen(false); setFollowUpLeadItem(null); }}
                className="p-1 rounded-lg hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {/* Body */}
            <div className="p-5 space-y-4 text-left">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[12px] font-semibold text-slate-700 block">Date *</label>
                  <input
                    type="date"
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="w-full border border-slate-200 px-3 text-[13px] font-medium text-slate-800 focus:outline-none focus:border-[#613AF5] bg-white h-[40px] rounded-lg transition-colors cursor-pointer"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[12px] font-semibold text-slate-700 block">Time *</label>
                  <input
                    type="time"
                    value={followUpTime}
                    onChange={(e) => setFollowUpTime(e.target.value)}
                    className="w-full border border-slate-200 px-3 text-[13px] font-medium text-slate-800 focus:outline-none focus:border-[#613AF5] bg-white h-[40px] rounded-lg transition-colors cursor-pointer"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[12px] font-semibold text-slate-700 block">Follow Up Type *</label>
                <EduSelect
                  placeholder="Select Type"
                  value={followUpType}
                  options={[
                    { value: "Call", label: "Call" },
                    { value: "WhatsApp", label: "WhatsApp" },
                    { value: "Email", label: "Email" },
                    { value: "Meeting", label: "Meeting" }
                  ]}
                  onChange={(val: any) => setFollowUpType(val)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[12px] font-semibold text-slate-700 block">Assign To Telecaller *</label>
                <EduSelect
                  placeholder="Select Telecaller"
                  value={followUpAssignedTo}
                  options={telecallersList.map(t => ({ value: t.id, label: t.name }))}
                  onChange={(val) => setFollowUpAssignedTo(val)}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[12px] font-semibold text-slate-700 block">Remarks / Notes *</label>
                <textarea
                  rows={3}
                  value={followUpRemarks}
                  onChange={(e) => setFollowUpRemarks(e.target.value)}
                  placeholder="Enter remarks..."
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-[13px] font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#613AF5] bg-white transition-colors resize-none"
                />
              </div>
            </div>
            {/* Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => { setIsFollowUpModalOpen(false); setFollowUpLeadItem(null); }}
                className="h-9 px-4 border border-slate-200 text-slate-655 bg-white rounded-lg font-semibold hover:bg-slate-50 cursor-pointer transition-colors flex items-center justify-center"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!followUpDate || !followUpTime || !followUpRemarks.trim() || !followUpAssignedTo}
                onClick={async () => {
                  const combinedDateTime = new Date(`${followUpDate}T${followUpTime}:00`).toISOString();
                  const targetTelecaller = telecallersList.find(t => t.id === followUpAssignedTo);
                  
                  // Insert into follow_ups table
                  const { error: fuErr } = await supabase
                    .from("follow_ups")
                    .insert({
                      lead_id: followUpLeadItem.id,
                      scheduled_at: combinedDateTime,
                      type: followUpType,
                      remarks: followUpRemarks.trim(),
                      status: "Pending",
                      assigned_to: followUpAssignedTo
                    });

                  if (fuErr) {
                    addToast(`Failed to schedule follow up: ${fuErr.message}`, "warning");
                    return;
                  }

                  // Update lead status to "Follow up"
                  const { error: leadErr } = await supabase
                    .from("leads")
                    .update({
                      status: "Follow up",
                      assigned_telecaller_id: followUpAssignedTo,
                      counsellor: targetTelecaller ? targetTelecaller.name : null
                    })
                    .eq("id", followUpLeadItem.id);

                  if (leadErr) {
                    addToast(`Scheduled follow up, but failed to update lead status: ${leadErr.message}`, "warning");
                  } else {
                    addToast("Follow-up successfully scheduled!");
                    setIsFollowUpModalOpen(false);
                    setFollowUpLeadItem(null);
                    await loadUsersAndLeads();
                  }
                }}
                className="h-9 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-lg font-semibold shadow-xs cursor-pointer transition-colors disabled:opacity-50 flex items-center justify-center"
              >
                Create Follow Up
              </button>
            </div>
          </div>
        </div>
      )}


      <CSVImporter
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        title="Import Leads CSV"
        fields={leadFields}
        onImport={handleImportLeads}
      />

      {/* Action Menu Portal */}
      {activeDropdownId && dropdownCoords && mounted && typeof document !== "undefined" && createPortal(
        <>
          <div
            className="fixed inset-0 z-[9998] bg-transparent"
            onClick={() => {
              setActiveDropdownId(null);
              setDropdownCoords(null);
            }}
          />
          <div
            style={{ top: dropdownCoords.top, left: dropdownCoords.left }}
            className="fixed z-[9999] bg-white border border-slate-150 rounded-xl shadow-xl p-1.5 w-48 text-left space-y-0.5 animate-in fade-in zoom-in-95 duration-100"
          >
            {(() => {
              const lead = leads.find((l) => l.id === activeDropdownId);
              if (!lead) return null;
              return (
                <>
                  <button 
                    onClick={() => {
                      handleshowcard(lead.id);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <Eye className="w-4 h-4 text-slate-400" /> View Lead
                  </button>
                  <button 
                    onClick={() => {
                      handleEditLead(lead.id);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <Pencil className="w-4 h-4 text-slate-400" /> Edit Lead
                  </button>
                  <button 
                    onClick={() => {
                      setAssignLeadItem(lead);
                      setSelectedTelecallerId(lead.assigned_telecaller_id || "");
                      setIsAssignModalOpen(true);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <Users className="w-4 h-4 text-slate-400" /> Assign Telecaller
                  </button>
                  <button 
                    onClick={() => {
                      setFollowUpLeadItem(lead);
                      setFollowUpAssignedTo(lead.assigned_telecaller_id || "");
                      setFollowUpType("Call");
                      setFollowUpDate("");
                      setFollowUpTime("");
                      setFollowUpRemarks("");
                      setIsFollowUpModalOpen(true);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <Calendar className="w-4 h-4 text-slate-400" /> Create Follow Up
                  </button>
                  <div className="h-px bg-slate-100 my-1"></div>
                  <button 
                    onClick={() => {
                      handleConvertToStudent(lead);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    disabled={lead.status === "Converted"}
                    className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg font-semibold text-[12px] transition-colors ${
                      lead.status === "Converted"
                        ? "text-slate-400 bg-slate-50 cursor-not-allowed"
                        : "text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                    }`}
                  >
                    <UserCheck className="w-4 h-4 text-emerald-600" />
                    {lead.status === "Converted" ? "Converted Student" : "Convert to Student"}
                  </button>
                  <button 
                    onClick={() => {
                      handleDownloadPDF(lead);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <FileText className="w-4 h-4 text-slate-400" /> Download PDF
                  </button>
                  <button 
                    onClick={() => {
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                      setDeleteConfirmLead(lead);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <Trash2 className="w-4 h-4 text-rose-500" /> Delete
                  </button>
                </>
              );
            })()}
          </div>
        </>,
        document.body
      )}

      {/* Delete Confirmation Modal Portal */}
      {deleteConfirmLead && mounted && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 bg-slate-900/40 z-[9999] flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border border-slate-200/90 rounded-2xl w-full max-w-md shadow-2xl p-6 text-left space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 flex-shrink-0">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">Delete Lead</h3>
                <p className="text-[12px] text-slate-500 font-semibold mt-0.5">Are you sure you want to delete this lead?</p>
              </div>
            </div>
            <p className="text-[13px] text-slate-600 font-medium">
              This will permanently remove the lead for <strong className="text-slate-800">{deleteConfirmLead.name}</strong> ({deleteConfirmLead.course}). This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isDeletingLead}
                onClick={() => setDeleteConfirmLead(null)}
                className="h-10 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingLead}
                onClick={confirmDeleteLead}
                className="h-10 px-5 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-[13px] shadow-sm cursor-pointer transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {isDeletingLead ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
}

export default function LeadsPage() {
  return (
    <React.Suspense fallback={<div className="p-6 text-slate-500 font-bold text-xs">Loading Leads Workspace...</div>}>
      <LeadsContent />
    </React.Suspense>
  );
}
