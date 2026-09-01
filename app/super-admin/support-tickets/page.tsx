'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import EduSelect from '@/components/ui/EduSelect';
import {
  Search,
  Eye,
  MoreVertical,
  Plus,
  BarChart3,
  Ticket,
  CheckCircle2,
  Clock,
  XCircle,
  ChevronRight,
  ChevronLeft,
  Filter,
  Info,
  Sliders,
  X
} from 'lucide-react';

const LOCAL_STORAGE_KEY = 'educrm_support_tickets_v3';

const DEFAULT_SUPER_ADMIN_TICKETS = [
  {
    id: '#TKT-842',
    subject: 'Unable to download Course Certificate PDF',
    desc: 'When I click download certificate for Data Science, it shows a network timeout. Please assist.',
    requester: 'Ramesh Sharma',
    institute: 'Main Campus',
    category: 'Certificates',
    priority: 'High',
    status: 'Open',
    updatedDate: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    updatedTime: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    avatar: 'RS'
  },
  {
    id: '#TKT-841',
    subject: 'Fee Installment Receipt Verification',
    desc: 'Paid first installment via UPI. Requesting official receipt update on portal.',
    requester: 'Ramesh Sharma',
    institute: 'Main Campus',
    category: 'Payments',
    priority: 'Medium',
    status: 'In Progress',
    updatedDate: new Date(Date.now() - 86400000).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    updatedTime: '02:15 PM',
    avatar: 'RS'
  },
  {
    id: '#TKT-840',
    subject: 'Assessment Link Access Issue',
    desc: 'Assessment quiz module 3 was locked past due date. Need extension.',
    requester: 'Anjali Verma',
    institute: 'North Branch',
    category: 'Exams & Results',
    priority: 'Low',
    status: 'Resolved',
    updatedDate: new Date(Date.now() - 86400000 * 3).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    updatedTime: '11:00 AM',
    avatar: 'AV'
  },
  {
    id: '#TKT-839',
    subject: 'Update Registered Contact Phone Number',
    desc: 'Need to change phone number to +91 9876543210 for SMS notifications.',
    requester: 'Rahul Das',
    institute: 'Main Campus',
    category: 'Profile',
    priority: 'Low',
    status: 'Closed',
    updatedDate: new Date(Date.now() - 86400000 * 6).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    updatedTime: '05:30 PM',
    avatar: 'RD'
  }
];

