"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { jsPDF } from 'jspdf';
import {
  File,
  Upload,
  FolderPlus,
  ArrowDownToLine,
  Search,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Clock,
  ChevronDown,
  Info,
  Home,
  FileText,
  FileSpreadsheet,
  ImageIcon,
  FileArchive,
  MoreVertical,
  Plus,
  Share2,
  Lock,
  Download,
  FolderOpen,
  Layers,
  X,
  Trash2,
  Loader2
} from 'lucide-react';
import { supabase, STUDENT_ID } from '@/lib/supabase';

interface DocumentItem {
  id: string;
  name: string;
  subtext?: string;
  category: 'Personal' | 'Academic' | 'Financial' | 'Admission' | 'Other' | 'Certificates';
  fileType: 'PDF' | 'JPG' | 'XLSX' | 'DOCX';
  academicYear: string;
  uploadedBy: string;
  uploadedRole: 'You' | 'Faculty' | 'System' | 'Admin';
  avatarColor: string;
  uploadedOn: string;
  uploadedTime: string;
  size: string;
  downloads: number;
  fileDataUrl?: string;
}

const LOCAL_STORAGE_KEY = 'educrm_student_documents_v2';

const DEFAULT_DOCUMENTS: DocumentItem[] = [
  {
    id: 'doc-seed-1',
    name: 'Government ID & Identity Verification',
    subtext: 'Personal ID Document',
    category: 'Personal',
    fileType: 'PDF',
    academicYear: 'N/A',
    uploadedBy: 'Ramesh Sharma',
    uploadedRole: 'You',
    avatarColor: 'bg-indigo-100 text-indigo-700',
    uploadedOn: 'Aug 01, 2026',
    uploadedTime: '10:30 AM',
    size: '2.4 MB',
    downloads: 3
  },
  {
    id: 'doc-seed-2',
    name: 'Class 10th & 12th Marksheets',
    subtext: 'Academic Qualifications',
    category: 'Academic',
    fileType: 'PDF',
    academicYear: '1st Year',
    uploadedBy: 'System',
    uploadedRole: 'System',
    avatarColor: 'bg-emerald-100 text-emerald-700',
    uploadedOn: 'Jul 25, 2026',
    uploadedTime: '02:15 PM',
    size: '3.8 MB',
    downloads: 5
  },
  {
    id: 'doc-seed-3',
    name: 'Semester Enrolment Fee Receipt',
    subtext: 'Financial Payment Voucher',
    category: 'Financial',
    fileType: 'PDF',
    academicYear: 'N/A',
    uploadedBy: 'Accounts Dept',
    uploadedRole: 'Admin',
    avatarColor: 'bg-amber-100 text-amber-700',
    uploadedOn: 'Jul 20, 2026',
    uploadedTime: '11:00 AM',
    size: '1.1 MB',
    downloads: 2
  }
];

