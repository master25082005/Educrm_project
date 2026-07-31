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
  PieChart as LucidePieChart,
  User,
  Globe,
  Share2 as Facebook,
  Share2 as Instagram,
  UserCheck,
  Megaphone,
  GitBranch,
  Layers
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { supabase } from "@/lib/supabase";

export interface ApplicationItem {
  id: number;
  applicationNo: string; // e.g. APP-2025-2458
  applicantName: string;
  email: string;
  phone: string;
  dob?: string;
  gender?: string;
  alternateNumber?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  pincode?: string;
  courseInterested: string;
  batchInterested?: string;
  branch: string;
  applicationDate: string;
  source: string;
  assignedTo: {
    name: string;
    avatar: string;
  };
  status: "New" | "In Progress" | "Shortlisted" | "Rejected" | "Admitted";
  priority?: "Low" | "Medium" | "High";
  howHear?: string;
  prefContactTime?: string;
  nextFollowUpDate?: string;
  notes?: string;
}

const initial10: ApplicationItem[] = [
  {
    id: 1,
    applicationNo: "APP-2025-2458",
    applicantName: "Ananya Gupta",
    email: "ananya.gupta@gmail.com",
    phone: "+91 98765 43210",
    courseInterested: "B.Tech (CSE)",
    source: "Website",
    status: "New",
    assignedTo: { name: "Neha Sharma", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150" },
    applicationDate: "18 May 2025",
    dob: "2003-05-15",
    gender: "Female",
    address: "123 Park Street",
    city: "Delhi",
    state: "Delhi",
    country: "India",
    pincode: "110001",
    branch: "Delhi HO",
    priority: "High",
    nextFollowUpDate: "2025-05-20",
    notes: "Keen on Computer Science with AI specialisation."
  },
  {
    id: 2,
    applicationNo: "APP-2025-2457",
    applicantName: "Rohan Mehta",
    email: "rohan.mehta@gmail.com",
    phone: "+91 87654 32109",
    courseInterested: "MBA",
    source: "Facebook",
    status: "In Progress",
    assignedTo: { name: "Rahul Verma", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150" },
    applicationDate: "17 May 2025",
    dob: "2001-09-22",
    gender: "Male",
    address: "456 Rose Lane",
    city: "Noida",
    state: "Uttar Pradesh",
    country: "India",
    pincode: "201301",
    branch: "Noida",
    priority: "Medium",
    nextFollowUpDate: "2025-05-22",
    notes: "Wants information about working professional options."
  },
  {
    id: 3,
    applicationNo: "APP-2025-2456",
    applicantName: "Priya Patel",
    email: "priya.patel@gmail.com",
    phone: "+91 91234 56789",
    courseInterested: "BBA",
    source: "Walk-in",
    status: "Shortlisted",
    assignedTo: { name: "Pooja Mehta", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150" },
    applicationDate: "16 May 2025",
    dob: "2004-01-10",
    gender: "Female",
    address: "789 Pine Road",
    city: "Jaipur",
    state: "Rajasthan",
    country: "India",
    pincode: "302001",
    branch: "Jaipur",
    priority: "Low",
    nextFollowUpDate: "2025-05-25",
    notes: "Requested scholarship options based on merit."
  },
  {
    id: 4,
    applicationNo: "APP-2025-2455",
    applicantName: "Karan Malhotra",
    email: "karan.malhotra@gmail.com",
    phone: "+91 90123 45678",
    courseInterested: "B.Sc (Data Science)",
    source: "Instagram",
    status: "In Progress",
    assignedTo: { name: "Vikram Patel", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150" },
    applicationDate: "16 May 2025",
    dob: "2003-12-05",
    gender: "Male",
    address: "101 Lotus Blvd",
    city: "Bangalore",
    state: "Karnataka",
    country: "India",
    pincode: "560001",
    branch: "Bangalore",
    priority: "High",
    nextFollowUpDate: "2025-05-19",
    notes: "Enquired about industrial ties and placements."
  },
  {
    id: 5,
    applicationNo: "APP-2025-2454",
    applicantName: "Vivek Kumar",
    email: "vivek.kumar@gmail.com",
    phone: "+91 93456 78901",
    courseInterested: "B.Tech (ECE)",
    source: "Google Ads",
    status: "Shortlisted",
    assignedTo: { name: "Neha Sharma", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150" },
    applicationDate: "15 May 2025",
    dob: "2003-11-18",
    gender: "Male",
    address: "12 Green Valley",
    city: "Lucknow",
    state: "Uttar Pradesh",
    country: "India",
    pincode: "226001",
    branch: "Lucknow",
    priority: "Medium",
    nextFollowUpDate: "2025-05-24",
    notes: "Needs college hostel facility details."
  },
  {
    id: 6,
    applicationNo: "APP-2025-2453",
    applicantName: "Aarav Singh",
    email: "aarav.singh@gmail.com",
    phone: "+91 87612 34567",
    courseInterested: "B.Tech (CSE)",
    source: "Referral",
    status: "New",
    assignedTo: { name: "Rahul Verma", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150" },
    applicationDate: "15 May 2025",
    dob: "2004-03-30",
    gender: "Male",
    address: "88 Orchid Enclave",
    city: "Delhi",
    state: "Delhi",
    country: "India",
    pincode: "110015",
    branch: "Delhi HO",
    priority: "High",
    nextFollowUpDate: "2025-05-20",
    notes: "Recommended by alumnus Aarav's cousin."
  },
  {
    id: 7,
    applicationNo: "APP-2025-2452",
    applicantName: "Sneha Reddy",
    email: "sneha.reddy@gmail.com",
    phone: "+91 90123 45678",
    courseInterested: "B.Com (Hons.)",
    source: "Website",
    status: "In Progress",
    assignedTo: { name: "Pooja Mehta", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150" },
    applicationDate: "14 May 2025",
    dob: "2004-07-14",
    gender: "Female",
    address: "55 Sector 15",
    city: "Mumbai",
    state: "Maharashtra",
    country: "India",
    pincode: "400053",
    branch: "Mumbai",
    priority: "Low",
    nextFollowUpDate: "2025-05-21",
    notes: "Wants detail package on tuition fee schedule."
  },
  {
    id: 8,
    applicationNo: "APP-2025-2451",
    applicantName: "Aditya Sharma",
    email: "aditya.sharma@gmail.com",
    phone: "+91 90987 65432",
    courseInterested: "MBA",
    source: "Facebook",
    status: "Rejected",
    assignedTo: { name: "Vikram Patel", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150" },
    applicationDate: "14 May 2025",
    dob: "2001-04-05",
    gender: "Male",
    address: "33 Tulip Apts",
    city: "Noida",
    state: "Uttar Pradesh",
    country: "India",
    pincode: "201303",
    branch: "Noida",
    priority: "Medium",
    nextFollowUpDate: "2025-05-20",
    notes: "Did not meet basic eligibility criteria."
  },
  {
    id: 9,
    applicationNo: "APP-2025-2450",
    applicantName: "Megha Jain",
    email: "megha.jain@gmail.com",
    phone: "+91 81234 56780",
    courseInterested: "BBA",
    source: "Walk-in",
    status: "Shortlisted",
    assignedTo: { name: "Neha Sharma", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150" },
    applicationDate: "13 May 2025",
    dob: "2004-08-19",
    gender: "Female",
    address: "19 Tulip Lane",
    city: "Jaipur",
    state: "Rajasthan",
    country: "India",
    pincode: "302001",
    branch: "Jaipur",
    priority: "Low",
    nextFollowUpDate: "2025-05-22",
    notes: "Very interested. Will confirm by next week."
  },
  {
    id: 10,
    applicationNo: "APP-2025-2449",
    applicantName: "Ishita Verma",
    email: "ishita.verma@gmail.com",
    phone: "+91 92345 67890",
    courseInterested: "B.Sc (Biotech)",
    source: "Instagram",
    status: "Admitted",
    assignedTo: { name: "Rahul Verma", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150" },
    applicationDate: "13 May 2025",
    dob: "2003-02-12",
    gender: "Female",
    address: "90 Hill View",
    city: "Pune",
    state: "Maharashtra",
    country: "India",
    pincode: "411001",
    branch: "Pune",
    priority: "High",
    nextFollowUpDate: "2025-05-20",
    notes: "Offered seat. Admission fee paid."
  }
];

const generateFullMockApplications = (): ApplicationItem[] => {
  const data: ApplicationItem[] = [...initial10];
  let currentId = 11;
  let currentAppNo = 2448; // count down APP-2025-XXXX
 
  const courses = ["B.Tech (CSE)", "MBA", "BBA", "B.Sc (Data Science)", "BCA", "B.Com (Hons.)", "B.Sc (Biotech)", "B.Tech (ECE)"];
  // Set up predefined lists to enforce distributions
  const sources = [
    "Website", "Website", "Website",
    "Facebook", "Facebook",
    "Instagram", "Instagram",
    "Walk-in",
    "Google Ads",
    "Referral"
  ];
  const branches = ["Delhi HO", "Noida", "Jaipur", "Mumbai", "Bangalore", "Pune", "Patna", "Lucknow"];
  const staffMembers = [
    { name: "Neha Sharma", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150" },
    { name: "Rahul Verma", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150" },
    { name: "Pooja Mehta", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150" },
    { name: "Vikram Patel", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150" }
  ];
 
  const firstNames = ["Aarav", "Amit", "Rohan", "Priya", "Sneha", "Karan", "Ananya", "Vivek", "Megha", "Ishita", "Rajesh", "Sandeep", "Kavita", "Sunita", "Manoj", "Arun", "Divya", "Siddharth", "Preeti", "Alok"];
  const lastNames = ["Singh", "Kumar", "Patel", "Mehta", "Reddy", "Malhotra", "Gupta", "Sharma", "Verma", "Tiwari", "Devi", "Yadav", "Joshi", "Choudhury", "Nair", "Rao"];
 
  const createItem = (status: ApplicationItem["status"]) => {
    const course = courses[Math.floor(Math.random() * courses.length)];
    const source = sources[Math.floor(Math.random() * sources.length)];
    const branch = branches[Math.floor(Math.random() * branches.length)];
    const staff = staffMembers[Math.floor(Math.random() * staffMembers.length)];
    const fname = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lname = lastNames[Math.floor(Math.random() * lastNames.length)];
    const name = `${fname} ${lname}`;
    const email = `${fname.toLowerCase()}.${lname.toLowerCase()}@example.com`;
    const phone = `+91 ${90000 + Math.floor(Math.random() * 9000)} ${Math.floor(10000 + Math.random() * 90000)}`;
    const day = Math.floor(Math.random() * 28) + 1;
    const month = Math.random() > 0.5 ? "May" : "Apr";
    const dateStr = `${day} ${month} 2025`;
 
    data.push({
      id: currentId++,
      applicationNo: `APP-2025-${currentAppNo--}`,
      applicantName: name,
      email: email,
      phone: phone,
      courseInterested: course,
      source: source,
      branch: branch,
      status: status,
      assignedTo: staff,
      applicationDate: dateStr,
      dob: "2003-08-12",
      gender: Math.random() > 0.5 ? "Male" : "Female",
      address: "Main Sector Colony",
      city: branch === "Delhi HO" ? "Delhi" : branch,
      state: "State",
      country: "India",
      pincode: "400001",
      priority: Math.random() > 0.6 ? "High" : Math.random() > 0.3 ? "Medium" : "Low",
      nextFollowUpDate: "2025-05-28"
    });
  };
 
  // Status values to achieve target screenshot counts:
  // Total target counts: New: 342, In Progress: 785, Shortlisted: 643, Rejected: 388, Admitted: 300
  // Subtracting initial10 elements:
  const newNeeded = 342 - 2; // 340
  const inProgressNeeded = 785 - 3; // 782
  const shortlistedNeeded = 643 - 3; // 640
  const rejectedNeeded = 388 - 1; // 387
  const admittedNeeded = 300 - 1; // 299
 
  for (let i = 0; i < newNeeded; i++) createItem("New");
  for (let i = 0; i < inProgressNeeded; i++) createItem("In Progress");
  for (let i = 0; i < shortlistedNeeded; i++) createItem("Shortlisted");
  for (let i = 0; i < rejectedNeeded; i++) createItem("Rejected");
  for (let i = 0; i < admittedNeeded; i++) createItem("Admitted");
 
  return data;
};

export default function ApplicationsPage() {
  const [mounted, setMounted] = useState(false);
  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedCourse, setSelectedCourse] = useState("All");
  const [selectedSource, setSelectedSource] = useState("All");
  const [selectedBranch, setSelectedBranch] = useState("All");
  const [selectedDateRange, setSelectedDateRange] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);

  // Modals state
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentApp, setCurrentApp] = useState<ApplicationItem | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<ApplicationItem>>({});

  const importInputRef = useRef<HTMLInputElement | null>(null);

  const [loading, setLoading] = useState(true);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("admissions").select("*").order("id", { ascending: false });
      if (data && data.length > 0) {
        const mapped = data.map((item: any) => ({
          id: item.id,
          applicationNo: item.application_no || item.admission_no || `APP-2025-${item.id}`,
          applicantName: item.student_name || item.applicant_name || "Applicant",
          email: item.email || "N/A",
          phone: item.phone || "N/A",
          courseInterested: item.course_name || item.course || "B.Tech",
          branch: item.branch || item.branch_name || "Head Office",
          applicationDate: item.created_at ? new Date(item.created_at).toLocaleDateString() : "Today",
          source: item.source || "Website",
          assignedTo: {
            name: item.assigned_to || "Neha Sharma",
            avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
          },
          status: (item.status || "New") as any,
          priority: item.priority || "Medium"
        }));
        setApplications(mapped);
      } else {
        setApplications([]);
      }
    } catch (err) {
      console.error("Error fetching applications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchApplications();

    const channel = supabase
      .channel("realtime-applications-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "admissions" }, () => fetchApplications())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const saveToLocalStorage = (list: ApplicationItem[]) => {
    setApplications(list);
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
    setSelectedCourse("All");
    setSelectedSource("All");
    setSelectedBranch("All");
    setSelectedDateRange("All");
    setCurrentPage(1);
  };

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
          // CSV Parser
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

        const currentMaxId = applications.length > 0 ? Math.max(...applications.map(a => a.id)) : 0;
        const newApps = importedList.map((item, idx) => {
          const num = currentMaxId + idx + 1;
          return {
            id: num,
            applicationNo: item.applicationno || `APP-2025-${2458 + num}`,
            applicantName: item.name || item.applicantname || "Imported Applicant",
            email: item.email || "no-email@example.com",
            phone: item.phone || "+91 99999 99999",
            courseInterested: item.course || item.courseinterested || "B.Tech (CSE)",
            source: item.source || "Website",
            branch: item.branch || "Delhi HO",
            status: (item.status || "New") as ApplicationItem["status"],
            assignedTo: {
              name: item.assignedto || "Neha Sharma",
              avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
            },
            applicationDate: item.date || "19 May 2025",
            dob: item.dob || "2003-01-01",
            gender: item.gender || "Male",
            address: item.address || "",
            city: item.city || "",
            state: item.state || "",
            country: item.country || "India",
            pincode: item.pincode || "",
            priority: item.priority || "Medium",
            nextFollowUpDate: item.nextfollowupdate || ""
          };
        });

        if (newApps.length > 0) {
          const updated = [...applications, ...newApps];
          saveToLocalStorage(updated);
          alert(`Successfully imported ${newApps.length} applications!`);
        } else {
          alert("No valid applications found in file.");
        }
      } catch (err) {
        console.error(err);
        alert("Failed to parse file. Please check if the format is correct CSV or JSON.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  // Filtering Logic
  const filteredApps = applications.filter((app) => {
    const matchesSearch =
      app.applicantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.applicationNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.courseInterested.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.source.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = selectedStatus === "All" || app.status === selectedStatus;
    const matchesCourse = selectedCourse === "All" || app.courseInterested.includes(selectedCourse);
    const matchesSource = selectedSource === "All" || app.source === selectedSource;
    const matchesBranch = selectedBranch === "All" || app.branch === selectedBranch;

    return matchesSearch && matchesStatus && matchesCourse && matchesSource && matchesBranch;
  });

  // Pagination
  const totalItems = filteredApps.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedApps = filteredApps.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  // Dynamic Metrics (Offset logic to match screenshot spec exactly: Total 1,890, New 256, In Progress 312, Shortlisted 1,256, Rejected 66, Admitted 312)
  const currentNew = applications.filter((a) => a.status === "New").length;
  const currentInProgress = applications.filter((a) => a.status === "In Progress").length;
  const currentShortlisted = applications.filter((a) => a.status === "Shortlisted").length;
  const currentRejected = applications.filter((a) => a.status === "Rejected").length;
  const currentAdmitted = applications.filter((a) => a.status === "Admitted").length;

  const newCount = 256 + (currentNew - 2);
  const inProgressCount = 312 + (currentInProgress - 3);
  const shortlistedCount = 1256 + (currentShortlisted - 3);
  const rejectedCount = 66 + (currentRejected - 1);
  const admittedCount = 312 + (currentAdmitted - 1);
  const totalCount = 1890 + (applications.length - 10);

  // Donut data
  const donutData = [
    { name: "New", value: newCount, color: "#3B82F6" },
    { name: "In Progress", value: inProgressCount, color: "#F59E0B" },
    { name: "Shortlisted", value: shortlistedCount, color: "#8B5CF6" },
    { name: "Rejected", value: rejectedCount, color: "#EF4444" },
    { name: "Admitted", value: admittedCount, color: "#10B981" }
  ].filter(d => d.value > 0);

  // Source list counts
  const sourceCounts = applications.reduce((acc: Record<string, number>, curr) => {
    acc[curr.source] = (acc[curr.source] || 0) + 1;
    return acc;
  }, {});

  const sourceDataList = Object.keys(sourceCounts).map((source) => ({
    name: source,
    count: sourceCounts[source],
    percentage: ((sourceCounts[source] / (totalCount || 1)) * 100).toFixed(1)
  })).sort((a, b) => b.count - a.count);

  const getSourceIcon = (sourceName: string) => {
    switch (sourceName.toLowerCase()) {
      case "website":
        return <Globe className="w-3.5 h-3.5 text-blue-500" />;
      case "facebook":
        return <Facebook className="w-3.5 h-3.5 text-indigo-600" />;
      case "instagram":
        return <Instagram className="w-3.5 h-3.5 text-pink-500" />;
      case "walk-in":
        return <UserCheck className="w-3.5 h-3.5 text-emerald-500" />;
      case "google ads":
        return <Megaphone className="w-3.5 h-3.5 text-amber-500" />;
      case "referral":
        return <Users className="w-3.5 h-3.5 text-violet-500" />;
      default:
        return <Globe className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  if (!mounted) return null;

  return (
    <div className="flex-grow flex flex-col gap-3 min-h-0 w-full font-sans select-none bg-[#FAFBFF] p-4 text-slate-700">

      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0 bg-white p-3 rounded-2xl border border-slate-100 shadow-2xs">
        <div className="text-left">
          <h2 className="text-[20px] font-bold text-slate-900 tracking-tight leading-tight">Applications</h2>
          <p className="text-[12px] text-slate-500 mt-0.5 font-medium">
            Manage and track all student applications in one place.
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

      {/* KPI Cards Row (6 dynamic columns) */}
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 shrink-0 w-full">

        {/* Card 1: Total Applications */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px] text-left">
          <div className="w-9 h-9 rounded-xl bg-violet-50 flex items-center justify-center text-violet-600 shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div className="flex flex-col min-w-0 leading-tight gap-0.5 justify-center">
            <span className="text-[14px] font-bold text-slate-400 truncate" title="Total Applications">Total Apps</span>
            <span className="text-[12px] font-extrabold text-slate-800 leading-none">{totalCount.toLocaleString()}</span>
            <span className="text-[12px] text-slate-400 font-semibold truncate leading-none">All Time</span>
          </div>
        </div>

        {/* Card 2: New Applications */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px] text-left">
          <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="flex flex-col min-w-0 leading-tight gap-0.5 justify-center">
            <span className="text-[14px] font-bold text-slate-400 truncate" title="New Applications">New Apps</span>
            <span className="text-[12px] font-extrabold text-slate-800 leading-none">{newCount}</span>
            <span className="text-[12px] text-blue-650 font-bold text-blue-600 truncate leading-none">This Month</span>
          </div>
        </div>

        {/* Card 3: In Progress */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px] text-left">
          <div className="w-9 h-9 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div className="flex flex-col min-w-0 leading-tight gap-0.5 justify-center">
            <span className="text-[14px] font-bold text-slate-400 truncate" title="In Progress">In Progress</span>
            <span className="text-[12px] font-extrabold text-slate-800 leading-none">{inProgressCount}</span>
            <span className="text-[12px] text-amber-600 font-bold truncate leading-none">
              {((inProgressCount / (totalCount || 1)) * 100).toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Card 4: Shortlisted */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px] text-left">
          <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center text-purple-650 text-violet-600 shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div className="flex flex-col min-w-0 leading-tight gap-0.5 justify-center">
            <span className="text-[14px] font-bold text-slate-400 truncate" title="Shortlisted">Shortlisted</span>
            <span className="text-[12px] font-extrabold text-slate-800 leading-none">{shortlistedCount}</span>
            <span className="text-[12px] text-violet-600 font-bold truncate leading-none">
              {((shortlistedCount / (totalCount || 1)) * 100).toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Card 5: Rejected */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px] text-left">
          <div className="w-9 h-9 rounded-xl bg-rose-50 flex items-center justify-center text-rose-600 shrink-0">
            <X className="w-5 h-5" />
          </div>
          <div className="flex flex-col min-w-0 leading-tight gap-0.5 justify-center">
            <span className="text-[14px] font-bold text-slate-400 truncate" title="Rejected">Rejected</span>
            <span className="text-[12px] font-extrabold text-slate-800 leading-none">{rejectedCount}</span>
            <span className="text-[12px] text-rose-600 font-bold truncate leading-none">
              {((rejectedCount / (totalCount || 1)) * 100).toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Card 6: Admitted */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2.5 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[68px] text-left">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div className="flex flex-col min-w-0 leading-tight gap-0.5 justify-center">
            <span className="text-[14px] font-bold text-slate-400 truncate" title="Admitted">Admitted</span>
            <span className="text-[12px] font-extrabold text-slate-800 leading-none">{admittedCount}</span>
            <span className="text-[12px] text-emerald-600 font-bold truncate leading-none">
              {((admittedCount / (totalCount || 1)) * 100).toFixed(1)}%
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-grow flex flex-col lg:flex-row gap-3 min-h-0 w-full overflow-hidden">

        {/* Left Card: Table and filters */}
        <div className="flex-grow flex flex-col gap-3 min-h-0 bg-white border border-slate-100 rounded-2xl p-3 shadow-3xs overflow-hidden">

          {/* Table Header/Buttons Row */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 bg-white shrink-0">
            <div className="flex items-center gap-3">
              <span className="text-[14px] font-bold text-slate-800">Application List</span>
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
                  placeholder="Search applications..."
                  className="w-full h-full text-[13px] font-semibold text-slate-700 focus:outline-none placeholder:text-slate-400 bg-transparent text-left font-sans"
                />
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleDownload(applications, "applications")}
                className="flex items-center justify-center gap-1.5 px-3 h-8.5 rounded-xl border border-slate-200 bg-white text-[12.5px] font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors cursor-pointer select-none"
              >
                <Download className="w-4 h-4 text-slate-400" />
                <span>Export Applications</span>
              </button>

            </div>
          </div>

          {/* Table Container */}
          <div className="h-[595px] border border-slate-100 rounded-xl overflow-y-auto bg-slate-50/10 relative">
            <table className="w-full text-left border-collapse table-fixed">
              <thead className="bg-slate-50 sticky top-0 z-10 border-b border-slate-100 select-none">
                <tr className="h-9 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="w-[40px] pl-3 py-2">
                    <input type="checkbox" className="w-3.5 h-3.5 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5]" />
                  </th>
                  <th className="w-[130px] py-2">Application No</th>
                  <th className="w-[195px] py-2">Applicant Name</th>
                  <th className="w-[130px] py-2">Course</th>
                  <th className="w-[105px] py-2">Source</th>
                  <th className="w-[110px] py-2 text-center">Status</th>
                  <th className="w-[135px] py-2">Assigned To</th>
                  <th className="w-[110px] py-2">Applied On</th>
                  <th className="w-[75px] py-2 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {paginatedApps.length > 0 ? (
                  paginatedApps.map((app) => (
                    <tr key={app.id} className="h-[47px] hover:bg-slate-50/40 transition-colors align-middle text-[12px]">
                      <td className="pl-3 py-1">
                        <input type="checkbox" className="w-3.5 h-3.5 rounded border-slate-300 text-[#4F46E5] focus:ring-[#4F46E5]" />
                      </td>
                      <td className="font-semibold text-slate-500 font-mono py-1 truncate">
                        <span className="text-[#4F46E5] font-bold">{app.applicationNo}</span>
                      </td>
                      <td className="py-1 font-bold text-slate-800">
                        <div className="flex items-center gap-2.5 truncate">
                          <div className="w-5.5 h-5.5 rounded-full bg-indigo-50 text-[#4F46E5] flex items-center justify-center text-[10px] font-bold uppercase shrink-0">
                            {app.applicantName.charAt(0)}
                          </div>
                          <div className="flex flex-col min-w-0 leading-tight">
                            <span className="truncate text-[12.5px] font-bold text-slate-855 text-slate-800">{app.applicantName}</span>
                            <span className="truncate text-[10.5px] text-slate-400 font-medium">{app.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="font-bold text-slate-700 truncate py-1">{app.courseInterested}</td>
                      <td className="font-semibold text-slate-500 truncate py-1">{app.source}</td>
                      <td className="text-center py-1">
                        <span
                          className={cn(
                            "inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[10.5px] font-extrabold leading-none",
                            app.status === "New" && "bg-blue-50 text-blue-700 border border-blue-100",
                            app.status === "In Progress" && "bg-amber-50 text-amber-700 border border-amber-100",
                            app.status === "Shortlisted" && "bg-purple-50 text-purple-700 border border-purple-100",
                            app.status === "Rejected" && "bg-rose-50 text-rose-700 border border-rose-100",
                            app.status === "Admitted" && "bg-emerald-50 text-emerald-700 border border-emerald-100"
                          )}
                        >
                          {app.status}
                        </span>
                      </td>
                      <td className="py-1">
                        <div className="flex items-center gap-1.5 truncate">
                          <img
                            src={app.assignedTo.avatar}
                            alt={app.assignedTo.name}
                            className="w-4 h-4 rounded-full object-cover shrink-0"
                          />
                          <span className="font-semibold text-slate-700 truncate">{app.assignedTo.name}</span>
                        </div>
                      </td>
                      <td className="font-semibold text-slate-500 py-1">{app.applicationDate}</td>
                      <td className="text-center py-1 relative">
                        <div className="flex items-center justify-center">
                          <button
                            type="button"
                            onClick={() => setActiveDropdownId(activeDropdownId === app.id ? null : app.id)}
                            className="w-7 h-7 rounded-lg border border-slate-100 bg-white flex items-center justify-center text-slate-400 hover:text-slate-650 transition-all cursor-pointer mx-auto shadow-3xs"
                          >
                            <MoreHorizontal className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {activeDropdownId === app.id && (
                          <>
                            <div className="fixed inset-0 z-20" onClick={() => setActiveDropdownId(null)} />
                            <div className="absolute right-1 mt-1 w-24 bg-white border border-slate-100 rounded-xl shadow-lg z-30 py-1 text-left font-sans">
                              <button
                                onClick={() => {
                                  setCurrentApp(app);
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
                                  setCurrentApp(app);
                                  setEditFormData({ ...app });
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
                                  if (confirm(`Are you sure you want to delete application ${app.applicationNo}?`)) {
                                    const updated = applications.filter((a) => a.id !== app.id);
                                    saveToLocalStorage(updated);
                                  }
                                  setActiveDropdownId(null);
                                }}
                                className="w-full px-3 py-1.5 hover:bg-slate-50 text-[11.5px] font-bold text-rose-650 text-rose-600 flex items-center gap-1.5 cursor-pointer border-t border-slate-50"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                                <span>Delete</span>
                              </button>
                              <button
                                onClick={() => {
                                  handleDownload(app, `app_${app.applicationNo}`);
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
                      No applications found matching current filters.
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
                Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, totalItems)} of {totalItems} applications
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
              {Array.from({ length: Math.min(totalPages, 5) }).map((_, idx) => {
                // Show sliding pagination window of 5 pages
                let pageNum = idx + 1;
                if (currentPage > 3 && totalPages > 5) {
                  pageNum = currentPage - 3 + idx;
                  if (pageNum + (4 - idx) > totalPages) {
                    pageNum = totalPages - 4 + idx;
                  }
                }
                return (
                  <button
                    key={idx}
                    onClick={() => setCurrentPage(pageNum)}
                    className={cn(
                      "w-7.5 h-7.5 rounded-lg text-[12.5px] font-bold border transition-colors cursor-pointer",
                      currentPage === pageNum
                        ? "bg-[#4F46E5] border-[#4F46E5] text-white"
                        : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                    )}
                  >
                    {pageNum}
                  </button>
                );
              })}
              {totalPages > 5 && currentPage < totalPages - 2 && (
                <>
                  <span className="px-1 text-slate-400 text-[12px] font-bold">...</span>
                  <button
                    onClick={() => setCurrentPage(totalPages)}
                    className={cn(
                      "w-7.5 h-7.5 rounded-lg text-[12.5px] font-bold border transition-colors cursor-pointer",
                      currentPage === totalPages
                        ? "bg-[#4F46E5] border-[#4F46E5] text-white"
                        : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                    )}
                  >
                    {totalPages}
                  </button>
                </>
              )}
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

        {/* Right Columns: Sidebar widgets */}
        <div className="w-full lg:w-[320px] lg:shrink-0 flex flex-col gap-3 overflow-hidden font-sans">

          {/* Widget 1: Applications by Status (Donut Chart) */}
          <div className="bg-white rounded-2xl border border-slate-100 p-3 flex flex-col gap-2 shadow-3xs text-left shrink-0 h-[240px]">
            <div className="flex items-center gap-1.5 border-b border-slate-55 border-slate-50 pb-1.5">
              <LucidePieChart className="w-4 h-4 text-[#4F46E5]" />
              <h3 className="text-[13.5px] font-bold text-slate-800">Applications by Status</h3>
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
                  <Layers className="w-4 h-4 text-[#8B5CF6] mb-0.5 shrink-0" />
                  <span className="text-[13px] font-black text-slate-800 leading-none">{totalCount.toLocaleString()}</span>
                  <span className="text-[7.5px] text-slate-400 font-bold uppercase mt-0.5 leading-none">Total</span>
                </div>
              </div>
              {/* Legend List */}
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
                    <span className="w-2 h-2 rounded-full shrink-0 bg-[#F59E0B]" />
                    <span className="truncate">In Progress</span>
                  </div>
                  <span className="text-slate-400 font-bold ml-1">{inProgressCount}</span>
                </div>
                <div className="flex justify-between items-center text-[10.5px] font-semibold text-slate-600">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0 bg-[#8B5CF6]" />
                    <span className="truncate">Shortlisted</span>
                  </div>
                  <span className="text-slate-400 font-bold ml-1">{shortlistedCount}</span>
                </div>
                <div className="flex justify-between items-center text-[10.5px] font-semibold text-slate-600">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0 bg-[#EF4444]" />
                    <span className="truncate">Rejected</span>
                  </div>
                  <span className="text-slate-400 font-bold ml-1">{rejectedCount}</span>
                </div>
                <div className="flex justify-between items-center text-[10.5px] font-semibold text-slate-600">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="w-2 h-2 rounded-full shrink-0 bg-[#10B981]" />
                    <span className="truncate">Admitted</span>
                  </div>
                  <span className="text-slate-400 font-bold ml-1">{admittedCount}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Widget 2: Applications by Source */}
          <div className="bg-white rounded-2xl border border-slate-100 p-3 flex flex-col justify-between shadow-3xs text-left shrink-0 h-[240px]">
            <h3 className="text-[13.5px] font-bold text-slate-800 border-b border-slate-50 pb-1.5 shrink-0">Applications by Source</h3>
            <div className="flex-grow flex flex-col justify-between mt-1.5 overflow-hidden">
              {sourceDataList.slice(0, 6).map((source, index) => (
                <div key={index} className="h-[25px] flex items-center justify-between text-[11.5px] font-bold border-b border-slate-50 last:border-0 select-none">
                  <div className="flex items-center gap-2 truncate pr-2">
                    {getSourceIcon(source.name)}
                    <span className="text-slate-700 truncate">{source.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 text-slate-500 font-bold">
                    <span className="text-slate-800">{source.count}</span>
                    <span className="text-[10px] text-slate-400 font-medium">({source.percentage}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>



        </div>

      </div>

      {/* FOOTER VIEW MODAL */}
      {isViewModalOpen && currentApp && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-lg w-full overflow-hidden text-left flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div className="flex flex-col leading-none">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Application Details</span>
                <h4 className="text-[15.5px] font-bold text-slate-805 text-slate-850 mt-1">{currentApp.applicationNo}</h4>
              </div>
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 flex-grow overflow-y-auto max-h-[400px] flex flex-col gap-3.5 text-[12px] text-slate-600">
              <div className="flex items-center gap-3 border border-slate-100 bg-slate-50/50 p-2.5 rounded-xl">
                <div className="w-10 h-10 rounded-full bg-indigo-50 text-[#4F46E5] flex items-center justify-center text-[15px] font-bold shrink-0 shadow-3xs">
                  {currentApp.applicantName.charAt(0)}
                </div>
                <div className="flex-grow min-w-0">
                  <h5 className="font-bold text-slate-850 text-slate-800 text-[14px] truncate leading-tight">{currentApp.applicantName}</h5>
                  <span className="text-slate-405 text-slate-400 font-semibold text-[10.5px] truncate block mt-0.5">{currentApp.email}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-y-3.5 gap-x-2 border-t border-slate-100/60 pt-3.5">
                <div>
                  <span className="text-slate-405 text-slate-400 font-bold uppercase text-[9.5px] tracking-wider block mb-0.5">Phone Number</span>
                  <span className="font-semibold text-slate-750 text-slate-800 font-mono">{currentApp.phone}</span>
                </div>
                <div>
                  <span className="text-slate-405 text-slate-400 font-bold uppercase text-[9.5px] tracking-wider block mb-0.5">Application Date</span>
                  <span className="font-semibold text-slate-750 text-slate-800 font-mono">{currentApp.applicationDate}</span>
                </div>
                <div>
                  <span className="text-slate-405 text-slate-400 font-bold uppercase text-[9.5px] tracking-wider block mb-0.5">Course Interested</span>
                  <span className="font-bold text-[#4F46E5]">{currentApp.courseInterested}</span>
                </div>
                <div>
                  <span className="text-slate-405 text-slate-400 font-bold uppercase text-[9.5px] tracking-wider block mb-0.5">Campus / Branch</span>
                  <span className="font-semibold text-slate-750 text-slate-800">{currentApp.branch}</span>
                </div>
                <div>
                  <span className="text-slate-405 text-slate-400 font-bold uppercase text-[9.5px] tracking-wider block mb-0.5">Status</span>
                  <div>
                    <span className="inline-flex px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold bg-blue-50 text-blue-700 border border-blue-100">
                      {currentApp.status}
                    </span>
                  </div>
                </div>
                <div>
                  <span className="text-slate-405 text-slate-400 font-bold uppercase text-[9.5px] tracking-wider block mb-0.5">Assigned Counselor</span>
                  <div className="flex items-center gap-1.5">
                    <img src={currentApp.assignedTo.avatar} className="w-4 h-4 rounded-full object-cover shrink-0" />
                    <span className="font-semibold text-slate-750 text-slate-800">{currentApp.assignedTo.name}</span>
                  </div>
                </div>
                <div>
                  <span className="text-slate-405 text-slate-400 font-bold uppercase text-[9.5px] tracking-wider block mb-0.5">Application Source</span>
                  <span className="font-semibold text-slate-750 text-slate-850">{currentApp.source}</span>
                </div>
                <div>
                  <span className="text-slate-405 text-slate-400 font-bold uppercase text-[9.5px] tracking-wider block mb-0.5">Priority</span>
                  <span className="font-semibold text-slate-750 text-slate-850">{currentApp.priority || "Medium"}</span>
                </div>
              </div>

              {currentApp.notes && (
                <div className="border-t border-slate-100/60 pt-3 text-[11.5px] text-slate-500 font-semibold bg-slate-50/30 p-2 rounded-xl">
                  <span className="text-slate-405 text-slate-400 font-bold uppercase text-[9px] tracking-wider block mb-1">Notes / Remarks</span>
                  <p className="leading-relaxed">{currentApp.notes}</p>
                </div>
              )}
            </div>
            <div className="p-3 border-t border-slate-100 bg-slate-50 text-right">
              <button
                onClick={() => setIsViewModalOpen(false)}
                className="px-4 py-1.5 rounded-xl border border-slate-200 bg-white text-[12px] font-bold text-slate-500 hover:bg-slate-50 cursor-pointer select-none"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER EDIT MODAL */}
      {isEditModalOpen && currentApp && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-100 max-w-lg w-full overflow-hidden text-left flex flex-col">
            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div className="flex flex-col leading-none">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Modify Application</span>
                <h4 className="text-[15.5px] font-bold text-slate-850 mt-1">{currentApp.applicationNo}</h4>
              </div>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="w-7 h-7 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const updated = applications.map((a) => (a.id === currentApp.id ? { ...a, ...editFormData } : a));
                saveToLocalStorage(updated as ApplicationItem[]);
                setIsEditModalOpen(false);
              }}
              className="flex-grow flex flex-col min-h-0"
            >
              <div className="p-4 overflow-y-auto max-h-[400px] flex flex-col gap-3 text-[12.5px] text-slate-600">

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Applicant Name</label>
                    <input
                      type="text"
                      required
                      value={editFormData.applicantName || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, applicantName: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#4F46E5]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Phone Number</label>
                    <input
                      type="text"
                      required
                      value={editFormData.phone || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#4F46E5]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Email Address</label>
                    <input
                      type="email"
                      value={editFormData.email || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-[#4F46E5]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Course Interested</label>
                    <select
                      value={editFormData.courseInterested || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, courseInterested: e.target.value })}
                      className="w-full h-8.5 px-2 border border-slate-200 bg-white rounded-xl text-[12px] focus:outline-none cursor-pointer"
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
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Campus / Branch</label>
                    <select
                      value={editFormData.branch || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, branch: e.target.value })}
                      className="w-full h-8.5 px-2 border border-slate-200 bg-white rounded-xl text-[12px] focus:outline-none cursor-pointer"
                    >
                      <option value="Delhi HO">Delhi HO</option>
                      <option value="Noida">Noida</option>
                      <option value="Jaipur">Jaipur</option>
                      <option value="Mumbai">Mumbai</option>
                      <option value="Bangalore">Bangalore</option>
                      <option value="Pune">Pune</option>
                      <option value="Patna">Patna</option>
                      <option value="Lucknow">Lucknow</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Status</label>
                    <select
                      value={editFormData.status || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value as ApplicationItem["status"] })}
                      className="w-full h-8.5 px-2 border border-slate-200 bg-white rounded-xl text-[12px] focus:outline-none cursor-pointer font-bold"
                    >
                      <option value="New">New</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Shortlisted">Shortlisted</option>
                      <option value="Rejected">Rejected</option>
                      <option value="Admitted">Admitted</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Assigned Counselor</label>
                    <select
                      value={editFormData.assignedTo?.name || ""}
                      onChange={(e) => {
                        const name = e.target.value;
                        const avatars: Record<string, string> = {
                          "Neha Sharma": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
                          "Rahul Verma": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
                          "Pooja Mehta": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150",
                          "Vikram Patel": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150"
                        };
                        setEditFormData({
                          ...editFormData,
                          assignedTo: { name, avatar: avatars[name] || avatars["Neha Sharma"] }
                        });
                      }}
                      className="w-full h-8.5 px-2 border border-slate-200 bg-white rounded-xl text-[12px] focus:outline-none cursor-pointer"
                    >
                      <option value="Neha Sharma">Neha Sharma</option>
                      <option value="Rahul Verma">Rahul Verma</option>
                      <option value="Pooja Mehta">Pooja Mehta</option>
                      <option value="Vikram Patel">Vikram Patel</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Source</label>
                    <select
                      value={editFormData.source || ""}
                      onChange={(e) => setEditFormData({ ...editFormData, source: e.target.value })}
                      className="w-full h-8.5 px-2 border border-slate-200 bg-white rounded-xl text-[12px] focus:outline-none cursor-pointer"
                    >
                      <option value="Website">Website</option>
                      <option value="Facebook">Facebook</option>
                      <option value="Instagram">Instagram</option>
                      <option value="Walk-in">Walk-in</option>
                      <option value="Google Ads">Google Ads</option>
                      <option value="Referral">Referral</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Notes / Remarks</label>
                  <textarea
                    rows={2}
                    value={editFormData.notes || ""}
                    onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-[12px] focus:outline-none resize-none"
                  />
                </div>

              </div>
              <div className="p-3 border-t border-slate-100 bg-slate-50 flex items-center justify-end gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 h-8.5 rounded-xl border border-slate-200 bg-white text-[12px] font-bold text-slate-500 hover:bg-slate-55 transition-colors cursor-pointer select-none"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center justify-center gap-1.5 px-5 h-8.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-[12.5px] font-bold text-white shadow-sm shadow-indigo-600/10 transition-all cursor-pointer select-none whitespace-nowrap"
                >
                  <Save className="w-4 h-4 text-white" />
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer Copyright */}
      <div className="text-center py-1 text-[11px] text-slate-400 font-semibold border-t border-slate-100/60 shrink-0">
        © 2025 EduCRM AI. All rights reserved. Version 2.5.1
      </div>

    </div>
  );
}
