"use client";

import React, { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { jsPDF } from 'jspdf';
import {
  Award, ShieldCheck, Clock, Download, Star, Search, X,
  Home, ChevronRight, BookOpen, Loader2, Plus
} from 'lucide-react';
import { supabase, STUDENT_ID } from '@/lib/supabase';
import type { Certificate } from '@/lib/supabase';

export default function CertificatesPage() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'All' | 'Verified' | 'In Progress' | 'Expired'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form states
  const [newTitle, setNewTitle] = useState('');
  const [newIssuer, setNewIssuer] = useState('');
  const [newCategory, setNewCategory] = useState<Certificate['category']>('Programming');
  const [newCredentialId, setNewCredentialId] = useState('');
  const [newStatus, setNewStatus] = useState<'Verified' | 'In Progress'>('Verified');

  useEffect(() => {
    const fetchCertificates = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .eq('student_id', STUDENT_ID)
        .order('created_at', { ascending: false });
      if (!error) setCertificates(data || []);
      setLoading(false);
    };

    fetchCertificates();

    // Realtime subscription
    const channel = supabase
      .channel('certificates-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'certificates', filter: `student_id=eq.${STUDENT_ID}` }, (payload) => {
        if (payload.eventType === 'INSERT') setCertificates(prev => [payload.new as Certificate, ...prev]);
        else if (payload.eventType === 'UPDATE') setCertificates(prev => prev.map(c => c.id === payload.new.id ? payload.new as Certificate : c));
        else if (payload.eventType === 'DELETE') setCertificates(prev => prev.filter(c => c.id !== payload.old.id));
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const stats = useMemo(() => ({
    total: certificates.length,
    verified: certificates.filter(c => c.status === 'Verified').length,
    inProgress: certificates.filter(c => c.status === 'In Progress').length,
    expired: certificates.filter(c => c.status === 'Expired').length,
  }), [certificates]);

  const filteredCertificates = useMemo(() => {
    return certificates.filter(c => {
      if (activeTab === 'Verified' && c.status !== 'Verified') return false;
      if (activeTab === 'In Progress' && c.status !== 'In Progress') return false;
      if (activeTab === 'Expired' && c.status !== 'Expired') return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        if (!c.title.toLowerCase().includes(q) && !c.issuer.toLowerCase().includes(q) && !c.credential_id.toLowerCase().includes(q)) return false;
      }
      return true;
    }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }, [certificates, activeTab, searchQuery]);

  const handleAddCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newIssuer.trim()) return;

    let logo_bg = "bg-indigo-50 text-indigo-600";
    if (newIssuer.toLowerCase().includes('google')) logo_bg = "bg-red-50 text-red-600";
    else if (newIssuer.toLowerCase().includes('aws') || newIssuer.toLowerCase().includes('amazon')) logo_bg = "bg-orange-50 text-orange-600";
    else if (newIssuer.toLowerCase().includes('microsoft')) logo_bg = "bg-teal-50 text-teal-600";

    const { data, error } = await supabase.from('certificates').insert({
      student_id: STUDENT_ID,
      title: newTitle,
      issuer: newIssuer,
      category: newCategory,
      issued_date: newStatus === 'Verified' ? new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'In Progress',
      credential_id: newStatus === 'Verified' ? (newCredentialId || `CERT-${Math.floor(100000 + Math.random() * 900000)}`) : 'PENDING_VERIFY',
      status: newStatus,
      logo_text: newIssuer.split(' ')[0],
      logo_bg,
      logo_color: "font-extrabold",
    }).select().single();

    if (!error && data) {
      setCertificates(prev => [data, ...prev]);
    }

    setNewTitle(''); setNewIssuer(''); setNewCredentialId(''); setNewStatus('Verified');
    setIsAddModalOpen(false);
  };

  const getCategoryBadgeClass = (category: string) => {
    const map: Record<string, string> = {
      'Programming': 'bg-blue-50 text-blue-700 border-blue-100',
      'Data Science': 'bg-emerald-50 text-emerald-700 border-emerald-100',
      'Cloud Computing': 'bg-orange-50 text-orange-700 border-orange-100',
      'Web Development': 'bg-pink-50 text-pink-700 border-pink-100',
      'Artificial Intelligence': 'bg-amber-50 text-amber-700 border-amber-100',
    };
    return map[category] || 'bg-cyan-50 text-cyan-700 border-cyan-100';
  };

  const handleDownloadCertificatePDF = (certItem: Certificate, e?: React.MouseEvent) => {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    doc.setDrawColor(79, 70, 229); doc.setLineWidth(1.5); doc.rect(10, 10, 277, 190);
    doc.setDrawColor(241, 245, 249); doc.setLineWidth(0.5); doc.rect(12, 12, 273, 186);
    doc.setFont("helvetica", "bold"); doc.setFontSize(28); doc.setTextColor(79, 70, 229);
    doc.text("CERTIFICATE OF ACHIEVEMENT", 148.5, 45, { align: "center" });
    doc.setFont("helvetica", "normal"); doc.setFontSize(14); doc.setTextColor(71, 85, 105);
    doc.text("PROUDLY PRESENTED TO", 148.5, 62, { align: "center" });
    doc.setFont("helvetica", "bold"); doc.setFontSize(24); doc.setTextColor(15, 23, 42);
    doc.text("Academy Student", 148.5, 80, { align: "center" });
    doc.setDrawColor(79, 70, 229); doc.setLineWidth(1); doc.line(80, 85, 217, 85);
    doc.setFont("helvetica", "normal"); doc.setFontSize(11); doc.setTextColor(100, 116, 139);
    doc.text("for successfully demonstrating expert proficiency in the course of study", 148.5, 98, { align: "center" });
    doc.setFont("helvetica", "bold"); doc.setFontSize(14); doc.setTextColor(30, 41, 59);
    doc.text(`"${certItem.title}"`, 148.5, 110, { align: "center" });
    doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(100, 116, 139);
    doc.text(`issued by ${certItem.issuer}.`, 148.5, 120, { align: "center" });
    doc.setFont("helvetica", "bold");
    doc.text("Date of Issue:", 40, 150); doc.text("Credential ID:", 180, 150);
    doc.setFont("helvetica", "normal");
    doc.text(certItem.issued_date, 70, 150); doc.text(certItem.credential_id, 210, 150);
    doc.setDrawColor(203, 213, 225); doc.line(40, 172, 100, 172); doc.line(197, 172, 257, 172);
    doc.setFontSize(8);
    doc.text("Authorized Signatory", 70, 178, { align: "center" });
    doc.text("Academy Registrar", 227, 178, { align: "center" });
    doc.setFont("helvetica", "bold"); doc.setTextColor(16, 185, 129);
    doc.text("VERIFIED SECURE", 148.5, 170, { align: "center" });
    doc.save(`${certItem.title.replace(/\s+/g, '_')}_Certificate.pdf`);
  };

  return (
    <div className="px-4 pt-4 pb-8 md:px-6 md:pt-4 md:pb-12 bg-[#f8fafc] flex-1 flex flex-col space-y-1.5 font-sans">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold select-none flex-shrink-0 mb-3">
        <Link href="/student/dashboard" className="flex items-center gap-1 hover:text-indigo-600 transition-colors">
          <Home className="h-2.5 w-2.5 text-slate-400" /><span>Dashboard</span>
        </Link>
        <ChevronRight className="h-2 w-2 text-slate-300" />
        <span className="text-indigo-600 font-bold">Certificates</span>
      </div>

      {/* Page Header */}
      <div className="flex items-center justify-between w-full flex-shrink-0 mb-4">
        <div>
          <h1 className="text-sm font-black text-slate-800 tracking-tight leading-tight">Certificates</h1>
          <p className="text-[10px] text-slate-500 font-medium mt-0.5">Manage and showcase your achievements and certifications.</p>
        </div>
        <button onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-3 py-1.5 text-[9px] font-bold shadow-xs transition-colors cursor-pointer">
          <Plus className="h-3 w-3" /><span>Add Certificate</span>
        </button>
      </div>

      {loading ? (
        <div className="flex-1 flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
        </div>
      ) : (
        <>
          {/* Metrics Row */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 flex-shrink-0 mb-1.5">
            <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-indigo-200 cursor-pointer group">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300"><Award className="h-4.5 w-4.5" /></div>
              <div className="flex flex-col justify-center min-w-0">
                <span className="text-[11px] font-black text-slate-800 leading-none">{stats.total}</span>
                <span className="text-[9px] text-slate-500 font-medium leading-none mt-1">Total Certificates</span>
              </div>
            </div>
            <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-emerald-200 cursor-pointer group">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300"><ShieldCheck className="h-4.5 w-4.5" /></div>
              <div className="flex flex-col justify-center min-w-0">
                <span className="text-[11px] font-black text-slate-800 leading-none">{stats.verified}</span>
                <span className="text-[9px] text-slate-500 font-medium leading-none mt-1">Verified</span>
              </div>
            </div>
            <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-orange-200 cursor-pointer group">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-600 border border-orange-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300"><Clock className="h-4.5 w-4.5" /></div>
              <div className="flex flex-col justify-center min-w-0">
                <span className="text-[11px] font-black text-slate-800 leading-none">{stats.inProgress}</span>
                <span className="text-[9px] text-slate-500 font-medium leading-none mt-1">In Progress</span>
              </div>
            </div>
            <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-blue-200 cursor-pointer group">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600 border border-blue-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300"><Download className="h-4.5 w-4.5" /></div>
              <div className="flex flex-col justify-center min-w-0">
                <span className="text-[11px] font-black text-slate-800 leading-none">{stats.verified}</span>
                <span className="text-[9px] text-slate-500 font-medium leading-none mt-1">Downloadable</span>
              </div>
            </div>
            <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3 col-span-2 md:col-span-1 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-rose-200 cursor-pointer group">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600 border border-rose-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300"><Star className="h-4.5 w-4.5" /></div>
              <div className="flex flex-col justify-center min-w-0">
                <span className="text-[11px] font-black text-slate-800 leading-none">{stats.expired}</span>
                <span className="text-[9px] text-slate-500 font-medium leading-none mt-1">Expired</span>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="grid grid-cols-12 gap-4 items-start">
            <div className="col-span-12 bg-white border border-slate-200/60 rounded-xl flex flex-col overflow-hidden">
              <div className="border-b border-slate-100 px-4 pt-3.5 flex-shrink-0 flex items-center gap-16 bg-slate-50/20 overflow-x-auto select-none [&::-webkit-scrollbar]:hidden">
                {(['All', 'Verified', 'In Progress', 'Expired'] as const).map(tab => (
                  <button key={tab} onClick={() => setActiveTab(tab)}
                    className={`pb-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors relative cursor-pointer ${activeTab === tab ? 'text-[#4f46e5]' : 'text-slate-500 hover:text-slate-800'}`}>
                    {tab === 'All' ? 'All Certificates' : tab}
                    {activeTab === tab && <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#4f46e5] rounded-t-full shadow-[0_-1px_4px_rgba(79,70,229,0.3)]" />}
                  </button>
                ))}
              </div>

              <div className="py-2 px-3 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-2">
                <div className="relative w-full max-w-[160px]">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-slate-400" />
                  <input type="text" placeholder="Search certificates..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                    className="w-full h-7 rounded-lg border border-slate-200 bg-white pl-7 pr-3 text-[9px] font-medium outline-none placeholder-slate-400 focus:border-indigo-500" />
                </div>
              </div>

              <div className="overflow-y-auto [&::-webkit-scrollbar]:hidden">
                <table className="w-full border-collapse text-left table-fixed">
                  <colgroup>
                    <col className="w-[35%]" /><col className="w-[18%]" /><col className="w-[15%]" /><col className="w-[18%]" /><col className="w-[14%]" />
                  </colgroup>
                  <thead>
                    <tr className="bg-slate-50/50 border-b border-slate-100 text-[8px] font-black text-slate-400 uppercase select-none">
                      <th className="py-2 pl-4">Certificate Name</th>
                      <th className="py-2 text-center">Category</th>
                      <th className="py-2 text-center">Issued On</th>
                      <th className="py-2 text-center">Credential ID</th>
                      <th className="py-2 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[9px] font-bold text-slate-700">
                    {filteredCertificates.length > 0 ? filteredCertificates.map(cert => (
                      <tr key={cert.id} className="hover:bg-slate-50/40 transition-colors">
                        <td className="py-2.5 pl-4 align-middle">
                          <div className="flex items-center gap-2">
                            <div className={`h-7 w-12 rounded border shrink-0 flex items-center justify-center text-[7.5px] uppercase ${cert.logo_bg}`}>
                              <span className="truncate px-1">{cert.logo_text}</span>
                            </div>
                            <div className="min-w-0">
                              <span onClick={() => cert.status === 'Verified' && setSelectedCert(cert)}
                                className={`block text-[9px] font-black truncate text-slate-800 ${cert.status === 'Verified' ? 'hover:text-indigo-600 cursor-pointer' : ''}`}>
                                {cert.title}
                              </span>
                              <span className="block text-[6.5px] text-slate-400 font-semibold leading-tight mt-0.5">{cert.issuer}</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 text-center align-middle">
                          <span className={`inline-flex rounded-sm px-1.5 py-0.25 text-[6.5px] font-extrabold uppercase border ${getCategoryBadgeClass(cert.category)}`}>{cert.category}</span>
                        </td>
                        <td className="py-2.5 text-center text-slate-600 align-middle">{cert.issued_date}</td>
                        <td className="py-2.5 text-center text-slate-600 font-mono text-[8px] align-middle">{cert.credential_id}</td>
                        <td className="py-2.5 text-center align-middle">
                          <div className="flex items-center justify-center gap-1.5">
                            {cert.status === 'Verified' ? (
                              <button onClick={e => handleDownloadCertificatePDF(cert, e)}
                                className="h-6 w-6 border border-slate-200 hover:border-indigo-200 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50/30 rounded flex items-center justify-center transition-colors cursor-pointer" title="Download PDF">
                                <Download className="h-3 w-3" />
                              </button>
                            ) : (
                              <span className="text-[7.5px] font-black rounded-lg px-2 py-0.5 bg-amber-50 text-amber-600 border border-amber-100">Verifying</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    )) : (
                      <tr><td colSpan={5} className="py-12 text-center text-slate-400">
                        {certificates.length === 0 ? 'No certificates yet. Add your first certificate!' : 'No certificates match the current filter.'}
                      </td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Preview Certificate Modal */}
          {selectedCert && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
              <div className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-2xl overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] font-black text-indigo-600 uppercase tracking-wide">Certificate Preview</span>
                  <button onClick={() => setSelectedCert(null)} className="h-5 w-5 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer text-xs"><X className="h-3 w-3" /></button>
                </div>
                <div className="p-6 flex flex-col items-center">
                  <div className="w-full aspect-[1.414/1] border-8 border-double border-amber-600 p-6 bg-amber-50/20 text-center flex flex-col justify-between items-center relative overflow-hidden select-none font-serif">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-5 pointer-events-none scale-150 text-amber-700"><Award className="h-64 w-64" /></div>
                    <div className="space-y-1 flex flex-col items-center">
                      <div className="text-[11px] uppercase tracking-widest text-slate-400 font-sans font-bold">Certificate of Completion</div>
                      <div className="h-0.5 w-16 bg-amber-600" />
                    </div>
                    <div className="space-y-3.5 my-3 flex flex-col items-center">
                      <div className="text-[8px] italic text-slate-500 font-sans">This is proudly presented to</div>
                      <div className="text-xl font-bold text-slate-800 tracking-tight font-serif italic border-b border-slate-200 px-6 pb-1">Academy Student</div>
                      <div className="max-w-md text-[8px] text-slate-600 font-sans leading-relaxed px-4">
                        for successfully demonstrating expert proficiency in the course of study <strong className="text-slate-800 font-bold">"{selectedCert.title}"</strong> issued by <span className="font-bold">{selectedCert.issuer}</span>.
                      </div>
                    </div>
                    <div className="w-full flex justify-between items-end px-4 mt-2 font-sans">
                      <div className="text-left text-[6.5px] text-slate-400 space-y-0.5">
                        <div>Issued: {selectedCert.issued_date}</div>
                        <div className="font-mono">ID: {selectedCert.credential_id}</div>
                        <div className="text-emerald-600 font-extrabold flex items-center gap-0.5"><ShieldCheck className="h-2 w-2" /> Verified Credential</div>
                      </div>
                      <div className="h-10 w-10 text-amber-500 shrink-0 relative flex items-center justify-center">
                        <Award className="h-10 w-10" /><span className="absolute text-[5px] font-black text-amber-900 tracking-wider">SEAL</span>
                      </div>
                      <div className="text-right space-y-1">
                        <div className="font-serif italic text-slate-700 text-[10px] pr-2">Academy Portal</div>
                        <div className="h-px w-20 bg-slate-200 ml-auto" />
                        <div className="text-[6.5px] text-slate-400 font-bold uppercase tracking-wide">Authorized Signatory</div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex justify-end gap-1.5">
                  <button onClick={() => setSelectedCert(null)} className="bg-white border border-slate-200 text-slate-700 font-semibold text-[9px] rounded-lg px-3.5 py-1.5 hover:bg-slate-50 transition-colors cursor-pointer">Close</button>
                  <button onClick={e => handleDownloadCertificatePDF(selectedCert, e)} className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-[9px] rounded-lg px-3.5 py-1.5 transition-colors cursor-pointer flex items-center gap-1.5">
                    <Download className="h-3 w-3" /><span>Download PDF</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Add Certificate Modal */}
          {isAddModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
              <form onSubmit={handleAddCertificate} className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-[10.5px] font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5"><Award className="h-4 w-4 text-indigo-600" />Add New Certificate</h3>
                  <button type="button" onClick={() => setIsAddModalOpen(false)} className="h-5 w-5 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"><X className="h-3 w-3" /></button>
                </div>
                <div className="p-4 space-y-3.5">
                  <div className="space-y-1">
                    <label className="block text-[8px] font-bold text-slate-500 uppercase">Certificate Title</label>
                    <input type="text" required value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="e.g. AWS Certified Developer" className="w-full h-8 rounded-lg border border-slate-200 px-2.5 text-[9.5px] font-medium outline-none focus:border-indigo-500" />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[8px] font-bold text-slate-500 uppercase">Issuer / Provider</label>
                    <input type="text" required value={newIssuer} onChange={e => setNewIssuer(e.target.value)} placeholder="e.g. Google, Udemy, IBM" className="w-full h-8 rounded-lg border border-slate-200 px-2.5 text-[9.5px] font-medium outline-none focus:border-indigo-500" />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[8px] font-bold text-slate-500 uppercase">Category</label>
                    <select value={newCategory} onChange={e => setNewCategory(e.target.value as Certificate['category'])} className="w-full h-8 rounded-lg border border-slate-200 px-2 text-[9.5px] font-bold text-slate-700 outline-none focus:border-indigo-500">
                      <option value="Programming">Programming</option>
                      <option value="Data Science">Data Science</option>
                      <option value="Cloud Computing">Cloud Computing</option>
                      <option value="Web Development">Web Development</option>
                      <option value="Artificial Intelligence">Artificial Intelligence</option>
                      <option value="Cybersecurity">Cybersecurity</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3.5">
                    <div className="space-y-1">
                      <label className="block text-[8px] font-bold text-slate-500 uppercase">Credential ID</label>
                      <input type="text" value={newCredentialId} onChange={e => setNewCredentialId(e.target.value)} placeholder="e.g. XYZ123ABC987" className="w-full h-8 rounded-lg border border-slate-200 px-2.5 text-[9.5px] font-medium outline-none focus:border-indigo-500" />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[8px] font-bold text-slate-500 uppercase">Status</label>
                      <select value={newStatus} onChange={e => setNewStatus(e.target.value as 'Verified' | 'In Progress')} className="w-full h-8 rounded-lg border border-slate-200 px-2 text-[9.5px] font-bold text-slate-700 outline-none focus:border-indigo-500">
                        <option value="Verified">Verified</option>
                        <option value="In Progress">In Progress</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex justify-end gap-1.5">
                  <button type="button" onClick={() => setIsAddModalOpen(false)} className="bg-white border border-slate-200 text-slate-700 font-semibold text-[9px] rounded-lg px-3.5 py-1.5 hover:bg-slate-50 transition-colors cursor-pointer">Cancel</button>
                  <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-[9px] rounded-lg px-3.5 py-1.5 transition-colors cursor-pointer">Add Certificate</button>
                </div>
              </form>
            </div>
          )}
        </>
      )}
    </div>
  );
}
