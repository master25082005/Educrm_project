"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase, STUDENT_ID } from '@/lib/supabase';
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
  subject: string;
  description: string;
  category: 'Study Materials' | 'Payments' | 'Certificates' | 'Exams & Results' | 'Account & Access' | 'Fee Invoices' | 'Courses' | 'Profile' | 'Scholarships';
  priority: 'High' | 'Medium' | 'Low';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  lastUpdated: string;
  lastUpdatedTime: string;
}

export default function SupportTicketsPage() {
  const [activeTab, setActiveTab] = useState<'All' | 'Open' | 'In Progress' | 'Resolved' | 'Closed'>('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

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
    const fetchTickets = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('support_tickets')
        .select('*')
        .eq('student_id', STUDENT_ID)
        .order('created_at', { ascending: false });
      if (data) {
        setTickets(data.map((t: any) => ({
          id: t.ticket_number || t.id,
          subject: t.subject,
          description: t.description,
          category: t.category,
          priority: t.priority,
          status: t.status,
          lastUpdated: new Date(t.updated_at || t.created_at).toLocaleDateString(),
          lastUpdatedTime: new Date(t.updated_at || t.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        })));
      }
      setLoading(false);
    };
    fetchTickets();

    const channel = supabase
      .channel('support-tickets-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'support_tickets', filter: `student_id=eq.${STUDENT_ID}` }, () => {
        fetchTickets();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);


  // Handle New Ticket Submit
  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || !newDescription.trim()) return;

    const ticketNumber = `#TKT-${String(Math.floor(100 + Math.random() * 900))}`;
    await supabase.from('support_tickets').insert({
      student_id: STUDENT_ID,
      ticket_number: ticketNumber,
      subject: newSubject,
      description: newDescription,
      category: newCategory,
      priority: newPriority,
      status: 'Open',
    });

    setNewSubject('');
    setNewDescription('');
    setIsNewTicketOpen(false);
  };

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
        return <span className="text-[7.5px] font-black rounded-lg px-2 py-0.5 bg-rose-50 text-rose-600 border border-rose-100">High</span>;
      case 'Medium':
        return <span className="text-[7.5px] font-black rounded-lg px-2 py-0.5 bg-amber-50 text-amber-600 border border-amber-100">Medium</span>;
      case 'Low':
        return <span className="text-[7.5px] font-black rounded-lg px-2 py-0.5 bg-emerald-50 text-emerald-600 border border-emerald-100">Low</span>;
      default:
        return <span className="text-[7.5px] font-black rounded-lg px-2 py-0.5 bg-slate-50 text-slate-600 border border-slate-100">{prio}</span>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Open':
        return <span className="text-[7.5px] font-black rounded-lg px-2 py-0.5 bg-emerald-50 text-emerald-600 border border-emerald-100">Open</span>;
      case 'In Progress':
        return <span className="text-[7.5px] font-black rounded-lg px-2 py-0.5 bg-indigo-50 text-indigo-600 border border-indigo-100">In Progress</span>;
      case 'Resolved':
        return <span className="text-[7.5px] font-black rounded-lg px-2 py-0.5 bg-sky-50 text-sky-600 border border-sky-100">Resolved</span>;
      case 'Closed':
        return <span className="text-[7.5px] font-black rounded-lg px-2 py-0.5 bg-slate-100 text-slate-500 border border-slate-200">Closed</span>;
      default:
        return <span className="text-[7.5px] font-black rounded-lg px-2 py-0.5 bg-slate-50 text-slate-600 border border-slate-100">{status}</span>;
    }
  };

  return (
    <div className="px-4 pt-4 pb-8 md:px-6 md:pt-4 md:pb-12 bg-[#f8fafc] flex-1 flex flex-col space-y-1.5 overflow-y-auto py-3 font-sans [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold select-none flex-shrink-0 mb-3">
        <Link href="/student/dashboard" className="flex items-center gap-1 hover:text-indigo-600 transition-colors">
          <Home className="h-2.5 w-2.5 text-slate-400" />
          <span>Dashboard</span>
        </Link>
        <ChevronRight className="h-2 w-2 text-slate-300" />
        <span className="text-indigo-600 font-bold">Support Tickets</span>
      </div>

      {/* Page Header */}
      <div className="flex items-center justify-between w-full flex-shrink-0 mb-4">
        <div className="flex items-center gap-1.5">
          <div className="p-1 bg-[#eff2ff] text-[#4f46e5] rounded-lg border border-[#e0e7ff] shadow-xs">
            <MessageCircle className="h-3.5 w-3.5" />
          </div>
          <div>
            <h1 className="text-sm font-black text-slate-800 tracking-tight leading-tight">Support Tickets</h1>
            <p className="text-[10px] text-slate-500 font-medium mt-0.5">
              Raise, track and manage your support requests.
            </p>
          </div>
        </div>
        <button
          onClick={() => setIsNewTicketOpen(true)}
          className="flex items-center gap-1 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg py-1.5 px-3 text-[10px] font-semibold shadow-xs transition-all cursor-pointer"
        >
          <Plus className="h-3 w-3" />
          <span>New Ticket</span>
        </button>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 flex-shrink-0 mb-1.5">

        {/* Total Tickets */}
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-indigo-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <MessageCircle className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0 gap-0.5">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Total Tickets</span>
            <span className="text-[11px] font-black text-slate-800 leading-tight">38</span>
            <span className="text-[8px] font-semibold text-indigo-600 truncate leading-tight">All Time</span>
          </div>
        </div>

        {/* Open */}
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-emerald-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <AlertCircle className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0 gap-0.5">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Open</span>
            <span className="text-[11px] font-black text-slate-800 leading-tight">6</span>
            <span className="text-[8px] font-semibold text-emerald-600 truncate leading-tight">Requires Action</span>
          </div>
        </div>

        {/* In Progress */}
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-amber-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600 border border-amber-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <Clock className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0 gap-0.5">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">In Progress</span>
            <span className="text-[11px] font-black text-slate-800 leading-tight">4</span>
            <span className="text-[8px] font-semibold text-amber-600 truncate leading-tight">In Progress</span>
          </div>
        </div>

        {/* Resolved */}
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-sky-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-600 border border-sky-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <CheckCircle2 className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0 gap-0.5">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Resolved</span>
            <span className="text-[11px] font-black text-slate-800 leading-tight">24</span>
            <span className="text-[8px] font-semibold text-sky-600 truncate leading-tight">Resolved Tickets</span>
          </div>
        </div>

        {/* Closed */}
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-slate-300 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-500 border border-slate-200 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <XCircle className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0 gap-0.5 flex-1">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Closed</span>
            <span className="text-[11px] font-black text-slate-800 leading-tight">4</span>
            <span className="text-[8px] font-semibold text-slate-500 truncate leading-tight">Closed Tickets</span>
          </div>
        </div>

      </div>

      {/* Split main section layout */}
      <div className="grid grid-cols-12 gap-4 items-start">

        {/* Left Section: Tabs and Grid (Span 12) */}
        <div className="col-span-12 bg-white border border-slate-200/60 rounded-xl flex flex-col">

          {/* Tabs header */}
          <div className="border-b border-slate-100 px-4 pt-3.5 flex-shrink-0 flex items-center gap-16 bg-slate-50/20 overflow-x-auto select-none [&::-webkit-scrollbar]:hidden">
            {(['All', 'Open', 'In Progress', 'Resolved', 'Closed'] as const).map(tab => {
              const isTabActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors relative cursor-pointer ${isTabActive
                    ? 'text-[#4f46e5]'
                    : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                  {tab === 'All' ? 'All Tickets' :
                    tab === 'Open' ? 'Open' :
                      tab === 'In Progress' ? 'In Progress' :
                        tab === 'Resolved' ? 'Resolved' :
                          'Closed'}
                  {isTabActive && (
                    <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#4f46e5] rounded-t-full shadow-[0_-1px_4px_rgba(79,70,229,0.3)]"></div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Sub filters */}
          <div className="py-1.5 px-3 border-b border-slate-100 flex-shrink-0 flex justify-start items-center">
            {/* Search query input */}
            <div className="relative w-full max-w-[160px]">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search tickets..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-7 rounded-lg border border-slate-200 bg-white pl-7 pr-3 text-[9px] font-medium outline-none placeholder-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          {/* Tickets Table content */}
          <div className="overflow-y-auto [&::-webkit-scrollbar]:hidden">
            <table className="w-full text-left border-collapse table-auto">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-[8.5px] font-black text-slate-400 uppercase select-none">
                  <th className="py-2.5 px-4 w-[100px]">Ticket ID</th>
                  <th className="py-2.5 px-3">Subject</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Priority</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Last Updated</th>
                  <th className="py-2.5 px-4 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[9.5px]">
                {filteredTickets.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center">
                      <MessageCircle className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                      <span className="text-[10px] text-slate-500 font-bold">No tickets found</span>
                      <p className="text-[8px] text-slate-400 mt-0.5">Try clear search query or adjust filters.</p>
                    </td>
                  </tr>
                ) : (
                  filteredTickets.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/40 transition-colors">

                      {/* Ticket ID */}
                      <td className="py-3 px-4 font-black text-indigo-600">
                        {t.id}
                      </td>

                      {/* Subject and brief */}
                      <td className="py-3 px-3 max-w-[240px]">
                        <div className="min-w-0">
                          <span className="block font-black text-slate-800 truncate hover:text-indigo-600 cursor-pointer" onClick={() => setSelectedTicket(t)}>
                            {t.subject}
                          </span>
                          <span className="block text-[8px] text-slate-400 truncate mt-0.5">
                            {t.description}
                          </span>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3 px-3 font-bold text-slate-600">
                        {t.category}
                      </td>

                      {/* Priority */}
                      <td className="py-3 px-3">
                        {getPriorityBadge(t.priority)}
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3">
                        {getStatusBadge(t.status)}
                      </td>

                      {/* Last Updated */}
                      <td className="py-3 px-3">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-600 leading-tight">{t.lastUpdated}</span>
                          <span className="text-[8px] text-slate-400 mt-0.5">{t.lastUpdatedTime}</span>
                        </div>
                      </td>

                      {/* Action */}
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center">
                          <button
                            onClick={() => setSelectedTicket(t)}
                            className="h-6 w-6 rounded bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 flex items-center justify-center text-slate-500 border border-slate-100 transition-all cursor-pointer"
                            title="View Ticket Details"
                          >
                            <Eye className="h-3 w-3" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

        </div>

      </div>

      {/* Ticket Details View Modal Popup */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black text-slate-400">{selectedTicket.id}</span>
                <span className="h-3 w-px bg-slate-200" />
                <span className="text-[9.5px] font-black text-indigo-600">{selectedTicket.category}</span>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="h-5 w-5 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer text-xs"
              >
                &times;
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 space-y-3.5">
              <div>
                <h3 className="text-xs font-black text-slate-800 leading-tight">
                  {selectedTicket.subject}
                </h3>
                <div className="flex items-center gap-2 mt-1.5">
                  <div className="flex items-center gap-1">
                    <span className="text-[8px] text-slate-400 font-bold">Priority:</span>
                    {getPriorityBadge(selectedTicket.priority)}
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-[8px] text-slate-400 font-bold">Status:</span>
                    {getStatusBadge(selectedTicket.status)}
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                <span className="block text-[8px] font-bold text-slate-400 uppercase mb-1">Issue Description</span>
                <p className="text-[9.5px] text-slate-600 leading-relaxed font-normal whitespace-pre-wrap">
                  {selectedTicket.description}
                </p>
              </div>

              <div className="flex items-center justify-between text-[8px] text-slate-400 font-semibold">
                <span>Last Updated: {selectedTicket.lastUpdated} at {selectedTicket.lastUpdatedTime}</span>
                <span>Raised By: Anjali Verma</span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex justify-end gap-1.5">
              <button
                onClick={() => setSelectedTicket(null)}
                className="bg-white border border-slate-200 text-slate-700 font-semibold text-[9px] rounded-lg px-3.5 py-1.5 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Close Details
              </button>
              {selectedTicket.status !== 'Closed' && selectedTicket.status !== 'Resolved' && (
                <button
                  onClick={() => {
                    setTickets(tickets.map(t => t.id === selectedTicket.id ? { ...t, status: 'Resolved' } : t));
                    setSelectedTicket(null);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-[9px] rounded-lg px-3.5 py-1.5 transition-colors cursor-pointer"
                >
                  Mark as Resolved
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* New Ticket Form Modal */}
      {isNewTicketOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <form
            onSubmit={handleCreateTicket}
            className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200"
          >
            {/* Modal Header */}
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-[10px] font-black text-slate-800 uppercase tracking-wider">Raise New Support Ticket</h3>
              <button
                type="button"
                onClick={() => setIsNewTicketOpen(false)}
                className="h-5 w-5 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer text-xs"
              >
                &times;
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-4 space-y-3">
              {/* Subject */}
              <div className="space-y-1">
                <label className="block text-[8px] font-bold text-slate-500 uppercase">Subject / Brief title</label>
                <input
                  type="text"
                  required
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="e.g. Unable to submit assessment"
                  className="w-full h-8 rounded-lg border border-slate-200 px-2.5 text-[9.5px] font-medium outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
                />
              </div>

              {/* Grid: Category & Priority */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[8px] font-bold text-slate-500 uppercase">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as SupportTicket['category'])}
                    className="w-full h-8 rounded-lg border border-slate-200 px-2 text-[9.5px] font-bold text-slate-700 outline-none focus:border-indigo-500"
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
                  <label className="block text-[8px] font-bold text-slate-500 uppercase">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as SupportTicket['priority'])}
                    className="w-full h-8 rounded-lg border border-slate-200 px-2 text-[9.5px] font-bold text-slate-700 outline-none focus:border-indigo-500"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="block text-[8px] font-bold text-slate-500 uppercase">Description / Details</label>
                <textarea
                  required
                  rows={4}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Describe your issue in detail so our support staff can resolve it quickly..."
                  className="w-full rounded-lg border border-slate-200 p-2 text-[9.5px] outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setIsNewTicketOpen(false)}
                className="bg-white border border-slate-200 text-slate-700 font-semibold text-[9px] rounded-lg px-3.5 py-1.5 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-[9px] rounded-lg px-3.5 py-1.5 transition-colors cursor-pointer"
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
