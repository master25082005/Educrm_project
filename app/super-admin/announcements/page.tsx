'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
  Search,
  Eye,
  Edit,
  MoreVertical,
  Plus,
  Megaphone,
  BarChart3,
  RotateCcw,
  Calendar,
  ChevronDown,
  FileText,
  Clock,
  Archive,
  Users,
  ChevronsLeft,
  ChevronLeft,
  ChevronRight,
  ChevronsRight
} from 'lucide-react';

export default function AnnouncementsPage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [audienceFilter, setAudienceFilter] = useState('all');
  const [selectedAnnouncements, setSelectedAnnouncements] = useState<number[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAnnouncements() {
      try {
        const { data, error } = await supabase
          .from('announcements')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          console.warn('Error fetching announcements (table may not exist yet):', error.message);
          setAnnouncements([]);
        } else {
          setAnnouncements(
            (data || []).map((item: any) => ({
              id: item.id,
              title: item.title || 'Untitled Announcement',
              desc: item.content || item.description || '',
              type: item.type ? item.type.charAt(0).toUpperCase() + item.type.slice(1) : 'General',
              audience: item.target_audience === 'allusers' || !item.target_audience ? 'All Users' : item.target_audience === 'instituteadmins' ? 'Institute Admins' : 'Students',
              status: item.status || 'Published',
              publishedDate: item.publish_date
                ? new Date(item.publish_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                : item.created_at
                ? new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                : '—',
              publishedTime: item.publish_time || '',
              createdBy: 'Super Admin',
              email: 'superadmin@educrm.ai',
              avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face'
            }))
          );
        }
      } catch (err) {
        console.warn('Unexpected error fetching announcements:', err);
        setAnnouncements([]);
      } finally {
        setLoading(false);
      }
    }
    fetchAnnouncements();

    const channel = supabase
      .channel("announcements-page-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "announcements" }, () => {
        fetchAnnouncements();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleReset = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setTypeFilter('all');
    setAudienceFilter('all');
    setSelectedAnnouncements([]);
  };

  const getTypeBadgeClass = (type: string) => {
    switch (type) {
      case 'System': return 'bg-purple-50 text-purple-700 border border-purple-150';
      case 'Feature': return 'bg-emerald-50 text-emerald-700 border border-emerald-150';
      case 'Events': return 'bg-orange-50 text-orange-700 border border-orange-150';
      case 'Update': return 'bg-blue-50 text-blue-700 border border-blue-150';
      case 'Holiday': return 'bg-emerald-50 text-emerald-700 border border-emerald-150';
      case 'Policy': return 'bg-rose-50 text-rose-700 border border-rose-150';
      default: return 'bg-slate-50 text-slate-700 border border-slate-150';
    }
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Published':
        return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
      case 'Scheduled':
        return 'bg-orange-50 text-orange-700 border border-orange-255';
      case 'Draft':
        return 'bg-slate-100 text-slate-600 border border-slate-200';
      default:
        return 'bg-slate-50 text-slate-500 border border-slate-200';
    }
  };

  // Filtered announcements calculation
  const filteredAnnouncements = useMemo(() => {
    return announcements.filter(ann => {
      const matchSearch = 
        ann.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ann.desc.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchStatus = 
        statusFilter === 'all' || 
        ann.status.toLowerCase() === statusFilter.toLowerCase();
      
      const matchType = 
        typeFilter === 'all' || 
        ann.type.toLowerCase() === typeFilter.toLowerCase();

      const matchAudience = 
        audienceFilter === 'all' || 
        ann.audience.toLowerCase().replace(' ', '') === audienceFilter.toLowerCase();

      return matchSearch && matchStatus && matchType && matchAudience;
    });
  }, [announcements, searchTerm, statusFilter, typeFilter, audienceFilter]);

  const totalCount = announcements.length;
  const publishedCount = announcements.filter(a => a.status === 'Published').length;
  const scheduledCount = announcements.filter(a => a.status === 'Scheduled').length;
  const draftsCount = announcements.filter(a => a.status === 'Draft').length;

  return (
    <div className="h-screen w-full bg-gray-50 flex flex-col overflow-hidden text-gray-700">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-5 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 border border-violet-100 shrink-0">
            <Megaphone className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[18px] font-bold text-gray-900 leading-tight">Announcements</h1>
            <p className="text-xs text-gray-500 leading-none mt-1">Create, manage and publish announcements for your platform.</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <Link
            href="/super-admin/reports"
            className="inline-flex items-center justify-center gap-1.5 h-9 rounded-lg border border-gray-200 bg-white px-4 text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition shadow-xs cursor-pointer"
          >
            <BarChart3 className="h-4 w-4 text-gray-500" />
            View Reports
          </Link>
          <Link
            href="/super-admin/announcements/new"
            className="inline-flex items-center justify-center gap-1.5 h-9 rounded-lg bg-violet-600 px-4 text-xs font-semibold text-white hover:bg-violet-700 transition shadow-xs cursor-pointer"
          >
            <Plus className="h-4 w-4 text-white" />
            New Announcement
          </Link>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="px-5 pt-3 shrink-0">
        <section className="grid gap-4 grid-cols-4">
          {/* Card 1: Total Announcements */}
          <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white p-3 shadow-sm hover:border-violet-300 hover:shadow-[0_10px_20px_-5px_rgba(124,58,237,0.2)] transition-all duration-200 ease-in-out h-[82px]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-violet-50 text-violet-600 border-violet-100">
              <FileText className="h-4.5 w-4.5" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block leading-none">Total Announcements</p>
              <p className="text-base font-bold text-slate-800 leading-tight block mt-1">{totalCount}</p>
              <p className="text-[10px] font-medium text-slate-400 leading-none mt-1 block truncate">All time</p>
            </div>
          </div>

          {/* Card 2: Published */}
          <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white p-3 shadow-sm hover:border-emerald-300 hover:shadow-[0_10px_20px_-5px_rgba(16,185,129,0.2)] transition-all duration-200 ease-in-out h-[82px]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-emerald-50 text-emerald-600 border-emerald-100">
              <Megaphone className="h-4.5 w-4.5" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block leading-none">Published</p>
              <p className="text-base font-bold text-slate-800 leading-tight block mt-1">{publishedCount}</p>
              <p className="text-[10px] font-medium text-slate-400 leading-none mt-1 block truncate">Active announcements</p>
            </div>
          </div>

          {/* Card 3: Scheduled */}
          <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white p-3 shadow-sm hover:border-amber-300 hover:shadow-[0_10px_20px_-5px_rgba(245,158,11,0.2)] transition-all duration-200 ease-in-out h-[82px]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-amber-50 text-amber-600 border-amber-100">
              <Clock className="h-4.5 w-4.5" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block leading-none">Scheduled</p>
              <p className="text-base font-bold text-slate-800 leading-tight block mt-1">{scheduledCount}</p>
              <p className="text-[10px] font-medium text-slate-400 leading-none mt-1 block truncate">Upcoming announcements</p>
            </div>
          </div>

          {/* Card 4: Drafts */}
          <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white p-3 shadow-sm hover:border-rose-300 hover:shadow-[0_10px_20px_-5px_rgba(244,63,94,0.2)] transition-all duration-200 ease-in-out h-[82px]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-rose-50 text-rose-500 border-rose-100">
              <Archive className="h-4.5 w-4.5" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block leading-none">Drafts</p>
              <p className="text-base font-bold text-slate-800 leading-tight block mt-1">{draftsCount}</p>
              <p className="text-[10px] font-medium text-slate-400 leading-none mt-1 block truncate">Not published yet</p>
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
              placeholder="Search announcements..."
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
                      checked={selectedAnnouncements.length === filteredAnnouncements.length && filteredAnnouncements.length > 0}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedAnnouncements(filteredAnnouncements.map(ann => ann.id));
                        } else {
                          setSelectedAnnouncements([]);
                        }
                      }}
                    />
                  </th>
                  <th style={{ width: "35%" }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200">Title</th>
                  <th style={{ width: "10%" }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200">Type</th>
                  <th style={{ width: "15%" }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200">Audience</th>
                  <th style={{ width: "10%" }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200">Status</th>
                  <th style={{ width: "12%" }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200">Published / Scheduled</th>
                  <th style={{ width: "15%" }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200">Created By</th>
                  <th style={{ width: "8%" }} className="py-2.5 px-3 text-center font-bold border-b border-gray-200">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-400 text-xs font-semibold">
                      Loading announcements...
                    </td>
                  </tr>
                ) : filteredAnnouncements.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-slate-400 text-xs font-semibold">
                      No announcements found. Click &quot;New Announcement&quot; above to create one.
                    </td>
                  </tr>
                ) : (
                  filteredAnnouncements.map((ann, index) => {
                    return (
                      <tr key={ann.id} className={`${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'} hover:bg-slate-50 transition-colors h-12`}>
                        {/* Checkbox */}
                        <td className="py-2 px-3 text-center border-b border-gray-100">
                          <input
                            type="checkbox"
                            checked={selectedAnnouncements.includes(ann.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedAnnouncements([...selectedAnnouncements, ann.id]);
                              } else {
                                setSelectedAnnouncements(selectedAnnouncements.filter(id => id !== ann.id));
                              }
                            }}
                            className="h-3.5 w-3.5 rounded border-gray-300 text-violet-600 focus:ring-violet-500 cursor-pointer"
                          />
                        </td>

                        {/* Title & Description */}
                        <td className="py-2 px-3 border-b border-gray-100">
                          <div className="flex items-start gap-2.5">
                            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600 border border-blue-100 shrink-0 mt-0.5">
                              <Megaphone className="h-3.5 w-3.5" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-[11px] font-bold text-gray-900 leading-snug">{ann.title}</div>
                              <div className="text-[10px] text-gray-400 mt-0.5 max-w-[340px] truncate leading-normal">{ann.desc}</div>
                            </div>
                          </div>
                        </td>

                        {/* Type Badge */}
                        <td className="py-2 px-3 border-b border-gray-100">
                          <span className={`inline-block rounded px-2 py-0.5 text-[9px] font-bold leading-none ${getTypeBadgeClass(ann.type)}`}>
                            {ann.type}
                          </span>
                        </td>

                        {/* Audience */}
                        <td className="py-2 px-3 border-b border-gray-100">
                          <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-slate-600">
                            <Users className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                            {ann.audience}
                          </div>
                        </td>

                        {/* Status Badge */}
                        <td className="py-2 px-3 border-b border-gray-100">
                          <span className={`inline-flex rounded px-2 py-0.5 text-[9px] font-bold leading-none ${getStatusBadgeClass(ann.status)}`}>
                            {ann.status}
                          </span>
                        </td>

                        {/* Published / Scheduled */}
                        <td className="py-2 px-3 border-b border-gray-100 whitespace-nowrap">
                          <div className="text-[10px] font-semibold text-slate-600 leading-tight">
                            {ann.publishedDate}
                          </div>
                          {ann.publishedTime && (
                            <div className="text-[9px] text-slate-400 leading-none mt-0.5">
                              {ann.publishedTime}
                            </div>
                          )}
                        </td>

                        {/* Created By details */}
                        <td className="py-2 px-3 border-b border-gray-100">
                          <div className="flex items-center gap-2">
                            <img
                              src={ann.avatar}
                              alt={ann.createdBy}
                              className="h-7 w-7 rounded-full shrink-0 border border-gray-200"
                            />
                            <div className="min-w-0 text-left">
                              <div className="text-[11px] font-bold text-gray-900 leading-tight">{ann.createdBy}</div>
                              <div className="text-[9px] text-gray-400 truncate leading-none mt-0.5">{ann.email}</div>
                            </div>
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="py-2 px-3 border-b border-gray-100 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button className="h-6 w-6 inline-flex items-center justify-center rounded border border-gray-200 bg-white text-gray-400 hover:border-violet-300 hover:text-violet-600 hover:bg-violet-50 transition cursor-pointer">
                              <Eye className="h-3 w-3" />
                            </button>
                            <button className="h-6 w-6 inline-flex items-center justify-center rounded border border-gray-200 bg-white text-gray-400 hover:border-violet-300 hover:text-violet-600 hover:bg-violet-50 transition cursor-pointer">
                              <Edit className="h-3 w-3" />
                            </button>
                            <button className="h-6 w-6 inline-flex items-center justify-center rounded border border-gray-200 bg-white text-gray-400 hover:border-violet-300 hover:text-violet-600 hover:bg-violet-50 transition cursor-pointer">
                              <MoreVertical className="h-3 w-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="bg-white border-t border-gray-200 px-4 py-2 flex items-center justify-between shrink-0 h-11">
            <div className="text-[11px] text-gray-400 font-medium">
              Showing {filteredAnnouncements.length > 0 ? 1 : 0} to {filteredAnnouncements.length} of {totalCount} announcements
            </div>

            <div className="flex items-center gap-1.5">
              <button
                disabled
                className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 bg-white text-gray-300 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-bold"
              >
                «
              </button>
              <button
                disabled
                className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 bg-white text-gray-300 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-bold"
              >
                ‹
              </button>

              {[1, 2, 3, 4].map(pageNum => (
                <button
                  key={pageNum}
                  className={`flex h-6 w-6 items-center justify-center rounded text-[11px] font-bold transition cursor-pointer ${
                    pageNum === 1
                      ? 'bg-violet-600 text-white shadow-xs'
                      : 'border border-gray-200 bg-white text-gray-500 hover:bg-violet-50 hover:text-violet-600'
                  }`}
                >
                  {pageNum}
                </button>
              ))}

              <span>...</span>

              <button
                className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 bg-white text-gray-400 hover:bg-violet-50 hover:text-violet-600 transition cursor-pointer text-[11px] font-bold"
              >
                ›
              </button>
              <button
                className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 bg-white text-gray-400 hover:bg-violet-50 hover:text-violet-600 transition cursor-pointer text-[11px] font-bold"
              >
                »
              </button>

              {/* Page Size Selector */}
              <div className="relative ml-1">
                <select
                  value={10}
                  onChange={() => {}}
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
    </div>
  );
}
