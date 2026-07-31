"use client";

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { supabase, STUDENT_ID } from '@/lib/supabase';
import { Loader2 } from 'lucide-react';
import {
  Briefcase,
  CheckCircle2,
  Clock,
  Award,
  XCircle,
  ChevronRight,
  Home,
  X
} from 'lucide-react';

interface AvailableInternship {
  id: number;
  role: string;
  company: string;
  logoText: string;
  logoBg: string;
  locationType: 'Remote' | 'Hybrid' | 'On-site';
  jobType: string;
  applyBy: string;
}

interface AppliedInternship {
  id: number;
  role: string;
  company: string;
  logoText: string;
  logoBg: string;
  appliedDate: string;
  locationType: 'Remote' | 'Hybrid' | 'On-site';
  status: 'In Progress' | 'Completed' | 'Rejected';
}

export default function InternshipsPage() {
  const [availableJobs, setAvailableJobs] = useState<AvailableInternship[]>([]);
  const [appliedJobs, setAppliedJobs] = useState<AppliedInternship[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('internships')
        .select('*')
        .eq('student_id', STUDENT_ID)
        .order('created_at', { ascending: false });

      if (data) {
        const available = data.filter((i: any) => !i.applied_date);
        const applied = data.filter((i: any) => !!i.applied_date);

        setAvailableJobs(available.map((i: any, idx: number) => ({
          id: idx + 1,
          role: i.role,
          company: i.company,
          logoText: i.company.slice(0, 3).toLowerCase(),
          logoBg: 'bg-indigo-50 text-indigo-600',
          locationType: (i.location_type || 'Remote') as 'Remote' | 'Hybrid' | 'On-site',
          jobType: i.job_type || 'Full Time',
          applyBy: i.apply_by || '',
        })));

        setAppliedJobs(applied.map((i: any) => ({
          id: i.id,
          role: i.role,
          company: i.company,
          logoText: i.company.slice(0, 3).toLowerCase(),
          logoBg: 'bg-indigo-50 text-indigo-600',
          appliedDate: i.applied_date,
          locationType: (i.location_type || 'Remote') as 'Remote' | 'Hybrid' | 'On-site',
          status: (i.status || 'In Progress') as 'In Progress' | 'Completed' | 'Rejected',
        })));
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  // Modal State
  const [selectedApplyJob, setSelectedApplyJob] = useState<AvailableInternship | null>(null);

  // Computations
  const stats = useMemo(() => {
    const available = availableJobs.length;
    const applied = appliedJobs.length;
    const inProgress = appliedJobs.filter(j => j.status === 'In Progress').length;
    const completed = appliedJobs.filter(j => j.status === 'Completed').length;
    const rejected = appliedJobs.filter(j => j.status === 'Rejected').length;
    return { available, applied, inProgress, completed, rejected };
  }, [availableJobs, appliedJobs]);

  // Handle job application confirmation
  const handleConfirmApply = () => {
    if (!selectedApplyJob) return;

    // Add to applied jobs
    const newApplied: AppliedInternship = {
      id: Date.now(),
      role: selectedApplyJob.role,
      company: selectedApplyJob.company,
      logoText: selectedApplyJob.logoText,
      logoBg: selectedApplyJob.logoBg,
      appliedDate: "May 23, 2025",
      locationType: selectedApplyJob.locationType,
      status: "In Progress"
    };

    setAppliedJobs([newApplied, ...appliedJobs]);

    // Remove from available jobs
    setAvailableJobs(availableJobs.filter(j => j.id !== selectedApplyJob.id));

    setSelectedApplyJob(null);
  };

  const getLocationTypeBadgeClass = (type: string) => {
    switch (type) {
      case 'Remote': return 'bg-blue-50 text-blue-700 border border-blue-100';
      case 'Hybrid': return 'bg-teal-50 text-teal-700 border border-teal-100';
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
        <span className="text-indigo-600 font-bold">Internships</span>
      </div>

      {/* Page Header */}
      <div className="flex items-center justify-between w-full flex-shrink-0 mb-4">
        <div>
          <h1 className="text-sm font-black text-slate-800 tracking-tight leading-tight">Internships</h1>
          <p className="text-[10px] text-slate-500 font-medium mt-0.5">
            Find and apply for internships that help you learn and grow.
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
            <span className="text-[11px] font-black text-slate-800 leading-none">{stats.available}</span>
            <span className="text-[9px] text-slate-500 font-medium leading-none mt-1">Available Internships</span>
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
            <span className="text-[11px] font-black text-slate-800 leading-none">{stats.inProgress}</span>
            <span className="text-[9px] text-slate-500 font-medium leading-none mt-1">In Progress</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-blue-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600 border border-blue-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <Award className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-[11px] font-black text-slate-800 leading-none">{stats.completed}</span>
            <span className="text-[9px] text-slate-500 font-medium leading-none mt-1">Completed</span>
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

      {/* Main Split Columns */}
      <div className="grid grid-cols-12 gap-4 items-stretch">
        {/* Left Column: Available Internships (Span 7) */}
        <div className="col-span-7 bg-white border border-slate-200/60 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 flex-shrink-0">
              <h2 className="text-[11px] font-black text-slate-800 uppercase tracking-wider">Available Internships</h2>
            </div>

            <div className="divide-y divide-slate-100 mt-2 space-y-0.5">
              {availableJobs.map((job) => (
                <div key={job.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    {/* Logo */}
                    <div className={`h-8 w-12 rounded shrink-0 border border-slate-100 flex items-center justify-center text-[8px] uppercase font-black tracking-wide ${job.logoBg}`}>
                      {job.logoText}
                    </div>

                    {/* Meta */}
                    <div className="min-w-0">
                      <span className="block text-[10px] font-black text-slate-800 truncate leading-tight">
                        {job.role}
                      </span>
                      <span className="block text-[8px] text-slate-400 font-semibold mt-0.5">{job.company}</span>
                      {/* Tags */}
                      <div className="flex items-center gap-1.5 mt-1.5 text-[7px] font-bold">
                        <span className={`px-1.5 py-0.25 rounded border uppercase tracking-wider ${getLocationTypeBadgeClass(job.locationType)}`}>
                          {job.locationType}
                        </span>
                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-1.5 py-0.25 rounded uppercase tracking-wider">
                          {job.jobType}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions column */}
                  <div className="text-right shrink-0 flex flex-col justify-center items-end">
                    <span className="block text-[7.5px] text-slate-400 font-semibold mb-1.5">Apply by {job.applyBy}</span>
                    <button
                      onClick={() => setSelectedApplyJob(job)}
                      className="border border-indigo-200 hover:border-indigo-300 text-indigo-600 hover:bg-indigo-50/50 rounded-lg py-1 px-3.5 text-[9px] font-black tracking-wide transition-colors cursor-pointer"
                    >
                      Apply Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: My Internships (Span 5) */}
        <div className="col-span-5 bg-white border border-slate-200/60 rounded-xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100 flex-shrink-0">
              <h2 className="text-[11px] font-black text-slate-800 uppercase tracking-wider">My Internships</h2>
            </div>

            <div className="divide-y divide-slate-100 mt-2">
              {appliedJobs.map((applied) => (
                <div key={applied.id} className="py-2.5 flex items-center justify-between hover:bg-slate-50/20 px-1 rounded transition-colors">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`h-7 w-10 rounded shrink-0 border border-slate-100 flex items-center justify-center text-[7px] uppercase font-black ${applied.logoBg}`}>
                      {applied.logoText}
                    </div>

                    <div className="min-w-0">
                      <span className="block text-[9.5px] font-black text-slate-800 truncate leading-tight">
                        {applied.role}
                      </span>
                      <span className="block text-[7.5px] text-slate-400 font-semibold mt-0.5">{applied.company}</span>
                      <span className="block text-[7px] text-slate-400 font-semibold mt-1">
                        Applied on {applied.appliedDate} • {applied.locationType}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[7px] font-black border ${
                        applied.status === 'Completed'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : applied.status === 'In Progress'
                          ? 'bg-indigo-50 text-indigo-700 border-indigo-100'
                          : 'bg-rose-50 text-rose-700 border-rose-100'
                      }`}
                    >
                      {applied.status}
                    </span>

                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>



      {/* Confirm Apply Modal */}
      {selectedApplyJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <span className="text-[10px] font-black text-indigo-600 uppercase tracking-wide">Internship Application</span>
              <button
                onClick={() => setSelectedApplyJob(null)}
                className="h-5 w-5 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer text-xs"
              >
                <X className="h-3 w-3" />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 space-y-3">
              <p className="text-[9.5px] text-slate-600 font-semibold leading-relaxed">
                Are you sure you want to submit your application for the position of <strong className="text-slate-800 font-bold">{selectedApplyJob.role}</strong> at <strong className="text-slate-800 font-bold">{selectedApplyJob.company}</strong>?
              </p>

              <div className="bg-slate-50 rounded-lg p-3 border border-slate-100 text-[8px] text-slate-500 space-y-1">
                <div><strong>Location:</strong> {selectedApplyJob.locationType}</div>
                <div><strong>Job Type:</strong> {selectedApplyJob.jobType}</div>
                <div><strong>Deadline:</strong> {selectedApplyJob.applyBy}</div>
                <div><strong>Profile details attached:</strong> Anjali Verma (Resume: v4_anjali.pdf)</div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex justify-end gap-1.5">
              <button
                onClick={() => setSelectedApplyJob(null)}
                className="bg-white border border-slate-200 text-slate-700 font-semibold text-[9px] rounded-lg px-3.5 py-1.5 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmApply}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-[9px] rounded-lg px-3.5 py-1.5 transition-colors cursor-pointer"
              >
                Confirm & Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