// Ticket detail modal
function TicketDetailModal({ ticket, onClose }: { ticket: any; onClose: () => void }) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!ticket) return null;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-150 text-left">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-[#613AF5] border border-violet-100 font-bold">
              <Ticket className="h-4.5 w-4.5" />
            </span>
            <div>
              <h3 className="text-[15px] font-extrabold text-slate-800">{ticket.id}</h3>
              <p className="text-[11px] text-slate-400 font-semibold">{ticket.category}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-[13px] font-semibold">
          <div className="flex flex-col gap-1 border-b border-slate-100 pb-2">
            <span className="text-slate-400">Subject</span>
            <span className="text-slate-800 font-bold text-[14px]">{ticket.subject}</span>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-400">Requester</span>
            <span className="text-slate-800 font-bold">{ticket.requester} ({ticket.institute})</span>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-400">Priority</span>
            <span className="text-slate-800 font-bold">{ticket.priority}</span>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-400">Status</span>
            <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${
              ticket.status === 'Open' || ticket.status === 'Resolved' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
              ticket.status === 'In Progress' ? 'bg-blue-50 text-blue-700 border-blue-200' :
              'bg-slate-100 text-slate-600 border-slate-200'
            }`}>
              {ticket.status}
            </span>
          </div>
          <div className="flex flex-col gap-1 border-b border-slate-100 pb-2">
            <span className="text-slate-400">Description</span>
            <span className="text-slate-800 font-normal">{ticket.desc}</span>
          </div>
        </div>

        <div className="flex justify-end pt-4 mt-4 border-t border-slate-100">
          <button
            onClick={onClose}
            className="h-9 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[12px] font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN SUPPORT TICKETS PAGE COMPONENT ───────────────────────────────────────
export default function SupportTicketsPage() {
  const router = useRouter();
  const [tickets, setTickets] = useState<any[]>([]);
  const [stats, setStats] = useState({
    total: "0",
    open: "0",
    inProgress: "0",
    resolved: "0",
    closed: "0"
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  
  const [tempStatusFilter, setTempStatusFilter] = useState('all');
  const [tempPriorityFilter, setTempPriorityFilter] = useState('all');
  const [tempCategoryFilter, setTempCategoryFilter] = useState('all');
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);

  // Selected ticket modal & 3-dot action menu
  const [selectedTicketModal, setSelectedTicketModal] = useState<any | null>(null);
  const [activeMenuTicketId, setActiveMenuTicketId] = useState<string | null>(null);
  const [menuCoords, setMenuCoords] = useState<{ top: number; left: number } | null>(null);
  const [mounted, setMounted] = useState(false);

  const loadLocalTickets = () => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item: any) => {
            const req = item.requester_name || item.requester || 'Ramesh Sharma';
            const initials = req.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() || 'RS';
            return {
              id: item.ticket_number || item.id || '#TKT-000',
              subject: item.subject || 'No Subject',
              desc: item.description || item.desc || '',
              requester: req,
              institute: item.institute_name || item.institute || 'Main Campus',
              category: item.category || 'Support',
              priority: item.priority || 'Medium',
              status: item.status || 'Open',
              updatedDate: item.lastUpdated || new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
              updatedTime: item.lastUpdatedTime || new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
              avatar: initials
            };
          });
        }
      }
    } catch (e) {
      console.warn('LocalStorage read error:', e);
    }
    return DEFAULT_SUPER_ADMIN_TICKETS;
  };

  const calculateAndSetStats = (ticketArray: any[]) => {
    const total = ticketArray.length;
    const open = ticketArray.filter(t => (t.status || '').toLowerCase() === 'open').length;
    const inProgress = ticketArray.filter(t => {
      const st = (t.status || '').toLowerCase().replace(' ', '');
      return st === 'inprogress' || st === 'in_progress';
    }).length;
    const resolved = ticketArray.filter(t => (t.status || '').toLowerCase() === 'resolved').length;
    const closed = ticketArray.filter(t => (t.status || '').toLowerCase() === 'closed').length;

    setStats({
      total: total.toString(),
      open: open.toString(),
      inProgress: inProgress.toString(),
      resolved: resolved.toString(),
      closed: closed.toString()
    });
  };

  useEffect(() => {
    setMounted(true);
    const handleScrollOrResize = () => {
      setActiveMenuTicketId(null);
      setMenuCoords(null);
    };
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, []);

  useEffect(() => {
    async function loadTickets() {
      const localTickets = loadLocalTickets();
      setTickets(localTickets);
      calculateAndSetStats(localTickets);

      try {
        const { data, error } = await supabase
          .from("support_tickets")
          .select("*")
          .order("created_at", { ascending: false });

        if (!error && data && data.length > 0) {
          const dbFormatted = data.map((item: any) => {
            const dateObj = new Date(item.created_at || item.updated_at || Date.now());
            const dateStr = dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
            const timeStr = dateObj.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

            const requesterName = item.requester_name || item.requester || "Ramesh Sharma";
            const avatarInitials = requesterName.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() || "RS";

            return {
              id: item.ticket_number || `#TK-${item.id}`,
              subject: item.subject || "No Subject",
              desc: item.description || "",
              requester: requesterName,
              institute: item.institute_name || item.institute || "Main Campus",
              category: item.category || "Technical Issue",
              priority: item.priority || "Medium",
              status: item.status || "Open",
              updatedDate: dateStr,
              updatedTime: timeStr,
              avatar: avatarInitials
            };
          });

          const mergedMap = new Map<string, any>();
          localTickets.forEach(t => mergedMap.set(t.id, t));
          dbFormatted.forEach(t => mergedMap.set(t.id, t));
          const mergedList = Array.from(mergedMap.values());

          setTickets(mergedList);
          calculateAndSetStats(mergedList);
        }
      } catch (err) {
        console.warn("Error loading support tickets from Supabase:", err);
      }
    }

    loadTickets();

    try {
      const channel = supabase
        .channel("support-tickets-page-realtime")
        .on("postgres_changes", { event: "*", schema: "public", table: "support_tickets" }, () => {
          loadTickets();
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } catch (e) {
      // Optional realtime subscription
    }
  }, []);

  const getAvatarColors = (initials: string) => {
    switch (initials) {
      case 'RJ': case 'MS': return { bg: 'rgba(99, 102, 241, 0.1)', text: '#6366f1' };
      case 'PP': case 'NK': case 'DK': case 'SS': return { bg: 'rgba(59, 130, 246, 0.1)', text: '#3b82f6' };
      case 'AS': case 'PS': return { bg: 'rgba(16, 185, 129, 0.1)', text: '#10b981' };
      default: return { bg: 'rgba(148, 163, 184, 0.12)', text: '#475569' };
    }
  };

  const getPriorityDotColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-rose-500';
      case 'Medium': return 'bg-amber-500';
      case 'Low': return 'bg-emerald-500';
      default: return 'bg-slate-400';
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Open':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'In Progress':
        return 'bg-blue-50 text-blue-700 border border-blue-200';
      case 'Resolved':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'Closed':
        return 'bg-slate-100 text-slate-600 border border-slate-200';
      default:
        return 'bg-slate-50 text-slate-500 border border-slate-200';
    }
  };

  // Filtered tickets calculation
  const filteredTickets = useMemo(() => {
    return tickets.filter(ticket => {
      const matchSearch = 
        ticket.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.requester.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.category.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchStatus = 
        statusFilter === 'all' || 
        ticket.status.toLowerCase().replace(' ', '') === statusFilter.toLowerCase();
      
      const matchPriority = 
        priorityFilter === 'all' || 
        ticket.priority.toLowerCase() === priorityFilter.toLowerCase();
      
      const matchCategory = 
        categoryFilter === 'all' || 
        ticket.category.toLowerCase().includes(categoryFilter.toLowerCase());

      return matchSearch && matchStatus && matchPriority && matchCategory;
    });
  }, [tickets, searchTerm, statusFilter, priorityFilter, categoryFilter]);

  // Reset page on filter change
  useEffect(() => {
    setPage(1);
  }, [searchTerm, statusFilter, priorityFilter, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTickets.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visibleTickets = filteredTickets.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleMenuToggle = (e: React.MouseEvent<HTMLButtonElement>, ticketId: string) => {
    e.stopPropagation();
    if (activeMenuTicketId === ticketId) {
      setActiveMenuTicketId(null);
      setMenuCoords(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const popoverWidth = 144;
      const popoverHeight = 88;
      const left = Math.min(rect.right - popoverWidth, window.innerWidth - popoverWidth - 12);
      const top = rect.bottom + popoverHeight > window.innerHeight
        ? rect.top - popoverHeight - 4
        : rect.bottom + 4;
      setMenuCoords({ top, left });
      setActiveMenuTicketId(ticketId);
    }
  };

  const renderPaginationLinks = () => {
    const links: React.ReactNode[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        links.push(
          <button
            key={i}
            type="button"
            onClick={() => setPage(i)}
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
            type="button"
            onClick={() => setPage(i)}
            className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${
              currentPage === i ? "bg-violet-600 text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            {i}
          </button>
        );
      }
      if (currentPage > 3 && currentPage < totalPages) {
        links.push(<span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
        links.push(
          <button
            key={currentPage}
            type="button"
            onClick={() => setPage(currentPage)}
            className="w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center bg-violet-600 text-white shadow-md shadow-violet-100 cursor-pointer"
          >
            {currentPage}
          </button>
        );
      } else {
        links.push(<span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
      }
      links.push(
        <button
          key={totalPages}
          type="button"
          onClick={() => setPage(totalPages)}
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
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans min-h-screen">
      {/* Ticket detail modal */}
      {selectedTicketModal && (
        <TicketDetailModal
          ticket={selectedTicketModal}
          onClose={() => setSelectedTicketModal(null)}
        />
      )}

      <div className="flex-grow p-4 md:p-6 flex flex-col space-y-4 w-full max-w-7xl mx-auto">
        
        {/* ── 1. Page Header (No background card) ───────────────────────── */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-1 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/super-admin/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
                  Dashboard
                </Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">Support Tickets</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Support Tickets
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Manage and resolve customer support requests.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0 self-end md:self-center">
            <button
              type="button"
              onClick={() => window.alert("Support reports generated")}
              className="h-9 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <BarChart3 className="w-3.5 h-3.5 text-slate-500" />
              View Reports
            </button>
            <Link
              href="/super-admin/support-tickets/new"
              className="h-9 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[12px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              New Ticket
            </Link>
          </div>
        </div>

        {/* ── 2. KPI Cards ───────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 flex-shrink-0">
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/60 flex-shrink-0">
              <Ticket className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{stats.total}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Tickets</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
              <CheckCircle2 className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{stats.open}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Open Tickets</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-amber-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100/60 flex-shrink-0">
              <Clock className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{stats.inProgress}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">In Progress</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
              <CheckCircle2 className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{stats.resolved}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Resolved</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-rose-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100/60 flex-shrink-0">
              <XCircle className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{stats.closed}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Closed</span>
            </div>
          </div>
        </div>

        {/* ── 3. Search & Filter Bar ─────────────────────────────────────── */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search tickets by ID, subject or requester..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors font-medium"
            />
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (!showFilterPanel) {
                    setTempStatusFilter(statusFilter);
                    setTempPriorityFilter(priorityFilter);
                    setTempCategoryFilter(categoryFilter);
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

              {/* Filter Popover Dropdown */}
              {showFilterPanel && (
                <div className="absolute right-0 mt-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xl w-72 z-[100] space-y-4 animate-in fade-in slide-in-from-top-2 duration-150 text-left">
                  <h4 className="text-[13px] font-bold text-slate-800 border-b border-slate-100 pb-2">
                    Filter Support Tickets
                  </h4>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Status
                    </label>
                    <EduSelect
                      value={tempStatusFilter}
                      onChange={(val) => setTempStatusFilter(val)}
                      placeholder="All Statuses"
                      options={[
                        { value: "all", label: "All Statuses" },
                        { value: "open", label: "Open" },
                        { value: "inprogress", label: "In Progress" },
                        { value: "resolved", label: "Resolved" },
                        { value: "closed", label: "Closed" },
                      ]}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Priority
                    </label>
                    <EduSelect
                      value={tempPriorityFilter}
                      onChange={(val) => setTempPriorityFilter(val)}
                      placeholder="All Priorities"
                      options={[
                        { value: "all", label: "All Priorities" },
                        { value: "high", label: "High" },
                        { value: "medium", label: "Medium" },
                        { value: "low", label: "Low" },
                      ]}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Category
                    </label>
                    <EduSelect
                      value={tempCategoryFilter}
                      onChange={(val) => setTempCategoryFilter(val)}
                      placeholder="All Categories"
                      options={[
                        { value: "all", label: "All Categories" },
                        { value: "Certificates", label: "Certificates" },
                        { value: "Payments", label: "Payments" },
                        { value: "Exams", label: "Exams & Results" },
                        { value: "Profile", label: "Profile" },
                      ]}
                      className="w-full"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTempStatusFilter("all");
                        setTempPriorityFilter("all");
                        setTempCategoryFilter("all");
                        setStatusFilter("all");
                        setPriorityFilter("all");
                        setCategoryFilter("all");
                        setShowFilterPanel(false);
                      }}
                      className="px-3 py-2 text-slate-500 hover:text-rose-600 font-semibold text-[12px] hover:underline cursor-pointer"
                    >
                      Clear Filters
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFilter(tempStatusFilter);
                        setPriorityFilter(tempPriorityFilter);
                        setCategoryFilter(tempCategoryFilter);
                        setShowFilterPanel(false);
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
              {filteredTickets.length} Tickets
            </div>
          </div>
        </div>

        {/* ── 4. Tickets Table Card (Checkboxes completely removed) ─────── */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                  <th className="py-2.5 px-4 rounded-tl-2xl min-w-[110px]">Ticket ID</th>
                  <th className="py-2.5 px-4 min-w-[260px]">Subject</th>
                  <th className="py-2.5 px-4 min-w-[180px]">Requester</th>
                  <th className="py-2.5 px-4 min-w-[130px]">Category</th>
                  <th className="py-2.5 px-4 min-w-[110px]">Priority</th>
                  <th className="py-2.5 px-4 min-w-[110px]">Status</th>
                  <th className="py-2.5 px-4 min-w-[130px]">Updated</th>
                  <th className="py-2.5 px-4 text-center min-w-[60px] rounded-tr-2xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleTickets.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                      No support tickets match your search.
                    </td>
                  </tr>
                ) : (
                  visibleTickets.map((ticket) => {
                    const avatarColors = getAvatarColors(ticket.avatar);
                    return (
                      <tr key={ticket.id} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px]">
                        {/* Ticket ID */}
                        <td className="py-3 px-4 font-bold text-[#613AF5] whitespace-nowrap">
                          {ticket.id}
                        </td>

                        {/* Subject & Description */}
                        <td className="py-3 px-4">
                          <strong className="text-slate-800 text-[12px] leading-tight block truncate max-w-[280px]">
                            {ticket.subject}
                          </strong>
                          <span className="text-[10px] text-slate-400 mt-0.5 block truncate max-w-[320px] font-medium">
                            {ticket.desc}
                          </span>
                        </td>

                        {/* Requester */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <div
                              className="h-7 w-7 rounded-full flex items-center justify-center text-[9px] font-extrabold shrink-0"
                              style={{ backgroundColor: avatarColors.bg, color: avatarColors.text }}
                            >
                              {ticket.avatar}
                            </div>
                            <div className="min-w-0 flex flex-col">
                              <strong className="text-slate-800 text-[12px] leading-tight truncate">
                                {ticket.requester}
                              </strong>
                              <span className="text-[10px] text-slate-400 leading-tight font-medium truncate">
                                {ticket.institute}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Category */}
                        <td className="py-3 px-4">
                          <span className="inline-block bg-slate-100 border border-slate-200 rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                            {ticket.category}
                          </span>
                        </td>

                        {/* Priority */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5 text-[12px] font-bold text-slate-700">
                            <span className={`h-2 w-2 rounded-full shrink-0 ${getPriorityDotColor(ticket.priority)}`} />
                            {ticket.priority}
                          </div>
                        </td>

                        {/* Status */}
                        <td className="py-3 px-4">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusBadgeClass(ticket.status)}`}>
                            {ticket.status}
                          </span>
                        </td>

                        {/* Updated Date */}
                        <td className="py-3 px-4 whitespace-nowrap">
                          <strong className="text-slate-700 text-[12px] leading-tight block font-semibold">
                            {ticket.updatedDate}
                          </strong>
                          <span className="text-[10px] text-slate-400 leading-none mt-0.5 block font-medium">
                            {ticket.updatedTime}
                          </span>
                        </td>

                        {/* Actions — 3-dot dropdown menu trigger */}
                        <td className="py-3 px-4 text-center">
                          <button
                            type="button"
                            aria-label={`Actions for ticket ${ticket.id}`}
                            onClick={(e) => handleMenuToggle(e, ticket.id)}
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

          {/* ── 5. Pagination Footer ────────────────────────────────────────── */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0 flex-wrap gap-2">
            <span className="text-[12px] font-semibold text-slate-500">
              Showing {filteredTickets.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} to{" "}
              {Math.min(currentPage * pageSize, filteredTickets.length)} of {filteredTickets.length} tickets
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPage(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-1.5 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
              >
                <ChevronLeft className="w-4 h-4 text-slate-600" />
              </button>
              <div className="flex items-center gap-1">{renderPaginationLinks()}</div>
              <button
                type="button"
                onClick={() => setPage(currentPage + 1)}
                disabled={currentPage === totalPages || totalPages === 0}
                className="p-1.5 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
              >
                <ChevronRight className="w-4 h-4 text-slate-600" />
              </button>
              <div className="w-24 ml-1">
                <EduSelect
                  value={String(pageSize)}
                  onChange={(val) => {
                    setPageSize(Number(val));
                    setPage(1);
                  }}
                  options={[
                    { value: "10", label: "10 / page" },
                    { value: "20", label: "20 / page" },
                    { value: "50", label: "50 / page" }
                  ]}
                  size="sm"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── 3-dot action menu portal ────────────────────────────────────────── */}
      {mounted && activeMenuTicketId && menuCoords && createPortal(
        <div
          style={{ position: "fixed", top: menuCoords.top, left: menuCoords.left, zIndex: 9999 }}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="w-36 bg-white border border-slate-200 rounded-xl shadow-lg py-1 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-100 text-left">
            <button
              type="button"
              onClick={() => {
                const tkt = tickets.find(t => t.id === activeMenuTicketId);
                setSelectedTicketModal(tkt);
                setActiveMenuTicketId(null);
                setMenuCoords(null);
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[12px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              View Ticket
            </button>
            <button
              type="button"
              onClick={() => {
                window.alert(`Managing ticket: ${activeMenuTicketId}`);
                setActiveMenuTicketId(null);
                setMenuCoords(null);
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[12px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Sliders className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              Open / Manage
            </button>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
