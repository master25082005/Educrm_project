'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Search,
  Eye,
  MoreVertical,
  Plus,
  BarChart3,
  Calendar,
  RotateCcw,
  Ticket,
  CheckCircle2,
  Clock,
  XCircle,
  ChevronDown,
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight,
  Info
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
  const [channelFilter, setChannelFilter] = useState('all');
  const [selectedTickets, setSelectedTickets] = useState<string[]>([]);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);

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

  const handleReset = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setCategoryFilter('all');
    setChannelFilter('all');
    setSelectedTickets([]);
  };

  const getAvatarColors = (initials: string) => {
    switch (initials) {
      case 'RJ': case 'MS': return { bg: 'rgba(99, 102, 241, 0.08)', text: '#6366f1' }; // Indigo
      case 'PP': case 'NK': case 'DK': case 'SS': return { bg: 'rgba(59, 130, 246, 0.08)', text: '#3b82f6' }; // Blue
      case 'AS': case 'PS': return { bg: 'rgba(16, 185, 129, 0.08)', text: '#10b981' }; // Emerald
      default: return { bg: 'rgba(148, 163, 184, 0.08)', text: '#64748b' }; // Slate
    }
  };

  const getPriorityDotColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'bg-red-500';
      case 'Medium': return 'bg-amber-500';
      case 'Low': return 'bg-emerald-500';
      default: return 'bg-slate-500';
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
  // Filtered tickets calculation
  const filteredTickets = useMemo(() => {
    return tickets.filter(ticket => {
      const matchSearch = 
        ticket.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ticket.requester.toLowerCase().includes(searchTerm.toLowerCase());
      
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

  const totalPages = Math.max(1, Math.ceil(filteredTickets.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visibleTickets = filteredTickets.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const totalMockCount = 48; // Total mock count matching footer label
  const startRecord = 1;
  const endRecord = 8;

  return (
    <div className="h-screen w-full bg-gray-50 flex flex-col overflow-hidden text-gray-700">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-5 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 border border-violet-100 shrink-0">
            <Ticket className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[18px] font-bold text-gray-900 leading-tight">Support Tickets</h1>
            <p className="text-xs text-gray-500 leading-none mt-1">Manage and resolve customer support requests.</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            className="inline-flex items-center justify-center gap-1.5 h-9 rounded-lg border border-gray-200 bg-white px-4 text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition shadow-xs cursor-pointer"
          >
            <BarChart3 className="h-4 w-4 text-gray-500" />
            View Reports
          </button>
          <Link
            href="/super-admin/support-tickets/new"
            className="inline-flex items-center justify-center gap-1.5 h-9 rounded-lg bg-violet-600 px-4 text-xs font-semibold text-white hover:bg-violet-700 transition shadow-xs cursor-pointer"
          >
            <Plus className="h-4 w-4 text-white" />
            New Ticket
          </Link>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="px-5 pt-3 shrink-0">
        <section className="grid gap-4 grid-cols-5">
          {/* Card 1: Total Tickets */}
          <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white p-3 shadow-sm hover:border-violet-300 hover:shadow-[0_10px_20px_-5px_rgba(124,58,237,0.2)] transition-all duration-200 ease-in-out h-[82px]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-violet-50 text-violet-600 border-violet-100">
              <Ticket className="h-4.5 w-4.5" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block leading-none">Total Tickets</p>
              <p className="text-base font-bold text-slate-800 leading-tight block mt-1">{stats.total}</p>
              <p className="text-[10px] font-medium text-slate-400 leading-none mt-1 block truncate">All time</p>
            </div>
          </div>

          {/* Card 2: Open Tickets */}
          <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white p-3 shadow-sm hover:border-emerald-300 hover:shadow-[0_10px_20px_-5px_rgba(16,185,129,0.2)] transition-all duration-200 ease-in-out h-[82px]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-emerald-50 text-emerald-600 border-emerald-100">
              <CheckCircle2 className="h-4.5 w-4.5" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block leading-none">Open Tickets</p>
              <p className="text-base font-bold text-slate-800 leading-tight block mt-1">{stats.open}</p>
              <p className="text-[10px] font-medium text-slate-400 leading-none mt-1 block truncate">Need attention</p>
            </div>
          </div>

          {/* Card 3: In Progress */}
          <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white p-3 shadow-sm hover:border-amber-300 hover:shadow-[0_10px_20px_-5px_rgba(245,158,11,0.2)] transition-all duration-200 ease-in-out h-[82px]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-amber-50 text-amber-600 border-amber-100">
              <Clock className="h-4.5 w-4.5" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block leading-none">In Progress</p>
              <p className="text-base font-bold text-slate-800 leading-tight block mt-1">{stats.inProgress}</p>
              <p className="text-[10px] font-medium text-slate-400 leading-none mt-1 block truncate">Being worked on</p>
            </div>
          </div>

          {/* Card 4: Resolved */}
          <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white p-3 shadow-sm hover:border-violet-300 hover:shadow-[0_10px_20px_-5px_rgba(124,58,237,0.2)] transition-all duration-200 ease-in-out h-[82px]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-violet-50 text-violet-600 border-violet-100">
              <CheckCircle2 className="h-4.5 w-4.5" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block leading-none">Resolved</p>
              <p className="text-base font-bold text-slate-800 leading-tight block mt-1">{stats.resolved}</p>
              <p className="text-[10px] font-medium text-slate-400 leading-none mt-1 block truncate">This month</p>
            </div>
          </div>

          {/* Card 5: Closed */}
          <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white p-3 shadow-sm hover:border-rose-300 hover:shadow-[0_10px_20px_-5px_rgba(244,63,94,0.2)] transition-all duration-200 ease-in-out h-[82px]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-rose-50 text-rose-500 border-rose-100">
              <XCircle className="h-4.5 w-4.5" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block leading-none">Closed</p>
              <p className="text-base font-bold text-slate-800 leading-tight block mt-1">{stats.closed}</p>
              <p className="text-[10px] font-medium text-slate-400 leading-none mt-1 block truncate">This month</p>
            </div>
          </div>
        </section>
      </div>

      {/* Filters bar */}
      <div className="px-5 pt-3 shrink-0">
        <section className="rounded-lg border border-gray-200 bg-white p-2 shadow-xs flex items-center justify-between gap-2 flex-wrap h-12">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search tickets by ID, subject or requester..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded bg-white py-1.5 pl-8 pr-3 text-[11px] text-gray-700 placeholder-gray-400 border border-gray-200 outline-none transition focus:border-violet-400 h-8"
            />
          </div>
        </section>
      </div>

      {/* Table Container */}
      <div className="flex-1 px-5 py-2 overflow-hidden flex flex-col">
        <div className="flex-1 border border-gray-200 rounded-lg bg-white overflow-hidden flex flex-col shadow-xs">
          <div className="max-h-[520px] overflow-y-auto overflow-x-hidden">
            <table className="w-full text-[11px] text-gray-600 border-collapse">
              <thead className="sticky top-0 bg-white z-10 border-b border-gray-200">
                <tr className="text-gray-400 font-bold uppercase tracking-wider text-[9px] h-9">
                  <th style={{ width: "3%" }} className="py-2.5 px-3 text-center border-b border-gray-200">
                    <input
                      type="checkbox"
                      className="h-3.5 w-3.5 rounded border-gray-300 text-violet-600 focus:ring-violet-500 cursor-pointer"
                      checked={selectedTickets.length === filteredTickets.length && filteredTickets.length > 0}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedTickets(filteredTickets.map(t => t.id));
                        } else {
                          setSelectedTickets([]);
                        }
                      }}
                    />
                  </th>
                  <th style={{ width: "10%" }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200">Ticket ID</th>
                  <th style={{ width: "28%" }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200">Subject</th>
                  <th style={{ width: "18%" }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200">Requester</th>
                  <th style={{ width: "12%" }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200">Category</th>
                  <th style={{ width: "10%" }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200">Priority</th>
                  <th style={{ width: "8%" }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200">Status</th>
                  <th style={{ width: "13%" }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200">Updated</th>
                  <th style={{ width: "8%" }} className="py-2.5 px-3 text-center font-bold border-b border-gray-200">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleTickets.map((ticket, index) => {
                  const avatarColors = getAvatarColors(ticket.avatar);
                  return (
                    <tr key={ticket.id} className={`${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'} hover:bg-slate-50 transition-colors h-12`}>
                      {/* Checkbox */}
                      <td className="py-2 px-3 text-center border-b border-gray-100">
                        <input
                          type="checkbox"
                          checked={selectedTickets.includes(ticket.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedTickets([...selectedTickets, ticket.id]);
                            } else {
                              setSelectedTickets(selectedTickets.filter(id => id !== ticket.id));
                            }
                          }}
                          className="h-3.5 w-3.5 rounded border-gray-300 text-violet-600 focus:ring-violet-500 cursor-pointer"
                        />
                      </td>

                      {/* Ticket ID */}
                      <td className="py-2 px-3 font-bold text-blue-600 border-b border-gray-100 whitespace-nowrap">
                        {ticket.id}
                      </td>

                      {/* Subject & Description */}
                      <td className="py-2 px-3 border-b border-gray-100">
                        <div className="text-[11px] font-bold text-gray-900 leading-snug">{ticket.subject}</div>
                        <div className="text-[10px] text-gray-400 mt-0.5 max-w-[320px] truncate leading-normal">{ticket.desc}</div>
                      </td>

                      {/* Requester name, avatar & institute */}
                      <td className="py-2 px-3 border-b border-gray-100">
                        <div className="flex items-center gap-2">
                          <div
                            className="h-7 w-7 rounded-full flex items-center justify-center text-[9px] font-extrabold shrink-0"
                            style={{ backgroundColor: avatarColors.bg, color: avatarColors.text }}
                          >
                            {ticket.avatar}
                          </div>
                          <div className="min-w-0 text-left">
                            <div className="text-[11px] font-bold text-gray-900 leading-tight">{ticket.requester}</div>
                            <div className="text-[9px] text-gray-400 truncate leading-none mt-0.5">{ticket.institute}</div>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-2 px-3 border-b border-gray-100">
                        <span className="inline-block bg-slate-50 border border-slate-100 rounded px-1.5 py-0.5 text-[9px] font-bold text-slate-500 leading-none">
                          {ticket.category}
                        </span>
                      </td>

                      {/* Priority dot & label */}
                      <td className="py-2 px-3 border-b border-gray-100">
                        <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-slate-600">
                          <span className={`h-1.5 w-1.5 rounded-full ${getPriorityDotColor(ticket.priority)}`} />
                          {ticket.priority}
                        </div>
                      </td>

                      {/* Status badge */}
                      <td className="py-2 px-3 border-b border-gray-100">
                        <span className={`inline-flex rounded px-2 py-0.5 text-[9px] font-bold leading-none ${getStatusBadgeClass(ticket.status)}`}>
                          {ticket.status}
                        </span>
                      </td>

                      {/* Updated Date & Time */}
                      <td className="py-2 px-3 border-b border-gray-100 whitespace-nowrap">
                        <div className="text-[10px] font-semibold text-slate-600 leading-tight">
                          {ticket.updatedDate}
                        </div>
                        <div className="text-[9px] text-slate-400 leading-none mt-0.5">
                          {ticket.updatedTime}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-2 px-3 border-b border-gray-100 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button className="h-6 w-6 inline-flex items-center justify-center rounded border border-gray-200 bg-white text-gray-400 hover:border-violet-300 hover:text-violet-600 hover:bg-violet-50 transition cursor-pointer">
                            <Eye className="h-3 w-3" />
                          </button>
                          <button className="h-6 w-6 inline-flex items-center justify-center rounded border border-gray-200 bg-white text-gray-400 hover:border-violet-300 hover:text-violet-600 hover:bg-violet-50 transition cursor-pointer">
                            <MoreVertical className="h-3 w-3" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="bg-white border-t border-gray-200 px-4 py-2 flex items-center justify-between shrink-0 h-11">
            <div className="text-[11px] text-gray-400 font-medium">
              Showing {visibleTickets.length > 0 ? (currentPage - 1) * pageSize + 1 : 0} to {Math.min(currentPage * pageSize, filteredTickets.length)} of {filteredTickets.length} tickets
            </div>

            <div className="flex items-center gap-1.5">
              <button
                disabled={currentPage === 1}
                onClick={() => setPage(1)}
                className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 bg-white text-gray-400 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-bold hover:bg-violet-50 hover:text-violet-600"
              >
                «
              </button>
              <button
                disabled={currentPage === 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 bg-white text-gray-400 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-bold hover:bg-violet-50 hover:text-violet-600"
              >
                ‹
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum => (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={`flex h-6 w-6 items-center justify-center rounded text-[11px] font-bold transition cursor-pointer ${
                    pageNum === currentPage
                      ? 'bg-violet-600 text-white shadow-xs'
                      : 'border border-gray-200 bg-white text-gray-500 hover:bg-violet-50 hover:text-violet-600'
                  }`}
                >
                  {pageNum}
                </button>
              ))}

              <button
                disabled={currentPage === totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 bg-white text-gray-400 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-bold hover:bg-violet-50 hover:text-violet-600"
              >
                ›
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setPage(totalPages)}
                className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 bg-white text-gray-400 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-bold hover:bg-violet-50 hover:text-violet-600"
              >
                »
              </button>

              {/* Page Size Selector */}
              <div className="relative ml-1">
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="appearance-none rounded border border-gray-200 bg-white pl-2 pr-6 py-0.5 text-[10px] font-semibold text-gray-600 hover:bg-gray-50 hover:text-violet-600 transition cursor-pointer outline-none h-6"
                >
                  <option value={10}>10 / page</option>
                  <option value={20}>20 / page</option>
                  <option value={50}>50 / page</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Info Footer Bar */}
      <div className="flex items-center gap-2 rounded-lg bg-blue-50/70 border border-blue-100 px-3.5 py-1.5 text-[11px] text-blue-700 shrink-0 mx-5 mb-3 text-left">
        <Info className="h-4 w-4 text-blue-600 shrink-0" />
        <span>Need help? Create a new ticket and our support team will get back to you as soon as possible.</span>
      </div>
    </div>
  );
}
