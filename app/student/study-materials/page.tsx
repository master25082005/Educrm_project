"use client";

import React, { useState, useEffect } from 'react';
import { supabase, STUDENT_ID } from '@/lib/supabase';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { jsPDF } from 'jspdf';
import {
  BookOpen,
  Upload,
  Book,
  Download,
  Calendar,
  Layers,
  FileText,
  FileCode,
  Video,
  FileArchive,
  MoreVertical,
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Clock,
  ExternalLink,
  ChevronDown,
  Info,
  CheckCircle,
  Home
} from 'lucide-react';

interface Material {
  id: string;
  name: string;
  description: string;
  course: string;
  semester: string;
  fileType: 'PDF' | 'PPT' | 'Video' | 'DOC' | 'ZIP';
  uploadedBy: string;
  uploadedRole: string;
  avatarColor: string;
  uploadedOn: string;
  uploadedTime: string;
  downloads: number;
}

export default function StudyMaterialsPage() {
  const [activeTab, setActiveTab] = useState<'All' | 'Notes' | 'Books' | 'Presentations' | 'Videos' | 'Question Papers'>('All');
  const [selectedCourse, setSelectedCourse] = useState('All');
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [selectedFileType, setSelectedFileType] = useState('All');
  const [selectedSemester, setSelectedSemester] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMaterials = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('study_materials')
        .select('*')
        .order('created_at', { ascending: false });
      if (data) {
        setMaterials(data.map((m: any) => ({
          id: m.id,
          name: m.title,
          description: m.subject || '',
          course: m.course || '',
          semester: m.batch || 'General',
          fileType: m.type as 'PDF' | 'PPT' | 'Video' | 'DOC' | 'ZIP',
          uploadedBy: m.uploaded_by || 'Faculty',
          uploadedRole: 'Faculty',
          avatarColor: 'bg-indigo-100 text-indigo-700',
          uploadedOn: m.upload_date || new Date(m.created_at).toLocaleDateString(),
          uploadedTime: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          downloads: 0,
        })));
      }
      setLoading(false);
    };
    fetchMaterials();
  }, []);

  // Filtering materials based on tab & query
  const filteredMaterials = materials.filter(m => {
    // Tab filter
    if (activeTab === 'Notes' && !m.name.toLowerCase().includes('notes') && m.fileType !== 'PDF') return false;
    if (activeTab === 'Books' && !m.name.toLowerCase().includes('book') && !m.name.toLowerCase().includes('textbook')) return false;
    if (activeTab === 'Presentations' && m.fileType !== 'PPT') return false;
    if (activeTab === 'Videos' && m.fileType !== 'Video') return false;
    if (activeTab === 'Question Papers' && !m.name.toLowerCase().includes('paper')) return false;

    // Filters
    if (selectedSemester !== 'All' && m.semester !== selectedSemester) return false;
    if (selectedFileType !== 'All' && m.fileType !== selectedFileType) return false;
    if (selectedCourse !== 'All' && !m.course.includes(selectedCourse)) return false;

    // Search query
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (!m.name.toLowerCase().includes(q) &&
        !m.description.toLowerCase().includes(q) &&
        !m.course.toLowerCase().includes(q) &&
        !m.uploadedBy.toLowerCase().includes(q)) {
        return false;
      }
    }

    return true;
  });

  const handleDownloadMaterial = (m: Material, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    const pdf = new jsPDF();

    // Theme header color band
    pdf.setFillColor(79, 70, 229); // Indigo
    pdf.rect(0, 0, 210, 45, "F");

    // Header Title
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(22);
    pdf.setTextColor(255, 255, 255);
    pdf.text("ACADEMY STUDY RESOURCE GATEWAY", 15, 22);

    // Subtitle
    pdf.setFontSize(9);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(224, 231, 255);
    pdf.text("Verified Course Study Materials & Textbook Guides", 15, 30);

    // Document Card Frame
    pdf.setDrawColor(226, 232, 240); // Slate-200
    pdf.setLineWidth(1);
    pdf.rect(15, 60, 180, 95);

    // Card Title
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(12);
    pdf.setTextColor(30, 41, 59); // Slate-800
    pdf.text("RESOURCE ACCESS STATEMENT", 25, 75);

    // Details labels
    pdf.setFontSize(9);
    pdf.setTextColor(100, 116, 139); // Slate-500
    pdf.text("Resource ID:", 25, 87);
    pdf.text("Material Name:", 25, 95);
    pdf.text("Description:", 25, 103);
    pdf.text("Course & Sem:", 25, 111);
    pdf.text("File Format:", 25, 119);
    pdf.text("Uploaded By:", 25, 127);
    pdf.text("Uploaded Date:", 25, 135);

    // Values
    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(15, 23, 42); // Slate-900
    pdf.text(m.id, 60, 87);
    pdf.text(m.name, 60, 95);
    pdf.text(m.description, 60, 103);
    pdf.text(`${m.course} (${m.semester})`, 60, 111);
    pdf.text(m.fileType, 60, 119);
    pdf.text(`${m.uploadedBy} (${m.uploadedRole})`, 60, 127);
    pdf.text(`${m.uploadedOn} at ${m.uploadedTime}`, 60, 135);

    // Verification line
    pdf.setDrawColor(239, 246, 255);
    pdf.setFillColor(248, 250, 252);
    pdf.rect(20, 142, 170, 8, "F");
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(100, 116, 139);
    pdf.text("VERIFIED SECURE DOWNLOAD • DIGITAL COURSEWARE ARCHIVE GATEWAY", 105, 147, { align: "center" });

    // Circular Logo Stamp
    pdf.setDrawColor(79, 70, 229);
    pdf.setLineWidth(0.5);
    pdf.circle(165, 195, 15);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(6);
    pdf.setTextColor(79, 70, 229);
    pdf.text("ACADEMY", 165, 193, { align: "center" });
    pdf.text("DIGITAL", 165, 196, { align: "center" });
    pdf.text("GATEWAY", 165, 199, { align: "center" });

    // Educational Fair Use Notice
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(100, 116, 139);
    pdf.text("Notice: This file is provided strictly for educational purposes and is restricted to enrolled students.", 15, 170);
    pdf.text("Unauthorized redistribution or commercial use violates the student code of conduct.", 15, 175);

    pdf.save(`${m.name.replace(/\s+/g, '_')}.pdf`);
  };

  const getFileTypeIcon = (type: string) => {
    switch (type) {
      case 'PDF':
        return <FileText className="h-4 w-4 text-rose-500" />;
      case 'PPT':
        return <Layers className="h-4 w-4 text-amber-500" />;
      case 'Video':
        return <Video className="h-4 w-4 text-emerald-500" />;
      case 'DOC':
        return <FileText className="h-4 w-4 text-indigo-500" />;
      case 'ZIP':
        return <FileArchive className="h-4 w-4 text-yellow-600" />;
      default:
        return <FileText className="h-4 w-4 text-slate-500" />;
    }
  };

  const getFileTypeBg = (type: string) => {
    switch (type) {
      case 'PDF': return 'bg-rose-50 border-rose-100';
      case 'PPT': return 'bg-amber-50 border-amber-100';
      case 'Video': return 'bg-emerald-50 border-emerald-100';
      case 'DOC': return 'bg-indigo-50 border-indigo-100';
      case 'ZIP': return 'bg-yellow-50 border-yellow-100';
      default: return 'bg-slate-50 border-slate-100';
    }
  };

  const totalMaterials = materials.length;
  const totalSubjects = new Set(materials.map(m => m.description).filter(Boolean)).size;

  return (
    <div className="px-4 pt-4 pb-8 md:px-6 md:pt-4 md:pb-12 bg-[#f8fafc] flex-1 flex flex-col space-y-1.5 overflow-y-auto py-3 font-sans [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold select-none flex-shrink-0 mb-3">
        <Link href="/student/dashboard" className="flex items-center gap-1 hover:text-indigo-600 transition-colors">
          <Home className="h-2.5 w-2.5 text-slate-400" />
          <span>Dashboard</span>
        </Link>
        <ChevronRight className="h-2 w-2 text-slate-300" />
        <span className="text-indigo-600 font-bold">Study Materials</span>
      </div>

      {/* Page Header */}
      <div className="flex items-center justify-between w-full flex-shrink-0 mb-4">
        <div className="flex items-center gap-1.5">
          <div className="p-1 bg-[#eff2ff] text-[#4f46e5] rounded-lg border border-[#e0e7ff] shadow-xs">
            <BookOpen className="h-3.5 w-3.5" />
          </div>
          <div>
            <h1 className="text-sm font-black text-slate-800 tracking-tight leading-tight">Study Materials</h1>
            <p className="text-[10px] text-slate-500 font-medium mt-0.5">
              Access and download study materials shared by your faculty.
            </p>
          </div>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 flex-shrink-0 mb-1.5">

        {/* Total Materials */}
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-indigo-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <Book className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0 gap-0.5">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Total Materials</span>
            <span className="text-[11px] font-black text-slate-800 leading-tight">{totalMaterials}</span>
            <span className="text-[8px] font-semibold text-indigo-600 truncate leading-tight">Available documents</span>
          </div>
        </div>

        {/* Subjects */}
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-emerald-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <BookOpen className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0 gap-0.5">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Subjects</span>
            <span className="text-[11px] font-black text-slate-800 leading-tight">{totalSubjects}</span>
            <span className="text-[8px] font-semibold text-emerald-600 truncate leading-tight">Unique Subjects</span>
          </div>
        </div>

        {/* Total Downloads */}
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-amber-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600 border border-amber-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <Download className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0 gap-0.5">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Total Downloads</span>
            <span className="text-[11px] font-black text-slate-800 leading-tight">0</span>
            <span className="text-[8px] font-semibold text-amber-600 truncate leading-tight">Resource Access</span>
          </div>
        </div>

        {/* Recently Added */}
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-rose-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600 border border-rose-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <Clock className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0 gap-0.5">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Recently Added</span>
            <span className="text-[11px] font-black text-slate-800 leading-tight">{totalMaterials}</span>
            <span className="text-[8px] font-semibold text-rose-600 truncate leading-tight">Uploaded Files</span>
          </div>
        </div>

        {/* Storage Used */}
        <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 col-span-2 md:col-span-1 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-blue-200 cursor-pointer group">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600 border border-blue-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
            <Layers className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0 gap-0.5 flex-1">
            <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Storage Used</span>
            <span className="text-[11px] font-black text-slate-800 leading-tight">{totalMaterials > 0 ? `${(totalMaterials * 1.5).toFixed(1)} MB` : '0 MB'}</span>
            <span className="text-[8px] font-semibold text-blue-600 truncate leading-tight">Estimated</span>
          </div>
        </div>

      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-12 gap-4 items-start">

        {/* Filter tabs & Table View */}
        <div className="col-span-12 bg-white border border-slate-200/60 rounded-xl flex flex-col">

          {/* Tabs header */}
          <div className="border-b border-slate-100 px-4 pt-3.5 flex-shrink-0 flex items-center gap-16 bg-slate-50/20 overflow-x-auto select-none [&::-webkit-scrollbar]:hidden">
            {(['All', 'Notes', 'Books', 'Presentations', 'Videos', 'Question Papers'] as const).map(tab => {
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
                  {tab === 'All' ? 'All Materials' :
                    tab === 'Notes' ? 'Notes' :
                      tab === 'Books' ? 'Books' :
                        tab === 'Presentations' ? 'Presentations' :
                          tab === 'Videos' ? 'Videos' :
                            'Question Papers'}
                  {isTabActive && (
                    <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#4f46e5] rounded-t-full shadow-[0_-1px_4px_rgba(79,70,229,0.3)]"></div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Sub filters toolbar */}
          <div className="py-1.5 px-3 border-b border-slate-100 flex-shrink-0 flex justify-start items-center">
            {/* Search Input */}
            <div className="relative w-full max-w-[160px]">
              <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search materials..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-7 rounded-lg border border-slate-200 bg-white pl-7 pr-3 text-[9px] font-medium outline-none placeholder-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          {/* Table Container */}
          <div className="overflow-y-auto [&::-webkit-scrollbar]:hidden">
            <table className="w-full text-left border-collapse table-auto">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-[8.5px] font-black text-slate-400 uppercase select-none">
                  <th className="py-2.5 px-4">Material Name</th>
                  <th className="py-2.5 px-3">Course / Subject</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Uploaded By</th>
                  <th className="py-2.5 px-3">Uploaded On</th>
                  <th className="py-2.5 px-3 text-center">Downloads</th>
                  <th className="py-2.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[9.5px]">
                {filteredMaterials.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center">
                      <Book className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                      <span className="text-[10px] text-slate-500 font-bold">No study materials found</span>
                      <p className="text-[8px] text-slate-400 mt-0.5">Try adjusting your filters or search filters.</p>
                    </td>
                  </tr>
                ) : (
                  filteredMaterials.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/40 transition-colors">

                      {/* Name with file icon */}
                      <td className="py-3 px-4 max-w-[200px]">
                        <div className="flex items-center gap-2.5">
                          <div className={`h-7.5 w-7.5 rounded-lg border flex items-center justify-center shrink-0 shadow-xs ${getFileTypeBg(m.fileType)}`}>
                            {getFileTypeIcon(m.fileType)}
                          </div>
                          <div className="min-w-0">
                            <span className="block font-black text-slate-800 truncate hover:text-indigo-600 cursor-pointer">
                              {m.name}
                            </span>
                            <span className="block text-[8px] text-slate-400 truncate mt-0.5">
                              {m.description}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Course / Subject */}
                      <td className="py-3 px-3">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-700 leading-tight">{m.course.split(' - ')[0]}</span>
                          <span className="text-[8px] text-slate-500 mt-0.5 font-semibold">{m.course.split(' - ')[1]}</span>
                        </div>
                      </td>

                      {/* File Type Badge */}
                      <td className="py-3 px-3">
                        <span className={`text-[7.5px] font-black rounded px-1.5 py-0.5 ${m.fileType === 'PDF' ? 'bg-rose-50 text-rose-600' :
                            m.fileType === 'PPT' ? 'bg-amber-50 text-amber-600' :
                              m.fileType === 'Video' ? 'bg-emerald-50 text-emerald-600' :
                                m.fileType === 'DOC' ? 'bg-indigo-50 text-indigo-600' :
                                  'bg-yellow-50 text-yellow-700'
                          }`}>
                          {m.fileType}
                        </span>
                      </td>

                      {/* Uploaded By */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <div className={`h-5 w-5 rounded-full flex items-center justify-center font-bold text-[7.5px] shrink-0 ${m.avatarColor}`}>
                            {m.uploadedBy.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div className="min-w-0">
                            <span className="block font-bold text-slate-700 truncate leading-tight">{m.uploadedBy}</span>
                            <span className="block text-[7.5px] text-slate-400 mt-0.5">{m.uploadedRole}</span>
                          </div>
                        </div>
                      </td>

                      {/* Uploaded On */}
                      <td className="py-3 px-3">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-600 leading-tight">{m.uploadedOn}</span>
                          <span className="text-[8px] text-slate-400 mt-0.5">{m.uploadedTime}</span>
                        </div>
                      </td>

                      {/* Downloads */}
                      <td className="py-3 px-3 text-center">
                        <span className="font-extrabold text-slate-700">{m.downloads}</span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={(e) => handleDownloadMaterial(m, e)}
                            className="h-6 w-6 rounded bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 flex items-center justify-center text-slate-500 border border-slate-100 transition-all cursor-pointer font-semibold"
                          >
                            <Download className="h-3 w-3" />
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

    </div>
  );
}
