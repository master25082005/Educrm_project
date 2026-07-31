"use client";

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { supabase, STUDENT_ID } from '@/lib/supabase';
import { Loader2 } from 'lucide-react';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  XCircle,
  ChevronRight,
  Home,
  X,
  SlidersHorizontal,
  ChevronLeft,
  FileCheck,
  HelpCircle,
  Info,
  ExternalLink
} from 'lucide-react';

interface RecommendedJob {
  id: number;
  company: string;
  role: string;
  isNew: boolean;
  type: string;
  location: string;
  applyBy: string;
  logoText: string;
  logoBg: string;
}

interface ApplicationStatusItem {
  id: number;
  company: string;
  role: string;
  stage: string;
  status: 'Completed' | 'In Progress' | 'Scheduled' | 'Applied' | 'Interview' | 'Offered' | 'Rejected';
  appliedOn: string;
  logoText: string;
  logoBg: string;
}

interface DriveItem {
  id: number;
  month: string;
  day: string;
  title: string;
  time: string;
  type: string;
  isRegistered: boolean;
}

export default function PlacementPage() {
  const [recommendedJobs, setRecommendedJobs] = useState<RecommendedJob[]>([]);
  const [applications, setApplications] = useState<ApplicationStatusItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const { data: pData } = await supabase
        .from('placements')
        .select('*')
        .eq('student_id', STUDENT_ID)
        .order('created_at', { ascending: false });

      if (pData) {
        const applied = pData.filter((p: any) => p.status === 'Applied' || p.status === 'Shortlisted' || p.status === 'Interview' || p.status === 'Offered');
        const openings = pData.filter((p: any) => p.status === 'Applied');

        setRecommendedJobs(openings.map((p: any, idx: number) => ({
          id: idx + 1,
          company: p.company,
          role: p.role || '',
          isNew: idx === 0,
          type: 'Full Time',
          location: p.location || 'Remote',
          applyBy: p.applied_date || '',
          logoText: p.company.slice(0, 3).toLowerCase(),
          logoBg: 'bg-indigo-50 text-indigo-600 font-extrabold',
        })));

        setApplications(applied.map((p: any, idx: number) => ({
          id: p.id,
          company: p.company,
          role: p.role || '',
          stage: p.status,
          status: p.status,
          appliedOn: p.applied_date || '',
          logoText: p.company.slice(0, 3).toLowerCase(),
          logoBg: 'bg-indigo-50 text-indigo-600',
        })));
      }
      setLoading(false);
    };
    fetchData();
  }, []);


  const [selectedJobToApply, setSelectedJobToApply] = useState<RecommendedJob | null>(null);

  // Stats
  const stats = useMemo(() => {
    const active = recommendedJobs.length;
    const applied = applications.length;
    const interviews = applications.filter(a => a.status === 'Interview' || a.status === 'Scheduled' || a.status === 'In Progress').length;
    const offers = applications.filter(a => a.status === 'Offered').length;
    const rejected = applications.filter(a => a.status === 'Rejected').length;
    return { active, applied, interviews, offers, rejected };
  }, [recommendedJobs, applications]);

  // Confirm Application
  const handleConfirmApply = () => {
    if (!selectedJobToApply) return;

    // Add to applications
    const newApp: ApplicationStatusItem = {
      id: Date.now(),
      company: selectedJobToApply.company.split(' ')[0],
      role: selectedJobToApply.company,
      stage: "Applied",
      status: "Applied",
      appliedOn: new Date().toLocaleDateString(),
      logoText: selectedJobToApply.logoText,
      logoBg: selectedJobToApply.logoBg
    };

    setApplications([newApp, ...applications]);

    // Remove from recommended list
    setRecommendedJobs(recommendedJobs.filter(j => j.id !== selectedJobToApply.id));

    setSelectedJobToApply(null);
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-emerald-50 text-emerald-700 border border-emerald-100';
      case 'In Progress': return 'bg-blue-50 text-blue-700 border border-blue-100';
      case 'Scheduled': return 'bg-orange-50 text-orange-700 border border-orange-100';
      case 'Offered': return 'bg-green-50 text-green-700 border border-green-100';
      case 'Rejected': return 'bg-rose-50 text-rose-700 border border-rose-100';
      default: return 'bg-purple-50 text-purple-700 border border-purple-100';
    }
  };

  return (
    <div className="px-4 pt-4 pb-8 md:px-6 md:pt-4 md:pb-12 bg-[#f8fafc] flex-1 flex flex-col space-y-1.5 font-sans">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold select-none flex-shrink-0 mb-3">
        <Link href="/student/dashboard" className="flex items-center gap-1 hover:text-indigo-600 transition-colors">
          <Home className="h-2.5 w-2.5 text-slate-400" />
          <span>Dashboard</span>
        </Link>
        <ChevronRight className="h-2 w-2 text-slate-300" />
        <span className="text-indigo-600 font-bold">Placement</span>
      </div>

      {/* Page Header */}
      <div className="flex items-center justify-between w-full flex-shrink-0 mb-4">
        <div>
          <h1 className="text-sm font-black text-slate-800 tracking-tight leading-tight">Placement</h1>
          <p className="text-[10px] text-slate-500 font-medium mt-0.5">
            Explore placement opportunities and track your progress.
          </p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 flex-shrink-0 mb-1.5">
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-indigo-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <Briefcase className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-[11px] font-black text-slate-800 leading-none">{stats.active}</span>
            <span className="text-[9px] text-slate-500 font-medium leading-none mt-1">Active Opportunities</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-emerald-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <CheckCircle2 className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-[11px] font-black text-slate-800 leading-none">{stats.applied}</span>
            <span className="text-[9px] text-slate-500 font-medium leading-none mt-1">Applied</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-orange-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-600 border border-orange-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <Clock className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-[11px] font-black text-slate-800 leading-none">{stats.interviews}</span>
            <span className="text-[9px] text-slate-500 font-medium leading-none mt-1">Interviews Scheduled</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-blue-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600 border border-blue-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <FileCheck className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-[11px] font-black text-slate-800 leading-none">{stats.offers}</span>
            <span className="text-[9px] text-slate-500 font-medium leading-none mt-1">Offers Received</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3 col-span-2 md:col-span-1 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-rose-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600 border border-rose-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <XCircle className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-[11px] font-black text-slate-800 leading-none">{stats.rejected}</span>
            <span className="text-[9px] text-slate-500 font-medium leading-none mt-1">Rejected</span>
          </div>
        </div>
      </div>

      {/* Layout Split Grid */}
      <div className="grid grid-cols-12 gap-4 items-stretch">
        {/* Left Column: Recommended Opportunities (Span 5) */}
        <div className="col-span-5 bg-white border border-slate-200/60 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex-1">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 flex-shrink-0 mb-2">
              <h2 className="text-[11px] font-black text-slate-800 uppercase tracking-wider">Recommended Opportunities</h2>
            </div>

            <div className="divide-y divide-slate-100">
              {recommendedJobs.map((job) => (
                <div key={job.id} className="py-1.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {/* Logo */}
                    <div className={`h-8 w-12 rounded shrink-0 border border-slate-100 flex items-center justify-center text-[7.5px] uppercase font-black ${job.logoBg}`}>
                      {job.logoText}
                    </div>

                    {/* Meta */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="block text-[10px] font-black text-slate-800 truncate leading-tight">
                          {job.company}
                        </span>
                        {job.isNew && (
                          <span className="bg-indigo-50 text-indigo-600 border border-indigo-100 font-extrabold text-[6.5px] px-1 rounded-sm uppercase tracking-wide leading-none">
                            New
                          </span>
                        )}
                      </div>
                      <span className="block text-[8px] text-slate-400 font-semibold mt-0.5">{job.role}</span>
                      {/* Tags */}
                      <div className="flex items-center gap-1.5 mt-1.5 text-[7px] font-bold">
                        <span className="bg-blue-50 text-blue-700 border border-blue-100 px-1.5 py-0.25 rounded uppercase tracking-wider">
                          {job.type}
                        </span>
                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-1.5 py-0.25 rounded uppercase tracking-wider">
                          {job.location}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Action */}
                  <div className="text-right shrink-0 flex flex-col justify-center items-end">
                    <span className="block text-[7.5px] text-slate-400 font-semibold mb-1">Apply by {job.applyBy}</span>
                    <button
                      onClick={() => setSelectedJobToApply(job)}
                      className="border border-indigo-200 hover:border-indigo-300 text-indigo-600 hover:bg-indigo-50/50 rounded-lg py-1 px-3.5 text-[9px] font-black tracking-wide cursor-pointer transition-colors"
                    >
                      Apply by &rarr;
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button className="border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 font-semibold rounded-lg py-1.5 px-3.5 text-[9px] w-fit mx-auto mt-3 transition-colors block text-center cursor-pointer">
            View All Opportunities
          </button>
        </div>

        {/* Right Column: Application Status (Span 7) */}
        <div className="col-span-7 bg-white border border-slate-200/60 rounded-xl p-4 flex flex-col justify-between">
          <div className="flex-1">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 flex-shrink-0 mb-3">
              <h2 className="text-[11px] font-black text-slate-800 uppercase tracking-wider">Application Status</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[9px] font-bold text-slate-700">
                <thead>
                  <tr className="border-b border-slate-100 text-[8px] font-black text-slate-400 uppercase select-none">
                    <th className="py-2 pl-2">Company</th>
                    <th className="py-2">Role</th>
                    <th className="py-2 text-center">Stage</th>
                    <th className="py-2 text-center">Status</th>
                    <th className="py-2 text-center">Applied On</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/40 transition-colors">
                      {/* Company Logo and Name */}
                      <td className="py-2.5 pl-2 align-middle">
                        <div className="flex items-center gap-2">
                          <div className={`h-6 w-9 rounded shrink-0 border border-slate-100 flex items-center justify-center text-[7px] uppercase font-black ${app.logoBg}`}>
                            {app.logoText}
                          </div>
                          <span className="text-[9.5px] font-black text-slate-800">{app.company}</span>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="py-2.5 text-slate-600 align-middle">
                        {app.role}
                      </td>

                      {/* Stage */}
                      <td className="py-2.5 text-center text-slate-600 align-middle">
                        {app.stage}
                      </td>

                      {/* Status badge */}
                      <td className="py-2.5 text-center align-middle">
                        <span className={`inline-flex px-1.5 py-0.5 rounded text-[7px] font-black uppercase ${getStatusBadgeClass(app.status)}`}>
                          {app.status}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="py-2.5 text-center text-slate-500 align-middle">
                        {app.appliedOn}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <button className="border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 font-semibold rounded-lg py-1.5 px-3.5 text-[9px] w-fit mx-auto mt-3.5 transition-colors block text-center cursor-pointer">
            View All Applications
          </button>
        </div>
      </div>

      {/* Job Apply Confirmation Modal */}
      {selectedJobToApply && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <span className="text-[10px] font-black text-indigo-600 uppercase tracking-wide">Confirm Job Application</span>
              <button
                onClick={() => setSelectedJobToApply(null)}
                className="h-5 w-5 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer text-xs"
              >
                <X className="h-3 w-3" />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 space-y-3">
              <p className="text-[9.5px] text-slate-600 font-semibold leading-relaxed">
                Confirm submission of your student profile to <strong className="text-slate-800 font-bold">{selectedJobToApply.company}</strong> for the role of <strong className="text-slate-800 font-bold">{selectedJobToApply.role}</strong>?
              </p>

              <div className="bg-slate-50 rounded-lg p-3 border border-slate-100 text-[8px] text-slate-500 space-y-1">
                <div><strong>Location:</strong> {selectedJobToApply.location}</div>
                <div><strong>Job Type:</strong> {selectedJobToApply.type}</div>
                <div><strong>Verify Eligibility:</strong> GPA 8.5/10 (Eligible)</div>
                <div><strong>Profile details attached:</strong> Anjali Verma (Resume: v4_anjali.pdf)</div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex justify-end gap-1.5">
              <button
                onClick={() => setSelectedJobToApply(null)}
                className="bg-white border border-slate-200 text-slate-700 font-semibold text-[9px] rounded-lg px-3.5 py-1.5 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmApply}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-[9px] rounded-lg px-3.5 py-1.5 transition-colors cursor-pointer"
              >
                Confirm & Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
