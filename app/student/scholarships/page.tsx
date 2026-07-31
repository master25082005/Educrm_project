"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { jsPDF } from 'jspdf';
import {
  Award,
  CreditCard,
  Hourglass,
  CheckCircle,
  Gift,
  AlertCircle,
  Download,
  Home,
  ChevronRight,
  Search,
  SlidersHorizontal,
  Eye,
  ExternalLink,
  BookOpen,
  Users,
  BarChart2,
  HelpCircle,
  Headphones,
  Info
} from 'lucide-react';
import { supabase, STUDENT_ID } from '@/lib/supabase';

interface Scholarship {
  id?: string | number;
  name: string;
  description: string;
  type: 'Merit Based' | 'Need Based';
  academicYear: string;
  amount: number;
  benefitDetail: string;
  status: 'Awarded' | 'Under Review' | 'Not Eligible' | 'Expired';
  awardedOn: string;
  validTill: string;
}

const defaultScholarships: Scholarship[] = [
  {
    id: 1,
    name: 'Merit Excellence Scholarship',
    description: 'Awarded for outstanding academic performance in Semester 1 & 2',
    type: 'Merit Based',
    academicYear: '2024 - 2025',
    amount: 25000,
    benefitDetail: '50% Tuition Fee Concession',
    status: 'Awarded',
    awardedOn: 'Aug 15, 2024',
    validTill: 'May 31, 2025'
  },
  {
    id: 2,
    name: 'Early Bird Enrollment Grant',
    description: 'Financial assistance for early admission confirmees',
    type: 'Need Based',
    academicYear: '2024 - 2025',
    amount: 10000,
    benefitDetail: 'Direct Tuition Deduction',
    status: 'Awarded',
    awardedOn: 'Jul 01, 2024',
    validTill: 'May 31, 2025'
  },
  {
    id: 3,
    name: 'National Talent Reward',
    description: 'Under review for top rankers in state competitive entrance test',
    type: 'Merit Based',
    academicYear: '2024 - 2025',
    amount: 15000,
    benefitDetail: '25% Annual Grant',
    status: 'Under Review',
    awardedOn: 'Pending Review',
    validTill: 'Jun 30, 2025'
  }
];

