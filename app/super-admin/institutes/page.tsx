"use client";

import React, { useMemo, useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import EduSelect from "@/components/ui/EduSelect";
import { deleteInstituteAction } from "./actions";
import {
  Building2,
  CheckCircle2,
  Clock3,
  Download,
  Eye,
  MoreVertical,
  Pencil,
  Plus,
  Search,
  ShieldX,
  GraduationCap,
  BookOpen,
  Award,
  Laptop,
  Target,
  Leaf,
  TrendingUp,
  Filter,
  ChevronLeft,
  ChevronRight,
  X,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Users,
  GraduationCap as StudentsIcon,
  Hash,
  User,
  CreditCard,
  Trash2,
} from "lucide-react";

// ─── Logo / icon map ──────────────────────────────────────────────────────────
const logoMap: Record<string, { icon: any; bg: string; color: string }> = {
  "Excel Computer Institute":  { icon: Building2,     bg: "#0f3b83", color: "#ffffff" },
  "Future Tech Academy":       { icon: GraduationCap, bg: "#1e3a8a", color: "#ffffff" },
  "Bright Career Institute":   { icon: BookOpen,      bg: "#6d28d9", color: "#ffffff" },
  "Success Coaching Center":   { icon: Award,         bg: "#2563eb", color: "#ffffff" },
  "Digital Learning Hub":      { icon: Laptop,        bg: "#111827", color: "#ffffff" },
  "Smart Skills Institute":    { icon: Target,        bg: "#dc2626", color: "#ffffff" },
  "Green Valley Academy":      { icon: Leaf,          bg: "#eab308", color: "#ffffff" },
  "Learn & Grow Institute":    { icon: TrendingUp,    bg: "#0d9488", color: "#ffffff" },
};

// ─── Status badge colours ─────────────────────────────────────────────────────
const statusBadge: Record<string, string> = {
  Active:    "bg-emerald-50 text-emerald-700 border border-emerald-100",
  Inactive:  "bg-red-50     text-red-700     border border-red-100",
  Trial:     "bg-blue-50    text-blue-700    border border-blue-100",
  Pending:   "bg-amber-50   text-amber-700   border border-amber-100",
  Suspended: "bg-red-50     text-red-700     border border-red-100",
};

// ─── KPI card definitions ─────────────────────────────────────────────────────
const KPI_DEFS = [
  { key: "total",     title: "Total Institutes",  icon: Building2,    iconBg: "bg-purple-50 border-purple-100/60",  iconText: "text-purple-600",  hoverBorder: "hover:border-purple-300" },
  { key: "active",    title: "Active Institutes",  icon: CheckCircle2, iconBg: "bg-emerald-50 border-emerald-100/60", iconText: "text-emerald-600", hoverBorder: "hover:border-emerald-300" },
  { key: "pending",   title: "Pending Approval",   icon: Clock3,       iconBg: "bg-orange-50 border-orange-100/60",  iconText: "text-orange-500",  hoverBorder: "hover:border-orange-300" },
  { key: "suspended", title: "Suspended",          icon: ShieldX,      iconBg: "bg-red-50 border-red-100/60",        iconText: "text-red-600",     hoverBorder: "hover:border-red-300" },
];

// ─── Status filter options ────────────────────────────────────────────────────
const STATUS_OPTIONS = [
  { value: "All",       label: "All Statuses" },
  { value: "Active",    label: "Active" },
  { value: "Inactive",  label: "Inactive" },
  { value: "Trial",     label: "Trial" },
  { value: "Pending",   label: "Pending" },
  { value: "Suspended", label: "Suspended" },
];

// ─── Info field helper ────────────────────────────────────────────────────────
function InfoField({ label, value, icon: Icon }: { label: string; value?: string | null; icon?: any }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</span>
      <div className="flex items-center gap-1.5">
        {Icon && <Icon className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />}
        <span className="text-[13px] font-semibold text-slate-800 break-all">
          {value || <span className="text-slate-400 font-normal italic">Not provided</span>}
        </span>
      </div>
    </div>
  );
}

// ─── Institute Details Modal ──────────────────────────────────────────────────
interface InstituteModalProps {
  institute: any;
  onClose: () => void;
}

