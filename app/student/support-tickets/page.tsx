"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { fetchStudentSupportTickets, createSupportTicket, updateTicketStatus as updateTicketStatusAction } from '../actions';
import { Loader2 } from 'lucide-react';
import {
  MessageCircle,
  Plus,
  Search,
  ChevronRight,
  Clock,
  Home,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Eye
} from 'lucide-react';

interface SupportTicket {
  id: string;
  ticket_number?: string;
  subject: string;
  description: string;
  category: 'Study Materials' | 'Payments' | 'Certificates' | 'Exams & Results' | 'Account & Access' | 'Fee Invoices' | 'Courses' | 'Profile' | 'Scholarships';
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  lastUpdated: string;
  lastUpdatedTime: string;
  student_id?: string;
  requester_name?: string;
  institute_name?: string;
}

const LOCAL_STORAGE_KEY = 'educrm_support_tickets_v3';

const DEFAULT_TICKETS: SupportTicket[] = [
  {
    id: '#TKT-842',
    ticket_number: '#TKT-842',
    subject: 'Unable to download Course Certificate PDF',
    description: 'When I click download certificate for Data Science, it shows a network timeout. Please assist.',
    category: 'Certificates',
    priority: 'High',
    status: 'Open',
    lastUpdated: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
    lastUpdatedTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    requester_name: 'Student',
    institute_name: 'Main Campus'
  },
  {
    id: '#TKT-841',
    ticket_number: '#TKT-841',
    subject: 'Fee Installment Receipt Verification',
    description: 'Paid first installment via UPI. Requesting official receipt update on portal.',
    category: 'Payments',
    priority: 'Medium',
    status: 'In Progress',
    lastUpdated: new Date(Date.now() - 86400000).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
    lastUpdatedTime: '02:15 PM',
    requester_name: 'Student',
    institute_name: 'Main Campus'
  },
  {
    id: '#TKT-840',
    ticket_number: '#TKT-840',
    subject: 'Assessment Quiz Link Access',
    description: 'Assessment quiz module 3 was locked. Requesting unlock for retake.',
    category: 'Exams & Results',
    priority: 'Low',
    status: 'Resolved',
    lastUpdated: new Date(Date.now() - 86400000 * 3).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
    lastUpdatedTime: '11:00 AM',
    requester_name: 'Student',
    institute_name: 'Main Campus'
  }
];

