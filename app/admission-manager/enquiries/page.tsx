"use client";

import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import CSVImporter, { FieldDefinition } from "@/app/components/CSVImporter";
import { exportToCSV } from "@/app/components/csvUtils";
import { supabase } from "@/lib/supabaseClient";
import UniversalFilterCard, { FilterDropdown } from "@/components/ui/UniversalFilterCard";
import AdmissionManagerKPICard from "@/components/admission-manager/AdmissionManagerKPICard";
import DataTable from "@/components/ui/DataTable";
import Pagination from "@/components/ui/Pagination";
import { Download } from "lucide-react";
import {
  Search,
  Plus,
  Upload,
  Filter,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Phone,
  Mail,
  MessageSquare,
  MessageCircle,
  FileText,
  UserCheck,
  Users,
  TrendingUp,
  MoreVertical,
  MoreHorizontal,
  Pencil,
  Eye,
  Trash2,
  AlertCircle,
  Info,
  Clock,
  CheckCircle2,
  MapPin,
  Sparkles
} from "lucide-react";
import { jsPDF } from "jspdf";
import EduSelect from "@/components/ui/EduSelect";

interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  course: string;
  source: string;
  date: string;
  counsellor: string;
  status: "New" | "Contacted" | "In Progress" | "Converted" | "Lost";
  priority: "Low" | "Medium" | "High";
  avatar: string;
  avatarUrl?: string;
  dob?: string;
  gender?: string;
  altPhone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
  batch?: string;
  admissionYear?: string;
  studyMode?: string;
  subSource?: string;
  campaign?: string;
  referredBy?: string;
  followUpDate?: string;
  notes?: string;
}

const initialEnquiries: Enquiry[] = [];

const genderOptions = [
  { value: "Male", label: "Male" },
  { value: "Female", label: "Female" },
  { value: "Other", label: "Other" }
];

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

