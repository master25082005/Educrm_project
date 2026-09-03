"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Megaphone, Bell, Clock, AlertCircle, ChevronRight,
  Search, User, BookOpen, Loader2
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Announcement } from '@/lib/supabase';
import { fetchAnnouncements } from '../actions';

export default function AnnouncementsPage() {
  const [activeTab, setActiveTab] = useState<'All' | 'Important' | 'General' | 'Academic' | 'Events' | 'Exams' | 'Placements'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      const { announcements: data } = await fetchAnnouncements();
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

  const totalCount = announcements.length;
  const unreadCount = announcements.filter(a => a.is_new).length;
  const importantCount = announcements.filter(a => a.priority === 'Important').length;
  const lastUpdated = announcements.length > 0 ? new Date(announcements[0].created_at) : null;

  const getPriorityBadgeStyle = (priority: string) => {
    const map: Record<string, string> = {
      'Important': 'bg-rose-50 text-rose-700 border-rose-100',
      'General': 'bg-blue-50 text-blue-700 border-blue-100',
      'Academic': 'bg-amber-50 text-amber-700 border-amber-100',
      'Events': 'bg-violet-50 text-violet-700 border-violet-100',
      'Exams': 'bg-rose-50 text-rose-700 border-rose-100',
      'Placements': 'bg-emerald-50 text-emerald-700 border-emerald-100',
    };
    return map[priority] || 'bg-slate-50 text-slate-700 border-slate-200';
  };

  return (
    <div className="px-4 pt-4 pb-8 md:px-6 md:pt-4 md:pb-12 bg-[#f8fafc] flex-1 flex flex-col space-y-3 overflow-y-auto py-3 font-sans [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-bold select-none flex-shrink-0 mb-3">
        <Link href="/student/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
          Dashboard
        </Link>
        <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
        <span className="text-[10px] font-bold text-[#64748B]">Announcements</span>
      </div>

      {/* Page Header */}
      <div className="flex items-center justify-between w-full flex-shrink-0 mb-4">
        <div>
          <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">Announcements</h1>
          <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">Stay updated with the latest news and important updates.</p>
        </div>
      </div>

      {/* KPI Metric Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 flex-shrink-0 mb-2.5">
        {/* Total Announcements */}
        <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/60 flex-shrink-0">
            <Megaphone className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalCount}</span>
            <span className="text-[12px] font-semibold text-slate-500 block">Total</span>
          </div>
        </div>

        {/* Unread Announcements */}
        <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
            <Bell className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[22px] font-bold text-slate-800 block leading-tight">{unreadCount}</span>
            <span className="text-[12px] font-semibold text-slate-500 block">Unread</span>
          </div>
        </div>

        {/* Last Updated */}
        <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
            <Clock className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[22px] font-bold text-slate-800 block leading-tight">{lastUpdated ? lastUpdated.toLocaleDateString() : '—'}</span>
            <span className="text-[12px] font-semibold text-slate-500 block">Last Updated</span>
          </div>
        </div>

        {/* Important Announcements */}
        <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-rose-300 hover:shadow-md cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100/60 flex-shrink-0">
            <AlertCircle className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[22px] font-bold text-slate-800 block leading-tight">{importantCount}</span>
            <span className="text-[12px] font-semibold text-slate-500 block">Important</span>
          </div>
        </div>
      </div>

      {/* SEPARATE WHITE FILTER & SEARCH CARD */}
      <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-3 shadow-sm">
        {/* Category Filter Tabs */}
        <div className="flex items-center gap-6 overflow-x-auto select-none [&::-webkit-scrollbar]:hidden w-full md:w-auto">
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
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`pb-1.5 text-[13px] font-semibold whitespace-nowrap transition-colors relative cursor-pointer bg-transparent border-0 ${
                  isTabActive ? 'text-[#613AF5]' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {tab.label}
                {isTabActive && (
                  <div className="absolute -bottom-4 left-0 right-0 h-[2.5px] bg-[#613AF5] rounded-t-full shadow-xs" />
                )}
              </button>
            );
          })}
        </div>

        {/* Search Input Bar */}
        <div className="relative w-full md:w-auto md:min-w-[280px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search announcements..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
          />
        </div>
      </div>

      {/* FULL-WIDTH ANNOUNCEMENTS TABLE CARD */}
      {loading ? (
        <div className="flex items-center justify-center py-20 bg-white border border-slate-200/80 rounded-2xl shadow-sm">
          <Loader2 className="h-8 w-8 animate-spin text-[#613AF5]" />
        </div>
      ) : (
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden w-full">
          <div className="overflow-x-auto overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <table className="w-full border-collapse text-left min-w-[750px]">
              <thead className="bg-[#F8FAFC] border-b border-slate-200">
                <tr className="text-[13px] font-semibold text-slate-500 uppercase tracking-wide">
                  <th className="py-3.5 px-4 w-5/12">Announcement Details</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Published By</th>
                  <th className="py-3.5 px-4">Published Date</th>
                  <th className="py-3.5 px-4 text-center">Priority</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[12px] sm:text-[13px]">
                {filteredAnnouncements.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center">
                      <div className="flex flex-col items-center justify-center gap-3">
                        <Megaphone className="h-10 w-10 text-slate-300" />
                        <span className="text-[13px] text-slate-400 font-medium">
                          {announcements.length === 0 ? 'No announcements available' : 'No announcements match the selected filter'}
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredAnnouncements.map(item => (
                    <tr key={item.id} className="hover:bg-[#F8FAFC] transition-colors">
                      {/* Title & Details */}
                      <td className="py-4 px-4 align-top">
                        <div className="flex items-start gap-2.5">
                          <span className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                            item.priority === 'Important' ? 'bg-rose-500' :
                            item.category === 'General' ? 'bg-blue-500' :
                            item.category === 'Events' ? 'bg-violet-500' :
                            item.category === 'Placements' ? 'bg-emerald-500' : 'bg-slate-400'
                          }`} />
                          <div>
                            <h3 className="text-[13px] font-bold text-slate-900 leading-snug">{item.title}</h3>
                            <p className="text-[12px] text-slate-600 font-normal leading-relaxed mt-1 line-clamp-2">
                              {item.content}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-4 px-4 align-top">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase border bg-slate-50 text-slate-700 border-slate-200">
                          <BookOpen className="w-3 h-3 text-slate-400" />
                          <span>{item.category || 'General'}</span>
                        </span>
                      </td>

                      {/* Published By */}
                      <td className="py-4 px-4 align-top">
                        <span className="flex items-center gap-1.5 text-slate-700 font-medium text-[12px]">
                          <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{item.sender || 'Admin'}</span>
                        </span>
                      </td>

                      {/* Published Date */}
                      <td className="py-4 px-4 align-top">
                        <span className="flex items-center gap-1.5 text-slate-600 font-medium text-[12px]">
                          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{new Date(item.created_at).toLocaleDateString()}</span>
                        </span>
                      </td>

                      {/* Priority */}
                      <td className="py-4 px-4 align-top text-center">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase border ${getPriorityBadgeStyle(item.priority || 'General')}`}>
                          {item.priority || 'General'}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4 align-top text-center">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase border ${
                          item.is_new ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-slate-50 text-slate-500 border-slate-200'
                        }`}>
                          {item.is_new ? 'New' : 'Read'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