export default function ScholarshipsPage() {
  const [activeTab, setActiveTab] = useState<'All' | 'Awarded' | 'Pending' | 'NotEligible' | 'Expired'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [scholarships, setScholarships] = useState<Scholarship[]>(defaultScholarships);
  const [loading, setLoading] = useState(false);

  const fetchScholarships = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('scholarships')
        .select('*')
        .or(`student_id.eq.${STUDENT_ID},student_id.is.null`);

      if (error) {
        console.warn('Error fetching scholarships from Supabase, keeping defaults:', error);
      } else if (data && data.length > 0) {
        const formatted: Scholarship[] = data.map((item: any) => ({
          id: item.id,
          name: item.name || item.title || 'Academic Scholarship',
          description: item.description || item.details || 'Institutional academic benefit',
          type: item.type === 'Need Based' ? 'Need Based' : 'Merit Based',
          academicYear: item.academic_year || item.year || '2024 - 2025',
          amount: Number(item.amount) || 0,
          benefitDetail: item.benefit_detail || item.benefit || 'Tuition Concession',
          status: (item.status === 'Awarded' || item.status === 'Approved') ? 'Awarded' :
                  (item.status === 'Not Eligible' || item.status === 'Rejected') ? 'Not Eligible' :
                  (item.status === 'Expired') ? 'Expired' : 'Under Review',
          awardedOn: item.awarded_on || item.created_at ? new Date(item.awarded_on || item.created_at).toLocaleDateString() : 'N/A',
          validTill: item.valid_till || item.expiry_date || 'May 31, 2025'
        }));
        setScholarships(formatted);
      }
    } catch (err) {
      console.warn('Unexpected error loading scholarships:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScholarships();

    const channel = supabase
      .channel('student-scholarships-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'scholarships' }, () => {
        fetchScholarships();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredScholarships = scholarships.filter(s => {
    if (activeTab === 'Awarded' && s.status !== 'Awarded') return false;
    if (activeTab === 'Pending' && s.status !== 'Under Review') return false;
    if (activeTab === 'NotEligible' && s.status !== 'Not Eligible') return false;
    if (activeTab === 'Expired' && s.status !== 'Expired') return false;

    if (searchQuery && !s.name.toLowerCase().includes(searchQuery.toLowerCase()) && !s.description.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (statusFilter !== 'All' && s.status !== statusFilter) return false;

    return true;
  });

  const handleDownloadScholarshipCertificate = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });

    doc.setDrawColor(79, 70, 229);
    doc.setLineWidth(1.5);
    doc.rect(10, 10, 277, 190);

    doc.setDrawColor(241, 245, 249);
    doc.setLineWidth(0.5);
    doc.rect(12, 12, 273, 186);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.setTextColor(79, 70, 229);
    doc.text("SCHOLARSHIP AWARD CERTIFICATE", 148.5, 45, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(13);
    doc.setTextColor(71, 85, 105);
    doc.text("THIS IS TO CERTIFY THAT STUDENT", 148.5, 62, { align: "center" });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(15, 23, 42);
    doc.text("Student Record", 148.5, 80, { align: "center" });

    doc.setDrawColor(79, 70, 229);
    doc.setLineWidth(1);
    doc.line(80, 85, 217, 85);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(100, 116, 139);
    doc.text("has been officially awarded academic scholarships for outstanding performance.", 148.5, 98, { align: "center" });

    let yPos = 112;
    scholarships.filter(s => s.status === 'Awarded').slice(0, 3).forEach((s, idx) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(30, 41, 59);
      doc.text(`${idx + 1}. ${s.name} (Amount: INR ${s.amount.toLocaleString()} • ${s.benefitDetail})`, 148.5, yPos, { align: "center" });
      yPos += 10;
    });

    doc.setFont("helvetica", "bold");
    doc.text("Status: Verified & Active", 148.5, 155, { align: "center" });

    doc.save("Student_Scholarship_Certificate.pdf");
  };

  // Dynamic calculations for cards & charts
  const totalScholarships = scholarships.length;
  const totalAwarded = useMemo(() => scholarships.filter(s => s.status === 'Awarded').reduce((sum, s) => sum + s.amount, 0), [scholarships]);
  const pendingAmount = useMemo(() => scholarships.filter(s => s.status === 'Under Review').reduce((sum, s) => sum + s.amount, 0), [scholarships]);
  const pendingApplications = useMemo(() => scholarships.filter(s => s.status === 'Under Review').length, [scholarships]);

  const meritAmount = useMemo(() => scholarships.filter(s => s.type === 'Merit Based' && s.status === 'Awarded').reduce((sum, s) => sum + s.amount, 0), [scholarships]);
  const needAmount = useMemo(() => scholarships.filter(s => s.type === 'Need Based' && s.status === 'Awarded').reduce((sum, s) => sum + s.amount, 0), [scholarships]);

  const totalSavings = totalAwarded + pendingAmount;
  const meritPercent = totalSavings > 0 ? ((meritAmount / totalSavings) * 100).toFixed(1) : "0.0";
  const needPercent = totalSavings > 0 ? ((needAmount / totalSavings) * 100).toFixed(1) : "0.0";

  const eligibleCount = scholarships.length;
  const appliedCount = scholarships.filter(s => s.status === 'Awarded' || s.status === 'Under Review').length;
  const awardedCount = scholarships.filter(s => s.status === 'Awarded').length;
  const notEligibleCount = scholarships.filter(s => s.status === 'Not Eligible').length;
  const eligibilityPercent = eligibleCount > 0 ? Math.round(((eligibleCount - notEligibleCount) / eligibleCount) * 100) : 100;

  return (
    <div className="px-4 pt-4 pb-8 md:px-6 md:pt-4 md:pb-12 bg-[#f8fafc] flex-1 flex flex-col space-y-3 overflow-y-auto py-3 font-sans [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold select-none flex-shrink-0 mb-1">
        <Link href="/student/dashboard" className="flex items-center gap-1 hover:text-indigo-600 transition-colors">
          <Home className="h-3.5 w-3.5 text-slate-400" />
          <span>Dashboard</span>
        </Link>
        <ChevronRight className="h-3 w-3 text-slate-300" />
        <span className="text-indigo-600 font-bold">Scholarships</span>
      </div>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 w-full flex-shrink-0 mb-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100 shadow-xs">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-tight">Scholarships</h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              View and manage your scholarships, benefits and application status.
            </p>
          </div>
        </div>
        <button
          onClick={handleDownloadScholarshipCertificate}
          className="flex items-center gap-2 bg-white border border-slate-200 hover:border-indigo-300 rounded-xl py-2 px-4 text-xs sm:text-sm font-semibold text-slate-700 shadow-xs transition-all cursor-pointer self-start sm:self-auto"
        >
          <Download className="h-4 w-4 text-slate-400" />
          <span>Download Certificate</span>
        </button>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 flex-shrink-0 mb-2">
        {/* Total Scholarships */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Award className="h-5 w-5" />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-xs text-slate-500 font-medium truncate">Total Scholarships</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5">{totalScholarships}</span>
            <span className="text-xs font-semibold text-emerald-600 truncate mt-0.5">All Applied & Awarded</span>
          </div>
        </div>

        {/* Total Awarded */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <CreditCard className="h-5 w-5" />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-xs text-slate-500 font-medium truncate">Total Awarded</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5">₹{totalAwarded.toLocaleString()}</span>
            <span className="text-xs font-semibold text-indigo-600 truncate mt-0.5">Total Amount</span>
          </div>
        </div>

        {/* Pending Applications */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Hourglass className="h-5 w-5" />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-xs text-slate-500 font-medium truncate">Pending Applications</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5">{pendingApplications}</span>
            <span className="text-xs font-semibold text-amber-600 truncate mt-0.5">Under Review</span>
          </div>
        </div>

        {/* Total Disbursed */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <CheckCircle className="h-5 w-5" />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-xs text-slate-500 font-medium truncate">Total Disbursed</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5">₹{totalAwarded.toLocaleString()}</span>
            <span className="text-xs font-semibold text-blue-600 truncate mt-0.5">Disbursed Amount</span>
          </div>
        </div>

        {/* You Saved */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <Gift className="h-5 w-5" />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-xs text-slate-500 font-medium truncate">You Saved</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5">₹{totalSavings.toLocaleString()}</span>
            <span className="text-xs font-semibold text-rose-600 truncate mt-0.5">With Scholarships</span>
          </div>
        </div>
      </div>

      {/* Main Grid Section */}
      <div className="flex flex-col lg:flex-row gap-5 items-start">

        {/* Left Section */}
        <div className="flex-1 min-w-0 flex flex-col space-y-4 w-full">

          {/* Table Card */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xs flex flex-col overflow-hidden">
            {/* Header Tabs */}
            <div className="px-5 pt-4 border-b border-slate-100 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-6 sm:gap-8 pb-px overflow-x-auto select-none [&::-webkit-scrollbar]:hidden">
                {([
                  { key: 'All', label: 'All Scholarships' },
                  { key: 'Awarded', label: 'Awarded' },
                  { key: 'Pending', label: 'Pending' }
                ] as const).map(tab => {
                  const isTabActive = activeTab === tab.key;
                  return (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={`pb-3 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors relative cursor-pointer ${isTabActive
                        ? 'text-indigo-600'
                        : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                      {tab.label}
                      {isTabActive && (
                        <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-indigo-600 rounded-t-full shadow-xs"></div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filters Row */}
            <div className="py-2.5 px-4 border-b border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-start gap-3 flex-shrink-0">
              {/* Search */}
              <div className="relative w-full max-w-xs">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search scholarships..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs sm:text-sm font-medium outline-none focus:border-indigo-500 shadow-xs"
                />
              </div>
            </div>

            {/* Table Area */}
            <div className="overflow-x-auto overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              <table className="w-full border-collapse text-left min-w-[700px]">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-4">Scholarship Name</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Academic Year</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4">Awarded On</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                  {filteredScholarships.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400 font-medium">
                        No scholarships found matching your criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredScholarships.map((s, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3.5 px-4">
                          <div>
                            <span className="font-bold text-slate-900 block">{s.name}</span>
                            <span className="text-xs text-slate-500 block leading-normal mt-0.5">{s.description}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 align-middle">
                          <span className={`inline-flex px-2 py-0.5 rounded-md text-xs font-semibold ${s.type === 'Merit Based' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100' : 'bg-orange-50 text-orange-700 border border-orange-100'
                            }`}>
                            {s.type}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 font-medium align-middle">{s.academicYear}</td>
                        <td className="py-3.5 px-4 align-middle">
                          <div>
                            <span className="font-bold text-slate-900 block">₹{s.amount.toLocaleString()}</span>
                            <span className="text-xs text-slate-400 block mt-0.5">({s.benefitDetail})</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-center align-middle">
                          <span className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-full border ${s.status === 'Awarded' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                            'bg-amber-50 text-amber-700 border-amber-100'
                            }`}>
                            {s.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 font-medium align-middle">{s.awardedOn}</td>
                        <td className="py-3.5 px-4 align-middle text-right">
                          {s.status === 'Under Review' ? (
                            <button className="bg-white border border-slate-200 hover:bg-slate-50 rounded-lg py-1 px-3 text-xs font-semibold text-slate-700 shadow-xs cursor-pointer">
                              View Application
                            </button>
                          ) : (
                            <button className="flex items-center gap-1 ml-auto bg-white border border-slate-200 hover:bg-slate-50 rounded-lg py-1 px-3 text-xs font-semibold text-slate-700 shadow-xs cursor-pointer">
                              <Eye className="h-3.5 w-3.5 text-slate-400" />
                              <span>View Details</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Scholarship Benefits section */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex-shrink-0">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">Scholarship Benefits</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 flex flex-col items-center text-center">
                <div className="h-9 w-9 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-2.5 shrink-0">
                  <CreditCard className="h-4.5 w-4.5" />
                </div>
                <span className="text-xs sm:text-sm font-bold text-slate-900">Fee Discount</span>
                <span className="text-xs text-slate-500 font-medium mt-1">Reduces your tuition fee burden significantly.</span>
              </div>

              <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 flex flex-col items-center text-center">
                <div className="h-9 w-9 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mb-2.5 shrink-0">
                  <Award className="h-4.5 w-4.5" />
                </div>
                <span className="text-xs sm:text-sm font-bold text-slate-900">Academic Recognition</span>
                <span className="text-xs text-slate-500 font-medium mt-1">Recognized for your hard work and achievements.</span>
              </div>

              <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 flex flex-col items-center text-center">
                <div className="h-9 w-9 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-2.5 shrink-0">
                  <BarChart2 className="h-4.5 w-4.5" />
                </div>
                <span className="text-xs sm:text-sm font-bold text-slate-900">Better Opportunities</span>
                <span className="text-xs text-slate-500 font-medium mt-1">Opens doors to more academic opportunities.</span>
              </div>

              <div className="border border-slate-100 rounded-xl p-4 bg-slate-50/50 flex flex-col items-center text-center">
                <div className="h-9 w-9 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center mb-2.5 shrink-0">
                  <Users className="h-4.5 w-4.5" />
                </div>
                <span className="text-xs sm:text-sm font-bold text-slate-900">Community Support</span>
                <span className="text-xs text-slate-500 font-medium mt-1">Join a community of talented students.</span>
              </div>
            </div>
          </div>

        </div>

        {/* Right Section (Dynamic Real-Time Summary & Eligibility Gauges) */}
        <div className="w-full lg:w-[300px] shrink-0 flex flex-col space-y-4">

          {/* Dynamic Scholarship Summary Chart */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs select-none">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Scholarship Summary</h2>
            </div>

            <div className="flex items-center justify-center gap-4 mb-3">
              <div className="relative w-24 h-24 shrink-0">
                <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f1f5f9" strokeWidth="3.2" />
                  {/* Merit-based Segment */}
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" strokeWidth="3.2" strokeDasharray={`${meritPercent} 100`} strokeDashoffset="0" />
                  {/* Need-based Segment */}
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" strokeWidth="3.2" strokeDasharray={`${needPercent} 100`} strokeDashoffset={`-${meritPercent}`} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center leading-none text-center">
                  <span className="text-xs sm:text-sm font-bold text-slate-900">₹{totalSavings.toLocaleString()}</span>
                  <span className="text-[9px] text-slate-400 font-semibold uppercase mt-1">Total Savings</span>
                </div>
              </div>

              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                    <span>Merit Based</span>
                  </div>
                  <span className="font-bold text-slate-900">₹{meritAmount.toLocaleString()} ({meritPercent}%)</span>
                </div>
                <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0" />
                    <span>Need Based</span>
                  </div>
                  <span className="font-bold text-slate-900">₹{needAmount.toLocaleString()} ({needPercent}%)</span>
                </div>
                <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-blue-500 shrink-0" />
                    <span>Pending</span>
                  </div>
                  <span className="font-bold text-slate-900">₹{pendingAmount.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-between border-t border-slate-100 pt-3 text-xs font-semibold mt-3">
              <span className="text-slate-500">Total Savings: <span className="text-slate-900 font-bold">₹{totalSavings.toLocaleString()}</span></span>
              <span className="text-slate-500">Total Received: <span className="text-emerald-600 font-bold">₹{totalAwarded.toLocaleString()}</span></span>
            </div>
          </div>

          {/* Dynamic Eligibility Overview Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs select-none">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Eligibility Overview</h2>
            </div>
            <div className="flex items-center gap-4">
              {/* Circular gauge */}
              <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f1f5f9" strokeWidth="2.8" />
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" strokeWidth="2.8" strokeDasharray={`${eligibilityPercent} 100`} strokeDashoffset="0" />
                </svg>
                <div className="absolute flex flex-col items-center justify-center leading-none text-center">
                  <span className="text-sm font-bold text-emerald-600">{eligibilityPercent}%</span>
                  <span className="text-[9px] text-slate-400 font-semibold uppercase mt-0.5">Eligibility</span>
                </div>
              </div>

              {/* Data list */}
              <div className="flex-1 min-w-0 space-y-1.5 text-xs font-medium text-slate-600">
                <div className="flex items-center justify-between">
                  <span>Eligible Scholarships</span>
                  <span className="font-bold text-slate-900">{eligibleCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Applied</span>
                  <span className="font-bold text-slate-900">{appliedCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Awarded</span>
                  <span className="font-bold text-emerald-600">{awardedCount}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Not Eligible</span>
                  <span className="font-bold text-slate-900">{notEligibleCount}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Important Links Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs select-none">
            <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-4">Important Links</h2>
            <div className="space-y-3">
              <a href="#" className="flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-700 hover:text-indigo-600 border-b border-slate-100 pb-2 transition-colors">
                <span>Scholarship Policy</span>
                <ExternalLink className="h-4 w-4 text-slate-400" />
              </a>
              <a href="#" className="flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-700 hover:text-indigo-600 border-b border-slate-100 pb-2 transition-colors">
                <span>How to Apply</span>
                <ExternalLink className="h-4 w-4 text-slate-400" />
              </a>
              <a href="#" className="flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-700 hover:text-indigo-600 border-b border-slate-100 pb-2 transition-colors">
                <span>Terms & Conditions</span>
                <ExternalLink className="h-4 w-4 text-slate-400" />
              </a>
              <a href="#" className="flex items-center justify-between text-xs sm:text-sm font-semibold text-slate-700 hover:text-indigo-600 transition-colors">
                <span>FAQs</span>
                <ExternalLink className="h-4 w-4 text-slate-400" />
              </a>
            </div>
          </div>

          {/* Contact Support */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs select-none flex flex-col items-center text-center">
            <div className="h-10 w-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
              <Headphones className="h-5 w-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Need Help?</h3>
            <p className="text-xs text-slate-500 font-medium leading-relaxed mt-1 mb-4">
              If you have any questions or need assistance, please contact our support team.
            </p>
            <button className="w-full bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50/50 rounded-xl py-2 px-4 text-xs sm:text-sm font-semibold shadow-xs cursor-pointer transition-colors">
              Contact Support
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