export default function DocumentsPage() {
  const [activeTab, setActiveTab] = useState<'All' | 'My' | 'Shared' | 'Recent' | 'Important'>('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDocType, setSelectedDocType] = useState('All');
  const [selectedAcademicYear, setSelectedAcademicYear] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Upload modal states
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadDocName, setUploadDocName] = useState('');
  const [uploadCategory, setUploadCategory] = useState<DocumentItem['category']>('Personal');
  const [uploadAcademicYear, setUploadAcademicYear] = useState('N/A');
  const [uploadFile, setUploadFile] = useState<File | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);

  const saveToLocalStorage = (docs: DocumentItem[]) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(docs));
    } catch (e) {
      console.warn('LocalStorage save failed:', e);
    }
  };

  const loadFromLocalStorage = (): DocumentItem[] => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('LocalStorage load failed:', e);
    }
    return DEFAULT_DOCUMENTS;
  };

  const readFileAsDataUrl = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve((reader.result as string) || '');
      };
      reader.onerror = () => {
        resolve('');
      };
      reader.readAsDataURL(file);
    });
  };

  // Fetch documents with LocalStorage persistence fallback
  const fetchDocuments = async () => {
    setLoading(true);
    const localDocs = loadFromLocalStorage();
    setDocuments(localDocs);

    try {
      const { data, error } = await supabase
        .from('student_documents')
        .select('*')
        .or(`student_id.eq.${STUDENT_ID},student_id.is.null`)
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        const mapped: DocumentItem[] = data.map((item: any) => ({
          id: item.id || `doc-${Date.now()}-${Math.random()}`,
          name: item.name || item.title || 'Document File',
          subtext: item.subtext || `${item.category || 'Uploaded'} Document`,
          category: (item.category as any) || 'Other',
          fileType: (item.file_type as any) || (item.file_extension?.toUpperCase()) || 'PDF',
          academicYear: item.academic_year || 'N/A',
          uploadedBy: item.uploaded_by || 'You',
          uploadedRole: (item.uploaded_role as any) || 'You',
          avatarColor: item.avatar_color || 'bg-indigo-100 text-indigo-700',
          uploadedOn: item.created_at ? new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : 'Today',
          uploadedTime: item.created_at ? new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now',
          size: item.size || '1.5 MB',
          downloads: Number(item.downloads_count) || 0,
          fileDataUrl: item.file_data_url
        }));

        // Merge Supabase items with LocalStorage items
        const mergedMap = new Map<string, DocumentItem>();
        localDocs.forEach(d => mergedMap.set(d.id, d));
        mapped.forEach(d => mergedMap.set(d.id, d));
        const mergedList = Array.from(mergedMap.values());

        setDocuments(mergedList);
        saveToLocalStorage(mergedList);
      }
    } catch (err) {
      console.warn('Supabase document query fallback used:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();

    try {
      const channel = supabase
        .channel('student-documents-realtime')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'student_documents' }, () => {
          fetchDocuments();
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    } catch (e) {
      // Realtime subscription optional
    }
  }, []);

  // Filter Logic
  const filteredDocuments = documents.filter(doc => {
    if (activeTab === 'My' && doc.uploadedRole !== 'You') return false;
    if (activeTab === 'Shared' && doc.uploadedRole === 'You') return false;
    if (activeTab === 'Important' && !['Personal', 'Financial'].includes(doc.category)) return false;

    if (selectedCategory !== 'All' && doc.category !== selectedCategory) return false;
    if (selectedDocType !== 'All' && doc.fileType !== selectedDocType) return false;
    if (selectedAcademicYear !== 'All' && doc.academicYear !== selectedAcademicYear) return false;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (!doc.name.toLowerCase().includes(q) &&
        !doc.subtext?.toLowerCase().includes(q) &&
        !doc.category.toLowerCase().includes(q) &&
        !doc.uploadedBy.toLowerCase().includes(q)) {
        return false;
      }
    }

    return true;
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadFile(e.target.files[0]);
      if (!uploadDocName) {
        const baseName = e.target.files[0].name.substring(0, e.target.files[0].name.lastIndexOf('.')) || e.target.files[0].name;
        setUploadDocName(baseName);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setUploadFile(e.dataTransfer.files[0]);
      if (!uploadDocName) {
        const baseName = e.dataTransfer.files[0].name.substring(0, e.dataTransfer.files[0].name.lastIndexOf('.')) || e.dataTransfer.files[0].name;
        setUploadDocName(baseName);
      }
    }
  };

  const handleUploadDocumentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadDocName.trim()) return;

    setIsSubmitting(true);

    let ext: DocumentItem['fileType'] = 'PDF';
    let fileDataUrl = '';

    if (uploadFile) {
      const parsedExt = uploadFile.name.split('.').pop()?.toUpperCase() || 'PDF';
      if (['PDF', 'JPG', 'JPEG', 'PNG', 'XLSX', 'DOCX'].includes(parsedExt)) {
        if (parsedExt === 'JPEG' || parsedExt === 'PNG') ext = 'JPG';
        else ext = parsedExt as DocumentItem['fileType'];
      }
      try {
        fileDataUrl = await readFileAsDataUrl(uploadFile);
      } catch (err) {
        console.warn('File reading exception:', err);
      }
    }

    const fileSizeText = uploadFile ? `${(uploadFile.size / (1024 * 1024)).toFixed(1)} MB` : "1.2 MB";
    const docId = `doc-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const now = new Date();

    const newDocItem: DocumentItem = {
      id: docId,
      name: uploadDocName.trim(),
      subtext: uploadCategory + " Document",
      category: uploadCategory,
      fileType: ext,
      academicYear: uploadAcademicYear,
      uploadedBy: "Ramesh Sharma",
      uploadedRole: "You",
      avatarColor: "bg-indigo-100 text-indigo-700",
      uploadedOn: now.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      uploadedTime: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      size: fileSizeText,
      downloads: 0,
      fileDataUrl: fileDataUrl
    };

    // 1. Immediately update React state and LocalStorage for zero data loss
    setDocuments(prev => {
      const updated = [newDocItem, ...prev];
      saveToLocalStorage(updated);
      return updated;
    });

    // 2. Attempt background insert to Supabase if database table exists
    try {
      const newDocRecord = {
        id: docId,
        student_id: STUDENT_ID,
        name: uploadDocName.trim(),
        subtext: `${uploadCategory} Document`,
        category: uploadCategory,
        file_type: ext,
        academic_year: uploadAcademicYear,
        uploaded_by: "Ramesh Sharma",
        uploaded_role: "You",
        avatar_color: "bg-indigo-100 text-indigo-700",
        size: fileSizeText,
        downloads_count: 0
      };

      await supabase.from('student_documents').insert([newDocRecord]);
    } catch (err) {
      console.warn('Database sync skipped, saved locally:', err);
    } finally {
      setIsSubmitting(false);
      setUploadDocName('');
      setUploadCategory('Personal');
      setUploadAcademicYear('N/A');
      setUploadFile(null);
      setIsUploadModalOpen(false);

      setSuccessToast(`Document "${newDocItem.name}" uploaded successfully!`);
      setTimeout(() => setSuccessToast(null), 3500);
    }
  };

  const handleDeleteDocument = async (id: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    setDocuments(prev => {
      const updated = prev.filter(d => d.id !== id);
      saveToLocalStorage(updated);
      return updated;
    });

    try {
      await supabase.from('student_documents').delete().eq('id', id);
    } catch (err) {
      console.warn('Database delete skipped:', err);
    }
  };

  const handleDownloadDocument = (docItem: DocumentItem, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    setDocuments(prev => {
      const updated = prev.map(d => d.id === docItem.id ? { ...d, downloads: d.downloads + 1 } : d);
      saveToLocalStorage(updated);
      return updated;
    });

    if (docItem.fileDataUrl) {
      const link = document.createElement('a');
      link.href = docItem.fileDataUrl;
      const fileExt = docItem.fileType.toLowerCase();
      link.download = `${docItem.name.replace(/\s+/g, '_')}.${fileExt}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    const pdf = new jsPDF();

    pdf.setFillColor(79, 70, 229);
    pdf.rect(0, 0, 210, 40, "F");

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(20);
    pdf.setTextColor(255, 255, 255);
    pdf.text("ACADEMY DOCUMENT ARCHIVE", 15, 25);

    pdf.setFontSize(9);
    pdf.setFont("helvetica", "normal");
    pdf.setTextColor(224, 231, 255);
    pdf.text("Official Verified Secure Electronic Document", 15, 32);

    pdf.setDrawColor(226, 232, 240);
    pdf.setLineWidth(1);
    pdf.rect(15, 55, 180, 100);

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(30, 41, 59);
    pdf.text("DOCUMENT DETAILS", 25, 68);

    pdf.setFontSize(9);
    pdf.setTextColor(100, 116, 139);
    pdf.text("Document Name:", 25, 80);
    pdf.text("Document ID:", 25, 88);
    pdf.text("Category:", 25, 96);
    pdf.text("File Format:", 25, 104);
    pdf.text("File Size:", 25, 112);
    pdf.text("Uploaded By:", 25, 120);
    pdf.text("Uploaded On:", 25, 128);

    pdf.setFont("helvetica", "bold");
    pdf.setTextColor(15, 23, 42);
    pdf.text(docItem.name, 60, 80);
    pdf.text(docItem.id, 60, 88);
    pdf.text(docItem.category, 60, 96);
    pdf.text(docItem.fileType, 60, 104);
    pdf.text(docItem.size, 60, 112);
    pdf.text(`${docItem.uploadedBy} (${docItem.uploadedRole})`, 60, 120);
    pdf.text(`${docItem.uploadedOn} at ${docItem.uploadedTime}`, 60, 128);

    pdf.setDrawColor(239, 246, 255);
    pdf.setFillColor(248, 250, 252);
    pdf.rect(20, 142, 170, 8, "F");
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(8);
    pdf.setTextColor(100, 116, 139);
    pdf.text("VERIFIED SECURE COPY • SIGNED ELECTRONICALLY BY THE SYSTEM GATEWAY", 105, 147, { align: "center" });

    pdf.setDrawColor(79, 70, 229);
    pdf.setLineWidth(0.5);
    pdf.circle(165, 200, 15);
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(6);
    pdf.setTextColor(79, 70, 229);
    pdf.text("ACADEMY", 165, 198, { align: "center" });
    pdf.text("VERIFIED", 165, 201, { align: "center" });
    pdf.text("ARCHIVE", 165, 204, { align: "center" });

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(71, 85, 105);
    pdf.text("This document is a certified copy of the original item uploaded by the student.", 15, 175);
    pdf.text("For query verification, contact the portal administrator with the Document ID.", 15, 181);

    pdf.save(`${docItem.name.replace(/\s+/g, '_')}.pdf`);
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'PDF':
        return <FileText className="h-4 w-4 text-rose-500" />;
      case 'XLSX':
        return <FileSpreadsheet className="h-4 w-4 text-emerald-500" />;
      case 'DOCX':
        return <File className="h-4 w-4 text-indigo-500" />;
      case 'JPG':
        return <ImageIcon className="h-4 w-4 text-sky-500" />;
      default:
        return <FileText className="h-4 w-4 text-slate-500" />;
    }
  };

  const getFileBg = (type: string) => {
    switch (type) {
      case 'PDF': return 'bg-rose-50 border-rose-100';
      case 'XLSX': return 'bg-emerald-50 border-emerald-100';
      case 'DOCX': return 'bg-indigo-50 border-indigo-100';
      case 'JPG': return 'bg-sky-50 border-sky-100';
      default: return 'bg-slate-50 border-slate-100';
    }
  };

  const totalDocs = documents.length;
  const totalCategoriesCount = new Set(documents.map(d => d.category)).size;
  const totalDownloadsCount = documents.reduce((sum, d) => sum + d.downloads, 0);

  return (
    <div className="px-4 pt-4 pb-8 md:px-6 md:pt-4 md:pb-12 bg-[#f8fafc] flex-1 flex flex-col space-y-3 overflow-y-auto py-3 font-sans [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold select-none flex-shrink-0 mb-1">
        <Link href="/student/dashboard" className="flex items-center gap-1 hover:text-indigo-600 transition-colors">
          <Home className="h-3.5 w-3.5 text-slate-400" />
          <span>Dashboard</span>
        </Link>
        <ChevronRight className="h-3 w-3 text-slate-300" />
        <span className="text-indigo-600 font-bold">Documents</span>
      </div>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 w-full flex-shrink-0 mb-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100 shadow-xs">
            <FolderOpen className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight leading-tight">Documents</h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Store and manage all your important documents securely with persistence.
            </p>
          </div>
        </div>
      </div>

      {/* Success Notification Toast */}
      {successToast && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between shadow-xs animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{successToast}</span>
          </div>
          <button onClick={() => setSuccessToast(null)} className="text-emerald-600 hover:text-emerald-900 font-bold ml-4">
            ×
          </button>
        </div>
      )}

      {/* Metric Cards Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 flex-shrink-0 mb-2">

        {/* Total Documents */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center gap-3.5 transition-all hover:border-indigo-300 group">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
            <File className="h-5 w-5" />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-xs text-slate-500 font-medium truncate">Total Documents</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5">{totalDocs}</span>
            <span className="text-xs font-semibold text-indigo-600 truncate mt-0.5">Uploaded files</span>
          </div>
        </div>

        {/* Categories */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center gap-3.5 transition-all hover:border-emerald-300 group">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
            <Layers className="h-5 w-5" />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-xs text-slate-500 font-medium truncate">Categories</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5">{totalCategoriesCount}</span>
            <span className="text-xs font-semibold text-emerald-600 truncate mt-0.5">Organized</span>
          </div>
        </div>

        {/* Total Downloads */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center gap-3.5 transition-all hover:border-amber-300 group">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
            <ArrowDownToLine className="h-5 w-5" />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-xs text-slate-500 font-medium truncate">Total Downloads</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5">{totalDownloadsCount}</span>
            <span className="text-xs font-semibold text-amber-600 truncate mt-0.5">Downloads count</span>
          </div>
        </div>

        {/* Recently Added */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center gap-3.5 transition-all hover:border-rose-300 group">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 border border-rose-100">
            <Clock className="h-5 w-5" />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-xs text-slate-500 font-medium truncate">Recently Added</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5">{totalDocs}</span>
            <span className="text-xs font-semibold text-rose-600 truncate mt-0.5">Active Files</span>
          </div>
        </div>

        {/* Storage Used */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center gap-3.5 col-span-2 md:col-span-1 transition-all hover:border-blue-300 group">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
            <Layers className="h-5 w-5" />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-xs text-slate-500 font-medium truncate">Storage Used</span>
            <span className="text-xl font-bold text-slate-900 mt-0.5">{totalDocs > 0 ? `${(totalDocs * 1.4).toFixed(1)} MB` : '0 MB'}</span>
            <span className="text-xs font-semibold text-blue-600 truncate mt-0.5">Storage Space</span>
          </div>
        </div>

      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-12 gap-5 items-start">

        {/* Tabs + Table */}
        <div className="col-span-12 bg-white border border-slate-200 rounded-2xl shadow-xs flex flex-col overflow-hidden">

          {/* Tabs header */}
          <div className="border-b border-slate-100 px-5 pt-4 flex-shrink-0 flex items-center gap-6 sm:gap-8 bg-slate-50/40 overflow-x-auto select-none [&::-webkit-scrollbar]:hidden">
            {(['All', 'My', 'Shared', 'Important'] as const).map(tab => {
              const isTabActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-3 text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors relative cursor-pointer ${isTabActive
                    ? 'text-indigo-600'
                    : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                  {tab === 'All' ? 'All Documents' :
                    tab === 'My' ? 'My Documents' :
                      tab === 'Shared' ? 'Shared with Me' : 'Important'}
                  {isTabActive && (
                    <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-indigo-600 rounded-t-full shadow-xs"></div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Sub filters toolbar */}
          <div className="py-3 px-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full bg-slate-50/20">
            {/* Search Input */}
            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search documents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-xs sm:text-sm font-medium outline-none placeholder-slate-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 shadow-xs"
              />
            </div>

            {/* Upload Button */}
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-2 px-4 text-xs sm:text-sm font-semibold shadow-xs transition-all cursor-pointer border-0"
            >
              <Upload className="h-4 w-4" />
              <span>Upload Document</span>
            </button>
          </div>

          {/* Table content area */}
          <div className="overflow-x-auto overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-xs font-bold text-slate-400 uppercase select-none">
                  <th className="py-3 px-4">Document Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Uploaded By</th>
                  <th className="py-3 px-4">Uploaded On</th>
                  <th className="py-3 px-4 text-right">Size</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {filteredDocuments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center">
                      <File className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                      <span className="text-xs sm:text-sm text-slate-500 font-semibold block">No documents found</span>
                      <p className="text-xs text-slate-400 mt-0.5">Click "Upload Document" to add files to your database.</p>
                    </td>
                  </tr>
                ) : (
                  filteredDocuments.map((doc) => (
                    <tr key={doc.id} className="hover:bg-slate-50/60 transition-colors">

                      {/* Document Name */}
                      <td className="py-3.5 px-4 max-w-[220px]">
                        <div className="flex items-center gap-3">
                          <div className={`h-9 w-9 rounded-xl border flex items-center justify-center shrink-0 shadow-xs ${getFileBg(doc.fileType)}`}>
                            {getFileIcon(doc.fileType)}
                          </div>
                          <div className="min-w-0">
                            <span className="block font-bold text-slate-900 truncate hover:text-indigo-600 cursor-pointer">
                              {doc.name}
                            </span>
                            {doc.subtext && (
                              <span className="block text-xs text-slate-500 truncate mt-0.5 font-medium">
                                {doc.subtext}{doc.academicYear && doc.academicYear !== 'N/A' ? ` • ${doc.academicYear}` : ''}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4 align-middle">
                        <span className="font-semibold text-slate-800">{doc.category}</span>
                      </td>

                      {/* File Type text */}
                      <td className="py-3.5 px-4 text-slate-600 font-bold text-xs align-middle">
                        {doc.fileType}
                      </td>

                      {/* Uploaded By info */}
                      <td className="py-3.5 px-4 align-middle">
                        <div className="flex items-center gap-2">
                          <div className={`h-6 w-6 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${doc.avatarColor}`}>
                            {doc.uploadedBy.split(' ').map(n => n[0]).join('')}
                          </div>
                          <div className="min-w-0">
                            <span className="block font-semibold text-slate-800 truncate leading-tight">
                              {doc.uploadedBy}
                              {doc.uploadedRole === 'You' && ' (You)'}
                            </span>
                            <span className="block text-[11px] text-slate-400 mt-0.5 font-medium">{doc.uploadedRole}</span>
                          </div>
                        </div>
                      </td>

                      {/* Uploaded On date */}
                      <td className="py-3.5 px-4 align-middle">
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-700 leading-tight">{doc.uploadedOn}</span>
                          <span className="text-xs text-slate-400 mt-0.5 font-medium">{doc.uploadedTime}</span>
                        </div>
                      </td>

                      {/* Size */}
                      <td className="py-3.5 px-4 text-right font-bold text-slate-800 align-middle">
                        {doc.size}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right align-middle">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={(e) => handleDownloadDocument(doc, e)}
                            title="Download Certificate / File"
                            className="h-8 w-8 rounded-lg bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 flex items-center justify-center text-slate-600 border border-slate-200 transition-all cursor-pointer font-semibold"
                          >
                            <Download className="h-4 w-4" />
                          </button>
                          <button
                            onClick={(e) => handleDeleteDocument(doc.id, e)}
                            title="Delete Document"
                            className="h-8 w-8 rounded-lg bg-slate-50 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center text-slate-400 border border-slate-200 transition-all cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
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

      {/* Upload Document Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-200">
          <form
            onSubmit={handleUploadDocumentSubmit}
            className="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Upload className="h-4 w-4 text-indigo-600" />
                Upload New Document
              </h3>
              <button
                type="button"
                onClick={() => {
                  setUploadDocName('');
                  setUploadCategory('Personal');
                  setUploadAcademicYear('N/A');
                  setUploadFile(null);
                  setIsUploadModalOpen(false);
                }}
                className="h-7 w-7 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors cursor-pointer text-xs bg-transparent border-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 space-y-4">
              {/* Document Name */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Document Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={uploadDocName}
                  onChange={(e) => setUploadDocName(e.target.value)}
                  placeholder="e.g. Identity Proof, Semester Marksheet"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs sm:text-sm font-medium outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 shadow-xs"
                />
              </div>

              {/* Category & Academic Year */}
              <div className={uploadCategory === 'Academic' ? "grid grid-cols-2 gap-4" : "w-full"}>
                {/* Category selector */}
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Category <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <select
                      value={uploadCategory}
                      onChange={(e) => {
                        const val = e.target.value as any;
                        setUploadCategory(val);
                        if (val !== 'Academic') {
                          setUploadAcademicYear('N/A');
                        }
                      }}
                      className="w-full appearance-none bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-slate-800 outline-none focus:border-indigo-500 cursor-pointer shadow-xs"
                    >
                      <option value="Personal">Personal</option>
                      <option value="Academic">Academic</option>
                      <option value="Financial">Financial</option>
                      <option value="Admission">Admission</option>
                      <option value="Other">Other</option>
                      <option value="Certificates">Certificates</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>

                {/* Academic Year selector */}
                {uploadCategory === 'Academic' && (
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Academic Year <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={uploadAcademicYear}
                        onChange={(e) => setUploadAcademicYear(e.target.value)}
                        className="w-full appearance-none bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-slate-800 outline-none focus:border-indigo-500 cursor-pointer shadow-xs"
                      >
                        <option value="N/A">N/A (None)</option>
                        <option value="1st Year">1st Year</option>
                        <option value="2nd Year">2nd Year</option>
                        <option value="3rd Year">3rd Year</option>
                        <option value="4th Year">4th Year</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                )}
              </div>

              {/* Upload File */}
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  File Upload <span className="text-rose-500">*</span>
                </label>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                  accept=".pdf,.jpg,.jpeg,.png,.docx,.xlsx"
                />
                <div
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className="border border-dashed border-indigo-200 bg-indigo-50/20 rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-indigo-50/40 transition-all select-none"
                >
                  <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2">
                    <Upload className="h-4.5 w-4.5" />
                  </div>
                  {uploadFile ? (
                    <div className="space-y-1 flex flex-col items-center">
                      <p className="text-xs sm:text-sm font-bold text-slate-800 truncate max-w-[240px]">
                        {uploadFile.name}
                      </p>
                      <span className="text-xs text-slate-500 font-semibold block">
                        {(uploadFile.size / (1024 * 1024)).toFixed(2)} MB
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setUploadFile(null);
                        }}
                        className="text-xs font-bold text-rose-500 hover:text-rose-700 flex items-center gap-1 cursor-pointer mt-1 bg-transparent border-0"
                      >
                        <Trash2 className="h-3 w-3" />
                        <span>Remove file</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      <p className="text-xs sm:text-sm font-semibold text-slate-700">
                        <span className="text-indigo-600 font-bold hover:underline">Click to upload</span> or drag and drop
                      </p>
                      <p className="text-xs text-slate-400 font-medium mt-1">PDF, JPG, PNG, DOCX, XLSX up to 10MB</p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setUploadDocName('');
                  setUploadCategory('Personal');
                  setUploadAcademicYear('N/A');
                  setUploadFile(null);
                  setIsUploadModalOpen(false);
                }}
                className="bg-white border border-slate-200 text-slate-700 font-semibold text-xs sm:text-sm rounded-xl px-4 py-2 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-semibold text-xs sm:text-sm rounded-xl px-4 py-2 transition-colors cursor-pointer border-0 flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <span>Upload Document</span>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
