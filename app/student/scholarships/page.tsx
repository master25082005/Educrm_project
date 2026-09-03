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
import { supabase } from '@/lib/supabase';
import { fetchStudentScholarships } from '../actions';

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
  const [selectedScholarship, setSelectedScholarship] = useState<Scholarship | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedScholarship(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const fetchScholarships = async () => {
    try {
      setLoading(true);
      const { scholarships: data, error } = await fetchStudentScholarships();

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

  const totalScholarships = scholarships.length;
  const totalAwarded = useMemo(() => scholarships.filter(s => s.status === 'Awarded').reduce((sum, s) => sum + s.amount, 0), [scholarships]);
  const pendingAmount = useMemo(() => scholarships.filter(s => s.status === 'Under Review').reduce((sum, s) => sum + s.amount, 0), [scholarships]);
  const pendingApplications = useMemo(() => scholarships.filter(s => s.status === 'Under Review').length, [scholarships]);

  const meritAmount = useMemo(() => scholarships.filter(s => s.type === 'Merit Based' && s.status === 'Awarded').reduce((sum, s) => sum + s.amount, 0), [scholarships]);
  const needAmount = useMemo(() => scholarships.filter(s => s.type === 'Need Based' && s.status === 'Awarded').reduce((sum, s) => sum + s.amount, 0), [scholarships]);

  const totalSavings = totalAwarded + pendingAmount;
  const meritPercent = totalSavings > 0 ? ((meritAmount / totalSavings) * 100).toFixed(1) : "0.0";
  const needPercent = totalSavings > 0 ? ((needAmount / totalSavings) * 100).toFixed(1) : "0.0";

  return (
    <div className="px-4 pt-4 pb-8 md:px-6 md:pt-4 md:pb-12 bg-[#f8fafc] flex-1 flex flex-col space-y-3 overflow-y-auto py-3 font-sans [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-bold select-none flex-shrink-0 mb-3">
        <Link href="/student/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
          Dashboard
        </Link>
        <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
        <span className="text-[10px] font-bold text-[#64748B]">Scholarships</span>
      </div>

      {/* Page Header */}
      <div className="flex items-center justify-between w-full flex-shrink-0 mb-4">
        <div>
          <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">Scholarships</h1>
          <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
            View available and awarded scholarships and financial benefits.
          </p>
        </div>
        <button
          onClick={handleDownloadScholarshipCertificate}
          className="h-10 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white rounded-xl text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-sm hover:shadow-md transition-all self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-white" />
          <span>Download Certificate</span>
        </button>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 flex-shrink-0 mb-2.5">
        <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
            <Award className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[14px] font-bold text-slate-800 block leading-tight">{totalScholarships}</span>
            <span className="text-[14px] font-semibold text-slate-500 block">Total Scholarships</span>
          </div>
        </div>
        <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/60 flex-shrink-0">
            <CreditCard className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[14px] font-bold text-slate-800 block leading-tight">₹{totalAwarded.toLocaleString()}</span>
            <span className="text-[14px] font-semibold text-slate-500 block">Total Awarded</span>
          </div>
        </div>
        <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-amber-300 hover:shadow-md cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100/60 flex-shrink-0">
            <Hourglass className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[14px] font-bold text-slate-800 block leading-tight">{pendingApplications}</span>
            <span className="text-[14px] font-semibold text-slate-500 block">Pending Applications</span>
          </div>
        </div>
        <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
            <CheckCircle className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[14px] font-bold text-slate-800 block leading-tight">₹{totalAwarded.toLocaleString()}</span>
            <span className="text-[14px] font-semibold text-slate-500 block">Total Disbursed</span>
          </div>
        </div>
        <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-rose-300 hover:shadow-md cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100/60 flex-shrink-0">
            <Gift className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-[14px] font-bold text-slate-800 block leading-tight">₹{totalSavings.toLocaleString()}</span>
            <span className="text-[14px] font-semibold text-slate-500 block">You Saved</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-5 items-start">
        <div className="flex-1 min-w-0 flex flex-col space-y-4 w-full">
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm flex flex-col overflow-hidden">
            <div className="px-5 pt-4 border-b border-slate-100 flex items-center justify-between flex-shrink-0 bg-[#F8FAFC]">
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
                      className={`pb-3 text-[13px] font-semibold whitespace-nowrap transition-colors relative cursor-pointer ${isTabActive
                        ? 'text-[#613AF5]'
                        : 'text-slate-500 hover:text-slate-800'
                        }`}
                    >
                      {tab.label}
                      {isTabActive && (
                        <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#613AF5] rounded-t-full shadow-xs"></div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="py-2.5 px-4 border-b border-slate-100 bg-white flex flex-wrap items-center justify-start gap-3 flex-shrink-0">
              <div className="relative w-full max-w-xs">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search scholarships..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[12px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
                />
              </div>
            </div>

            <div className="overflow-x-auto overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              <table className="w-full border-collapse text-left min-w-[650px]">
                <thead className="bg-[#F8FAFC] border-b border-slate-200">
                  <tr className="text-[13px] font-semibold text-slate-500 uppercase tracking-wide">
                    <th className="py-3 px-4">Scholarship Name</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Academic Year</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4">Awarded On</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[12px]">
                  {filteredScholarships.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-400 font-medium text-[12px]">
                        No scholarships found matching your criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredScholarships.map((s, idx) => (
                      <tr
                        key={idx}
                        onClick={() => setSelectedScholarship(s)}
                        className="hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                        title="Click to view details"
                      >
                        <td className="py-3.5 px-4">
                          <div>
                            <span className="font-bold text-slate-900 block text-[12px]">{s.name}</span>
                            <span className="text-[12px] text-slate-500 block leading-normal mt-0.5">{s.description}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 align-middle">
                          <span className={`inline-flex px-2.5 py-0.5 rounded-full text-[12px] font-bold uppercase border ${s.type === 'Merit Based' ? 'bg-violet-50 text-[#613AF5] border-violet-100' : 'bg-orange-50 text-orange-700 border-orange-100'
                            }`}>
                            {s.type}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 font-medium align-middle text-[12px]">{s.academicYear}</td>
                        <td className="py-3.5 px-4 align-middle">
                          <div>
                            <span className="font-bold text-slate-900 block text-[12px]">₹{s.amount.toLocaleString()}</span>
                            <span className="text-[12px] text-slate-400 block mt-0.5">({s.benefitDetail})</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-center align-middle">
                          <span className={`inline-flex items-center px-2.5 py-0.5 text-[12px] font-bold uppercase rounded-full border ${s.status === 'Awarded' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                            'bg-amber-50 text-amber-700 border-amber-100'
                            }`}>
                            {s.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-600 font-medium align-middle text-[12px]">{s.awardedOn}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="w-full lg:w-[300px] shrink-0 flex flex-col space-y-4">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm select-none flex flex-col items-center">
            <h2 className="text-[13px] font-bold text-slate-900 uppercase tracking-wider mb-4 self-start">
              Scholarship Summary
            </h2>
            <div className="relative w-28 h-28 shrink-0 mb-4 flex items-center justify-center">
              <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f1f5f9" strokeWidth="3.2" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" strokeWidth="3.2" strokeDasharray={`${meritPercent} 100`} strokeDashoffset="0" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" strokeWidth="3.2" strokeDasharray={`${needPercent} 100`} strokeDashoffset={`-${meritPercent}`} />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center leading-none text-center">
                <span className="text-[12px] font-bold text-slate-900">₹{totalSavings.toLocaleString()}</span>
                <span className="text-[9px] text-slate-400 font-semibold uppercase mt-0.5">Total Savings</span>
              </div>
            </div>
            <div className="w-full space-y-2 mb-4">
              <div className="flex items-center justify-between text-[12px] font-medium text-slate-600">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                  <span>Merit Based</span>
                </div>
                <span className="font-bold text-slate-900">₹{meritAmount.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-[12px] font-medium text-slate-600">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0" />
                  <span>Need Based</span>
                </div>
                <span className="font-bold text-slate-900">₹{needAmount.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-[12px] font-medium text-slate-600">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-blue-500 shrink-0" />
                  <span>Pending</span>
                </div>
                <span className="font-bold text-slate-900">₹{pendingAmount.toLocaleString()}</span>
              </div>
            </div>
            <div className="w-full flex justify-between border-t border-slate-100 pt-3 text-[12px] font-semibold">
              <span className="text-slate-500">Total Savings: <span className="text-slate-900 font-bold">₹{totalSavings.toLocaleString()}</span></span>
              <span className="text-slate-500">Received: <span className="text-emerald-600 font-bold">₹{totalAwarded.toLocaleString()}</span></span>
            </div>
          </div>
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm select-none">
            <h2 className="text-[13px] font-bold text-slate-900 uppercase tracking-wider mb-4">Important Links</h2>
            <div className="space-y-3">
              <a href="#" className="flex items-center justify-between text-[12px] font-semibold text-slate-700 hover:text-[#613AF5] border-b border-slate-100 pb-2 transition-colors">
                <span>Scholarship Policy</span>
                <ExternalLink className="h-4 w-4 text-slate-400" />
              </a>
              <a href="#" className="flex items-center justify-between text-[12px] font-semibold text-slate-700 hover:text-[#613AF5] border-b border-slate-100 pb-2 transition-colors">
                <span>How to Apply</span>
                <ExternalLink className="h-4 w-4 text-slate-400" />
              </a>
              <a href="#" className="flex items-center justify-between text-[12px] font-semibold text-slate-700 hover:text-[#613AF5] border-b border-slate-100 pb-2 transition-colors">
                <span>Terms &amp; Conditions</span>
                <ExternalLink className="h-4 w-4 text-slate-400" />
              </a>
              <a href="#" className="flex items-center justify-between text-[12px] font-semibold text-slate-700 hover:text-[#613AF5] transition-colors">
                <span>FAQs</span>
                <ExternalLink className="h-4 w-4 text-slate-400" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {selectedScholarship && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200"
          onClick={() => setSelectedScholarship(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden p-6 font-sans relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-violet-50 text-[#613AF5] flex items-center justify-center border border-violet-100">
                  <Award className="w-4 h-4" />
                </div>
                <h3 className="text-[18px] font-black text-[#07104d] tracking-tight">Scholarship Details</h3>
              </div>
              <button
                onClick={() => setSelectedScholarship(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
                title="Close"
              >
                ✕
              </button>
            </div>
            <div className="space-y-4 text-[12px]">
              <div>
                <span className="text-slate-400 font-semibold block text-[11px] uppercase tracking-wider">Scholarship Name</span>
                <span className="text-[15px] font-bold text-slate-800 block mt-0.5">{selectedScholarship.name || '—'}</span>
              </div>
              <div>
                <span className="text-slate-400 font-semibold block text-[11px] uppercase tracking-wider">Description</span>
                <p className="text-slate-600 font-medium leading-relaxed mt-0.5">{selectedScholarship.description || '—'}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 font-semibold block text-[11px] uppercase tracking-wider">Type</span>
                  <span className={`inline-flex mt-1 px-2.5 py-0.5 rounded-full text-[12px] font-bold uppercase border ${selectedScholarship.type === 'Merit Based' ? 'bg-violet-50 text-[#613AF5] border-violet-100' : 'bg-orange-50 text-orange-700 border-orange-100'}`}>
                    {selectedScholarship.type || '—'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block text-[11px] uppercase tracking-wider">Status</span>
                  <span className={`inline-flex mt-1 items-center px-2.5 py-0.5 text-[12px] font-bold uppercase rounded-full border ${selectedScholarship.status === 'Awarded' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'}`}>
                    {selectedScholarship.status || '—'}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 font-semibold block text-[11px] uppercase tracking-wider">Academic Year</span>
                  <span className="text-slate-800 font-bold block mt-1">{selectedScholarship.academicYear || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block text-[11px] uppercase tracking-wider">Amount & Benefit</span>
                  <span className="text-[#613AF5] font-extrabold text-[14px] block mt-1">
                    ₹{selectedScholarship.amount.toLocaleString()}
                    {selectedScholarship.benefitDetail && (
                      <span className="text-[12px] text-slate-500 font-normal ml-1">({selectedScholarship.benefitDetail})</span>
                    )}
                  </span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                <div>
                  <span className="text-slate-400 font-semibold block text-[11px] uppercase tracking-wider">Awarded On</span>
                  <span className="text-slate-700 font-semibold block mt-1">{selectedScholarship.awardedOn || '—'}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block text-[11px] uppercase tracking-wider">Valid Till</span>
                  <span className="text-slate-700 font-semibold block mt-1">{selectedScholarship.validTill || '—'}</span>
                </div>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedScholarship(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[12px] font-semibold transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
