"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Megaphone, Bell, Clock, AlertCircle, Home, ChevronRight,
  Search, Info, Calendar, User, BookOpen, FileText, Loader2, Network, File
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Announcement } from '@/lib/supabase';

export default function AnnouncementsPage() {
  const [activeTab, setActiveTab] = useState<'All' | 'Important' | 'General' | 'Academic' | 'Events' | 'Exams' | 'Placements'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('announcements')
        .select('*')
        .order('created_at', { ascending: false });
      setAnnouncements(data || []);
      setLoading(false);
    };
    fetch();

    // Realtime subscription
    const channel = supabase
      .channel('announcements-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, (payload) => {
        if (payload.eventType === 'INSERT') setAnnouncements(prev => [payload.new as Announcement, ...prev]);
        else if (payload.eventType === 'UPDATE') setAnnouncements(prev => prev.map(a => a.id === payload.new.id ? payload.new as Announcement : a));
        else if (payload.eventType === 'DELETE') setAnnouncements(prev => prev.filter(a => a.id !== payload.old.id));
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const filteredAnnouncements = announcements.filter(item => {
    if (activeTab === 'Important' && item.priority !== 'Important') return false;
    if (activeTab === 'General' && item.category !== 'General') return false;
    if (activeTab === 'Academic' && item.category !== 'Academic') return false;
    if (activeTab === 'Events' && item.category !== 'Events') return false;
    if (activeTab === 'Exams' && item.category !== 'Exams') return false;
    if (activeTab === 'Placements' && item.category !== 'Placements') return false;
    if (searchQuery && !item.title.toLowerCase().includes(searchQuery.toLowerCase()) && !(item.content || '').toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const importantAnnouncements = announcements.filter(a => a.priority === 'Important').slice(0, 3);

  const totalCount = announcements.length;
  const unreadCount = announcements.filter(a => a.is_new).length;
  const importantCount = announcements.filter(a => a.priority === 'Important').length;
  const lastUpdated = announcements.length > 0 ? new Date(announcements[0].created_at) : null;

  const getPriorityStyle = (priority: string) => {
    const map: Record<string, string> = {
      'Important': 'bg-rose-50 text-rose-700 border border-rose-100',
      'General': 'bg-blue-50 text-blue-700 border border-blue-100',
      'Events': 'bg-violet-50 text-violet-700 border border-violet-100',
      'Placements': 'bg-emerald-50 text-emerald-700 border border-emerald-100',
    };
    return map[priority] || 'bg-slate-50 text-slate-700 border border-slate-100';
  };

  // Category counts
  const categoryCounts: Record<string, number> = {};
  announcements.forEach(a => { const cat = a.category || 'General'; categoryCounts[cat] = (categoryCounts[cat] || 0) + 1; });
  const categoryItems = [
    { name: 'General', color: 'bg-blue-500' },
    { name: 'Academic', color: 'bg-orange-500' },
    { name: 'Exams', color: 'bg-rose-500' },
    { name: 'Events', color: 'bg-violet-500' },
    { name: 'Placements', color: 'bg-emerald-500' },
    { name: 'Finance', color: 'bg-indigo-500' },
  ];

  return (
    <div className="px-4 pt-4 pb-8 md:px-6 md:pt-4 md:pb-12 bg-[#f8fafc] flex-1 flex flex-col space-y-1.5 overflow-y-auto py-3 font-sans [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold select-none flex-shrink-0 mb-3">
        <Link href="/student/dashboard" className="flex items-center gap-1 hover:text-indigo-600 transition-colors">
          <Home className="h-2.5 w-2.5 text-slate-400" /><span>Dashboard</span>
        </Link>
        <ChevronRight className="h-2 w-2 text-slate-300" />
        <span className="text-indigo-600 font-bold">Announcements</span>
      </div>

      {/* Page Header */}
      <div className="flex items-center justify-between w-full flex-shrink-0 mb-4">
        <div className="flex items-center gap-1.5">
          <div className="p-1 bg-[#eff2ff] text-[#4f46e5] rounded-lg border border-[#e0e7ff] shadow-xs"><Megaphone className="h-3.5 w-3.5" /></div>
          <div>
            <h1 className="text-sm font-black text-slate-800 tracking-tight leading-tight">Announcements</h1>
            <p className="text-[10px] text-slate-500 font-medium mt-0.5">Stay updated with the latest news and important updates.</p>
          </div>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 flex-shrink-0 mb-1.5">
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-indigo-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300"><Megaphone className="h-4.5 w-4.5" /></div>
          <div className="flex flex-col justify-center min-w-0 gap-0.5">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Total</span>
            <span className="text-[11px] font-black text-slate-800 leading-tight">{totalCount}</span>
            <span className="text-[8px] font-semibold text-indigo-600 truncate leading-tight">All announcements</span>
          </div>
        </div>
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-emerald-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300"><Bell className="h-4.5 w-4.5" /></div>
          <div className="flex flex-col justify-center min-w-0 gap-0.5">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Unread</span>
            <span className="text-[11px] font-black text-slate-800 leading-tight">{unreadCount}</span>
            <span className="text-[8px] font-semibold text-emerald-600 truncate leading-tight">New updates</span>
          </div>
        </div>
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-blue-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600 border border-blue-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300"><Clock className="h-4.5 w-4.5" /></div>
          <div className="flex flex-col justify-center min-w-0 gap-0.5">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Last Updated</span>
            <span className="text-[11px] font-black text-slate-800 leading-tight">{lastUpdated ? lastUpdated.toLocaleDateString() : '—'}</span>
            <span className="text-[8px] font-semibold text-blue-600 truncate leading-tight">{lastUpdated ? lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'No data'}</span>
          </div>
        </div>
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-orange-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-600 border border-orange-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300"><AlertCircle className="h-4.5 w-4.5" /></div>
          <div className="flex flex-col justify-center min-w-0 gap-0.5">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Important</span>
            <span className="text-[11px] font-black text-slate-800 leading-tight">{importantCount}</span>
            <span className="text-[8px] font-semibold text-orange-600 truncate leading-tight">High priority</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-3 items-start mt-4">

          {/* Left Section: List */}
          <div className="flex-1 min-w-0 flex flex-col space-y-2 lg:h-full lg:overflow-hidden overflow-y-auto">
            <div className="bg-white border border-slate-200/60 rounded-xl shadow-sm lg:h-[420px] lg:flex lg:flex-col lg:overflow-hidden">
              {/* Header Tabs */}
              <div className="px-4 pt-3.5 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
                <div className="flex items-center gap-16 pb-px overflow-x-auto select-none [&::-webkit-scrollbar]:hidden">
                  {([
                    { key: 'All', label: 'All Announcements' },
                    { key: 'Important', label: 'Important' },
                    { key: 'General', label: 'General' },
                    { key: 'Academic', label: 'Academic' },
                    { key: 'Events', label: 'Events' },
                    { key: 'Exams', label: 'Exams' },
                    { key: 'Placements', label: 'Placements' }
                  ] as const).map(tab => {
                    const isTabActive = activeTab === tab.key;
                    return (
                      <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                        className={`pb-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors relative cursor-pointer ${isTabActive ? 'text-[#4f46e5]' : 'text-slate-500 hover:text-slate-800'}`}>
                        {tab.label}
                        {isTabActive && <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#4f46e5] rounded-t-full shadow-[0_-1px_4px_rgba(79,70,229,0.3)]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Search */}
              <div className="py-2 px-4 border-b border-slate-100 bg-slate-50/50 flex justify-start items-center flex-shrink-0">
                <div className="relative w-full max-w-xs">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input type="text" placeholder="Search announcements..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs sm:text-sm font-medium outline-none focus:border-indigo-500 shadow-xs" />
                </div>
              </div>

              {/* List */}
              <div className="p-4 space-y-3.5 overflow-y-auto lg:flex-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                {filteredAnnouncements.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 gap-3">
                    <Megaphone className="h-10 w-10 text-slate-300" />
                    <span className="text-xs sm:text-sm text-slate-400 font-medium text-center">
                      {announcements.length === 0 ? 'No announcements yet' : 'No announcements match the current filter'}
                    </span>
                  </div>
                ) : filteredAnnouncements.map(item => (
                  <div key={item.id} className="border border-slate-200 rounded-2xl p-4 hover:shadow-sm transition-all bg-white relative flex gap-3.5">
                    <span className={`absolute left-0 top-0 bottom-0 w-1.5 rounded-l-2xl ${item.priority === 'Important' ? 'bg-rose-500' : item.category === 'General' ? 'bg-blue-500' : item.category === 'Events' ? 'bg-violet-500' : item.category === 'Placements' ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                    <div className="flex-1 min-w-0 space-y-2 pl-2">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900 leading-snug">{item.title}</h3>
                        <span className={`inline-flex px-2 py-0.5 rounded-md text-xs font-semibold ${getPriorityStyle(item.priority || 'General')}`}>{item.priority}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 font-normal leading-relaxed">{item.content}</p>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2 text-xs text-slate-500 font-medium border-t border-slate-100">
                        <span className="flex items-center gap-1.5"><BookOpen className="h-3.5 w-3.5 text-slate-400 shrink-0" />{item.category}</span>
                        <span className="flex items-center gap-1.5"><User className="h-3.5 w-3.5 text-slate-400 shrink-0" />By {item.sender}</span>
                        <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />{new Date(item.created_at).toLocaleString()}</span>
                        <span className={`ml-auto inline-flex px-2 py-0.5 rounded-md text-xs ${item.is_new ? 'bg-blue-50 text-blue-700 font-semibold border border-blue-100' : 'bg-slate-50 text-slate-400 font-medium'}`}>
                          {item.is_new ? 'New' : 'Read'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Section */}
          <div className="w-full lg:w-[270px] shrink-0 flex flex-col space-y-3 lg:h-full lg:overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">

            {/* Important Announcements Sidebar */}
            <div className="bg-white border border-slate-200/60 rounded-xl p-3.5 shadow-sm select-none lg:h-[200px] flex flex-col">
              <div className="flex items-center mb-4 flex-shrink-0">
                <h2 className="text-[9.5px] font-black text-slate-800 uppercase tracking-wider">Important Announcements</h2>
              </div>
              <div className="space-y-3.5 flex-1 flex flex-col justify-start overflow-y-auto [&::-webkit-scrollbar]:hidden">
                {importantAnnouncements.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full gap-2">
                    <AlertCircle className="h-6 w-6 text-slate-300" />
                    <span className="text-[8px] text-slate-400 font-medium text-center">No important announcements</span>
                  </div>
                ) : importantAnnouncements.map((ann, idx) => {
                  const icons = [Network, FileText, File];
                  const iconBgs = ['bg-rose-50 border-rose-100 text-rose-500', 'bg-emerald-50 border-emerald-100 text-emerald-500', 'bg-blue-50 border-blue-100 text-blue-500'];
                  const Icon = icons[idx % 3];
                  return (
                    <div key={ann.id} className="flex items-center gap-3">
                      <div className={`h-8 w-8 rounded-lg border flex items-center justify-center shrink-0 ${iconBgs[idx % 3]}`}><Icon className="h-4.5 w-4.5" /></div>
                      <div className="flex-1 min-w-0">
                        <span className="text-[9px] font-extrabold text-slate-800 leading-snug block hover:text-indigo-600 cursor-pointer truncate">{ann.title}</span>
                        <span className="text-[7.5px] text-slate-400 font-bold block mt-0.5">{new Date(ann.created_at).toLocaleDateString()}</span>
                      </div>
                      <span className="inline-flex px-1.5 py-0.5 rounded text-[7px] font-black bg-rose-50 text-rose-600 border border-rose-100 shrink-0">Important</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Categories Card */}
            <div className="bg-white border border-slate-200/60 rounded-xl p-3.5 shadow-sm select-none lg:h-[208px] flex flex-col">
              <h2 className="text-[9.5px] font-black text-slate-800 uppercase tracking-wider mb-4 flex-shrink-0">Categories</h2>
              <div className="space-y-2.5 flex-1 flex flex-col justify-start">
                {categoryItems.map((cat, idx) => (
                  <div key={idx} className="flex items-center justify-between text-[9px] font-bold text-slate-650">
                    <div className="flex items-center gap-2">
                      <span className={`h-1.5 w-1.5 rounded-full ${cat.color} shrink-0`} />
                      <span>{cat.name}</span>
                    </div>
                    <span className="bg-slate-50 border border-slate-100 px-2 py-0.5 rounded font-black text-slate-700 text-[8px]">
                      {categoryCounts[cat.name] || 0}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