function InstituteDetailsModal({ institute, onClose }: InstituteModalProps) {
  const theme    = logoMap[institute.name] || { icon: Building2, bg: "#4F46E5", color: "#ffffff" };
  const LogoIcon = theme.icon;
  const badgeCls = statusBadge[institute.onlineStatus] || statusBadge[institute.status] || "bg-slate-100 text-slate-700 border border-slate-200";

  const createdOn = institute.created_at
    ? new Date(institute.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
    : "—";

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center p-4"
      aria-modal="true"
      role="dialog"
      aria-labelledby="inst-modal-title"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal card */}
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">

        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-6 py-4 border-b border-slate-100 flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: theme.bg, color: theme.color }}
            >
              <LogoIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 id="inst-modal-title" className="text-[15px] font-black text-slate-900 leading-tight truncate">
                Institute Details
              </h2>
              <p className="text-[11px] text-slate-500 font-medium">Complete information about this institute</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors flex-shrink-0 mt-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">

          {/* Section: Institute Information */}
          <div>
            <h3 className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-3 pb-2 border-b border-slate-100">
              Institute Information
            </h3>

            {/* Logo */}
            {institute.logo_url && (
              <div className="mb-4 flex items-center gap-3">
                <div className="w-14 h-14 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-center overflow-hidden flex-shrink-0">
                  <img src={institute.logo_url} alt={institute.name} className="max-w-full max-h-full object-contain" />
                </div>
                <span className="text-[11px] text-slate-400 font-medium">Institute Logo</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
              <InfoField label="Institute Name" value={institute.name} icon={Building2} />
              <InfoField label="Institute Code" value={institute.code} icon={Hash} />
              <InfoField label="Contact Person" value={institute.contact_person} icon={User} />
              <InfoField label="Plan" value={institute.plan_name} icon={CreditCard} />
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Online Presence</span>
                <span className={`inline-flex items-center rounded-full text-[11px] font-semibold px-2.5 py-0.5 w-fit ${badgeCls}`}>
                  {institute.onlineStatus || "Inactive"}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Account Status</span>
                <span className={`inline-flex items-center rounded-full text-[11px] font-semibold px-2.5 py-0.5 w-fit ${statusBadge[institute.status] || "bg-slate-100 text-slate-700"}`}>
                  {institute.status || "Active"}
                </span>
              </div>
              <InfoField label="Students" value={institute.students != null ? String(institute.students) : "0"} icon={StudentsIcon} />
              <InfoField label="Users" value={institute.users_count != null ? String(institute.users_count) : "0"} icon={Users} />
              <InfoField label="Created On" value={createdOn} icon={Calendar} />
            </div>
          </div>

          {/* Section: Contact Information */}
          <div>
            <h3 className="text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-3 pb-2 border-b border-slate-100">
              Contact Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
              <InfoField label="Email" value={institute.email} icon={Mail} />
              <InfoField label="Phone" value={institute.phone} icon={Phone} />
              <div className="sm:col-span-2">
                <InfoField label="Address" value={institute.address} icon={MapPin} />
              </div>
              <InfoField label="Website" value={institute.website} icon={Building2} />
              <InfoField label="Country" value={institute.country} icon={MapPin} />
              <InfoField label="State" value={institute.state} icon={MapPin} />
              <InfoField label="City" value={institute.city} icon={MapPin} />
              <InfoField label="Pincode" value={institute.pincode} icon={Hash} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-slate-100 flex-shrink-0 bg-slate-50/50">
          <Link
            href={`/super-admin/institutes/${institute.id}`}
            onClick={onClose}
            className="h-9 px-4 flex items-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[12px] font-semibold rounded-xl transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
            Edit Institute
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-5 bg-[#613AF5] hover:bg-[#4f2de8] text-white text-[12px] font-bold rounded-xl shadow-sm transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

// ─── Delete Confirmation Modal ───────────────────────────────────────────────
function DeleteInstituteModal({
  instituteName,
  onConfirm,
  onClose,
  deleting,
}: {
  instituteName: string;
  onConfirm: () => void;
  onClose: () => void;
  deleting: boolean;
}) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape" && !deleting) onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose, deleting]);

  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={() => !deleting && onClose()} />
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-start gap-4 mb-4">
          <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-100 flex items-center justify-center flex-shrink-0">
            <Trash2 className="w-5 h-5 text-rose-600" />
          </div>
          <div>
            <h3 className="text-[16px] font-black text-slate-900 leading-tight">Delete Institute?</h3>
            <p className="text-[13px] text-slate-500 mt-1.5 leading-relaxed">
              Are you sure you want to delete <strong className="text-slate-800">{instituteName}</strong>?
            </p>
            <p className="text-[12px] text-rose-600 font-semibold mt-1">This action cannot be undone.</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100 mt-4">
          <button
            type="button"
            disabled={deleting}
            onClick={onClose}
            className="h-9 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[12px] font-semibold rounded-xl transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={onConfirm}
            className="h-9 px-4 bg-rose-600 hover:bg-rose-700 text-white text-[12px] font-bold rounded-xl shadow-sm transition-colors flex items-center gap-1.5 disabled:opacity-60 cursor-pointer"
          >
            {deleting ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete Institute"
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

// ─── Main page component ──────────────────────────────────────────────────────
export default function InstitutesPage() {
  // ── Data ────────────────────────────────────────────────────────────────────
  const [institutes, setInstitutes] = useState<any[]>([]);
  const [counts, setCounts]         = useState({ total: 0, active: 0, pending: 0, suspended: 0 });

  // ── Filters / pagination ────────────────────────────────────────────────────
  const [query, setQuery]                     = useState("");
  const [page, setPage]                       = useState(1);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [statusFilter, setStatusFilter]       = useState("All");
  const filterPanelRef                        = useRef<HTMLDivElement>(null);
  const itemsPerPage                          = 10;

  // ── 3-dot menu ──────────────────────────────────────────────────────────────
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [menuCoords, setMenuCoords]     = useState<{ top: number; left: number } | null>(null);

  // ── View modal ──────────────────────────────────────────────────────────────
  const [viewInstitute, setViewInstitute]     = useState<any | null>(null);
  const [viewLoading, setViewLoading]         = useState(false);

  // ── Delete modal ────────────────────────────────────────────────────────────
  const [deleteTarget, setDeleteTarget]       = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting]               = useState(false);

  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  // ── Close filter panel on outside click ─────────────────────────────────────
  useEffect(() => {
    if (!showFilterPanel) return;
    const handler = (e: MouseEvent) => {
      if (filterPanelRef.current && !filterPanelRef.current.contains(e.target as Node))
        setShowFilterPanel(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showFilterPanel]);

  // ── Close action menu on outside interactions ────────────────────────────────
  useEffect(() => {
    if (!activeMenuId) return;
    const close = () => { setActiveMenuId(null); setMenuCoords(null); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("mousedown", close);
    window.addEventListener("scroll",    close, true);
    window.addEventListener("resize",    close);
    window.addEventListener("keydown",   onKey);
    return () => {
      window.removeEventListener("mousedown", close);
      window.removeEventListener("scroll",    close, true);
      window.removeEventListener("resize",    close);
      window.removeEventListener("keydown",   onKey);
    };
  }, [activeMenuId]);

  // ── Data fetch ───────────────────────────────────────────────────────────────
  async function load() {
    try {
      // 1. Query institutes table
      const { data: instData, error: instError } = await supabase
        .from("institutes")
        .select("*")
        .order("created_at", { ascending: false });

      if (instError || !instData) {
        if (instError) {
          console.error("Supabase load institutes error:", instError);
        }
        setInstitutes([]);
        return;
      }

      // 2. Fetch users with their institute_id
      const { data: usersData } = await supabase
        .from("users")
        .select("id, institute_id");

      // 3. Fetch live user_presence
      const { data: presenceData } = await supabase
        .from("user_presence")
        .select("user_id, status");

      // Build online user set
      const onlineUserIds = new Set(
        presenceData
          ? presenceData.filter((p: any) => p.status === "online").map((p: any) => p.user_id)
          : []
      );

      // Build set of institute IDs that have at least 1 online user
      const activeInstituteIds = new Set<any>();
      if (usersData) {
        usersData.forEach((u: any) => {
          if (u.institute_id && onlineUserIds.has(u.id)) {
            activeInstituteIds.add(u.institute_id);
            activeInstituteIds.add(String(u.institute_id));
          }
        });
      }

      const formatted = instData.map((item: any) => {
        // Real-time activity status: Active if ≥1 user from this institute is online
        const isOnline = activeInstituteIds.has(item.id) || activeInstituteIds.has(String(item.id));
        const displayStatus = isOnline ? "Active" : "Inactive";

        return {
          name:          item.name,
          code:          item.code,
          owner:         item.contact_person || "—",
          plan:          item.plan_name || "Standard",
          status:        displayStatus, // Displayed real-time login activity status
          accountStatus: item.status,   // Database account status (Active/Trial/Pending/Suspended)
          students:      item.student_capacity != null ? String(item.student_capacity) : "50",
          users:         item.user_capacity != null ? String(item.user_capacity) : "5",
          logo_url:      item.logo_url || null,
          createdOn:     item.created_at ? new Date(item.created_at).toLocaleDateString("en-US", {
            month: "short", day: "numeric", year: "numeric",
          }) : "—",
          id: item.id,
        };
      });

      setInstitutes(formatted);

      setCounts({
        total:     instData.length,
        active:    formatted.filter((d: any) => d.status === "Active").length,
        pending:   instData.filter((d: any) => d.status === "Pending" || d.status === "Trial").length,
        suspended: instData.filter((d: any) => d.status === "Suspended" || d.status === "Inactive").length,
      });
    } catch (err) {
      console.error("Error loading institutes:", err);
      setInstitutes([]);
    }
  }

  useEffect(() => {
    load();

    const channel = supabase
      .channel("institutes-page-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "institutes" }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "user_presence" }, load)
      .on("postgres_changes", { event: "*", schema: "public", table: "users" }, load)
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  // ── View institute — fetch full record ───────────────────────────────────────
  const handleViewInstitute = async (id: string) => {
    setActiveMenuId(null);
    setMenuCoords(null);
    setViewLoading(true);
    try {
      let { data, error } = await supabase
        .from("institutes")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (!data) {
        const result = await supabase
          .from("institutes")
          .select("*")
          .eq("code", id)
          .maybeSingle();
        data  = result.data;
        error = result.error;
      }

      if (error || !data) {
        if (error) {
          console.error("Supabase view institute error:", error);
        }
      } else {
        const rowMatch = institutes.find(i => String(i.id) === String(id) || i.code === id);
        setViewInstitute({
          ...data,
          onlineStatus: rowMatch?.status || "Inactive",
        });
      }
    } catch (err) {
      console.warn("Error fetching institute for view:", err);
    } finally {
      setViewLoading(false);
    }
  };

  // ── Delete action handling ──────────────────────────────────────────────────
  const handleDeleteClick = (id: string) => {
    setActiveMenuId(null);
    setMenuCoords(null);
    const target = institutes.find((row) => String(row.id) === String(id) || row.code === id);
    if (target) {
      setDeleteTarget({ id: String(target.id), name: target.name });
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await deleteInstituteAction(deleteTarget.id);
      if (!res.success) {
        alert(`Failed to delete institute: ${res.message}`);
      } else {
        await load();
      }
    } catch (err: any) {
      alert(`Unexpected error deleting institute: ${err.message || err}`);
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  // ── Filtering ────────────────────────────────────────────────────────────────
  const filteredInstitutes = useMemo(() => {
    return institutes.filter((row) => {
      const matchesQuery =
        !query ||
        `${row.name} ${row.code} ${row.owner} ${row.plan} ${row.status} ${row.accountStatus}`
          .toLowerCase().includes(query.toLowerCase());
      const matchesStatus = statusFilter === "All" || row.status === statusFilter || row.accountStatus === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [institutes, query, statusFilter]);

  // ── Pagination ───────────────────────────────────────────────────────────────
  const totalPages  = Math.max(1, Math.ceil(filteredInstitutes.length / itemsPerPage));
  const currentPage = Math.min(page, totalPages);
  const visibleRows = filteredInstitutes.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );
  const firstItem = filteredInstitutes.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
  const lastItem  = Math.min(currentPage * itemsPerPage, filteredInstitutes.length);

  const handlePageChange = (p: number) => {
    if (p < 1 || p > totalPages) return;
    setPage(p);
    setActiveMenuId(null);
    setMenuCoords(null);
  };

  const renderPageButtons = () => {
    const buttons: React.ReactNode[] = [];
    const maxVisible = 5;
    let start = Math.max(1, currentPage - 2);
    let end   = Math.min(totalPages, start + maxVisible - 1);
    if (end - start < maxVisible - 1) start = Math.max(1, end - maxVisible + 1);

    if (start > 1) {
      buttons.push(
        <button key={1} onClick={() => handlePageChange(1)} className="w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors">1</button>
      );
      if (start > 2) buttons.push(<span key="ell-s" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
    }
    for (let i = start; i <= end; i++) {
      buttons.push(
        <button key={i} onClick={() => handlePageChange(i)}
          className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${currentPage === i ? "bg-violet-600 text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"}`}>
          {i}
        </button>
      );
    }
    if (end < totalPages) {
      if (end < totalPages - 1) buttons.push(<span key="ell-e" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
      buttons.push(
        <button key={totalPages} onClick={() => handlePageChange(totalPages)} className="w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors">{totalPages}</button>
      );
    }
    return buttons;
  };

  // ── 3-dot menu toggle ────────────────────────────────────────────────────────
  const handleMenuToggle = (e: React.MouseEvent<HTMLButtonElement>, id: string) => {
    e.stopPropagation();
    if (activeMenuId === id) { setActiveMenuId(null); setMenuCoords(null); return; }
    const rect       = e.currentTarget.getBoundingClientRect();
    const menuW      = 156;
    const menuH      = 120;
    const spaceBelow = window.innerHeight - rect.bottom - 8;
    const top        = spaceBelow >= menuH ? rect.bottom + 4 : rect.top - menuH - 4;
    let   left       = rect.right - menuW;
    if (left < 8) left = 8;
    if (left + menuW > window.innerWidth - 8) left = window.innerWidth - menuW - 8;
    setMenuCoords({ top, left });
    setActiveMenuId(id);
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-4 p-1">

      {/* ── Page Header ──────────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-violet-50 text-violet-600 border border-violet-100/60 rounded-xl flex items-center justify-center flex-shrink-0">
            <Building2 className="w-4.5 h-4.5" />
          </div>
          <div>
            <h1 className="page-title">Institutes</h1>
            <p className="page-subtitle">Manage all institutes in your platform. Add new institutes, update details and manage status.</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button type="button" className="btn-outline" onClick={() => window.alert("Institute export prepared")}>
            <Download className="h-4 w-4" />
            Export
          </button>
          <Link href="/super-admin/institutes/add" prefetch className="btn-primary">
            <Plus className="h-4 w-4" />
            Add New Institute
          </Link>
        </div>
      </div>

      {/* ── KPI Cards ────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {KPI_DEFS.map((kpi) => {
          const Icon  = kpi.icon;
          const value = counts[kpi.key as keyof typeof counts];
          return (
            <div key={kpi.key} className={`bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:shadow-md ${kpi.hoverBorder} cursor-default`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center border flex-shrink-0 ${kpi.iconBg} ${kpi.iconText}`}>
                <Icon className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[22px] font-bold text-slate-800 block leading-tight">{value}</span>
                <span className="text-[12px] font-semibold text-slate-500 block">{kpi.title}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Filter / Search Card ──────────────────────────────────────────────── */}
      <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex items-center gap-3 shadow-sm flex-shrink-0 relative">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder="Search institutes..."
            className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
          />
        </div>

        <div className="relative" ref={filterPanelRef}>
          <button
            type="button"
            onClick={() => setShowFilterPanel(!showFilterPanel)}
            className={`h-9 px-3 border rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors ${showFilterPanel || statusFilter !== "All" ? "bg-violet-50 text-[#613AF5] border-[#613AF5]/20" : "bg-white hover:bg-slate-50 text-[#613AF5] border-slate-200"}`}
          >
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            Filter {statusFilter !== "All" ? `(${statusFilter})` : ""}
          </button>

          {showFilterPanel && (
            <div className="absolute right-0 mt-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xl w-64 z-[100] space-y-4 animate-in fade-in slide-in-from-top-2 duration-150">
              <h4 className="text-[13px] font-bold text-slate-800 border-b border-slate-100 pb-2">Filter Institutes</h4>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Status</label>
                <EduSelect
                  value={statusFilter}
                  onChange={(v) => {
                    setStatusFilter(v);
                    setPage(1);
                  }}
                  placeholder="All Statuses"
                  options={STATUS_OPTIONS}
                  className="w-full"
                />
              </div>
              <div className="flex items-center justify-end pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("All");
                    setPage(1);
                  }}
                  className="px-3 py-1 text-slate-500 hover:text-rose-600 font-semibold text-[12px] hover:underline cursor-pointer transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px] whitespace-nowrap">
          {filteredInstitutes.length} Institutes
        </div>
      </div>

      {/* ── Table Card ───────────────────────────────────────────────────────── */}
      <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                <th className="py-2.5 px-4 rounded-tl-2xl min-w-[200px]">Institute Name</th>
                <th className="py-2.5 px-4 min-w-[110px]">Institute Code</th>
                <th className="py-2.5 px-4 min-w-[120px]">Owner</th>
                <th className="py-2.5 px-4 min-w-[90px]">Plan</th>
                <th className="py-2.5 px-4 min-w-[100px]">Status</th>
                <th className="py-2.5 px-4 min-w-[80px]">Students</th>
                <th className="py-2.5 px-4 min-w-[70px]">Users</th>
                <th className="py-2.5 px-4 min-w-[110px]">Created On</th>
                <th className="py-2.5 px-4 text-center min-w-[70px] rounded-tr-2xl">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-[13px] text-slate-400 font-medium">
                    {institutes.length === 0 ? "No institutes found." : "No institutes match your search."}
                  </td>
                </tr>
              ) : (
                visibleRows.map((row) => {
                  const theme    = logoMap[row.name] || { icon: Building2, bg: "#4F46E5", color: "#ffffff" };
                  const LogoIcon = theme.icon;
                  const badgeCls = statusBadge[row.status] || "bg-slate-100 text-slate-700 border border-slate-200";
                  const rowId    = String(row.id || row.code);

                  return (
                    <tr key={rowId} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px]">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {row.logo_url ? (
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                              <img src={row.logo_url} alt={row.name} className="h-full w-full object-cover" />
                            </span>
                          ) : (
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg" style={{ background: theme.bg, color: theme.color }}>
                              <LogoIcon className="h-3.5 w-3.5" />
                            </span>
                          )}
                          <strong className="text-slate-800 text-[12px] leading-tight truncate max-w-[160px]">{row.name}</strong>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-slate-600 font-medium">{row.code}</td>
                      <td className="py-3 px-4 text-slate-600">{row.owner}</td>
                      <td className="py-3 px-4 text-slate-600">{row.plan}</td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center gap-1.5 rounded-full text-[11px] font-semibold px-2.5 py-0.5 ${badgeCls}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${row.status === "Active" ? "bg-emerald-500 animate-pulse" : "bg-red-400"}`} />
                          {row.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-500">{row.students}</td>
                      <td className="py-3 px-4 text-slate-500">{row.users}</td>
                      <td className="py-3 px-4 text-slate-500">{row.createdOn}</td>
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          aria-label={`Actions for ${row.name}`}
                          onClick={(e) => handleMenuToggle(e, rowId)}
                          className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                        >
                          <MoreVertical className="w-4 h-4" />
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
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-slate-100 bg-white flex-wrap">
          <span className="text-[11px] font-semibold text-slate-500">
            Showing {firstItem}–{lastItem} of {filteredInstitutes.length} institutes
          </span>
          <div className="flex items-center gap-1">
            <button type="button" disabled={currentPage === 1} onClick={() => handlePageChange(currentPage - 1)} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            {renderPageButtons()}
            <button type="button" disabled={currentPage === totalPages} onClick={() => handlePageChange(currentPage + 1)} className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors">
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ── 3-dot action menu portal ──────────────────────────────────────────── */}
      {mounted && activeMenuId && menuCoords && createPortal(
        <div
          style={{ position: "fixed", top: menuCoords.top, left: menuCoords.left, zIndex: 9999 }}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="w-40 bg-white border border-slate-200 rounded-xl shadow-lg py-1 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-100">
            {/* VIEW — opens modal */}
            <button
              type="button"
              onClick={() => handleViewInstitute(activeMenuId)}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[12px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              {viewLoading ? (
                <span className="w-3.5 h-3.5 border-2 border-slate-300 border-t-violet-500 rounded-full animate-spin flex-shrink-0" />
              ) : (
                <Eye className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              )}
              View Details
            </button>

            {/* EDIT — navigates to edit page */}
            <Link
              href={`/super-admin/institutes/${activeMenuId}`}
              onClick={() => { setActiveMenuId(null); setMenuCoords(null); }}
              className="flex items-center gap-2.5 px-3.5 py-2 text-[12px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Pencil className="w-3.5 h-3.5 text-slate-400" />
              Edit Institute
            </Link>

            {/* DELETE — opens delete confirmation modal */}
            <button
              type="button"
              onClick={() => handleDeleteClick(activeMenuId)}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[12px] font-semibold text-rose-600 hover:bg-rose-50 transition-colors border-t border-slate-100"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
              Delete Institute
            </button>
          </div>
        </div>,
        document.body,
      )}

      {/* ── Institute Details Modal ───────────────────────────────────────────── */}
      {mounted && viewInstitute && (
        <InstituteDetailsModal
          institute={viewInstitute}
          onClose={() => setViewInstitute(null)}
        />
      )}

      {/* ── Delete Confirmation Modal ─────────────────────────────────────────── */}
      {mounted && deleteTarget && (
        <DeleteInstituteModal
          instituteName={deleteTarget.name}
          deleting={deleting}
          onConfirm={handleConfirmDelete}
          onClose={() => !deleting && setDeleteTarget(null)}
        />
      )}
    </div>
  );
}