const indiaStateDistrictsMap: Record<string, string[]> = {
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Kurnool", "Kakinada", "Tirupati", "Rajamahendravaram", "Kadapa", "Anantapur", "Eluru"],
  "Arunachal Pradesh": ["Itanagar", "Naharlagun", "Pasighat", "Namsai", "Ziro"],
  "Assam": ["Guwahati", "Silchar", "Dibrugarh", "Jorhat", "Nagaon", "Tinsukia", "Tezpur"],
  "Bihar": ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Purnia", "Darbhanga", "Bihar Sharif", "Arrah", "Begusarai"],
  "Chhattisgarh": ["Raipur", "Bhilai", "Bilaspur", "Korba", "Rajnandgaon", "Jagdalpur", "Durg"],
  "Goa": ["North Goa", "South Goa"],
  "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar", "Junagadh", "Gandhinagar", "Nadiad", "Anand"],
  "Haryana": ["Faridabad", "Gurugram", "Panipat", "Ambala", "Yamunanagar", "Rohtak", "Hisar", "Karnal", "Sonipat"],
  "Himachal Pradesh": ["Shimla", "Dharamshala", "Solan", "Mandi", "Bilaspur", "Kullu", "Hamirpur"],
  "Jharkhand": ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro Steel City", "Deoghar", "Hazaribagh", "Giridih"],
  "Karnataka": ["Bengaluru", "Mysuru", "Hubballi-Dharwad", "Mangaluru", "Belagavi", "Davanagere", "Ballari", "Tumakuru", "Shivamogga", "Kalaburagi"],
  "Kerala": ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Kollam", "Alappuzha", "Palakkad", "Kottayam", "Kannur", "Manjeri"],
  "Madhya Pradesh": ["Indore", "Bhopal", "Jabalpur", "Gwalior", "Ujjain", "Sagar", "Dewas", "Satna", "Ratlam", "Rewa"],
  "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Thane", "Pimpri-Chinchwad", "Nashik", "Kalyan-Dombivli", "Vasai-Virar", "Aurangabad", "Navi Mumbai", "Solapur", "Kolhapur"],
  "Manipur": ["Imphal East", "Imphal West", "Churachandpur", "Thoubal", "Kakching"],
  "Meghalaya": ["East Khasi Hills", "West Khasi Hills", "Ri Bhoi", "East Jaintia Hills"],
  "Mizoram": ["Aizawl", "Lunglei", "Saiha", "Champhai"],
  "Nagaland": ["Dimapur", "Kohima", "Mokokchung", "Tuensang"],
  "Odisha": ["Bhubaneswar", "Cuttack", "Rourkela", "Berhampur", "Sambalpur", "Puri", "Balasore", "Bhadrak"],
  "Punjab": ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda", "Mohali", "Hoshiarpur", "Pathankot"],
  "Rajasthan": ["Jaipur", "Jodhpur", "Kota", "Bikaner", "Ajmer", "Udaipur", "Bhilwara", "Alwar", "Sikar", "Bharatpur"],
  "Sikkim": ["East Sikkim", "West Sikkim", "North Sikkim", "South Sikkim"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Erode", "Vellore", "Thoothukudi", "Dindigul", "Thanjavur", "Nagercoil", "Kanchipuram", "Tiruppur", "Cuddalore"],
  "Telangana": ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Ramagundam", "Khammam", "Mahbubnagar", "Nalgonda"],
  "Tripura": ["West Tripura", "East Tripura", "North Tripura", "South Tripura"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Ghaziabad", "Agra", "Meerut", "Varanasi", "Prayagraj", "Bareilly", "Aligarh", "Moradabad", "Noida", "Gorakhpur", "Jhansi"],
  "Uttarakhand": ["Dehradun", "Haridwar", "Haldwani", "Roorkee", "Rudrapur", "Kashipur", "Rishikesh"],
  "West Bengal": ["Kolkata", "Howrah", "Darjeeling", "Siliguri", "Asansol", "Durgapur", "Bardhaman", "Malda", "Kharagpur", "Haldia"],
  "Andaman and Nicobar Islands": ["North and Middle Andaman", "South Andaman", "Nicobar"],
  "Chandigarh": ["Chandigarh"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Dadra and Nagar Haveli", "Daman", "Diu"],
  "Delhi": ["Central Delhi", "East Delhi", "New Delhi", "North Delhi", "North East Delhi", "North West Delhi", "Shahdara", "South Delhi", "South East Delhi", "South West Delhi", "West Delhi"],
  "Jammu and Kashmir": ["Srinagar", "Jammu", "Anantnag", "Baramulla", "Kathua", "Sopore"],
  "Ladakh": ["Leh", "Kargil"],
  "Lakshadweep": ["Lakshadweep"],
  "Puducherry": ["Puducherry", "Karaikal", "Mahe", "Yanam"]
};

const usStatesList = [
  "California", "New York", "Texas", "Florida", "Illinois", "Pennsylvania", "Ohio", "Georgia",
  "North Carolina", "Michigan", "Washington", "Virginia"
];

const usStateDistrictsMap: Record<string, string[]> = {
  "California": ["Los Angeles", "San Francisco", "San Diego", "San Jose", "Sacramento"],
  "New York": ["New York City", "Buffalo", "Rochester", "Syracuse", "Albany"],
  "Texas": ["Houston", "San Antonio", "Dallas", "Austin", "Fort Worth"],
  "Florida": ["Miami", "Orlando", "Tampa", "Jacksonville", "Tallahassee"],
  "Illinois": ["Chicago", "Aurora", "Naperville", "Joliet", "Rockford"],
  "Washington": ["Seattle", "Spokane", "Tacoma", "Vancouver", "Bellevue"]
};

const courseOptions = [
  { value: "B.Tech (CSE)", label: "B.Tech (CSE)" },
  { value: "B.Tech (ECE)", label: "B.Tech (ECE)" },
  { value: "MBA", label: "MBA" },
  { value: "BBA", label: "BBA" },
  { value: "B.Sc (Data Science)", label: "B.Sc (Data Science)" },
  { value: "MCA", label: "MCA" },
  { value: "BCA", label: "BCA" }
];

const batchOptions = [
  { value: "Morning Batch", label: "Morning Batch" },
  { value: "Afternoon Batch", label: "Afternoon Batch" },
  { value: "Evening Batch", label: "Evening Batch" },
  { value: "Weekend Batch", label: "Weekend Batch" }
];

const yearOptions = [
  { value: "2025-26", label: "2025-26" },
  { value: "2026-27", label: "2026-27" },
  { value: "2027-28", label: "2027-28" }
];

const studyModeOptions = [
  { value: "Full Time", label: "Full Time" },
  { value: "Part Time", label: "Part Time" },
  { value: "Online", label: "Online" },
  { value: "Distance", label: "Distance" }
];

const sourceOptions = [
  { value: "Website", label: "Website" },
  { value: "Facebook", label: "Facebook" },
  { value: "Instagram", label: "Instagram" },
  { value: "Walk-in", label: "Walk-in" },
  { value: "Google Ads", label: "Google Ads" },
  { value: "Referral", label: "Referral" },
  { value: "Education Fair", label: "Education Fair" },
  { value: "Phone Enquiry", label: "Phone Enquiry" }
];

const subSourceOptions = [
  { value: "Contact Form", label: "Contact Form" },
  { value: "Chat Widget", label: "Chat Widget" },
  { value: "Ad Campaign", label: "Ad Campaign" },
  { value: "Exhibition", label: "Exhibition" },
  { value: "Cold Call", label: "Cold Call" }
];

const campaignOptions = [
  { value: "Summer Admission 2025", label: "Summer Admission 2025" },
  { value: "MBA Mega Drive", label: "MBA Mega Drive" },
  { value: "Engineering Open Day", label: "Engineering Open Day" },
  { value: "Distance Learning Drive", label: "Distance Learning Drive" }
];

const counsellorOptions = [
  { value: "Neha Sharma", label: "Neha Sharma" },
  { value: "Rahul Verma", label: "Rahul Verma" },
  { value: "Pooja Mehta", label: "Pooja Mehta" },
  { value: "Vikram Patel", label: "Vikram Patel" },
  { value: "Sunita Rao", label: "Sunita Rao" }
];

const priorityOptions = [
  { value: "Low", label: "Low" },
  { value: "Medium", label: "Medium" },
  { value: "High", label: "High" }
];

const statusOptions = [
  { value: "New", label: "New" },
  { value: "Contacted", label: "Contacted" },
  { value: "In Progress", label: "In Progress" },
  { value: "Converted", label: "Converted" },
  { value: "Lost", label: "Lost" }
];

function EnquiriesContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const searchQuery = searchParams?.get("search") || "";

  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [viewMode, setViewMode] = useState<"list" | "add">("list");
  const [isImportOpen, setIsImportOpen] = useState(false);

  const enquiryFields: FieldDefinition[] = [
    { key: "name", label: "Prospect Name", required: true },
    { key: "email", label: "Email Address" },
    { key: "phone", label: "Phone Number", required: true },
    { key: "course", label: "Interested Course", defaultValue: "B.Tech (CSE)" },
    { key: "source", label: "Lead Source", defaultValue: "Website" },
    { key: "counsellor", label: "Assigned Counsellor", defaultValue: "Neha Sharma" },
    { key: "status", label: "Status (New/Contacted/In Progress/Converted/Lost)", defaultValue: "New" },
    { key: "priority", label: "Priority (Low/Medium/High)", defaultValue: "Medium" }
  ];

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "22 May 2025";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const mapEnquiryRow = useCallback((e: any) => ({
    id: String(e.id),
    name: e.name,
    email: e.email || "",
    phone: e.phone || "",
    course: e.course,
    source: e.source,
    date: e.enquiry_date ? formatDate(e.enquiry_date) : formatDate(e.created_at),
    counsellor: e.counsellor,
    status: e.status,
    priority: e.priority,
    avatar: e.name ? e.name[0].toUpperCase() : "E",
    avatarUrl: e.avatar || "",
    dob: e.dob || "",
    gender: e.gender || "",
    altPhone: e.alt_phone || "",
    address: e.address || "",
    city: e.city || "",
    state: e.state || "",
    country: e.country || "",
    pincode: e.pincode || "",
    batch: e.batch || "",
    admissionYear: e.admission_year || "2025-26",
    studyMode: e.study_mode || "",
    subSource: e.sub_source || "",
    campaign: e.campaign || "",
    referredBy: e.referred_by || "",
    followUpDate: e.follow_up_date || "",
    notes: e.notes || ""
  }), []);

  const fetchEnquiries = useCallback(async () => {
    const { data } = await supabase
      .from("enquiries")
      .select("*")
      .order("id", { ascending: true });
    if (data) {
      setEnquiries(data.map(mapEnquiryRow));
    }
  }, [mapEnquiryRow]);

  useEffect(() => {
    fetchEnquiries();

    const channel = supabase
      .channel("enquiries_realtime_channel")
      .on("postgres_changes", { event: "*", schema: "public", table: "enquiries" }, (payload) => {
        if (payload.eventType === "INSERT") {
          setEnquiries(prev => [mapEnquiryRow(payload.new), ...prev]);
        } else if (payload.eventType === "UPDATE") {
          setEnquiries(prev => prev.map(item => item.id === String(payload.new.id) ? mapEnquiryRow(payload.new) : item));
        } else if (payload.eventType === "DELETE") {
          setEnquiries(prev => prev.filter(item => item.id !== String(payload.old.id)));
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchEnquiries, mapEnquiryRow]);

  const handleImportEnquiries = async (data: any[]) => {
    const enquiriesToInsert = data.map((item) => ({
      name: item.name,
      email: item.email,
      phone: item.phone,
      course: item.course || "B.Tech (CSE)",
      source: item.source || "Website",
      counsellor: item.counsellor || "Neha Sharma",
      status: item.status || "New",
      priority: item.priority || "Medium"
    }));

    const { error: err } = await supabase.from("enquiries").insert(enquiriesToInsert);
    if (err) {
      addToast(`Error importing enquiries: ${err.message}`, "warning");
    } else {
      addToast(`${enquiriesToInsert.length} enquiries imported successfully!`);
      setIsImportOpen(false);
    }
  };

  const handleExportEnquiries = () => {
    if (!enquiries || enquiries.length === 0) {
      addToast("No data available. There is no data to export.", "warning");
      return;
    }
    const exportHeaders = [
      { key: "id", label: "Enquiry ID" },
      { key: "name", label: "Prospect Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "course", label: "Course" },
      { key: "source", label: "Source" },
      { key: "date", label: "Date" },
      { key: "counsellor", label: "Counsellor" },
      { key: "status", label: "Status" },
      { key: "priority", label: "Priority" }
    ];
    exportToCSV(enquiries, exportHeaders, "Enquiries_export.csv");
    addToast("Enquiries list exported successfully!", "success");
  };

  const handleDownloadPDF = async (item: Enquiry, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (exportingPdfId) return;

    setExportingPdfId(item.id);
    addToast(`Generating PDF report for Enquiry #${item.id}...`, "info");

    try {
      const doc = new jsPDF();

      // Title & Header
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.setTextColor(97, 58, 245); // EduCRM Purple theme color #613AF5
      doc.text("EduCRM", 15, 22);

      doc.setFontSize(10);
      doc.setTextColor(100, 116, 139); // Slate-500
      doc.text("Smart Education CRM", 15, 28);
      
      doc.setFontSize(12);
      doc.setTextColor(30, 41, 59); // Slate-800
      doc.text("STUDENT ENQUIRY REPORT", 120, 22);
      doc.text(`Enquiry ID: #${item.id}`, 120, 28);

      // Divider Line
      doc.setDrawColor(226, 232, 240); // Slate-200
      doc.setLineWidth(0.5);
      doc.line(15, 33, 195, 33);

      // PERSONAL INFORMATION SECTION
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(97, 58, 245);
      doc.text("PERSONAL INFORMATION", 15, 43);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(71, 85, 105); // Slate-600
      doc.text("Student Name:", 15, 52);
      doc.text("Date of Birth:", 15, 60);
      doc.text("Gender:", 15, 68);
      doc.text("Email Address:", 15, 76);
      doc.text("Contact Number:", 15, 84);
      doc.text("Alternate Number:", 15, 92);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(15, 23, 42); // Slate-900
      doc.text(item.name || "N/A", 50, 52);
      doc.text(item.dob || "N/A", 50, 60);
      doc.text(item.gender || "N/A", 50, 68);
      doc.text(item.email || "N/A", 50, 76);
      doc.text(item.phone || "N/A", 50, 84);
      doc.text(item.altPhone || "N/A", 50, 92);

      // Address Block
      doc.setFont("helvetica", "bold");
      doc.setTextColor(71, 85, 105);
      doc.text("Address:", 15, 100);
      doc.text("City / District:", 15, 108);
      doc.text("State / Province:", 15, 116);
      doc.text("Pincode / Zip:", 15, 124);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(15, 23, 42);
      doc.text(item.address || "N/A", 50, 100);
      doc.text(item.city || "N/A", 50, 108);
      doc.text(item.state || "N/A", 50, 116);
      doc.text(item.pincode || "N/A", 50, 124);

      // Divider Line
      doc.line(15, 131, 195, 131);

      // COURSE INFORMATION SECTION
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(97, 58, 245);
      doc.text("COURSE INFORMATION", 15, 141);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(71, 85, 105);
      doc.text("Course Interested:", 15, 150);
      doc.text("Batch Preference:", 15, 158);
      doc.text("Admission Year:", 15, 166);
      doc.text("Mode of Study:", 15, 174);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(15, 23, 42);
      doc.text(item.course || "N/A", 55, 150);
      doc.text(item.batch || "N/A", 55, 158);
      doc.text(item.admissionYear || "N/A", 55, 166);
      doc.text(item.studyMode || "N/A", 55, 174);

      // Divider Line
      doc.line(15, 181, 195, 181);

      // ENQUIRY INFORMATION SECTION
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(97, 58, 245);
      doc.text("ENQUIRY INFORMATION & TIMELINE", 15, 191);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(71, 85, 105);
      doc.text("Enquiry Date:", 15, 200);
      doc.text("Enquiry Source:", 15, 208);
      doc.text("Sub Source:", 15, 216);
      doc.text("Campaign:", 15, 224);
      doc.text("Referred By:", 15, 232);

      doc.text("Assigned Counsellor:", 115, 200);
      doc.text("Enquiry Priority:", 115, 208);
      doc.text("Enquiry Status:", 115, 216);
      doc.text("Next Follow-up:", 115, 224);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(15, 23, 42);
      doc.text(item.date || "N/A", 50, 200);
      doc.text(item.source || "N/A", 50, 208);
      doc.text(item.subSource || "N/A", 50, 216);
      doc.text(item.campaign || "N/A", 50, 224);
      doc.text(item.referredBy || "N/A", 50, 232);

      doc.text(item.counsellor || "N/A", 155, 200);
      doc.text(item.priority || "N/A", 155, 208);
      doc.text(item.status || "N/A", 155, 216);
      doc.text(item.followUpDate ? formatDate(item.followUpDate) : "N/A", 155, 224);

      // Notes
      doc.setFont("helvetica", "bold");
      doc.setTextColor(71, 85, 105);
      doc.text("Enquiry Notes / Remarks:", 15, 242);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(15, 23, 42);
      const notesText = item.notes || "No notes captured.";
      const splitNotes = doc.splitTextToSize(notesText, 175);
      doc.text(splitNotes, 15, 250);

      // Save PDF
      doc.save(`EduCRM-Enquiry-${item.id}.pdf`);
      addToast("PDF report downloaded successfully!", "success");
    } catch (err: any) {
      addToast("Unable to generate the PDF. Please try again.", "warning");
    } finally {
      setExportingPdfId(null);
    }
  };

  // Filters & Search States
  const [statusFilter, setStatusFilter] = useState("All");
  const [tableSearch, setTableSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10); // Fits perfectly without page scrolling
  const [isMounted, setIsMounted] = useState(false);

  // Popup States for View & Edit
  const [viewPopupItem, setViewPopupItem] = useState<Enquiry | null>(null);
  const [editPopupItem, setEditPopupItem] = useState<Enquiry | null>(null);

  // Active Dropdown state
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);
  const [dropdownCoords, setDropdownCoords] = useState<{ top: number; left: number; openUpward: boolean } | null>(null);
  const [deleteConfirmEnquiry, setDeleteConfirmEnquiry] = useState<Enquiry | null>(null);
  const [isDeletingEnquiry, setIsDeletingEnquiry] = useState(false);

  const handleToggleActions = (e: React.MouseEvent<HTMLButtonElement>, item: Enquiry) => {
    e.stopPropagation();
    if (activeDropdownId === item.id) {
      setActiveDropdownId(null);
      setDropdownCoords(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const popoverHeight = 190;
      const popoverWidth = 176;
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

  const confirmDeleteEnquiry = async () => {
    if (!deleteConfirmEnquiry) return;
    setIsDeletingEnquiry(true);
    try {
      const { error: err } = await supabase
        .from("enquiries")
        .delete()
        .eq("id", deleteConfirmEnquiry.id);
      if (err) {
        addToast(`Error deleting enquiry: ${err.message}`, "warning");
      } else {
        setEnquiries((prev) => prev.filter((e) => e.id !== deleteConfirmEnquiry.id));
        addToast(`Deleted enquiry for ${deleteConfirmEnquiry.name || deleteConfirmEnquiry.id}`, "success");
        setDeleteConfirmEnquiry(null);
      }
    } catch (err: any) {
      console.error("Delete exception:", err);
      addToast("Failed to delete enquiry.", "warning");
    } finally {
      setIsDeletingEnquiry(false);
    }
  };

  // Toast State
  const [toast, setToast] = useState<{ id: number; message: string; type: string } | null>(null);
  const addToast = (message: string, type = "success") => {
    setToast({ id: Date.now(), message, type });
  };

  // Step Wizard & Validation State
  const [formStep, setFormStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});
  const [duplicateErrors, setDuplicateErrors] = useState<{ phone?: string; email?: string }>({});
  const [isSaving, setIsSaving] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [editFormErrors, setEditFormErrors] = useState<Record<string, string>>({});
  const [exportingPdfId, setExportingPdfId] = useState<string | null>(null);

  // Form Field States
  const [formName, setFormName] = useState("");
  const [formDob, setFormDob] = useState("");
  const [formGender, setFormGender] = useState("");
  const [formCountryCode, setFormCountryCode] = useState("+91");
  const [formPhone, setFormPhone] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formAltCountryCode, setFormAltCountryCode] = useState("+91");
  const [formAltPhone, setFormAltPhone] = useState("");
  const [formAddress, setFormAddress] = useState("");
  const [formCountry, setFormCountry] = useState("");
  const [formCity, setFormCity] = useState("");
  const [formState, setFormState] = useState("");
  const [formPinCode, setFormPinCode] = useState("");

  const [formCourse, setFormCourse] = useState("");
  const [formBatch, setFormBatch] = useState("");
  const [formAdmissionYear, setFormAdmissionYear] = useState("2025-26");
  const [formStudyMode, setFormStudyMode] = useState("");

  const [formSource, setFormSource] = useState("");
  const [formSubSource, setFormSubSource] = useState("");
  const [formCampaign, setFormCampaign] = useState("");
  const [formReferredBy, setFormReferredBy] = useState("");

  const [formEnquiryDate, setFormEnquiryDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [formCounsellor, setFormCounsellor] = useState("");
  const [formPriority, setFormPriority] = useState<"Low" | "Medium" | "High">("Medium");
  const [formFollowUpDate, setFormFollowUpDate] = useState("");
  const [formNotes, setFormNotes] = useState("");
  const [formFiles, setFormFiles] = useState<File[]>([]);

  // Profile picture upload states
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);
  const profileInputRef = useRef<HTMLInputElement>(null);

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
      addToast("Profile picture selected!", "success");
    }
  };

  // Step Validation Helpers
  const checkEnquiryEmailExists = async (emailVal: string, excludeId?: number | string | null) => {
    if (!emailVal.trim()) return false;
    let query = supabase
      .from("enquiries")
      .select("id")
      .ilike("email", emailVal.trim().toLowerCase());
    if (excludeId) {
      query = query.neq("id", excludeId);
    }
    const { data } = await query;
    return !!(data && data.length > 0);
  };

  const checkEnquiryPhoneExists = async (codeOrFull: string, num?: string, excludeId?: number | string | null) => {
    let fullPhone = "";
    if (num) {
      fullPhone = `${codeOrFull} ${num.trim()}`;
    } else {
      fullPhone = codeOrFull.trim();
    }
    if (!fullPhone) return false;
    let query = supabase
      .from("enquiries")
      .select("id")
      .eq("phone", fullPhone);
    if (excludeId) {
      query = query.neq("id", excludeId);
    }
    const { data } = await query;
    return !!(data && data.length > 0);
  };

  const validateStep1Silent = () => {
    if (!formName.trim()) return false;
    if (!formPhone.trim() || formPhone.replace(/\D/g, "").length !== 10) return false;
    if (formAltPhone.trim() && formAltPhone.replace(/\D/g, "").length !== 10) return false;
    if (formEmail.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formEmail.trim())) return false;
    }
    if (duplicateErrors.phone || duplicateErrors.email) return false;
    return true;
  };

  const validateStep2Silent = () => {
    if (!formCourse) return false;
    return true;
  };

  const validateStep3Silent = () => {
    if (!formSource || !formCounsellor) return false;
    return true;
  };

  const validateStep1 = () => {
    const errors: Record<string, string> = {};
    if (!formName.trim()) {
      errors.name = "Student name is required.";
    }

    if (!formPhone.trim()) {
      errors.phone = "Contact number is required.";
    } else if (formPhone.replace(/\D/g, "").length !== 10) {
      errors.phone = "Contact number must contain 10 digits.";
    }

    if (formAltPhone.trim() && formAltPhone.replace(/\D/g, "").length !== 10) {
      errors.altPhone = "Alternate number must contain 10 digits.";
    }

    if (formEmail.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formEmail.trim())) {
        errors.email = "Enter a valid email address.";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep2 = () => {
    const errors: Record<string, string> = {};
    if (!formCourse) {
      errors.course = "Please select a course.";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep3 = () => {
    const errors: Record<string, string> = {};
    if (!formSource) {
      errors.source = "Please select a source.";
    }
    if (!formCounsellor) {
      errors.counsellor = "Please select a counsellor.";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  useEffect(() => {
    setTableSearch(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  const handleTableSearchChange = (val: string) => {
    setTableSearch(val);
    setCurrentPage(1);
    const params = new URLSearchParams(window.location.search);
    if (val) {
      params.set("search", val);
    } else {
      params.delete("search");
    }
    router.replace(`${pathname}?${params.toString()}`);
  };

  const handleConvertEnquiryToLead = async (item: Enquiry) => {
    try {
      const { error: leadErr } = await supabase.from("leads").insert({
        name: item.name,
        email: item.email,
        phone: item.phone,
        course: item.course,
        source: item.source || "Enquiry",
        status: "New Leads",
        counsellor: item.counsellor || "Neha Sharma",
        notes: `Converted from Enquiry ${item.id}`
      });

      if (leadErr) {
        addToast(`Error converting to lead: ${leadErr.message}`, "warning");
        return;
      }

      await supabase.from("enquiries").update({ status: "Converted" }).eq("id", item.id);
      addToast(`Converted Enquiry ${item.name} to Lead! Assigned to ${item.counsellor || "Neha Sharma"}.`, "success");
    } catch (err: any) {
      addToast(`Failed to convert enquiry: ${err.message}`, "warning");
    }
  };

  const resetForm = () => {
    setFormName("");
    setFormDob("");
    setFormGender("");
    setFormPhone("");
    setFormEmail("");
    setFormAltPhone("");
    setFormAddress("");
    setFormCountry("");
    setFormCity("");
    setFormState("");
    setFormPinCode("");
    setFormCourse("");
    setFormBatch("");
    setFormAdmissionYear("2025-26");
    setFormStudyMode("");
    setFormSource("");
    setFormSubSource("");
    setFormCampaign("");
    setFormReferredBy("");
    setFormCounsellor("");
    setFormPriority("Medium");
    setFormEnquiryDate(new Date().toISOString().split("T")[0]);
    setFormFollowUpDate("");
    setFormNotes("");
    setFormFiles([]);
    setFormStep(1);
    setFormErrors({});
    if (profileImagePreview) {
      URL.revokeObjectURL(profileImagePreview);
    }
    setProfileImage(null);
    setProfileImagePreview(null);
  };

  const handleSaveEnquiry = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSaving) return;

    if (!validateStep1() || !validateStep2() || !validateStep3()) {
      addToast("Please fill in all required fields correctly.", "warning");
      return;
    }

    const isDupEmail = await checkEnquiryEmailExists(formEmail);
    const isDupPhone = await checkEnquiryPhoneExists(formCountryCode, formPhone);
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

    // Upload profile picture if selected
    let uploadedAvatarUrl: string | null = null;
    if (profileImage) {
      try {
        const fileExt = profileImage.name.split('.').pop() || 'png';
        const filePath = `enquiry-avatars/${Date.now()}.${fileExt}`;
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
        addToast("Failed to upload profile picture, creating enquiry without avatar.", "warning");
      }
    }

    const { error: err } = await supabase
      .from("enquiries")
      .insert({
        name: formName.trim(),
        email: formEmail.trim() || `${formName.toLowerCase().replace(/\s+/g, ".")}@gmail.com`,
        phone: `${formCountryCode} ${formPhone}`,
        course: formCourse,
        source: formSource,
        counsellor: formCounsellor,
        status: "New",
        priority: formPriority,
        dob: formDob,
        gender: formGender,
        alt_phone: formAltPhone ? `${formAltCountryCode} ${formAltPhone}` : "",
        address: formAddress,
        city: formCity,
        state: formState,
        country: formCountry || "India",
        pincode: formPinCode,
        batch: formBatch,
        admission_year: formAdmissionYear,
        study_mode: formStudyMode,
        sub_source: formSubSource,
        campaign: formCampaign,
        referred_by: formReferredBy,
        enquiry_date: formEnquiryDate,
        follow_up_date: formFollowUpDate,
        notes: formNotes,
        avatar: uploadedAvatarUrl
      });

    setIsSaving(false);

    if (err) {
      addToast(`Error creating enquiry: ${err.message}`, "warning");
      return;
    }

    addToast("Enquiry created successfully!", "success");
    // Re-fetch to guarantee table reflects the new record immediately
    await fetchEnquiries();
    resetForm();
    setViewMode("list");
  };

  // KPI Calculations
  const stats = useMemo(() => {
    const total = enquiries.length;
    const newEnqs = enquiries.filter(item => item.status === "New").length;
    const contacted = enquiries.filter(item => item.status === "Contacted" || item.status === "In Progress").length;
    const converted = enquiries.filter(item => item.status === "Converted").length;
    const lost = enquiries.filter(item => item.status === "Lost").length;
    return { total, newEnqs, contacted, converted, lost };
  }, [enquiries]);

  // Filter application
  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((item) => {
      // Status KPI Filter
      if (statusFilter !== "All") {
        if (statusFilter === "Contacted" && item.status !== "Contacted" && item.status !== "In Progress") return false;
        if (statusFilter !== "Contacted" && item.status !== statusFilter) return false;
      }

      // Search Query
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.email.toLowerCase().includes(q) ||
          item.phone.includes(q) ||
          item.id.toLowerCase().includes(q) ||
          item.course.toLowerCase().includes(q) ||
          item.source.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [enquiries, searchQuery, statusFilter]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredEnquiries.length / pageSize));
  const paginatedEnquiries = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredEnquiries.slice(start, start + pageSize);
  }, [filteredEnquiries, currentPage, pageSize]);

  const getPaginatorRange = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 4) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 2) pages.push("...");
      if (currentPage !== 1 && currentPage !== totalPages) {
        pages.push(currentPage);
      } else if (currentPage === 1) {
        pages.push(2);
      } else if (currentPage === totalPages) {
        pages.push(totalPages - 1);
      }
      if (currentPage < totalPages - 1) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case "High":
        return "bg-rose-50 text-rose-700 border-rose-100";
      case "Medium":
        return "bg-amber-50 text-amber-700 border-amber-100";
      default:
        return "bg-slate-50 text-slate-700 border-slate-100";
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "Converted":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "Lost":
        return "bg-rose-50 text-rose-700 border-rose-100";
      case "In Progress":
      case "Contacted":
        return "bg-amber-50 text-amber-700 border-amber-100";
      default:
        return "bg-blue-50 text-blue-700 border-blue-100";
    }
  };

  const getAvatarStyle = (name: string) => {
    const chars = name ? name.toUpperCase() : "E";
    const char = chars[0];
    const colors: Record<string, string> = {
      A: "bg-blue-50 text-blue-600 border-blue-100",
      R: "bg-purple-50 text-purple-600 border-purple-100",
      S: "bg-indigo-50 text-indigo-600 border-indigo-100",
      P: "bg-pink-50 text-pink-600 border-pink-100",
      K: "bg-amber-50 text-amber-600 border-amber-100",
      T: "bg-teal-50 text-teal-600 border-teal-100",
      D: "bg-emerald-50 text-emerald-600 border-emerald-100",
      M: "bg-rose-50 text-rose-600 border-rose-100"
    };
    return colors[char] || "bg-slate-50 text-slate-600 border-slate-100";
  };



  return (
    <div className="flex-1 bg-slate-50/40 flex flex-col relative font-sans">
      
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

      {viewMode === "list" ? (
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
                  <span className="text-[#64748B]">Enquiries</span>
                </div>
              </nav>

              <h1 className="text-[18px] sm:text-[20px] font-black text-[#07104d] tracking-tight leading-none">
                Enquiries
              </h1>
              <p className="text-[11px] sm:text-[12px] font-semibold text-[#64748B] mt-1.5">
                Capture, assign, and track student enquiries to boost admission conversions.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsImportOpen(true)}
                className="h-10 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-655 rounded-xl text-[14px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <Download className="w-4 h-4 text-slate-400" /> Import Enquiries
              </button>
              <button 
                onClick={handleExportEnquiries}
                className="h-10 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-655 rounded-xl text-[14px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
              >
                <Upload className="w-4 h-4 text-slate-400" /> Export Enquiries
              </button>
              <button 
                onClick={() => setViewMode("add")}
                className="h-10 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[14px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                <Plus className="w-4 h-4" /> Add Enquiry
              </button>
            </div>
          </div>

          {/* KPI Summary Row — display-only, border-only hover effect */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-5 flex-shrink-0">
            <AdmissionManagerKPICard
              title="Total Enquiries"
              value={stats.total.toLocaleString()}
              icon={Users}
              color="bg-violet-50 text-violet-600"
              hoverBorder="hover:border-violet-400"
            />
            <AdmissionManagerKPICard
              title="New Enquiries"
              value={stats.newEnqs.toLocaleString()}
              icon={Sparkles}
              color="bg-blue-50 text-blue-600"
              hoverBorder="hover:border-blue-400"
            />
            <AdmissionManagerKPICard
              title="In Progress"
              value={stats.contacted.toLocaleString()}
              icon={Phone}
              color="bg-amber-50 text-amber-600"
              hoverBorder="hover:border-amber-400"
            />
            <AdmissionManagerKPICard
              title="Converted"
              value={stats.converted.toLocaleString()}
              icon={UserCheck}
              color="bg-emerald-50 text-emerald-600"
              hoverBorder="hover:border-emerald-400"
            />
            <AdmissionManagerKPICard
              title="Lost / Rejected"
              value={stats.lost.toLocaleString()}
              icon={AlertCircle}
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
                  placeholder="Search enquiries by name, email or phone..."
                  value={searchQuery}
                  onChange={(e) => {
                    const params = new URLSearchParams(window.location.search);
                    if (e.target.value) params.set("search", e.target.value);
                    else params.delete("search");
                    window.history.replaceState(null, "", `${window.location.pathname}?${params.toString()}`);
                    // Trigger dynamic re-render
                    setCurrentPage(1);
                  }}
                  className="w-full h-11 bg-white border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-[14px] text-slate-855 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                />
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                <EduSelect
                  value={statusFilter}
                  onChange={(val) => { setStatusFilter(val); setCurrentPage(1); }}
                  placeholder="All Statuses"
                  options={[
                    { value: "All", label: "All Statuses" },
                    { value: "New", label: "New" },
                    { value: "Contacted", label: "Contacted / In Progress" },
                    { value: "Converted", label: "Converted" },
                    { value: "Lost", label: "Lost" }
                  ]}
                  className="w-[200px]"
                />

                <div className="bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-xl px-4 h-10 flex items-center justify-center font-semibold text-[13px] flex-shrink-0">
                  {filteredEnquiries.length} Enquiries
                </div>
              </div>
            </div>

            {/* TABLE CONTAINER CARD */}
            <div className="flex-grow min-h-0 bg-white border border-slate-200/80 rounded-2xl flex flex-col overflow-hidden shadow-sm">
              <div className="flex-grow overflow-x-auto min-h-0">
                <table className="w-full text-left border-collapse min-w-[1050px]">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase text-[12px] font-semibold tracking-wider bg-[#F8FAFC]">
                      <th className="py-4 px-5 w-[50px]">#</th>
                      <th className="py-4 px-5 w-[120px]">Enquiry ID</th>
                      <th className="py-4 px-5">Student / Contact</th>
                      <th className="py-4 px-5">Course Interested</th>
                      <th className="py-4 px-5">Source</th>
                      <th className="py-4 px-5">Enquiry Date</th>
                      <th className="py-4 px-5">Assigned To</th>
                      <th className="py-4 px-5 w-[100px]">Priority</th>
                      <th className="py-4 px-5 w-[100px]">Status</th>
                      <th className="py-4 px-5 text-center w-[80px]">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginatedEnquiries.length === 0 ? (
                      <tr>
                        <td colSpan={10} className="py-12 text-center text-slate-400 font-semibold text-[14px]">
                          No enquiries found matching the filters.
                        </td>
                      </tr>
                    ) : (
                      paginatedEnquiries.map((item, idx) => (
                        <tr 
                          key={item.id}
                          className="hover:bg-[#F8FAFC] text-slate-655 transition-colors duration-150 text-[14px]"
                        >
                          <td className="py-4 px-5 text-slate-400 font-semibold text-[13px]">
                            {(currentPage - 1) * pageSize + idx + 1}
                          </td>
                          <td className="py-4 px-5 font-semibold text-slate-800">
                            {item.id}
                          </td>
                          <td className="py-4 px-5">
                            <div className="flex items-center gap-3">
                              {item.avatarUrl ? (
                                <img
                                  src={item.avatarUrl}
                                  alt={item.name}
                                  className="w-9 h-9 rounded-full object-cover border border-slate-200 flex-shrink-0"
                                />
                              ) : (
                                <div className={`w-9 h-9 rounded-full border ${getAvatarStyle(item.name)} flex items-center justify-center text-[12px] font-bold flex-shrink-0`}>
                                  {item.avatar}
                                </div>
                              )}
                              <div className="leading-tight min-w-0">
                                <span className="font-semibold text-slate-800 block text-[14px] truncate">{item.name}</span>
                                <span className="text-slate-500 text-[12px] font-normal block mt-0.5 truncate">{item.phone}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-5">
                            <span className="font-semibold text-slate-800">{item.course}</span>
                          </td>
                          <td className="py-4 px-5 text-slate-600 font-medium">
                            {item.source}
                          </td>
                          <td className="py-4 px-5 text-slate-500 font-medium">
                            {item.date}
                          </td>
                          <td className="py-4 px-5">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[9px] font-bold text-slate-600 border border-slate-200">
                                {item.counsellor.split(" ").map(w => w[0]).join("")}
                              </div>
                              <span className="text-slate-700 font-medium">{item.counsellor}</span>
                            </div>
                          </td>
                          <td className="py-4 px-5">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-[12px] font-medium border ${getPriorityStyle(item.priority)}`}>
                              {item.priority}
                            </span>
                          </td>
                          <td className="py-4 px-5">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-[12px] font-medium border ${getStatusStyle(item.status)}`}>
                              {item.status}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-center relative" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-center">
                              <button 
                                onClick={(e) => handleToggleActions(e, item)}
                                className={`p-1.5 border rounded-lg hover:bg-slate-50 text-slate-500 hover:text-slate-700 cursor-pointer shadow-xs bg-white transition-all active:scale-95 ${activeDropdownId === item.id ? "border-[#613AF5] text-[#613AF5] bg-violet-50/50" : "border-slate-200"}`}
                              >
                                <MoreVertical className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Footer */}
              <div className="flex items-center justify-between p-4 border-t border-slate-150 bg-[#F8FAFC] flex-shrink-0">
                <span className="text-[13px] font-semibold text-slate-500">
                  Showing {filteredEnquiries.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, filteredEnquiries.length)} of {filteredEnquiries.length} entries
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
                      disabled={currentPage * pageSize >= filteredEnquiries.length}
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
                    <option value={5}>5 / page</option>
                    <option value={10}>10 / page</option>
                    <option value={15}>15 / page</option>
                    <option value={20}>20 / page</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ==================== ADD ENQUIRY WIZARD VIEW ==================== */
        <div className="flex-grow flex flex-col bg-slate-50/40 font-sans p-4 lg:p-6 text-[13px] text-slate-700">

          <div className="max-w-4xl mx-auto w-full flex flex-col gap-4">

            {/* HEADER ACTION BAR */}
            <div className="flex justify-between items-center flex-shrink-0 mb-2">
              <div>
                <div className="flex items-center gap-1.5 text-slate-400 font-bold text-[9px] uppercase tracking-wider">
                  <span
                    className="hover:text-blue-600 cursor-pointer"
                    onClick={() => { setViewMode("list"); setFormStep(1); }}
                  >Enquiries</span>
                  <span>&gt;</span>
                  <span className="text-slate-500 font-extrabold">Add Enquiry</span>
                </div>
                <h1 className="text-[20px] font-bold text-slate-800 leading-none mt-1">Add New Enquiry</h1>
                <p className="text-[12px] text-slate-400 font-semibold mt-1 tracking-wide">
                  {formStep === 4
                    ? "Review the enquiry details before saving."
                    : "Fill in the details below to create a new enquiry profile."}
                </p>
              </div>
            </div>

            {/* Step Indicator */}
            <div className="flex items-center justify-between w-full mb-2 bg-white border border-slate-200/60 p-4 rounded-xl shadow-xs">
              {[
                { num: 1, label: "Personal Info", isCompleted: completedSteps[1] && validateStep1Silent() },
                { num: 2, label: "Course Details", isCompleted: completedSteps[2] && validateStep2Silent() },
                { num: 3, label: "Enquiry Details", isCompleted: completedSteps[3] && validateStep3Silent() },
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

            {/* Wizard Card Form Body */}
            <div className="bg-white border border-slate-200/60 rounded-2xl p-6 flex flex-col shadow-sm">
              
              {/* STEP 1: PERSONAL INFORMATION */}
              {formStep === 1 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-[16px] font-bold text-slate-800">1. Personal Information</h3>
                    <p className="text-[12px] text-slate-500 mt-1">Provide student identity, age, gender and contact credentials.</p>
                  </div>

                  {/* PROFILE IMAGE UPLOAD */}
                  <div className="flex items-center gap-4 bg-slate-50/50 p-3 rounded-xl border border-slate-150 mb-1">
                    <div className="relative w-16 h-16 rounded-full overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center flex-shrink-0 cursor-pointer group">
                      {profileImagePreview ? (
                        <img src={profileImagePreview} alt="Uploaded Avatar" className="w-full h-full object-cover rounded-full" />
                      ) : (
                        <Upload className="w-5 h-5 text-slate-400" />
                      )}
                      <input
                        ref={profileInputRef}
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
                          className="text-rose-500 font-bold text-[9px] hover:underline mt-1 block cursor-pointer"
                        >
                          Remove Photo
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {/* Student Name */}
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <label className="text-[13px] font-semibold text-slate-700">Student Name <span className="text-rose-500">*</span></label>
                      <input
                        type="text"
                        placeholder="Enter full name"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        className={`w-full h-[42px] bg-white border ${formErrors.name ? "border-rose-400 focus:ring-rose-500/20 focus:border-rose-500" : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"} rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors`}
                      />
                      {formErrors.name && <p className="text-[12px] text-rose-500 font-medium">{formErrors.name}</p>}
                    </div>

                    {/* DOB */}
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <label className="text-[13px] font-semibold text-slate-700">Date of Birth</label>
                      <input
                        type="date"
                        value={formDob}
                        onChange={(e) => setFormDob(e.target.value)}
                        className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                      />
                    </div>

                    {/* Gender */}
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <label className="text-[13px] font-semibold text-slate-700">Gender</label>
                      <EduSelect
                        value={formGender}
                        options={genderOptions}
                        onChange={(val) => setFormGender(val)}
                        placeholder="Select gender"
                      />
                    </div>

                    {/* Email */}
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <label className="text-[13px] font-semibold text-slate-700">Email Address</label>
                      <input
                        type="email"
                        placeholder="Enter email address"
                        value={formEmail}
                        onChange={(e) => {
                          setFormEmail(e.target.value);
                          setFormErrors(prev => { const copy = { ...prev }; delete copy.email; return copy; });
                          if (duplicateErrors.email) {
                            setDuplicateErrors(prev => ({ ...prev, email: undefined }));
                          }
                        }}
                        onBlur={async () => {
                          const isDup = await checkEnquiryEmailExists(formEmail);
                          if (isDup) {
                            setDuplicateErrors(prev => ({ ...prev, email: "This email address already exists." }));
                          } else {
                            setDuplicateErrors(prev => ({ ...prev, email: undefined }));
                          }
                        }}
                        className={`w-full h-[42px] bg-white border ${(formErrors.email || duplicateErrors.email) ? "border-rose-400 focus:ring-rose-500/20 focus:border-rose-500" : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"} rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors`}
                      />
                      {formErrors.email && <p className="text-[12px] text-rose-500 font-medium">{formErrors.email}</p>}
                      {duplicateErrors.email && !formErrors.email && <p className="text-[12px] text-rose-500 font-medium">{duplicateErrors.email}</p>}
                    </div>

                    {/* Contact Phone */}
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <label className="text-[13px] font-semibold text-slate-700">Contact Number <span className="text-rose-500">*</span></label>
                      <div className="flex gap-2 min-w-0 w-full">
                        <select
                          value={formCountryCode}
                          onChange={(e) => {
                            setFormCountryCode(e.target.value);
                            if (duplicateErrors.phone) {
                              setDuplicateErrors(prev => ({ ...prev, phone: undefined }));
                            }
                          }}
                          className="h-[42px] flex-shrink-0 bg-white border border-slate-200 rounded-xl px-2.5 text-[14px] text-slate-800 focus:outline-none cursor-pointer transition-colors"
                        >
                          <option value="+91">+91</option>
                          <option value="+1">+1</option>
                          <option value="+44">+44</option>
                        </select>
                        <input
                          type="tel"
                          placeholder="10-digit number"
                          value={formPhone}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, "").slice(0, 10);
                            setFormPhone(val);
                            setFormErrors(prev => { const copy = { ...prev }; delete copy.phone; return copy; });
                            if (duplicateErrors.phone) {
                              setDuplicateErrors(prev => ({ ...prev, phone: undefined }));
                            }
                          }}
                          onBlur={async () => {
                            const isDup = await checkEnquiryPhoneExists(formCountryCode, formPhone);
                            if (isDup) {
                              setDuplicateErrors(prev => ({ ...prev, phone: "This phone number already exists." }));
                            } else {
                              setDuplicateErrors(prev => ({ ...prev, phone: undefined }));
                            }
                          }}
                          className={`flex-1 min-w-0 h-[42px] bg-white border ${(formErrors.phone || duplicateErrors.phone) ? "border-rose-400 focus:ring-rose-500/20 focus:border-rose-500" : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"} rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors`}
                        />
                      </div>
                      {formErrors.phone && <p className="text-[12px] text-rose-500 font-medium">{formErrors.phone}</p>}
                      {duplicateErrors.phone && !formErrors.phone && <p className="text-[12px] text-rose-500 font-medium">{duplicateErrors.phone}</p>}
                    </div>

                    {/* Alt Phone */}
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <label className="text-[13px] font-semibold text-slate-700">Alternate Number</label>
                      <div className="flex gap-2 min-w-0 w-full">
                        <select
                          value={formAltCountryCode}
                          onChange={(e) => setFormAltCountryCode(e.target.value)}
                          className="h-[42px] flex-shrink-0 bg-white border border-slate-200 rounded-xl px-2.5 text-[14px] text-slate-800 focus:outline-none cursor-pointer transition-colors"
                        >
                          <option value="+91">+91</option>
                          <option value="+1">+1</option>
                          <option value="+44">+44</option>
                        </select>
                        <input
                          type="tel"
                          placeholder="Alternate number"
                          value={formAltPhone}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, "").slice(0, 10);
                            setFormAltPhone(val);
                          }}
                          className={`flex-1 min-w-0 h-[42px] bg-white border ${formErrors.altPhone ? "border-rose-400 focus:ring-rose-500/20 focus:border-rose-500" : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"} rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors`}
                        />
                      </div>
                      {formErrors.altPhone && <p className="text-[12px] text-rose-500 font-medium">{formErrors.altPhone}</p>}
                    </div>

                    {/* Street Address — full width */}
                    <div className="flex flex-col gap-1.5 min-w-0 col-span-full">
                      <label className="text-[13px] font-semibold text-slate-700">Street Address</label>
                      <input
                        type="text"
                        placeholder="Enter full street address"
                        value={formAddress}
                        onChange={(e) => setFormAddress(e.target.value)}
                        className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                      />
                    </div>

                    {/* Country / State / District / Pincode — full-width sub-grid */}
                    <div className="col-span-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                      {/* Country */}
                      <div className="flex flex-col gap-1.5 min-w-0">
                        <label className="text-[13px] font-semibold text-slate-700">Country</label>
                        <EduSelect
                          value={formCountry}
                          options={[
                            { value: "India", label: "India" },
                            { value: "United States", label: "United States" }
                          ]}
                          onChange={(val) => {
                            setFormCountry(val);
                            setFormState("");
                            setFormCity("");
                            setFormErrors(prev => { const copy = { ...prev }; delete copy.country; delete copy.state; delete copy.city; return copy; });
                          }}
                          placeholder="Select country"
                        />
                      </div>

                      {/* State */}
                      <div className="flex flex-col gap-1.5 min-w-0">
                        <label className="text-[13px] font-semibold text-slate-700">State</label>
                        <EduSelect
                          value={formState}
                          options={(formCountry === "United States" ? usStatesList : indiaStatesList).map(s => ({ value: s, label: s }))}
                          onChange={(val) => {
                            setFormState(val);
                            setFormCity("");
                            setFormErrors(prev => { const copy = { ...prev }; delete copy.state; delete copy.city; return copy; });
                          }}
                          placeholder={formCountry ? "Select state" : "Select country first"}
                          searchable={true}
                          disabled={!formCountry}
                        />
                      </div>

                      {/* District */}
                      <div className="flex flex-col gap-1.5 min-w-0">
                        <label className="text-[13px] font-semibold text-slate-700">District</label>
                        <EduSelect
                          value={formCity}
                          options={(formState ? (formCountry === "United States" ? (usStateDistrictsMap[formState] || []) : (indiaStateDistrictsMap[formState] || [])) : []).map(d => ({ value: d, label: d }))}
                          onChange={(val) => {
                            setFormCity(val);
                            setFormErrors(prev => { const copy = { ...prev }; delete copy.city; return copy; });
                          }}
                          placeholder={formState ? "Select district" : "Select state first"}
                          searchable={true}
                          disabled={!formState}
                          emptyMessage={formState ? "District data unavailable" : "Select a state first"}
                        />
                      </div>

                      {/* Pincode */}
                      <div className="flex flex-col gap-1.5 min-w-0">
                        <label className="text-[13px] font-semibold text-slate-700">Pincode</label>
                        <input
                          type="text"
                          maxLength={6}
                          placeholder={formCountry === "India" || !formCountry ? "6-digit PIN" : "Pincode"}
                          value={formPinCode}
                          onChange={(e) => {
                            const digits = e.target.value.replace(/\D/g, "").substring(0, 6);
                            setFormPinCode(digits);
                            setFormErrors(prev => { const copy = { ...prev }; delete copy.pincode; return copy; });
                          }}
                          className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: COURSE INFORMATION */}
              {formStep === 2 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-[16px] font-bold text-slate-800">2. Course Information</h3>
                    <p className="text-[12px] text-slate-500 mt-1">Specify prospective course stream, batch preference, mode and intake session.</p>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Course */}
                    <div className="space-y-1.5">
                      <label className="text-[13px] font-semibold text-slate-700 block">Course Interested In <span className="text-rose-500">*</span></label>
                      <EduSelect
                        value={formCourse}
                        options={courseOptions}
                        onChange={(val) => setFormCourse(val)}
                        placeholder="Select course"
                      />
                      {formErrors.course && <p className="text-[12px] text-rose-500 font-medium mt-0.5">{formErrors.course}</p>}
                    </div>

                    {/* Batch */}
                    <div className="space-y-1.5">
                      <label className="text-[13px] font-semibold text-slate-700 block">Preferred Batch / Session</label>
                      <EduSelect
                        value={formBatch}
                        options={batchOptions}
                        onChange={(val) => setFormBatch(val)}
                        placeholder="Select batch"
                      />
                    </div>

                    {/* Admission Year */}
                    <div className="space-y-1.5">
                      <label className="text-[13px] font-semibold text-slate-700 block">Admission Year</label>
                      <EduSelect
                        value={formAdmissionYear}
                        options={yearOptions}
                        onChange={(val) => setFormAdmissionYear(val)}
                        placeholder="Select year"
                      />
                    </div>

                    {/* Mode of Study */}
                    <div className="space-y-1.5">
                      <label className="text-[13px] font-semibold text-slate-700 block">Mode of Study</label>
                      <EduSelect
                        value={formStudyMode}
                        options={studyModeOptions}
                        onChange={(val) => setFormStudyMode(val)}
                        placeholder="Select mode"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 3: ENQUIRY DETAILS */}
              {formStep === 3 && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-[16px] font-bold text-slate-800">3. Enquiry Details</h3>
                    <p className="text-[12px] text-slate-500 mt-1">Specify source funnel details, priority grade, counselor and timeline notes.</p>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Source */}
                    <div className="space-y-1.5">
                      <label className="text-[13px] font-semibold text-slate-700 block">Lead Source <span className="text-rose-500">*</span></label>
                      <EduSelect
                        value={formSource}
                        options={sourceOptions}
                        onChange={(val) => setFormSource(val)}
                        placeholder="Select source"
                      />
                      {formErrors.source && <p className="text-[12px] text-rose-500 font-medium mt-0.5">{formErrors.source}</p>}
                    </div>

                    {/* Sub Source */}
                    <div className="space-y-1.5">
                      <label className="text-[13px] font-semibold text-slate-700 block">Sub Source</label>
                      <EduSelect
                        value={formSubSource}
                        options={subSourceOptions}
                        onChange={(val) => setFormSubSource(val)}
                        placeholder="Select sub source"
                      />
                    </div>

                    {/* Campaign */}
                    <div className="space-y-1.5">
                      <label className="text-[13px] font-semibold text-slate-700 block">Campaign</label>
                      <EduSelect
                        value={formCampaign}
                        options={campaignOptions}
                        onChange={(val) => setFormCampaign(val)}
                        placeholder="Select campaign"
                      />
                    </div>

                    {/* Referred By */}
                    <div className="space-y-1.5">
                      <label className="text-[13px] font-semibold text-slate-700 block">Referred By</label>
                      <input
                        type="text"
                        placeholder="Name of referrer"
                        value={formReferredBy}
                        onChange={(e) => setFormReferredBy(e.target.value)}
                        className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                      />
                    </div>

                    {/* Enquiry Date */}
                    <div className="space-y-1.5">
                      <label className="text-[13px] font-semibold text-slate-700 block">Enquiry Date <span className="text-rose-500">*</span></label>
                      <input
                        type="date"
                        value={formEnquiryDate}
                        onChange={(e) => setFormEnquiryDate(e.target.value)}
                        className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer transition-colors"
                      />
                    </div>

                    {/* Counsellor */}
                    <div className="space-y-1.5">
                      <label className="text-[13px] font-semibold text-slate-700 block">Assigned Counsellor <span className="text-rose-500">*</span></label>
                      <EduSelect
                        value={formCounsellor}
                        options={counsellorOptions}
                        onChange={(val) => setFormCounsellor(val)}
                        placeholder="Select counsellor"
                      />
                      {formErrors.counsellor && <p className="text-[12px] text-rose-500 font-medium mt-0.5">{formErrors.counsellor}</p>}
                    </div>

                    {/* Priority */}
                    <div className="space-y-1.5">
                      <label className="text-[13px] font-semibold text-slate-700 block">Priority</label>
                      <EduSelect
                        value={formPriority}
                        options={priorityOptions}
                        onChange={(val) => setFormPriority(val as any)}
                        placeholder="Select priority"
                      />
                    </div>

                    {/* Follow-up Date */}
                    <div className="space-y-1.5">
                      <label className="text-[13px] font-semibold text-slate-700 block">Follow-up Date</label>
                      <input
                        type="date"
                        value={formFollowUpDate}
                        onChange={(e) => setFormFollowUpDate(e.target.value)}
                        className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer transition-colors"
                      />
                    </div>

                    {/* Notes */}
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-[13px] font-semibold text-slate-700 block">Enquiry Notes</label>
                      <textarea
                        rows={3}
                        placeholder="Enter student criteria, requirements or additional description..."
                        value={formNotes}
                        onChange={(e) => setFormNotes(e.target.value)}
                        className="w-full min-h-[90px] bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors resize-none"
                      />
                    </div>
                    
                    {/* File uploads */}
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="text-[13px] font-semibold text-slate-700 block">Documents (Optional)</label>
                      <label
                        htmlFor="doc-upload"
                        className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl p-8 bg-slate-50/50 hover:bg-[#613AF5]/5 hover:border-[#613AF5]/40 transition-all cursor-pointer group"
                      >
                        <div className="w-12 h-12 rounded-full bg-[#613AF5]/10 flex items-center justify-center mb-3 group-hover:bg-[#613AF5]/15 transition-colors">
                          <Upload className="w-5 h-5 text-[#613AF5]" />
                        </div>
                        <span className="text-[14px] font-semibold text-slate-700">
                          Drag &amp; drop files here or <span className="text-[#613AF5]">Browse files</span>
                        </span>
                        <span className="text-[12px] text-slate-400 mt-1.5">PDF, JPG, PNG &bull; Maximum 10 MB each &bull; Up to 5 files</span>
                        <input
                          id="doc-upload"
                          type="file"
                          multiple
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="hidden"
                          onChange={(e) => {
                            const files = Array.from(e.target.files || []);
                            const valid = files.filter(f => f.size <= 10 * 1024 * 1024);
                            if (valid.length < files.length) {
                              addToast("Some files exceed 10 MB and were skipped.", "warning");
                            }
                            setFormFiles(prev => [...prev, ...valid].slice(0, 5));
                          }}
                        />
                      </label>
                      {formFiles.length > 0 && (
                        <div className="mt-4 space-y-2">
                          {formFiles.map((file, idx) => (
                            <div key={idx} className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                              <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
                              <div className="flex-1 min-w-0">
                                <p className="text-[13px] font-medium text-slate-700 truncate">{file.name}</p>
                                <p className="text-[12px] text-slate-400">{(file.size / 1024).toFixed(1)} KB</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setFormFiles(prev => prev.filter((_, i) => i !== idx))}
                                className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 cursor-pointer transition-colors flex-shrink-0"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                  </div>
                </div>
              )}

              {/* STEP 4: PREVIEW */}
              {formStep === 4 && (
                <div className="space-y-8">
                  <div>
                    <h3 className="text-[16px] font-bold text-slate-800">4. Confirm &amp; Submit</h3>
                    <p className="text-[12px] text-slate-500 mt-1">Review all captured information sections below before final submission.</p>
                  </div>

                  {/* Section 1: Personal Information Preview */}
                  <div className="border border-slate-100 rounded-2xl p-6 bg-slate-50/50 relative">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="text-[12px] font-bold text-[#613AF5] tracking-wider uppercase">
                        Personal Information
                      </h4>
                      <button
                        type="button"
                        onClick={() => setFormStep(1)}
                        className="text-[12px] font-bold text-[#613AF5] hover:text-[#4f2de8] transition-colors hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6 text-[13px]">
                      <div>
                        <span className="text-slate-400 block font-medium">Student Name</span>
                        <span className="text-slate-800 font-bold mt-0.5 block">{formName}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-medium">Date of Birth</span>
                        <span className="text-slate-800 font-semibold mt-0.5 block">{formDob || "N/A"}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-medium">Gender</span>
                        <span className="text-slate-800 font-semibold mt-0.5 block">{formGender || "N/A"}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-medium">Email Address</span>
                        <span className="text-slate-800 font-semibold mt-0.5 block truncate">{formEmail || "N/A"}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-medium">Contact Number</span>
                        <span className="text-slate-800 font-semibold mt-0.5 block">{formCountryCode} {formPhone}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-medium">Alternate Number</span>
                        <span className="text-slate-800 font-semibold mt-0.5 block">{formAltPhone ? `${formAltCountryCode} ${formAltPhone}` : "N/A"}</span>
                      </div>
                      <div className="sm:col-span-3">
                        <span className="text-slate-400 block font-medium">Full Address</span>
                        <span className="text-slate-800 font-semibold mt-0.5 block">
                          {[formAddress, formCity, formState, formCountry, formPinCode].filter(Boolean).join(", ") || "N/A"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Course Information Preview */}
                  <div className="border border-slate-100 rounded-2xl p-6 bg-slate-50/50 relative">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="text-[12px] font-bold text-[#613AF5] tracking-wider uppercase">
                        Course Information
                      </h4>
                      <button
                        type="button"
                        onClick={() => setFormStep(2)}
                        className="text-[12px] font-bold text-[#613AF5] hover:text-[#4f2de8] transition-colors hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-y-4 gap-x-6 text-[13px]">
                      <div>
                        <span className="text-slate-400 block font-medium">Course Interested</span>
                        <span className="text-slate-800 font-bold mt-0.5 block">{formCourse}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-medium">Preferred Batch</span>
                        <span className="text-slate-800 font-semibold mt-0.5 block">{formBatch || "N/A"}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-medium">Admission Year</span>
                        <span className="text-slate-800 font-semibold mt-0.5 block">{formAdmissionYear || "N/A"}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-medium">Mode of Study</span>
                        <span className="text-slate-800 font-semibold mt-0.5 block">{formStudyMode || "N/A"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Enquiry Details Preview */}
                  <div className="border border-slate-100 rounded-2xl p-6 bg-slate-50/50 relative">
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="text-[12px] font-bold text-[#613AF5] tracking-wider uppercase">
                        Enquiry Details
                      </h4>
                      <button
                        type="button"
                        onClick={() => setFormStep(3)}
                        className="text-[12px] font-bold text-[#613AF5] hover:text-[#4f2de8] transition-colors hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6 text-[13px]">
                      <div>
                        <span className="text-slate-400 block font-medium">Enquiry Date</span>
                        <span className="text-slate-800 font-semibold mt-0.5 block">{formEnquiryDate}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-medium">Source Funnel</span>
                        <span className="text-slate-800 font-semibold mt-0.5 block">
                          {[formSource, formSubSource].filter(Boolean).join(" - ")}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-medium">Campaign</span>
                        <span className="text-slate-800 font-semibold mt-0.5 block">{formCampaign || "N/A"}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-medium">Assigned Counsellor</span>
                        <span className="text-slate-800 font-bold mt-0.5 block">{formCounsellor}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-medium">Priority</span>
                        <span className="text-slate-800 font-bold mt-0.5 block">{formPriority}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-medium">Follow-up Date</span>
                        <span className="text-slate-800 font-semibold mt-0.5 block">
                          {formFollowUpDate ? formatDate(formFollowUpDate) : "N/A"}
                        </span>
                      </div>
                      {formReferredBy && (
                        <div>
                          <span className="text-slate-400 block font-medium">Referred By</span>
                          <span className="text-slate-800 font-semibold mt-0.5 block">{formReferredBy}</span>
                        </div>
                      )}
                      {formNotes && (
                        <div className="sm:col-span-3">
                          <span className="text-slate-400 block font-medium">Notes &amp; Remarks</span>
                          <p className="text-slate-850 mt-1 whitespace-pre-line leading-relaxed bg-white p-3 rounded-xl border border-slate-100 font-medium">
                            {formNotes}
                          </p>
                        </div>
                      )}
                      {formFiles.length > 0 && (
                        <div className="sm:col-span-3">
                          <span className="text-slate-400 block font-medium mb-1">Attached Files</span>
                          <div className="flex flex-wrap gap-2">
                            {formFiles.map((file, idx) => (
                              <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1 bg-white border border-slate-200 rounded-lg text-slate-700 font-medium text-[12px]">
                                <FileText className="w-3.5 h-3.5 text-slate-400" />
                                {file.name}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

            {/* Form Buttons */}
            <div className="flex justify-between gap-3 pt-5 border-t border-slate-100 mt-2 flex-shrink-0">
              <div>
                {formStep === 1 ? (
                  <button
                    type="button"
                    onClick={() => { setViewMode("list"); setFormStep(1); }}
                    className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95"
                  >
                    Cancel
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setFormStep((prev) => Math.max(1, prev - 1))}
                    className="h-10 px-5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] shadow-xs cursor-pointer transition-all active:scale-95"
                  >
                    Back
                  </button>
                )}
              </div>
              <div>
                {formStep < 4 ? (
                  <button
                    type="button"
                    onClick={async () => {
                      if (formStep === 1) {
                        const isDupEmail = await checkEnquiryEmailExists(formEmail);
                        const isDupPhone = await checkEnquiryPhoneExists(formCountryCode, formPhone);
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
                        }
                      } else if (formStep === 2) {
                        if (validateStep2()) {
                          setCompletedSteps(prev => ({ ...prev, 2: true }));
                          setFormStep(3);
                        }
                      } else if (formStep === 3) {
                        if (validateStep3()) {
                          setCompletedSteps(prev => ({ ...prev, 3: true }));
                          setFormStep(4);
                        }
                      }
                    }}
                    className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSaveEnquiry()}
                    disabled={isSaving}
                    className="h-10 px-6 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[13px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  >
                    {isSaving ? "Submitting..." : "Submit Enquiry"}
                  </button>
                )}
              </div>
            </div>

            </div>

          </div>

        </div>
      )}


      {/* POPUP MODALS */}
      {/* View Enquiry Modal */}
      {viewPopupItem && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 bg-slate-50 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-extrabold text-blue-600 bg-blue-50 border border-blue-100 px-3 py-1 rounded-full">
                  Enquiry #{viewPopupItem.id}
                </span>
                <h3 className="text-[16px] font-bold text-slate-800">Enquiry Details</h3>
              </div>
              <button 
                onClick={() => setViewPopupItem(null)} 
                className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6 overflow-y-auto max-h-[500px]">
              
              {/* Section 1: Personal Information */}
              <div>
                <h4 className="text-[12px] font-bold text-[#613AF5] tracking-wider uppercase mb-3">
                  Personal Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Student Name</label>
                    <span className="text-[13px] font-bold text-slate-800 block mt-0.5">{viewPopupItem.name}</span>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Date of Birth</label>
                    <span className="text-[13px] font-medium text-slate-800 block mt-0.5">{viewPopupItem.dob || "N/A"}</span>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Gender</label>
                    <span className="text-[13px] font-medium text-slate-800 block mt-0.5">{viewPopupItem.gender || "N/A"}</span>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Email Address</label>
                    <span className="text-[13px] font-medium text-slate-800 block mt-0.5 truncate">{viewPopupItem.email || "N/A"}</span>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Contact Number</label>
                    <span className="text-[13px] font-medium text-slate-800 block mt-0.5">{viewPopupItem.phone || "N/A"}</span>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Alternate Number</label>
                    <span className="text-[13px] font-medium text-slate-800 block mt-0.5">{viewPopupItem.altPhone || "N/A"}</span>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-semibold text-slate-400 block">Address</label>
                    <span className="text-[13px] font-medium text-slate-800 block mt-0.5">
                      {[viewPopupItem.address, viewPopupItem.city, viewPopupItem.state, viewPopupItem.pincode].filter(Boolean).join(", ") || "N/A"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Section 2: Course Information */}
              <div>
                <h4 className="text-[12px] font-bold text-[#613AF5] tracking-wider uppercase mb-3">
                  Course Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Course Interested</label>
                    <span className="text-[13px] font-bold text-slate-800 block mt-0.5">{viewPopupItem.course}</span>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Preferred Batch</label>
                    <span className="text-[13px] font-medium text-slate-800 block mt-0.5">{viewPopupItem.batch || "N/A"}</span>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Admission Year</label>
                    <span className="text-[13px] font-medium text-slate-800 block mt-0.5">{viewPopupItem.admissionYear || "N/A"}</span>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Mode of Study</label>
                    <span className="text-[13px] font-medium text-slate-800 block mt-0.5">{viewPopupItem.studyMode || "N/A"}</span>
                  </div>
                </div>
              </div>

              {/* Section 3: Enquiry Details */}
              <div>
                <h4 className="text-[12px] font-bold text-[#613AF5] tracking-wider uppercase mb-3">
                  Enquiry Details
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-6 bg-slate-50/50 p-4 rounded-xl border border-slate-100">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Enquiry Date</label>
                    <span className="text-[13px] font-semibold text-slate-800 block mt-0.5">{viewPopupItem.date}</span>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Enquiry Source</label>
                    <span className="text-[13px] font-medium text-slate-800 block mt-0.5">
                      {[viewPopupItem.source, viewPopupItem.subSource].filter(Boolean).join(" - ") || "N/A"}
                    </span>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Assigned Counsellor</label>
                    <span className="text-[13px] font-semibold text-slate-800 block mt-0.5">{viewPopupItem.counsellor}</span>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Next Follow-up Date</label>
                    <span className="text-[13px] font-medium text-slate-800 block mt-0.5">
                      {viewPopupItem.followUpDate ? formatDate(viewPopupItem.followUpDate) : "N/A"}
                    </span>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Priority</label>
                    <span className={`px-2.5 py-0.5 rounded-full text-[12px] font-semibold border inline-block mt-1 ${getPriorityStyle(viewPopupItem.priority)}`}>
                      {viewPopupItem.priority}
                    </span>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-400 block">Status</label>
                    <span className={`px-2.5 py-0.5 rounded-full text-[12px] font-semibold border inline-block mt-1 ${getStatusStyle(viewPopupItem.status)}`}>
                      {viewPopupItem.status}
                    </span>
                  </div>
                  {viewPopupItem.campaign && (
                    <div>
                      <label className="text-[11px] font-semibold text-slate-400 block">Campaign</label>
                      <span className="text-[13px] font-medium text-slate-800 block mt-0.5">{viewPopupItem.campaign}</span>
                    </div>
                  )}
                  {viewPopupItem.referredBy && (
                    <div>
                      <label className="text-[11px] font-semibold text-slate-400 block">Referred By</label>
                      <span className="text-[13px] font-medium text-slate-800 block mt-0.5">{viewPopupItem.referredBy}</span>
                    </div>
                  )}
                  {viewPopupItem.notes && (
                    <div className="sm:col-span-2">
                      <label className="text-[11px] font-semibold text-slate-400 block">Enquiry Notes</label>
                      <p className="text-[13px] text-slate-700 mt-1 whitespace-pre-line leading-relaxed bg-white p-3 rounded-lg border border-slate-100">
                        {viewPopupItem.notes}
                      </p>
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Footer */}
            <div className="bg-slate-50 border-t border-slate-100 px-6 py-4 flex justify-end">
              <button 
                onClick={() => setViewPopupItem(null)} 
                className="h-10 px-5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-xl cursor-pointer transition-colors text-[14px]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Enquiry Modal */}
      {editPopupItem && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-lg shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 bg-slate-50 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-extrabold text-blue-600 bg-blue-50 border border-blue-100 px-3 py-1 rounded-full">
                  Enquiry #{editPopupItem.id}
                </span>
                <h3 className="text-[16px] font-bold text-slate-800">Edit Enquiry Details</h3>
              </div>
              <button 
                onClick={() => { setEditPopupItem(null); setEditFormErrors({}); }} 
                className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Content Form */}
            <form onSubmit={async (e) => {
              e.preventDefault();
              if (isSaving) return;

              // Validate
              const nameOk = editPopupItem.name.trim();
              const phoneDigits = editPopupItem.phone.replace(/\D/g, "");
              const errors: Record<string, string> = {};
              
              if (!nameOk) {
                errors.name = "Student name is required.";
              }
              if (!phoneDigits) {
                errors.phone = "Contact number is required.";
              } else if (phoneDigits.length !== 10) {
                errors.phone = "Contact number must contain 10 digits.";
              }
              if (editPopupItem.email.trim()) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(editPopupItem.email.trim())) {
                  errors.email = "Enter a valid email address.";
                }
              }

              if (Object.keys(errors).length > 0) {
                setEditFormErrors(errors);
                addToast("Please fix the validation errors in the form.", "warning");
                return;
              }

              const isDupEmail = await checkEnquiryEmailExists(editPopupItem.email, editPopupItem.id);
              const isDupPhone = await checkEnquiryPhoneExists(editPopupItem.phone, undefined, editPopupItem.id);
              if (isDupEmail || isDupPhone) {
                const newDups: any = {};
                if (isDupEmail) newDups.email = "This email address already exists.";
                if (isDupPhone) newDups.phone = "This phone number already exists.";
                setDuplicateErrors(newDups);
                addToast("Please correct duplicate values.", "warning");
                return;
              }

              setIsSaving(true);
              const { error: err } = await supabase
                .from("enquiries")
                .update({
                  name: editPopupItem.name.trim(),
                  email: editPopupItem.email.trim(),
                  phone: editPopupItem.phone.trim(),
                  course: editPopupItem.course,
                  source: editPopupItem.source,
                  counsellor: editPopupItem.counsellor,
                  priority: editPopupItem.priority,
                  status: editPopupItem.status,
                  dob: editPopupItem.dob || "",
                  gender: editPopupItem.gender || "",
                  alt_phone: editPopupItem.altPhone || "",
                  address: editPopupItem.address || "",
                  city: editPopupItem.city || "",
                  state: editPopupItem.state || "",
                  country: editPopupItem.country || "",
                  pincode: editPopupItem.pincode || "",
                  batch: editPopupItem.batch || "",
                  admission_year: editPopupItem.admissionYear || "",
                  study_mode: editPopupItem.studyMode || "",
                  sub_source: editPopupItem.subSource || "",
                  campaign: editPopupItem.campaign || "",
                  referred_by: editPopupItem.referredBy || "",
                  follow_up_date: editPopupItem.followUpDate || "",
                  notes: editPopupItem.notes || ""
                })
                .eq("id", editPopupItem.id);

              setIsSaving(false);

              if (err) {
                addToast(`Error updating enquiry: ${err.message}`, "warning");
                return;
              }

              addToast(`Enquiry ${editPopupItem.id} updated!`, "success");
              // Re-fetch to guarantee the table row reflects the saved data immediately
              await fetchEnquiries();
              setEditPopupItem(null);
              setEditFormErrors({});
            }} className="flex-1 flex flex-col min-h-0">
              <div className="p-6 space-y-5 overflow-y-auto max-h-[560px]">

                {/* ── PERSONAL INFORMATION ── */}
                <h4 className="text-[11px] font-bold text-[#613AF5] uppercase tracking-wider">Personal Information</h4>

                {/* Name field (full width) */}
                <div className="space-y-1.5">
                  <label className="text-[13px] font-semibold text-slate-700 block">Student Name <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    value={editPopupItem.name}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, name: e.target.value })}
                    className={`w-full h-[42px] bg-white border ${editFormErrors.name ? "border-rose-400 focus:ring-rose-500/20 focus:border-rose-500" : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"} rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 transition-colors`}
                    required
                  />
                  {editFormErrors.name && (
                    <p className="text-[12px] text-rose-500 font-medium mt-0.5">{editFormErrors.name}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* DOB */}
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 block">Date of Birth</label>
                    <input
                      type="date"
                      value={editPopupItem.dob || ""}
                      onChange={(e) => setEditPopupItem({ ...editPopupItem, dob: e.target.value })}
                      className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                    />
                  </div>

                  {/* Gender */}
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 block">Gender</label>
                    <EduSelect
                      value={editPopupItem.gender || ""}
                      options={genderOptions}
                      onChange={(val) => setEditPopupItem({ ...editPopupItem, gender: val })}
                      placeholder="Select gender"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 block">Email Address</label>
                    <input
                      type="email"
                      value={editPopupItem.email}
                      onChange={(e) => {
                        setEditPopupItem({ ...editPopupItem, email: e.target.value });
                        if (duplicateErrors.email) {
                          setDuplicateErrors(prev => ({ ...prev, email: undefined }));
                        }
                      }}
                      onBlur={async () => {
                        const isDup = await checkEnquiryEmailExists(editPopupItem.email, editPopupItem.id);
                        if (isDup) {
                          setDuplicateErrors(prev => ({ ...prev, email: "This email address already exists." }));
                        } else {
                          setDuplicateErrors(prev => ({ ...prev, email: undefined }));
                        }
                      }}
                      className={`w-full h-[42px] bg-white border ${(editFormErrors.email || duplicateErrors.email) ? "border-rose-400 focus:ring-rose-500/20 focus:border-rose-500" : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"} rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 transition-colors`}
                    />
                    {editFormErrors.email && (
                      <p className="text-[12px] text-rose-500 font-medium mt-0.5">{editFormErrors.email}</p>
                    )}
                    {duplicateErrors.email && !editFormErrors.email && (
                      <p className="text-[12px] text-rose-500 font-medium mt-0.5">{duplicateErrors.email}</p>
                    )}
                  </div>

                  {/* Phone */}
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 block">Contact Number <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      value={editPopupItem.phone}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, "").slice(0, 10);
                        setEditPopupItem({ ...editPopupItem, phone: val });
                        if (duplicateErrors.phone) {
                          setDuplicateErrors(prev => ({ ...prev, phone: undefined }));
                        }
                      }}
                      onBlur={async () => {
                        const isDup = await checkEnquiryPhoneExists(editPopupItem.phone, undefined, editPopupItem.id);
                        if (isDup) {
                          setDuplicateErrors(prev => ({ ...prev, phone: "This phone number already exists." }));
                        } else {
                          setDuplicateErrors(prev => ({ ...prev, phone: undefined }));
                        }
                      }}
                      className={`w-full h-[42px] bg-white border ${(editFormErrors.phone || duplicateErrors.phone) ? "border-rose-400 focus:ring-rose-500/20 focus:border-rose-500" : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"} rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 transition-colors`}
                      required
                    />
                    {editFormErrors.phone && (
                      <p className="text-[12px] text-rose-500 font-medium mt-0.5">{editFormErrors.phone}</p>
                    )}
                    {duplicateErrors.phone && !editFormErrors.phone && (
                      <p className="text-[12px] text-rose-500 font-medium mt-0.5">{duplicateErrors.phone}</p>
                    )}
                  </div>

                  {/* Alt Phone */}
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 block">Alternate Number</label>
                    <input
                      type="text"
                      value={editPopupItem.altPhone || ""}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, "").slice(0, 10);
                        setEditPopupItem({ ...editPopupItem, altPhone: val });
                      }}
                      placeholder="Alternate number"
                      className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                    />
                  </div>

                  {/* Country */}
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 block">Country</label>
                    <EduSelect
                      value={editPopupItem.country || ""}
                      options={[
                        { value: "India", label: "India" },
                        { value: "United States", label: "United States" }
                      ]}
                      onChange={(val) => setEditPopupItem({ ...editPopupItem, country: val, state: "", city: "" })}
                      placeholder="Select country"
                    />
                  </div>

                  {/* State */}
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 block">State</label>
                    <EduSelect
                      value={editPopupItem.state || ""}
                      options={(editPopupItem.country === "United States" ? usStatesList : indiaStatesList).map(s => ({ value: s, label: s }))}
                      onChange={(val) => setEditPopupItem({ ...editPopupItem, state: val, city: "" })}
                      placeholder={editPopupItem.country ? "Select state" : "Select country first"}
                      searchable={true}
                      disabled={!editPopupItem.country}
                    />
                  </div>

                  {/* City */}
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 block">District</label>
                    <EduSelect
                      value={editPopupItem.city || ""}
                      options={(editPopupItem.state ? (editPopupItem.country === "United States" ? (usStateDistrictsMap[editPopupItem.state] || []) : (indiaStateDistrictsMap[editPopupItem.state] || [])) : []).map(d => ({ value: d, label: d }))}
                      onChange={(val) => setEditPopupItem({ ...editPopupItem, city: val })}
                      placeholder={editPopupItem.state ? "Select district" : "Select state first"}
                      searchable={true}
                      disabled={!editPopupItem.state}
                    />
                  </div>

                  {/* Pincode */}
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 block">Pincode</label>
                    <input
                      type="text"
                      maxLength={6}
                      value={editPopupItem.pincode || ""}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, "").substring(0, 6);
                        setEditPopupItem({ ...editPopupItem, pincode: digits });
                      }}
                      placeholder="6-digit PIN"
                      className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                    />
                  </div>
                </div>

                {/* Address */}
                <div className="space-y-1.5">
                  <label className="text-[13px] font-semibold text-slate-700 block">Street Address</label>
                  <input
                    type="text"
                    value={editPopupItem.address || ""}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, address: e.target.value })}
                    placeholder="Full street address"
                    className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                  />
                </div>

                {/* ── COURSE INFORMATION ── */}
                <h4 className="text-[11px] font-bold text-[#613AF5] uppercase tracking-wider pt-2">Course Information</h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Course Interested */}
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 block">Course Interested <span className="text-rose-500">*</span></label>
                    <EduSelect
                      value={editPopupItem.course}
                      options={courseOptions}
                      onChange={(val) => setEditPopupItem({ ...editPopupItem, course: val })}
                      placeholder="Select course"
                    />
                  </div>

                  {/* Batch */}
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 block">Preferred Batch</label>
                    <EduSelect
                      value={editPopupItem.batch || ""}
                      options={batchOptions}
                      onChange={(val) => setEditPopupItem({ ...editPopupItem, batch: val })}
                      placeholder="Select batch"
                    />
                  </div>

                  {/* Admission Year */}
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 block">Admission Year</label>
                    <EduSelect
                      value={editPopupItem.admissionYear || ""}
                      options={yearOptions}
                      onChange={(val) => setEditPopupItem({ ...editPopupItem, admissionYear: val })}
                      placeholder="Select year"
                    />
                  </div>

                  {/* Study Mode */}
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 block">Mode of Study</label>
                    <EduSelect
                      value={editPopupItem.studyMode || ""}
                      options={studyModeOptions}
                      onChange={(val) => setEditPopupItem({ ...editPopupItem, studyMode: val })}
                      placeholder="Select mode"
                    />
                  </div>
                </div>

                {/* ── ENQUIRY DETAILS ── */}
                <h4 className="text-[11px] font-bold text-[#613AF5] uppercase tracking-wider pt-2">Enquiry Details</h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Source */}
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 block">Source <span className="text-rose-500">*</span></label>
                    <EduSelect
                      value={editPopupItem.source}
                      options={sourceOptions}
                      onChange={(val) => setEditPopupItem({ ...editPopupItem, source: val })}
                      placeholder="Select source"
                    />
                  </div>

                  {/* Sub Source */}
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 block">Sub Source</label>
                    <EduSelect
                      value={editPopupItem.subSource || ""}
                      options={subSourceOptions}
                      onChange={(val) => setEditPopupItem({ ...editPopupItem, subSource: val })}
                      placeholder="Select sub source"
                    />
                  </div>

                  {/* Campaign */}
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 block">Campaign</label>
                    <EduSelect
                      value={editPopupItem.campaign || ""}
                      options={campaignOptions}
                      onChange={(val) => setEditPopupItem({ ...editPopupItem, campaign: val })}
                      placeholder="Select campaign"
                    />
                  </div>

                  {/* Counsellor */}
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 block">Counsellor <span className="text-rose-500">*</span></label>
                    <EduSelect
                      value={editPopupItem.counsellor}
                      options={counsellorOptions}
                      onChange={(val) => setEditPopupItem({ ...editPopupItem, counsellor: val })}
                      placeholder="Select counsellor"
                    />
                  </div>

                  {/* Priority */}
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 block">Priority</label>
                    <EduSelect
                      value={editPopupItem.priority}
                      options={priorityOptions}
                      onChange={(val) => setEditPopupItem({ ...editPopupItem, priority: val as any })}
                      placeholder="Select priority"
                    />
                  </div>

                  {/* Status */}
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 block">Status</label>
                    <EduSelect
                      value={editPopupItem.status}
                      options={statusOptions}
                      onChange={(val) => setEditPopupItem({ ...editPopupItem, status: val as any })}
                      placeholder="Select status"
                    />
                  </div>

                  {/* Follow-up Date */}
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 block">Follow-up Date</label>
                    <input
                      type="date"
                      value={editPopupItem.followUpDate || ""}
                      onChange={(e) => setEditPopupItem({ ...editPopupItem, followUpDate: e.target.value })}
                      className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] cursor-pointer transition-colors"
                    />
                  </div>

                  {/* Referred By */}
                  <div className="space-y-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 block">Referred By</label>
                    <input
                      type="text"
                      value={editPopupItem.referredBy || ""}
                      onChange={(e) => setEditPopupItem({ ...editPopupItem, referredBy: e.target.value })}
                      placeholder="Name of referrer"
                      className="w-full h-[42px] bg-white border border-slate-200 rounded-xl px-3.5 text-[14px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                    />
                  </div>
                </div>

                {/* Notes */}
                <div className="space-y-1.5">
                  <label className="text-[13px] font-semibold text-slate-700 block">Enquiry Notes</label>
                  <textarea
                    rows={3}
                    value={editPopupItem.notes || ""}
                    onChange={(e) => setEditPopupItem({ ...editPopupItem, notes: e.target.value })}
                    placeholder="Notes, requirements, or remarks..."
                    className="w-full min-h-[80px] bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-[14px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors resize-none"
                  />
                </div>

              </div>

              {/* Footer */}
              <div className="bg-slate-50 border-t border-slate-100 px-6 py-4 flex justify-end gap-3 flex-shrink-0">
                <button 
                  type="button" 
                  onClick={() => { setEditPopupItem(null); setEditFormErrors({}); }} 
                  className="h-10 px-5 border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold rounded-xl cursor-pointer transition-colors text-[14px]"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isSaving}
                  className="h-10 px-5 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl cursor-pointer transition-colors shadow-sm flex items-center gap-2 text-[14px] disabled:opacity-50"
                >
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CSVImporter
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        title="Import Enquiries CSV"
        fields={enquiryFields}
        onImport={handleImportEnquiries}
      />

      {/* Action Menu Portal */}
      {activeDropdownId && dropdownCoords && isMounted && typeof document !== "undefined" && createPortal(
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
            className="fixed z-[9999] bg-white border border-slate-150 rounded-xl shadow-xl p-1.5 w-44 text-left space-y-0.5 animate-in fade-in zoom-in-95 duration-100"
          >
            {(() => {
              const item = enquiries.find((e) => e.id === activeDropdownId);
              if (!item) return null;
              return (
                <>
                  <button 
                    onClick={() => {
                      handleConvertEnquiryToLead(item);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    disabled={item.status === "Converted"}
                    className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg font-semibold text-[12px] transition-colors ${
                      item.status === "Converted"
                        ? "text-slate-400 bg-slate-50 cursor-not-allowed"
                        : "text-blue-700 hover:bg-blue-50 cursor-pointer"
                    }`}
                  >
                    <UserCheck className="w-4 h-4 text-blue-600" />
                    {item.status === "Converted" ? "Converted Lead" : "Convert to Lead"}
                  </button>
                  <button 
                    onClick={() => {
                      setViewPopupItem(item);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <Eye className="w-4 h-4 text-slate-400" /> View Details
                  </button>
                  <button 
                    onClick={() => {
                      setEditPopupItem({ ...item });
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors"
                  >
                    <Pencil className="w-4 h-4 text-slate-400" /> Edit Info
                  </button>
                  <button 
                    onClick={(e) => {
                      handleDownloadPDF(item, e);
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                    }}
                    disabled={exportingPdfId !== null}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer font-semibold text-[12px] transition-colors disabled:opacity-50"
                  >
                    <FileText className="w-4 h-4 text-slate-400" /> {exportingPdfId === item.id ? "Downloading..." : "Download PDF"}
                  </button>
                  <button 
                    onClick={() => {
                      setActiveDropdownId(null);
                      setDropdownCoords(null);
                      setDeleteConfirmEnquiry(item);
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
      {deleteConfirmEnquiry && isMounted && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 bg-slate-900/40 z-[9999] flex items-center justify-center p-4 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white border border-slate-200/90 rounded-2xl w-full max-w-md shadow-2xl p-6 text-left space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 flex-shrink-0">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-slate-800">Delete Enquiry</h3>
                <p className="text-[12px] text-slate-500 font-semibold mt-0.5">Are you sure you want to delete this enquiry?</p>
              </div>
            </div>
            <p className="text-[13px] text-slate-600 font-medium">
              This will permanently remove the enquiry for <strong className="text-slate-800">{deleteConfirmEnquiry.name}</strong> ({deleteConfirmEnquiry.course}). This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isDeletingEnquiry}
                onClick={() => setDeleteConfirmEnquiry(null)}
                className="h-10 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold rounded-xl text-[13px] cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingEnquiry}
                onClick={confirmDeleteEnquiry}
                className="h-10 px-5 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl text-[13px] shadow-sm cursor-pointer transition-all disabled:opacity-50 flex items-center gap-2"
              >
                {isDeletingEnquiry ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

    </div>
  );
}

export default function EnquiriesPage() {
  return (
    <React.Suspense fallback={<div className="p-6 text-slate-500 font-bold text-xs">Loading Enquiries Workspace...</div>}>
      <EnquiriesContent />
    </React.Suspense>
  );
}