export default function SupportTicketsPage() {
  const [activeTab, setActiveTab] = useState<'All' | 'Open' | 'In Progress' | 'Resolved' | 'Closed'>('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Selected ticket for modal popup
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);

  // New ticket state
  const [isNewTicketOpen, setIsNewTicketOpen] = useState(false);
  const [newSubject, setNewSubject] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCategory, setNewCategory] = useState<SupportTicket['category']>('Study Materials');
  const [newPriority, setNewPriority] = useState<SupportTicket['priority']>('Low');

  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedTicket(null);
        setIsNewTicketOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const saveToLocalStorage = (ticketList: SupportTicket[]) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(ticketList));
    } catch (e) {
      console.warn('LocalStorage save error:', e);
    }
  };

  const loadFromLocalStorage = (): SupportTicket[] => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('LocalStorage load error:', e);
    }
    return DEFAULT_TICKETS;
  };

  const fetchTickets = async () => {
    setLoading(true);
    const localList = loadFromLocalStorage();
    setTickets(localList);

    try {
      const { tickets: data, error } = await fetchStudentSupportTickets();

      if (!error && data && data.length > 0) {
        const mapped: SupportTicket[] = data.map((t: any) => ({
          id: t.ticket_number || `#TKT-${t.id}`,
          ticket_number: t.ticket_number || `#TKT-${t.id}`,
          subject: t.subject || 'Support Ticket',
          description: t.description || '',
          category: t.category || 'Study Materials',
          priority: t.priority || 'Low',
          status: t.status || 'Open',
          lastUpdated: new Date(t.updated_at || t.created_at || Date.now()).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
          lastUpdatedTime: new Date(t.updated_at || t.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          student_id: t.student_id,
          requester_name: t.requester_name || t.requester || 'Student',
          institute_name: t.institute_name || t.institute || 'Main Campus'
        }));

        const mergedMap = new Map<string, SupportTicket>();
        localList.forEach(t => mergedMap.set(t.id, t));
        mapped.forEach(t => mergedMap.set(t.id, t));
        const mergedList = Array.from(mergedMap.values());

        setTickets(mergedList);
        saveToLocalStorage(mergedList);
      }
    } catch (err) {
      console.warn('Supabase query error, using local tickets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();

    try {
      const channel = supabase
        .channel('support-tickets-realtime')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'support_tickets' }, () => {
          fetchTickets();
        })
        .subscribe();
      return () => { supabase.removeChannel(channel); };
    } catch (e) {
      // Channel optional
    }
  }, []);

  // Handle New Ticket Submit
  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || !newDescription.trim()) return;

    const ticketNumber = `#TKT-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const now = new Date();

    const newTicketRecord: SupportTicket = {
      id: ticketNumber,
      ticket_number: ticketNumber,
      subject: newSubject.trim(),
      description: newDescription.trim(),
      category: newCategory,
      priority: newPriority,
      status: 'Open',
      lastUpdated: now.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      lastUpdatedTime: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      requester_name: 'Student',
      institute_name: 'Main Campus'
    };

    // 1. Immediately update state and LocalStorage for zero latency & zero data loss
    setTickets(prev => {
      const updated = [newTicketRecord, ...prev];
      saveToLocalStorage(updated);
      return updated;
    });

    // 2. Server action insert for authenticated student
    try {
      await createSupportTicket({
        ticket_number: ticketNumber,
        subject: newSubject.trim(),
        description: newDescription.trim(),
        category: newCategory,
        priority: newPriority,
        requester_name: 'Student',
        institute_name: 'Main Campus'
      });
    } catch (err) {
      console.warn('Database insert skipped, stored locally:', err);
    }

    setNewSubject('');
    setNewDescription('');
    setIsNewTicketOpen(false);

    setSuccessToast(`Ticket ${ticketNumber} raised successfully! Super Admin will review it.`);
    setTimeout(() => setSuccessToast(null), 4000);
  };

  const handleUpdateTicketStatus = async (ticketId: string, newStatus: SupportTicket['status']) => {
    setTickets(prev => {
      const updated = prev.map(t => t.id === ticketId ? { ...t, status: newStatus } : t);
      saveToLocalStorage(updated);
      return updated;
    });

    try {
      await updateTicketStatusAction(ticketId, newStatus);
    } catch (err) {
      console.warn('Database update skipped:', err);
    }

    if (selectedTicket && selectedTicket.id === ticketId) {
      setSelectedTicket(prev => prev ? { ...prev, status: newStatus } : null);
    }
  };

  // Dynamic Stats Calculation
  const ticketStats = useMemo(() => {
    const total = tickets.length;
    const open = tickets.filter(t => t.status === 'Open').length;
    const inProgress = tickets.filter(t => t.status === 'In Progress').length;
    const resolved = tickets.filter(t => t.status === 'Resolved').length;
    const closed = tickets.filter(t => t.status === 'Closed').length;
    return { total, open, inProgress, resolved, closed };
  }, [tickets]);

  // Filters logic
  const filteredTickets = tickets.filter(t => {
    // Tab Status Filter
    if (activeTab !== 'All' && t.status !== activeTab) return false;

    // Sub dropdown filters
    if (categoryFilter !== 'All' && t.category !== categoryFilter) return false;
    if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
    if (statusFilter !== 'All' && t.status !== statusFilter) return false;

    // Search query matches subject or description or id
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (!t.subject.toLowerCase().includes(q) &&
        !t.description.toLowerCase().includes(q) &&
        !t.id.toLowerCase().includes(q) &&
        !t.category.toLowerCase().includes(q)) {
        return false;
      }
    }

    return true;
  });

  const getPriorityBadge = (prio: string) => {
    switch (prio) {
      case 'High':
        return <span className="text-[12px] font-bold uppercase rounded-full px-2.5 py-0.5 bg-rose-50 text-rose-600 border border-rose-100">High</span>;
      case 'Medium':
        return <span className="text-[12px] font-bold uppercase rounded-full px-2.5 py-0.5 bg-amber-50 text-amber-600 border border-amber-100">Medium</span>;
      case 'Low':
        return <span className="text-[12px] font-bold uppercase rounded-full px-2.5 py-0.5 bg-emerald-50 text-emerald-600 border border-emerald-100">Low</span>;
      default:
        return <span className="text-[12px] font-bold uppercase rounded-full px-2.5 py-0.5 bg-slate-50 text-slate-600 border border-slate-100">{prio}</span>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Open':
        return <span className="text-[12px] font-bold uppercase rounded-full px-2.5 py-0.5 bg-emerald-50 text-emerald-600 border border-emerald-100">Open</span>;
      case 'In Progress':
        return <span className="text-[12px] font-bold uppercase rounded-full px-2.5 py-0.5 bg-indigo-50 text-indigo-600 border border-indigo-100">In Progress</span>;
      case 'Resolved':
        return <span className="text-[12px] font-bold uppercase rounded-full px-2.5 py-0.5 bg-sky-50 text-sky-600 border border-sky-100">Resolved</span>;
      case 'Closed':
        return <span className="text-[12px] font-bold uppercase rounded-full px-2.5 py-0.5 bg-slate-100 text-slate-500 border border-slate-200">Closed</span>;
      default:
        return <span className="text-[12px] font-bold uppercase rounded-full px-2.5 py-0.5 bg-slate-50 text-slate-600 border border-slate-100">{status}</span>;
    }
  };

  return (
    <div className="px-4 pt-4 pb-8 md:px-6 md:pt-4 md:pb-12 bg-[#f8fafc] flex-1 flex flex-col space-y-3 overflow-y-auto py-3 font-sans [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-bold select-none flex-shrink-0 mb-3">
        <Link href="/student/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
          Dashboard
        </Link>
        <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
        <span className="text-[10px] font-bold text-[#64748B]">Support Tickets</span>
      </div>

      {/* Page Header */}
      <div className="flex items-center justify-between w-full flex-shrink-0 mb-4">
        <div>
          <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">Support Tickets</h1>
          <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
            Raise, track and manage your support requests.
          </p>
        </div>
        <button
          onClick={() => setIsNewTicketOpen(true)}
          className="h-10 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm hover:shadow-md transition-all border-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Ticket</span>
        </button>
      </div>

      {/* Toast Notification */}
      {successToast && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between shadow-xs mb-3 animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{successToast}</span>
          </div>
          <button onClick={() => setSuccessToast(null)} className="text-emerald-600 hover:text-emerald-900 font-bold ml-4">
            ×
          </button>
        </div>
      )}

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 flex-shrink-0 mb-2.5">
        {/* Total Tickets */}
        <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/60 flex-shrink-0">
            <MessageCircle className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[22px] font-bold text-slate-800 block leading-tight">{ticketStats.total}</span>
            <span className="text-[12px] font-semibold text-slate-500 block">Total Tickets</span>
          </div>
        </div>

        {/* Open */}
        <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
            <AlertCircle className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[22px] font-bold text-slate-800 block leading-tight">{ticketStats.open}</span>
            <span className="text-[12px] font-semibold text-slate-500 block">Open</span>
          </div>
        </div>

        {/* In Progress */}
        <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-amber-300 hover:shadow-md cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100/60 flex-shrink-0">
            <Clock className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[22px] font-bold text-slate-800 block leading-tight">{ticketStats.inProgress}</span>
            <span className="text-[12px] font-semibold text-slate-500 block">In Progress</span>
          </div>
        </div>

        {/* Resolved */}
        <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-sky-300 hover:shadow-md cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center border border-sky-100/60 flex-shrink-0">
            <CheckCircle2 className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[22px] font-bold text-slate-800 block leading-tight">{ticketStats.resolved}</span>
            <span className="text-[12px] font-semibold text-slate-500 block">Resolved</span>
          </div>
        </div>

        {/* Closed */}
        <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md cursor-pointer col-span-2 md:col-span-1">
          <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-500 flex items-center justify-center border border-slate-200/60 flex-shrink-0">
            <XCircle className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[22px] font-bold text-slate-800 block leading-tight">{ticketStats.closed}</span>
            <span className="text-[12px] font-semibold text-slate-500 block">Closed</span>
          </div>
        </div>
      </div>

      {/* Main Table Layout Section */}
      <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden w-full">
        {/* Tabs header */}
        <div className="border-b border-slate-100 px-4 pt-3.5 flex-shrink-0 flex items-center gap-16 bg-[#F8FAFC] overflow-x-auto select-none [&::-webkit-scrollbar]:hidden">
          {(['All', 'Open', 'In Progress', 'Resolved', 'Closed'] as const).map(tab => {
            const isTabActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-2.5 text-[13px] font-semibold whitespace-nowrap transition-colors relative cursor-pointer bg-transparent border-0 ${isTabActive
                  ? 'text-[#613AF5]'
                  : 'text-slate-500 hover:text-slate-800'
                  }`}
              >
                {tab === 'All' ? 'All Tickets' :
                  tab === 'Open' ? 'Open' :
                    tab === 'In Progress' ? 'In Progress' :
                      tab === 'Resolved' ? 'Resolved' :
                        'Closed'}
                {isTabActive && (
                  <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#613AF5] rounded-t-full shadow-xs" />
                )}
              </button>
            );
          })}
        </div>

        {/* Search Toolbar */}
        <div className="py-2.5 px-4 border-b border-slate-100 bg-white flex justify-start items-center flex-shrink-0">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search tickets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[12px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
            />
          </div>
        </div>

        {/* Tickets Table (13px headers, 12px content, Action column removed, row click) */}
        <div className="overflow-x-auto overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-slate-200 text-[13px] font-semibold text-slate-500 uppercase tracking-wide">
                <th className="py-3.5 px-4 w-[110px]">Ticket ID</th>
                <th className="py-3.5 px-3">Subject</th>
                <th className="py-3.5 px-3">Category</th>
                <th className="py-3.5 px-3">Priority</th>
                <th className="py-3.5 px-3">Status</th>
                <th className="py-3.5 px-3">Last Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[12px]">
              {filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <MessageCircle className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                    <span className="text-[12px] text-slate-500 font-bold">No tickets found</span>
                    <p className="text-[12px] text-slate-400 mt-0.5">Try clearing search query or adjusting filters.</p>
                  </td>
                </tr>
              ) : (
                filteredTickets.map((t) => (
                  <tr
                    key={t.id}
                    onClick={() => setSelectedTicket(t)}
                    className="hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                    title="Click to view ticket details"
                  >
                    {/* Ticket ID */}
                    <td className="py-3.5 px-4 font-bold text-[#613AF5] text-[12px]">
                      {t.id}
                    </td>

                    {/* Subject and brief */}
                    <td className="py-3.5 px-3 max-w-[280px]">
                      <div className="min-w-0">
                        <span className="block font-bold text-slate-900 truncate text-[12px]">
                          {t.subject}
                        </span>
                        <span className="block text-[12px] text-slate-500 truncate mt-0.5">
                          {t.description}
                        </span>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-3 font-semibold text-slate-700 text-[12px]">
                      {t.category}
                    </td>

                    {/* Priority */}
                    <td className="py-3.5 px-3">
                      {getPriorityBadge(t.priority)}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-3">
                      {getStatusBadge(t.status)}
                    </td>

                    {/* Last Updated */}
                    <td className="py-3.5 px-3 text-[12px]">
                      <div className="flex flex-col">
                        <span className="font-medium text-slate-700 leading-tight">{t.lastUpdated}</span>
                        <span className="text-[12px] text-slate-500 mt-0.5">{t.lastUpdatedTime}</span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ticket Details View Modal Popup (View Raised Ticket: Heading 13px, Content 12px) */}
      {selectedTicket && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setSelectedTicket(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden p-6 font-sans relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4">
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-black text-[#07104d] tracking-tight">View Raised Ticket</span>
                <span className="text-[12px] font-bold text-[#613AF5]">({selectedTicket.id})</span>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer text-xs"
                title="Close"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="space-y-4 text-[12px]">
              <div>
                <span className="text-slate-400 font-semibold block text-[11px] uppercase tracking-wider">Subject</span>
                <h3 className="text-[14px] font-bold text-slate-900 leading-snug mt-0.5">
                  {selectedTicket.subject}
                </h3>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 font-semibold block text-[11px] uppercase tracking-wider">Category</span>
                  <span className="text-slate-800 font-semibold block mt-1">{selectedTicket.category}</span>
                </div>

                <div>
                  <span className="text-slate-400 font-semibold block text-[11px] uppercase tracking-wider">Priority / Status</span>
                  <div className="flex items-center gap-1.5 mt-1">
                    {getPriorityBadge(selectedTicket.priority)}
                    {getStatusBadge(selectedTicket.status)}
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                <span className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">Issue Description</span>
                <p className="text-[12px] text-slate-700 leading-relaxed font-normal whitespace-pre-wrap">
                  {selectedTicket.description}
                </p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[12px] text-slate-500 font-medium">
                <span>Last Updated: {selectedTicket.lastUpdated} at {selectedTicket.lastUpdatedTime}</span>
                <span>Raised By: {selectedTicket.requester_name || 'Student'}</span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end gap-2 text-[12px]">
              <button
                onClick={() => setSelectedTicket(null)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[12px] rounded-xl px-4 py-2 transition-colors cursor-pointer"
              >
                Close Details
              </button>
              {selectedTicket.status !== 'Closed' && selectedTicket.status !== 'Resolved' && (
                <button
                  onClick={() => {
                    handleUpdateTicketStatus(selectedTicket.id, 'Resolved');
                    setSelectedTicket(null);
                  }}
                  className="bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold text-[12px] rounded-xl px-4 py-2 transition-colors cursor-pointer shadow-sm"
                >
                  Mark as Resolved
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* New Ticket Form Modal (Heading 13px, Content 12px) */}
      {isNewTicketOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setIsNewTicketOpen(false)}
        >
          <form
            onSubmit={handleCreateTicket}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden p-6 font-sans relative"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4">
              <h3 className="text-[13px] font-black text-[#07104d] tracking-tight">Raise New Support Ticket</h3>
              <button
                type="button"
                onClick={() => setIsNewTicketOpen(false)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer text-xs"
                title="Close"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="space-y-4 text-[12px]">
              {/* Subject */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">Subject / Brief title</label>
                <input
                  type="text"
                  required
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="e.g. Unable to submit assessment"
                  className="w-full h-9 bg-white border border-slate-200 rounded-xl px-3 text-[12px] text-slate-800 placeholder-slate-400 outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                />
              </div>

              {/* Grid: Category & Priority */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as SupportTicket['category'])}
                    className="w-full h-9 bg-white border border-slate-200 rounded-xl px-3 text-[12px] font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                  >
                    <option value="Study Materials">Study Materials</option>
                    <option value="Payments">Payments</option>
                    <option value="Certificates">Certificates</option>
                    <option value="Exams & Results">Exams & Results</option>
                    <option value="Account & Access">Account & Access</option>
                    <option value="Fee Invoices">Fee Invoices</option>
                    <option value="Courses">Courses</option>
                    <option value="Profile">Profile</option>
                    <option value="Scholarships">Scholarships</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as SupportTicket['priority'])}
                    className="w-full h-9 bg-white border border-slate-200 rounded-xl px-3 text-[12px] font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">Description / Details</label>
                <textarea
                  required
                  rows={4}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Describe your issue in detail so our support staff can resolve it quickly..."
                  className="w-full bg-white border border-slate-200 rounded-xl p-3 text-[12px] text-slate-800 placeholder-slate-400 outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end gap-2 text-[12px]">
              <button
                type="button"
                onClick={() => setIsNewTicketOpen(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[12px] rounded-xl px-4 py-2 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold text-[12px] rounded-xl px-4 py-2 transition-colors cursor-pointer shadow-sm"
              >
                Submit Ticket
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
