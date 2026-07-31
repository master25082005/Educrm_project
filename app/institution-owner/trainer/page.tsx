"use client";

import { useState, useEffect, useRef } from "react";


import {
  Users,
  UserCheck,
  GraduationCap,
  Shield,
  Calendar,
  Search,
  Filter,
  Eye,
  Edit2,
  MoreHorizontal,
  Download,
  ChevronLeft,
  ChevronRight,
  Upload,
  ChevronDown,
  Laptop,
  Settings,
  BookOpen,
  UserPlus,
  Building,
  DollarSign,
  Briefcase,
  FileText,
  Clock,
  Contact,
  X,
  Trash2,
  FileSpreadsheet,
  BarChart3
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { cn } from "@/lib/utils/cn";
import { supabase } from "@/lib/supabase";

// Exact Mock Staff Data matching mockup screenshot
const mockStaffMembers = [
  {
    id: 1,
    name: "Amit Kumar",
    email: "amit.kumar@marzelet.edu.in",
    employeeId: "EMP001",
    department: "Computer Science",
    designation: "Assistant Professor",
    branch: "Head Office - Delhi",
    contact: "98765 43210",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=128&h=128&fit=crop"
  },
  {
    id: 2,
    name: "Neha Singh",
    email: "neha.singh@marzelet.edu.in",
    employeeId: "EMP002",
    department: "Training & Placement",
    designation: "Placement Officer",
    branch: "Noida Branch",
    contact: "91234 56789",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=128&h=128&fit=crop"
  },
  {
    id: 3,
    name: "Rahul Verma",
    email: "rahul.verma@marzelet.edu.in",
    employeeId: "EMP003",
    department: "Mechanical Engg.",
    designation: "Assistant Professor",
    branch: "Lucknow Branch",
    contact: "99887 66554",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=128&h=128&fit=crop"
  },
  {
    id: 4,
    name: "Pooja Mehta",
    email: "pooja.mehta@marzelet.edu.in",
    employeeId: "EMP004",
    department: "MBA",
    designation: "Assistant Professor",
    branch: "Noida Branch",
    contact: "87654 32109",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=128&h=128&fit=crop"
  },
  {
    id: 5,
    name: "Sandeep Yadav",
    email: "sandeep.yadav@marzelet.edu.in",
    employeeId: "EMP005",
    department: "Administration",
    designation: "Admin Manager",
    branch: "Head Office - Delhi",
    contact: "90123 45678",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=128&h=128&fit=crop"
  },
  {
    id: 6,
    name: "Kavita Sharma",
    email: "kavita.sharma@marzelet.edu.in",
    employeeId: "EMP006",
    department: "Accounts",
    designation: "Accountant",
    branch: "Jaipur Branch",
    contact: "98765 21098",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=128&h=128&fit=crop"
  },
  {
    id: 7,
    name: "Vikram Patel",
    email: "vikram.patel@marzelet.edu.in",
    employeeId: "EMP007",
    department: "Electronics Engg.",
    designation: "Assistant Professor",
    branch: "Bhopal Branch",
    contact: "93456 78901",
    status: "On Leave",
    avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=128&h=128&fit=crop"
  },
  {
    id: 8,
    name: "Sunita Devi",
    email: "sunita.devi@marzelet.edu.in",
    employeeId: "EMP008",
    department: "HR",
    designation: "HR Executive",
    branch: "Head Office - Delhi",
    contact: "81234 56780",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=128&h=128&fit=crop"
  },
  {
    id: 9,
    name: "Manoj Tiwari",
    email: "manoj.tiwari@marzelet.edu.in",
    employeeId: "EMP009",
    department: "Library",
    designation: "Librarian",
    branch: "Patna Branch",
    contact: "90987 65432",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1519345182560-3f2917c472ef?q=80&w=128&h=128&fit=crop"
  },
  {
    id: 10,
    name: "Arun Kumar",
    email: "arun.kumar@marzelet.edu.in",
    employeeId: "EMP010",
    department: "Examination",
    designation: "Exam Coordinator",
    branch: "Noida Branch",
    contact: "92345 67890",
    status: "Active",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=128&h=128&fit=crop"
  }
];

// Recharts Donut data
const donutData = [
  { name: "Teaching Trainers", value: 36, color: "#10B981" },      // Green
  { name: "Non-Teaching Trainers", value: 17, color: "#3B82F6" },  // Blue
  { name: "On Leave", value: 5, color: "#F97316" }              // Orange
];

export default function TrainerPage() {
  const [mounted, setMounted] = useState(false);
  const [staff, setStaff] = useState(mockStaffMembers);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDept, setSelectedDept] = useState("All");
  const [selectedDesg, setSelectedDesg] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedBranch, setSelectedBranch] = useState("All");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [activeDropdownId, setActiveDropdownId] = useState<number | null>(null);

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
          // Simple CSV Parser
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

        const currentMaxId = staff.length > 0 ? Math.max(...staff.map(s => s.id)) : 0;
        const newStaffMembers = importedList.map((item, idx) => {
          return {
            id: currentMaxId + idx + 1,
            name: item.name || item.staffname || "Imported Staff",
            email: item.email || "imported.staff@educrm.com",
            employeeId: item.employeeid || item.empid || `EMP${String(currentMaxId + idx + 1).padStart(3, "0")}`,
            department: item.department || "Computer Science",
            designation: item.designation || "Assistant Professor",
            branch: item.branch || "Head Office - Delhi",
            contact: item.contact || item.phone || "99999 99999",
            status: item.status || "Active",
            avatar: item.avatar || item.photo || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=256&h=256&fit=crop"
          };
        });

        if (newStaffMembers.length > 0) {
          const updatedStaff = [...staff, ...newStaffMembers];
          setStaff(updatedStaff);
          localStorage.setItem("educrm_trainer", JSON.stringify(updatedStaff));
          alert(`Successfully imported ${newStaffMembers.length} trainer members!`);
        } else {
          alert("No valid trainer members found in file.");
        }
      } catch (err) {
        console.error(err);
        alert("Failed to parse file. Please check if the format is correct CSV or JSON.");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleDeleteStaff = (id: number) => {
    if (window.confirm("Are you sure you want to delete this trainer member?")) {
      const updated = staff.filter((s) => s.id !== id);
      setStaff(updated);
      localStorage.setItem("educrm_trainer", JSON.stringify(updated));
    }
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

  const [loading, setLoading] = useState(true);

  const fetchTrainers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from("users").select("*").order("id", { ascending: false });
      if (data && data.length > 0) {
        const mapped = data.map((u: any) => ({
          id: u.id,
          name: u.name || u.full_name || "Trainer Staff",
          email: u.email || "staff@educrm.com",
          employeeId: u.employee_id || `EMP00${u.id}`,
          department: u.department || "Computer Science",
          designation: u.designation || u.role || "Trainer",
          branch: u.branch || "Head Office",
          contact: u.phone || u.contact || "N/A",
          status: (u.status || "Active") as any,
          avatar: u.avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=128&h=128&fit=crop"
        }));
        setStaff(mapped);
      } else {
        setStaff([]);
      }
    } catch (err) {
      console.error("Error fetching trainers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchTrainers();

    const channel = supabase
      .channel("realtime-trainers-owner")
      .on("postgres_changes", { event: "*", schema: "public", table: "users" }, () => fetchTrainers())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Filtering Logic
  const filteredStaff = staff.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.contact.includes(searchQuery);

    const matchesDept = selectedDept === "All" || item.department === selectedDept;
    const matchesDesg = selectedDesg === "All" || item.designation === selectedDesg;
    const matchesStatus = selectedStatus === "All" || item.status === selectedStatus;
    const matchesBranch = selectedBranch === "All" || item.branch === selectedBranch;

    return matchesSearch && matchesDept && matchesDesg && matchesStatus && matchesBranch;
  });

  // Paginated Data
  const totalItems = filteredStaff.length;
  const totalPages = Math.ceil(totalItems / pageSize);
  const paginatedStaff = filteredStaff.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(paginatedStaff.map((s) => s.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (checked: boolean, id: number) => {
    if (checked) {
      setSelectedIds([...selectedIds, id]);
    } else {
      setSelectedIds(selectedIds.filter((rowId) => rowId !== id));
    }
  };

  if (!mounted) return null;

  return (
    <div className="flex-grow flex flex-col gap-3 min-h-0 w-full font-sans select-none bg-[#FAFBFF]">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0 bg-white p-3 rounded-2xl border border-slate-100 shadow-2xs">
        <div className="text-left">
          <h2 className="text-[20px] font-bold text-slate-900 tracking-tight leading-tight">Trainers</h2>
          <p className="text-[12px] text-slate-500 mt-0.5 font-medium">
            Manage all trainer members and their information.
          </p>
        </div>
        {/* Hidden input for import */}
        <input
          ref={importInputRef}
          type="file"
          accept=".csv,.json"
          onChange={handleImportFileChange}
          className="hidden"
        />
      </div>

      {/* Metrics Row (5 compact cards) */}
      <div className="grid grid-cols-5 gap-2.5 shrink-0 w-full select-none text-left">
        {/* Metric 1: Total Trainers */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
          <div className="w-9 h-9 rounded-xl bg-violet-50 flex items-center justify-center text-[#5B21FF] shrink-0 shadow-3xs">
            <Users className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Total Trainers">Total Trainers</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">58</span>
            <span className="text-[9.5px] text-slate-400 font-semibold truncate">Across all departments</span>
          </div>
        </div>

        {/* Metric 2: Active Trainers */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
          <div className="w-9 h-9 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0 shadow-3xs">
            <UserCheck className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Active Trainers">Active Trainers</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">51</span>
            <span className="text-[9.5px] text-emerald-600 font-bold truncate">▲ 87.9% <span className="text-slate-400 font-semibold">of Total Trainers</span></span>
          </div>
        </div>

        {/* Metric 3: Teaching Trainers */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
          <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 shrink-0 shadow-3xs">
            <GraduationCap className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Teaching Trainers">Teaching Trainers</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">36</span>
            <span className="text-[9.5px] text-blue-600 font-bold truncate">▲ 62.1% <span className="text-slate-400 font-semibold">of Total Trainers</span></span>
          </div>
        </div>

        {/* Metric 4: Non-Teaching Trainers */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
          <div className="w-9 h-9 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500 shrink-0 shadow-3xs">
            <Shield className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="Non-Teaching Trainers">Non-Teaching Trainers</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">22</span>
            <span className="text-[9.5px] text-orange-500 font-bold truncate">▲ 37.9% <span className="text-slate-400 font-semibold">of Total Trainers</span></span>
          </div>
        </div>

        {/* Metric 5: On Leave */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-3xs p-2.5 flex items-center gap-2 hover:shadow-2xs transition-all duration-200 min-w-0 overflow-hidden h-[74px]">
          <div className="w-9 h-9 rounded-xl bg-rose-50 flex items-center justify-center text-rose-500 shrink-0 shadow-3xs">
            <Calendar className="w-4.5 h-4.5" />
          </div>
          <div className="flex flex-col min-w-0 text-left gap-0.5 leading-none">
            <span className="text-[11px] font-bold text-slate-400 truncate" title="On Leave">On Leave</span>
            <span className="text-[15px] font-black text-slate-800 leading-tight">5</span>
            <span className="text-[9.5px] text-rose-500 font-bold truncate">▼ 8.6% <span className="text-slate-400 font-semibold">of Total Trainers</span></span>
          </div>
        </div>
      </div>

      {/* Main Workspace Area (Left: Table & Search, Right: widgets) */}
      <div className="flex-1 flex flex-col lg:flex-row gap-2.5 min-h-0 w-full overflow-hidden">
        
        {/* Left Side Container (Table and Filters) */}
        <div className="flex-grow flex flex-col gap-2 min-w-0 h-full overflow-hidden">
          
          {/* Table Container */}
          <div className="h-[695px] bg-white border border-slate-100 rounded-2xl shadow-3xs overflow-hidden flex flex-col justify-between">
            <div className="flex items-center justify-between p-3 border-b border-slate-100 bg-white shrink-0">
              <div className="flex items-center gap-3">
                <span className="text-[14px] font-bold text-slate-800">Trainer List</span>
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
                    placeholder="Search staff..."
                    className="w-full h-full text-[13px] font-semibold text-slate-700 focus:outline-none placeholder:text-slate-400 bg-transparent text-left font-sans"
                  />
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleDownload(staff, "trainers")}
                  className="flex items-center justify-center gap-1.5 px-3 h-8.5 rounded-xl border border-slate-200 bg-white text-[12.5px] font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-colors cursor-pointer select-none"
                >
                  <Download className="w-4 h-4 text-slate-400" />
                  <span>Export Trainers</span>
                </button>

              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              <table className="min-w-full divide-y divide-slate-100 table-fixed">
                <thead className="bg-slate-50/75 sticky top-0 z-10">
                  <tr>
                    <th scope="col" className="w-[4%] px-3 py-3 text-center">
                      <input
                        type="checkbox"
                        checked={paginatedStaff.length > 0 && selectedIds.length === paginatedStaff.length}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                        className="w-3.5 h-3.5 rounded text-[#5B21FF] focus:ring-indigo-500 border-slate-200 cursor-pointer"
                      />
                    </th>
                    <th scope="col" className="w-[26%] px-3 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Trainer Details
                    </th>
                    <th scope="col" className="w-[11%] px-2.5 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Employee ID
                    </th>
                    <th scope="col" className="w-[15%] px-2.5 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Department
                    </th>
                    <th scope="col" className="w-[15%] px-2.5 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Designation
                    </th>
                    <th scope="col" className="w-[14%] px-2.5 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Branch
                    </th>
                    <th scope="col" className="w-[12%] px-2.5 py-3 text-left text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Contact
                    </th>
                    <th scope="col" className="w-[11%] px-3 py-3 text-center text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th scope="col" className="w-[10%] px-3 py-3 text-center text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {paginatedStaff.length > 0 ? (
                    paginatedStaff.map((item) => {
                      const isSelected = selectedIds.includes(item.id);
                      return (
                        <tr
                          key={item.id}
                          className={cn(
                            "h-[47px] hover:bg-slate-50/40 transition-colors duration-150 group",
                            isSelected && "bg-indigo-50/15"
                          )}
                        >
                          <td className="px-3 py-3 text-center">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={(e) => handleSelectRow(e.target.checked, item.id)}
                              className="w-3.5 h-3.5 rounded text-[#5B21FF] focus:ring-indigo-500 border-slate-200 cursor-pointer"
                            />
                          </td>
                          <td className="px-3 py-3 text-left truncate">
                            <div className="flex items-center gap-1.5">
                              <img
                                src={item.avatar}
                                alt={item.name}
                                className="w-4 h-4 rounded-full object-cover shrink-0 ring-1 ring-slate-100"
                              />
                              <div className="flex flex-col min-w-0 text-left leading-none gap-0.5">
                                <span className="text-[11.5px] font-bold text-slate-800 truncate">
                                  {item.name}
                                </span>
                                <span className="text-[9px] text-slate-400 truncate font-medium">
                                  {item.email}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="px-2.5 py-3 text-left text-[11.5px] font-bold font-mono text-slate-600 truncate">
                            {item.employeeId}
                          </td>
                          <td className="px-2.5 py-3 text-left text-[11.5px] text-slate-600 font-bold truncate">
                            {item.department}
                          </td>
                          <td className="px-2.5 py-3 text-left text-[11.5px] text-slate-600 font-semibold truncate">
                            {item.designation}
                          </td>
                          <td className="px-2.5 py-3 text-left text-[11.5px] text-slate-500 font-semibold truncate">
                            {item.branch}
                          </td>
                          <td className="px-2.5 py-3 text-left text-[11.5px] text-slate-600 font-bold font-mono truncate">
                            {item.contact}
                          </td>
                          <td className="px-3 py-3 text-center">
                            <span
                              className={cn(
                                "inline-flex items-center px-2 py-0.5 rounded-full text-[9.5px] font-bold tracking-wide uppercase",
                                item.status === "Active"
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                  : "bg-amber-50 text-amber-700 border border-amber-100"
                              )}
                            >
                              {item.status}
                            </span>
                          </td>
                          {/* Actions */}
                          <td className="px-3 py-3 text-center relative">
                            <div className="flex items-center justify-center">
                              <button
                                onClick={() => setActiveDropdownId(activeDropdownId === item.id ? null : item.id)}
                                className="p-1 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-slate-50 transition-all cursor-pointer focus:outline-none"
                                title="Actions"
                              >
                                <MoreHorizontal className="w-4 h-4" />
                              </button>

                              {activeDropdownId === item.id && (
                                <>
                                  {/* Overlay for clicking outside to close */}
                                  <div 
                                    className="fixed inset-0 z-20" 
                                    onClick={() => setActiveDropdownId(null)}
                                  />
                                  {/* Dropdown Menu */}
                                  <div className="absolute right-4 top-full mt-1 w-32 rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 z-30 text-left animate-in fade-in slide-in-from-top-1 duration-100">
                                    <button
                                      onClick={() => {
                                        alert(`View Trainer Details: ${item.name}`);
                                        setActiveDropdownId(null);
                                      }}
                                      className="w-full flex items-center gap-2 px-3 py-1.5 text-[12px] font-semibold text-slate-600 hover:text-indigo-600 hover:bg-slate-50 transition-colors text-left"
                                    >
                                      <Eye className="w-3.5 h-3.5 text-slate-400" />
                                      <span>View</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        alert(`Edit trainer: ${item.name}`);
                                        setActiveDropdownId(null);
                                      }}
                                      className="w-full flex items-center gap-2 px-3 py-1.5 text-[12px] font-semibold text-slate-600 hover:text-amber-600 hover:bg-slate-50 transition-colors text-left"
                                    >
                                      <Edit2 className="w-3.5 h-3.5 text-slate-400" />
                                      <span>Edit</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        handleDeleteStaff(item.id);
                                        setActiveDropdownId(null);
                                      }}
                                      className="w-full flex items-center gap-2 px-3 py-1.5 text-[12px] font-semibold text-rose-600 hover:bg-rose-50 transition-colors text-left border-t border-slate-100 mt-1 pt-1.5"
                                    >
                                      <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                                      <span>Delete</span>
                                    </button>
                                    <button
                                      onClick={() => {
                                        handleDownload(item, `trainer_${item.employeeId}`);
                                        setActiveDropdownId(null);
                                      }}
                                      className="w-full flex items-center gap-2 px-3 py-1.5 text-[12px] font-semibold text-slate-600 hover:text-indigo-650 hover:bg-slate-50 transition-colors text-left border-t border-slate-100 mt-1 pt-1.5"
                                    >
                                      <Download className="w-3.5 h-3.5 text-slate-400" />
                                      <span>Download</span>
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={9} className="px-4 py-8 text-center text-slate-400 text-[12.5px] font-semibold">
                        No trainer members found matching the active filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex items-center justify-between px-3 py-2 border-t border-slate-100 bg-slate-50/50 shrink-0 font-sans">
              <div className="text-left">
                <span className="text-[11.5px] text-slate-400 font-bold">
                  Showing {totalItems > 0 ? (currentPage - 1) * pageSize + 1 : 0} to{" "}
                  {Math.min(currentPage * pageSize, totalItems)} of {totalItems} staff members
                </span>
              </div>

              {/* Block pagination */}
              <div className="flex items-center gap-1 justify-end">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                  className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer flex items-center justify-center"
                >
                  <ChevronLeft className="w-3.5 h-3.5 text-slate-600" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={cn(
                      "w-7 h-7 rounded-lg text-[12.5px] font-extrabold border transition-all cursor-pointer",
                      currentPage === page
                        ? "bg-[#5B21FF] border-[#5B21FF] text-white shadow-sm shadow-indigo-600/10"
                        : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    {page}
                  </button>
                ))}
                <button
                  disabled={currentPage === totalPages || totalPages === 0}
                  onClick={() => setCurrentPage(currentPage + 1)}
                  className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer flex items-center justify-center"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
                </button>
              </div>
            </div>

          </div>

        </div>

        {/* Right Sidebar Area (Total width 320px) */}
        <div className="w-full lg:w-[320px] lg:shrink-0 flex flex-col gap-2.5 overflow-hidden font-sans">
          
          {/* Widget 1: Trainer Overview Donut Chart */}
          <div className="bg-white rounded-2xl border border-slate-100 p-3 flex flex-col gap-2 shadow-3xs text-left shrink-0 h-[215px]">
            <h3 className="text-[13px] font-bold text-slate-800 border-b border-slate-50 pb-1.5">Trainer Overview</h3>
            
            <div className="grid grid-cols-[150px_1fr] gap-3 items-center">
              {/* Donut Chart Display */}
              <div className="relative h-[140px] w-[140px] mx-auto flex items-center justify-center shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      cx="50%"
                      cy="50%"
                      innerRadius={46}
                      outerRadius={54}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {donutData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                {/* Center Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                  <UserCheck className="w-4 h-4 text-emerald-500 mb-0.5 shrink-0" />
                  <span className="text-[14px] font-extrabold text-slate-900">58</span>
                  <span className="text-[7.5px] font-bold text-slate-400 uppercase mt-0.5 tracking-wider">Total Trainers</span>
                </div>
              </div>

              {/* Legend List */}
              <div className="flex flex-col gap-2 text-[11px] font-bold text-slate-500">
                <div className="flex items-center justify-between border-b border-slate-50/50 pb-1">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                    <span>Teaching Trainers</span>
                  </div>
                  <span className="text-slate-800">36 <span className="text-[9.5px] text-slate-400 font-medium">(62.1%)</span></span>
                </div>

                <div className="flex items-center justify-between border-b border-slate-50/50 pb-1">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]" />
                    <span>Non-Teaching</span>
                  </div>
                  <span className="text-slate-800">22 <span className="text-[9.5px] text-slate-400 font-medium">(37.9%)</span></span>
                </div>

                <div className="flex items-center justify-between pb-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F97316]" />
                    <span>On Leave</span>
                  </div>
                  <span className="text-slate-800">5 <span className="text-[9.5px] text-slate-400 font-medium">(8.6%)</span></span>
                </div>
              </div>
            </div>
          </div>

          {/* Widget 2: Trainer by Department */}
          <div className="bg-white rounded-2xl border border-slate-100 p-3 flex flex-col gap-2 shadow-3xs text-left shrink-0 h-[335px]">
            <div className="flex items-center justify-between border-b border-slate-50 pb-1.5">
              <h3 className="text-[13px] font-bold text-slate-800">Trainer by Department</h3>
              <button className="text-[10px] font-extrabold text-[#5B21FF] hover:underline cursor-pointer">
                View All
              </button>
            </div>

            <div className="flex flex-col gap-1 text-[11.5px] font-bold text-slate-500 h-[270px] overflow-y-auto pr-0.5">
              
              {/* CS */}
              <div className="flex items-center justify-between py-1.5 px-1 hover:bg-slate-50 rounded-lg transition-colors">
                <div className="flex items-center gap-2">
                  <div className="w-6.5 h-6.5 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <Laptop className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-slate-700 truncate max-w-[170px]">Computer Science</span>
                </div>
                <span className="text-slate-900 font-black">12</span>
              </div>

              {/* Mech */}
              <div className="flex items-center justify-between py-1.5 px-1 hover:bg-slate-50 rounded-lg transition-colors">
                <div className="flex items-center gap-2">
                  <div className="w-6.5 h-6.5 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Settings className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-slate-700 truncate max-w-[170px]">Mechanical Engg.</span>
                </div>
                <span className="text-slate-900 font-black">8</span>
              </div>

              {/* MBA */}
              <div className="flex items-center justify-between py-1.5 px-1 hover:bg-slate-50 rounded-lg transition-colors">
                <div className="flex items-center gap-2">
                  <div className="w-6.5 h-6.5 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center shrink-0">
                    <GraduationCap className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-slate-700 truncate max-w-[170px]">MBA</span>
                </div>
                <span className="text-slate-900 font-black">6</span>
              </div>

              {/* Training */}
              <div className="flex items-center justify-between py-1.5 px-1 hover:bg-slate-50 rounded-lg transition-colors">
                <div className="flex items-center gap-2">
                  <div className="w-6.5 h-6.5 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
                    <UserPlus className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-slate-700 truncate max-w-[170px]">Training & Placement</span>
                </div>
                <span className="text-slate-900 font-black">5</span>
              </div>

              {/* Admin */}
              <div className="flex items-center justify-between py-1.5 px-1 hover:bg-slate-50 rounded-lg transition-colors">
                <div className="flex items-center gap-2">
                  <div className="w-6.5 h-6.5 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                    <Building className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-slate-700 truncate max-w-[170px]">Administration</span>
                </div>
                <span className="text-slate-900 font-black">4</span>
              </div>

              {/* Accounts */}
              <div className="flex items-center justify-between py-1.5 px-1 hover:bg-slate-50 rounded-lg transition-colors">
                <div className="flex items-center gap-2">
                  <div className="w-6.5 h-6.5 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                    <DollarSign className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-slate-700 truncate max-w-[170px]">Accounts</span>
                </div>
                <span className="text-slate-900 font-black">3</span>
              </div>

              {/* Others */}
              <div className="flex items-center justify-between py-1.5 px-1 hover:bg-slate-50 rounded-lg transition-colors">
                <div className="flex items-center gap-2">
                  <div className="w-6.5 h-6.5 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
                    <Briefcase className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-slate-700 truncate max-w-[170px]">Others</span>
                </div>
                <span className="text-slate-900 font-black">20</span>
              </div>

            </div>
          </div>



        </div>

      </div>

      {/* Footer copyright */}
      <footer className="h-[14px] flex justify-between items-center text-[11px] text-slate-400 font-bold shrink-0 px-1 select-none font-sans mt-0.5">
        <span>© 2025 EduCRM AI. All rights reserved.</span>
        <span>Version 2.5.1</span>
      </footer>

    </div>
  );
}
