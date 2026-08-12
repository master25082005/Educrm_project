'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Megaphone, 
  ChevronDown, 
  Plus, 
  Bold, 
  Italic, 
  Underline, 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  List, 
  ListOrdered, 
  Link as LinkIcon, 
  Image as ImageIcon, 
  CloudUpload, 
  Users, 
  Send, 
  Info, 
  Calendar, 
  BookOpen, 
  X, 
  File, 
  AlertCircle,
  Loader2
} from 'lucide-react';
import { createAnnouncement, getTrainerAnnouncementsFormOptions } from '../actions';

interface RecipientDropdown {
  id: number;
  value: string;
}

export default function NewAnnouncementPage() {
  const router = useRouter();

  // Form State
  const [title, setTitle] = useState('');
  const [titleCount, setTitleCount] = useState(0);
  const [audienceType, setAudienceType] = useState<'all' | 'batches' | 'classes' | 'staff' | 'individual'>('batches');
  const [recipientDropdowns, setRecipientDropdowns] = useState<RecipientDropdown[]>([{ id: 1, value: '' }]);
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  
  // Rich text editor
  const editorRef = useRef<HTMLDivElement>(null);
  const [charCount, setCharCount] = useState(0);
  const [isFormatDropdownOpen, setIsFormatDropdownOpen] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState('Paragraph');
  
  // Attachments
  const [attachments, setAttachments] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Dynamic Options from DB
  const [dbBatches, setDbBatches] = useState<{ id: string; title: string }[]>([]);
  const [dbClasses, setDbClasses] = useState<{ id: string; title: string }[]>([]);
  const [dbStudents, setDbStudents] = useState<{ id: string; title: string }[]>([]);

  // Submission / Error State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load real options from database on mount
  useEffect(() => {
    async function loadOptions() {
      try {
        const opts = await getTrainerAnnouncementsFormOptions();
        setDbBatches(opts.batches || []);
        setDbClasses(opts.classes || []);
        setDbStudents(opts.students || []);
      } catch (err) {
        console.error('Failed to load announcement options:', err);
      }
    }
    loadOptions();
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setAttachments(prev => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files) {
      setAttachments(prev => [...prev, ...Array.from(e.dataTransfer.files)]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const handleFormat = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    updateCharCount();
  };

  const updateCharCount = () => {
    if (editorRef.current) {
      setCharCount(editorRef.current.innerText.length);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Submit Handler
  const handleSubmit = async (statusToSet: 'published' | 'draft') => {
    if (isSubmitting) return;
    setGeneralError(null);

    const textContent = editorRef.current?.innerHTML || '';
    const textPlain = editorRef.current?.innerText || '';

    if (!title.trim()) {
      setGeneralError('Please provide an announcement title.');
      return;
    }

    if (!textPlain.trim()) {
      setGeneralError('Please enter the announcement message content.');
      return;
    }

    setIsSubmitting(true);

    const formData = new FormData();
    formData.append('title', title.trim());
    formData.append('content', textContent);
    formData.append('type', 'general');
    formData.append('status', statusToSet);
    formData.append('audienceType', audienceType);

    const selectedIds = recipientDropdowns
      .map(d => d.value)
      .filter(v => v && !v.startsWith('Select '));

    formData.append('audienceIds', JSON.stringify(selectedIds));

    // Append attachments
    attachments.forEach(file => {
      formData.append('files', file);
    });

    try {
      const result = await createAnnouncement(formData);

      if (!result.success) {
        setGeneralError(result.message || 'Failed to create announcement. Please try again.');
      } else {
        showToast(statusToSet === 'draft' ? 'Saved as draft' : 'Announcement published!');
        router.push(result.redirectTo || '/trainer/announcements?new=1');
      }
    } catch (err: any) {
      console.error('Error submitting announcement:', err);
      setGeneralError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get current dropdown options based on audienceType
  const getDropdownOptions = () => {
    if (audienceType === 'batches') {
      return dbBatches.length > 0
        ? dbBatches.map(b => ({ id: b.id, label: b.title }))
        : [
            { id: 'bch-1', label: 'Python Full Stack - Morning' },
            { id: 'bch-2', label: 'Data Science - Weekend' }
          ];
    }
    if (audienceType === 'classes') {
      return dbClasses.length > 0
        ? dbClasses.map(c => ({ id: c.id, label: c.title }))
        : [
            { id: 'cls-1', label: 'Python Full Stack' },
            { id: 'cls-2', label: 'Data Science' }
          ];
    }
    if (audienceType === 'staff') {
      return [
        { id: 'st-1', label: 'All Faculty & Mentors' },
        { id: 'st-2', label: 'Branch Coordinators' },
        { id: 'st-3', label: 'Administration Staff' }
      ];
    }
    if (audienceType === 'individual') {
      return dbStudents.length > 0
        ? dbStudents.map(s => ({ id: s.id, label: s.title }))
        : [
            { id: 'stu-1', label: 'Arjun Kumar (STU-2026-001)' },
            { id: 'stu-2', label: 'Priya Sharma (STU-2026-002)' }
          ];
    }
    return [];
  };

  const currentOptions = getDropdownOptions();
  const dropdownPlaceholder =
    audienceType === 'individual'
      ? 'Select Student'
      : audienceType === 'classes'
      ? 'Select Class'
      : audienceType === 'batches'
      ? 'Select Batch'
      : 'Select Staff';

  return (
    <div className="flex flex-col h-full w-full overflow-y-auto no-scrollbar text-[#1E293B] font-inter bg-[#F8FAFC] p-4 lg:p-6 pb-20">
      {toastMessage && (
        <div className="fixed bottom-4 right-4 z-[100] bg-[#1E1B4B] text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 border border-[#5D2DF5]/20 text-[11px] font-extrabold animate-in slide-in-from-bottom-5">
          <Info className="w-4 h-4 text-[#5D2DF5]" />
          {toastMessage}
        </div>
      )}

      {/* Breadcrumb */}
      <div className="flex items-center text-[11px] font-semibold text-[#64748B] mb-4 gap-2">
        <Link href="/trainer/dashboard" className="hover:text-[#5D2DF5] transition-colors">
          Home
        </Link>
        <span>›</span>
        <Link href="/trainer/announcements" className="hover:text-[#5D2DF5] transition-colors">
          Announcements
        </Link>
        <span>›</span>
        <span className="text-[#5D2DF5]">New Announcement</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[#F3E8FF] rounded-xl flex items-center justify-center shadow-sm border border-[#9333EA]/20">
            <Megaphone className="w-6 h-6 text-[#9333EA]" />
          </div>
          <div className="text-left">
            <h2 className="text-[17px] font-extrabold text-[#1E1B4B] tracking-tight">New Announcement</h2>
            <p className="text-[12px] font-medium text-[#64748B] mt-0.5">
              Create and send a new announcement to students, batches or staff.
            </p>
          </div>
        </div>
        <Link
          href="/trainer/announcements"
          className="bg-white border border-[#e2e8f0] hover:bg-slate-50 text-[#1E1B4B] px-4 py-2 rounded-xl text-[12px] font-bold flex items-center gap-2 shadow-sm transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Announcements
        </Link>
      </div>

      {/* General Error Banner */}
      {generalError && (
        <div className="max-w-3xl mx-auto w-full mb-4 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl flex items-center gap-3 text-[12px] font-bold text-left animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
          <span>{generalError}</span>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-3xl mx-auto w-full">
        {/* Form */}
        <div className="space-y-6 flex flex-col">
          <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm flex flex-col flex-1 transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md">
            <div className="p-5 border-b border-[#e2e8f0] text-left">
              <h2 className="text-[15px] font-extrabold text-[#1E1B4B]">Announcement Details</h2>
            </div>

            <div className="p-6 space-y-6 flex-1 text-left">
              {/* Title */}
              <div className="space-y-2">
                <label className="text-[12px] font-bold text-[#1E1B4B] block">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  disabled={isSubmitting}
                  onChange={(e) => {
                    if (e.target.value.length <= 150) {
                      setTitle(e.target.value);
                      setTitleCount(e.target.value.length);
                    }
                  }}
                  placeholder="Enter announcement title"
                  className="w-full px-4 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[12px] font-medium text-[#1E1B4B] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#5D2DF5] focus:ring-1 focus:ring-[#5D2DF5]"
                />
                <div className="flex justify-end">
                  <span className="text-[10px] font-bold text-[#94A3B8]">{titleCount} / 150 characters</span>
                </div>
              </div>

              {/* Audience Section */}
              <div className="space-y-2">
                <label className="text-[12px] font-bold text-[#1E1B4B] block">
                  Audience <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => {
                      setAudienceType('all');
                      setOpenDropdownId(null);
                    }}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 text-center transition-colors h-[84px] cursor-pointer ${
                      audienceType === 'all'
                        ? 'bg-[#F3E8FF] border-[#9333EA] text-[#5D2DF5]'
                        : 'bg-white border-[#e2e8f0] text-[#64748B] hover:bg-slate-50 hover:border-[#CBD5E1]'
                    }`}
                  >
                    <Users className="w-5 h-5" />
                    <div>
                      <div className="text-[11px] font-extrabold text-[#1E1B4B]">All Students</div>
                      <div className="text-[9px] font-semibold text-[#94A3B8] mt-0.5 leading-tight">
                        Send to all students
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => {
                      setAudienceType('batches');
                      setRecipientDropdowns([{ id: Date.now(), value: '' }]);
                      setOpenDropdownId(null);
                    }}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 text-center transition-colors h-[84px] cursor-pointer ${
                      audienceType === 'batches'
                        ? 'bg-[#F3E8FF] border-[#9333EA] text-[#5D2DF5]'
                        : 'bg-white border-[#e2e8f0] text-[#64748B] hover:bg-slate-50 hover:border-[#CBD5E1]'
                    }`}
                  >
                    <Calendar className="w-5 h-5" />
                    <div>
                      <div className="text-[11px] font-extrabold text-[#1E1B4B]">Select Batches</div>
                      <div className="text-[9px] font-semibold text-[#94A3B8] mt-0.5 leading-tight">
                        Send to specific batches
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => {
                      setAudienceType('classes');
                      setRecipientDropdowns([{ id: Date.now(), value: '' }]);
                      setOpenDropdownId(null);
                    }}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 text-center transition-colors h-[84px] cursor-pointer ${
                      audienceType === 'classes'
                        ? 'bg-[#F3E8FF] border-[#9333EA] text-[#5D2DF5]'
                        : 'bg-white border-[#e2e8f0] text-[#64748B] hover:bg-slate-50 hover:border-[#CBD5E1]'
                    }`}
                  >
                    <BookOpen className="w-5 h-5" />
                    <div>
                      <div className="text-[11px] font-extrabold text-[#1E1B4B]">Select Classes</div>
                      <div className="text-[9px] font-semibold text-[#94A3B8] mt-0.5 leading-tight">
                        Send to specific classes
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => {
                      setAudienceType('staff');
                      setRecipientDropdowns([{ id: Date.now(), value: '' }]);
                      setOpenDropdownId(null);
                    }}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 text-center transition-colors h-[84px] cursor-pointer ${
                      audienceType === 'staff'
                        ? 'bg-[#F3E8FF] border-[#9333EA] text-[#5D2DF5]'
                        : 'bg-white border-[#e2e8f0] text-[#64748B] hover:bg-slate-50 hover:border-[#CBD5E1]'
                    }`}
                  >
                    <Users className="w-5 h-5" />
                    <div>
                      <div className="text-[11px] font-extrabold text-[#1E1B4B]">Staff</div>
                      <div className="text-[9px] font-semibold text-[#94A3B8] mt-0.5 leading-tight">
                        Send to staff members
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => {
                      setAudienceType('individual');
                      setRecipientDropdowns([{ id: Date.now(), value: '' }]);
                      setOpenDropdownId(null);
                    }}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 text-center transition-colors h-[84px] cursor-pointer ${
                      audienceType === 'individual'
                        ? 'bg-[#F3E8FF] border-[#9333EA] text-[#5D2DF5]'
                        : 'bg-white border-[#e2e8f0] text-[#64748B] hover:bg-slate-50 hover:border-[#CBD5E1]'
                    }`}
                  >
                    <Users className="w-5 h-5" />
                    <div>
                      <div className="text-[11px] font-extrabold text-[#1E1B4B]">Individual</div>
                      <div className="text-[9px] font-semibold text-[#94A3B8] mt-0.5 leading-tight">
                        Send to individual users
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Select Batches/Classes/Students Dropdown */}
              {['batches', 'classes', 'staff', 'individual'].includes(audienceType) && (
                <div className="space-y-2">
                  <label className="text-[12px] font-bold text-[#1E1B4B] block select-none capitalize">
                    Select{' '}
                    {audienceType === 'individual'
                      ? 'Student(s)'
                      : audienceType === 'classes'
                      ? 'Class(es)'
                      : audienceType === 'batches'
                      ? 'Batch(es)'
                      : 'Staff'}{' '}
                    <span className="text-red-500">*</span>
                  </label>
                  {recipientDropdowns.map((dropdown, index) => (
                    <div key={dropdown.id} className="flex gap-3 mt-2">
                      <div className="relative flex-1">
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => setOpenDropdownId(openDropdownId === dropdown.id ? null : dropdown.id)}
                          className="w-full text-left appearance-none pl-4 pr-10 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[12px] font-medium text-[#1E1B4B] focus:outline-none focus:border-[#5D2DF5] focus:ring-1 focus:ring-[#5D2DF5] cursor-pointer"
                        >
                          {dropdown.value
                            ? currentOptions.find(o => o.id === dropdown.value)?.label || dropdown.value
                            : dropdownPlaceholder}
                        </button>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8] pointer-events-none" />

                        {openDropdownId === dropdown.id && (
                          <div className="absolute top-full left-0 mt-1 w-full bg-white border border-[#e2e8f0] rounded-xl shadow-lg z-20 py-1 max-h-60 overflow-y-auto">
                            {currentOptions.map((opt) => (
                              <div
                                key={opt.id}
                                className="px-4 py-2.5 text-[12px] font-medium text-[#1E1B4B] hover:bg-[#F3E8FF] hover:text-[#5D2DF5] cursor-pointer transition-colors"
                                onClick={() => {
                                  setRecipientDropdowns(prev =>
                                    prev.map(d => (d.id === dropdown.id ? { ...d, value: opt.id } : d))
                                  );
                                  setOpenDropdownId(null);
                                }}
                              >
                                {opt.label}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      {index === recipientDropdowns.length - 1 && (
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() =>
                            setRecipientDropdowns([
                              ...recipientDropdowns,
                              { id: Date.now(), value: '' }
                            ])
                          }
                          className="flex-shrink-0 bg-white border border-[#e2e8f0] hover:bg-slate-50 text-[#1E1B4B] px-4 py-2.5 rounded-xl text-[12px] font-bold transition-colors flex items-center gap-2 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          Add More
                        </button>
                      )}
                      {recipientDropdowns.length > 1 && (
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() =>
                            setRecipientDropdowns(prev => prev.filter(d => d.id !== dropdown.id))
                          }
                          className="p-2.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Message */}
              <div className="space-y-2">
                <label className="text-[12px] font-bold text-[#1E1B4B] block">
                  Message <span className="text-red-500">*</span>
                </label>
                <div className="border border-[#e2e8f0] rounded-xl overflow-hidden bg-white">
                  {/* Toolbar */}
                  <div className="flex flex-wrap items-center gap-1 p-2 border-b border-[#e2e8f0] bg-[#F8FAFC]">
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setIsFormatDropdownOpen(!isFormatDropdownOpen)}
                        className="appearance-none pl-3 pr-8 py-1.5 bg-transparent text-[12px] font-semibold text-[#1E1B4B] focus:outline-none cursor-pointer hover:bg-slate-200 rounded-lg transition-colors w-full text-left"
                      >
                        {selectedFormat}
                      </button>
                      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#64748B] pointer-events-none" />

                      {isFormatDropdownOpen && (
                        <div className="absolute top-full left-0 mt-1 w-32 bg-white border border-[#e2e8f0] rounded-xl shadow-lg z-10 py-1">
                          {['Paragraph', 'Heading 1', 'Heading 2'].map(option => (
                            <div
                              key={option}
                              className="px-4 py-2 text-[12px] font-semibold text-[#1E1B4B] hover:bg-[#F3E8FF] hover:text-[#5D2DF5] cursor-pointer transition-colors"
                              onClick={() => {
                                setSelectedFormat(option);
                                setIsFormatDropdownOpen(false);
                                if (option === 'Heading 1') handleFormat('formatBlock', '<h1>');
                                else if (option === 'Heading 2') handleFormat('formatBlock', '<h2>');
                                else handleFormat('formatBlock', '<p>');
                              }}
                            >
                              {option}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="w-px h-5 bg-[#e2e8f0] mx-1"></div>
                    <button
                      type="button"
                      onClick={() => handleFormat('bold')}
                      className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors cursor-pointer"
                    >
                      <Bold className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFormat('italic')}
                      className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors cursor-pointer"
                    >
                      <Italic className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFormat('underline')}
                      className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors cursor-pointer"
                    >
                      <Underline className="w-4 h-4" />
                    </button>
                    <div className="w-px h-5 bg-[#e2e8f0] mx-1"></div>
                    <button
                      type="button"
                      onClick={() => handleFormat('insertUnorderedList')}
                      className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors cursor-pointer"
                    >
                      <List className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFormat('insertOrderedList')}
                      className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors cursor-pointer"
                    >
                      <ListOrdered className="w-4 h-4" />
                    </button>
                    <div className="w-px h-5 bg-[#e2e8f0] mx-1"></div>
                    <button
                      type="button"
                      onClick={() => handleFormat('justifyLeft')}
                      className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors cursor-pointer"
                    >
                      <AlignLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFormat('justifyCenter')}
                      className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors cursor-pointer"
                    >
                      <AlignCenter className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFormat('justifyRight')}
                      className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors cursor-pointer"
                    >
                      <AlignRight className="w-4 h-4" />
                    </button>
                    <div className="w-px h-5 bg-[#e2e8f0] mx-1"></div>
                    <button
                      type="button"
                      onClick={() => {
                        const url = prompt('Enter link URL:');
                        if (url) handleFormat('createLink', url);
                      }}
                      className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors cursor-pointer"
                    >
                      <LinkIcon className="w-4 h-4" />
                    </button>
                  </div>
                  <div
                    ref={editorRef}
                    contentEditable
                    onInput={updateCharCount}
                    className="w-full p-4 text-[12px] font-medium text-[#1E1B4B] focus:outline-none min-h-[150px] overflow-y-auto whitespace-pre-wrap outline-none"
                    style={{ outline: 'none' }}
                  ></div>
                  <div className="p-2 border-t border-[#e2e8f0] flex justify-end">
                    <span className="text-[10px] font-bold text-[#94A3B8]">{charCount} / 2000 characters</span>
                  </div>
                </div>
              </div>

              {/* Attachments */}
              <div className="space-y-2">
                <label className="text-[12px] font-bold text-[#1E1B4B] block">Attachments</label>
                <div
                  className="border-2 border-dashed border-[#CBD5E1] rounded-2xl p-4 flex flex-col items-center justify-center bg-[#F8FAFC] hover:bg-slate-50 hover:border-[#5D2DF5]/50 transition-colors cursor-pointer group max-w-lg mx-auto w-full"
                  onClick={() => fileInputRef.current?.click()}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                >
                  <input
                    type="file"
                    multiple
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                  />
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm mb-3 group-hover:scale-110 transition-transform">
                    <CloudUpload className="w-5 h-5 text-[#5D2DF5]" />
                  </div>
                  <p className="text-[12px] font-bold text-[#1E1B4B] mb-1">
                    Drag and drop files here or click to browse
                  </p>
                  <p className="text-[10px] font-semibold text-[#94A3B8]">
                    Supports: PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, PNG, JPG (Max 20MB)
                  </p>
                </div>
                {attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {attachments.map((file, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 bg-white border border-[#e2e8f0] rounded-xl px-3 py-2 shadow-sm transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md"
                      >
                        <File className="w-4 h-4 text-[#5D2DF5]" />
                        <span className="text-[11px] font-bold text-[#1E1B4B] max-w-[150px] truncate">
                          {file.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeAttachment(idx)}
                          className="w-5 h-5 rounded-full hover:bg-[#FEF2F2] hover:text-[#EF4444] text-[#94A3B8] flex items-center justify-center transition-colors ml-1 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Form Footer Action Area */}
            <div className="p-4 lg:p-6 border-t border-[#e2e8f0] bg-white flex justify-end gap-3">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleSubmit('draft')}
                className="px-5 py-2.5 rounded-xl bg-white border border-[#e2e8f0] hover:bg-slate-50 text-[#1E1B4B] text-[12px] font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                Save as Draft
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleSubmit('published')}
                className="px-6 py-2.5 rounded-xl bg-[#5D2DF5] hover:bg-[#4b22ec] text-white text-[12px] font-extrabold shadow-sm shadow-[#5D2DF5]/20 flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Publish
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
