'use client';

import React, { useState, useRef } from 'react';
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
  Strikethrough,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link as LinkIcon,
  Image as ImageIcon,
  Smile,
  MoreHorizontal,
  CloudUpload,
  Users,
  Check,
  Send,
  Info,
  Calendar,
  BookOpen,
  Eye,
  X,
  File
} from 'lucide-react';

export default function NewAnnouncementPage() {
  const [audienceType, setAudienceType] = useState('batches');
  const [isBatchDropdownOpen, setIsBatchDropdownOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState('Select one or more batches');
  const [isFormatDropdownOpen, setIsFormatDropdownOpen] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState('Paragraph');
  
  const [attachments, setAttachments] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
  
  const [publishLater, setPublishLater] = useState(false);
  const [options, setOptions] = useState({
    email: true,
    sms: false,
    pin: false,
    ack: false,
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [recipientDropdowns, setRecipientDropdowns] = useState<{id: number, value: string}[]>([{ id: 1, value: 'Select Batch' }]);
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const [titleCount, setTitleCount] = useState(0);
  const [title, setTitle] = useState('');
  const [charCount, setCharCount] = useState(0);
  const editorRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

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

  const showToast = (msg: string) => {};

  const toggleOption = (key: keyof typeof options) => {
    setOptions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSaveDraft = () => {
    showToast('Saved as draft');
    setTimeout(() => router.push('/announcements'), 1000);
  };

  const handleSend = () => {
    const text = editorRef.current?.innerText || 'No description provided';
    const audience = audienceType === 'all' ? 'All Students' : (recipientDropdowns[0]?.value || 'Specific Audience');
    sessionStorage.setItem('new_announcement_data', JSON.stringify({ title: title || 'New Announcement', description: text, audience }));
    showToast('Announcement published!');
    setTimeout(() => router.push('/announcements?new=1'), 1000);
  };

  const handlePreview = () => {
    showToast('Preview mode enabled');
  };
  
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
        <Link href="/" className="hover:text-[#5D2DF5] transition-colors">Home</Link>
        <span>›</span>
        <Link href="/announcements" className="hover:text-[#5D2DF5] transition-colors">Announcements</Link>
        <span>›</span>
        <span className="text-[#5D2DF5]">New Announcement</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[#F3E8FF] rounded-xl flex items-center justify-center shadow-sm border border-[#9333EA]/20">
            <Megaphone className="w-6 h-6 text-[#9333EA]" />
          </div>
          <div>
            <h2 className="text-[17px] font-extrabold text-[#1E1B4B] tracking-tight">New Announcement</h2>
            <p className="text-[12px] font-medium text-[#64748B] mt-0.5">Create and send a new announcement to students, batches or staff.</p>
          </div>
        </div>
        <Link 
          href="/announcements"
          className="bg-white border border-[#e2e8f0] hover:bg-slate-50 text-[#1E1B4B] px-4 py-2 rounded-xl text-[12px] font-bold -colors flex items-center gap-2 shadow-sm transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Announcements
        </Link>
      </div>

      {/* Main Content */}
      <div className="max-w-3xl mx-auto w-full">
        
        {/* Form */}
        <div className="lg:col-span-2 space-y-6 flex flex-col">
          <div className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm flex flex-col flex-1 transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md">
            <div className="p-5 border-b border-[#e2e8f0]">
              <h2 className="text-[15px] font-extrabold text-[#1E1B4B]">Announcement Details</h2>
            </div>
            
            <div className="p-6 space-y-6 flex-1">
              {/* Title */}
              <div className="space-y-2">
                <label className="text-[12px] font-bold text-[#1E1B4B] block">
                  Title <span className="text-red-500">*</span>
                </label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => { setTitle(e.target.value); setTitleCount(e.target.value.length); }}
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
                    onClick={() => setAudienceType('all')}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 text-center transition-colors h-[84px] ${
                      audienceType === 'all'
                        ? 'bg-[#F3E8FF] border-[#9333EA] text-[#5D2DF5]'
                        : 'bg-white border-[#e2e8f0] text-[#64748B] hover:bg-slate-50 hover:border-[#CBD5E1]'
                    }`}
                  >
                    <Users className="w-5 h-5" />
                    <div>
                      <div className="text-[11px] font-extrabold text-[#1E1B4B]">All Students</div>
                      <div className="text-[9px] font-semibold text-[#94A3B8] mt-0.5 leading-tight">Send to all students</div>
                    </div>
                  </button>

                  <button 
                    onClick={() => {
                      setAudienceType('batches');
                      setRecipientDropdowns([{ id: Date.now(), value: 'Select Batch' }]);
                    }}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 text-center transition-colors h-[84px] ${
                      audienceType === 'batches'
                        ? 'bg-[#F3E8FF] border-[#9333EA] text-[#5D2DF5]'
                        : 'bg-white border-[#e2e8f0] text-[#64748B] hover:bg-slate-50 hover:border-[#CBD5E1]'
                    }`}
                  >
                    <Calendar className="w-5 h-5" />
                    <div>
                      <div className="text-[11px] font-extrabold text-[#1E1B4B]">Select Batches</div>
                      <div className="text-[9px] font-semibold text-[#94A3B8] mt-0.5 leading-tight">Send to specific batches</div>
                    </div>
                  </button>

                  <button 
                    onClick={() => {
                      setAudienceType('classes');
                      setRecipientDropdowns([{ id: Date.now(), value: 'Select Class' }]);
                    }}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 text-center transition-colors h-[84px] ${
                      audienceType === 'classes'
                        ? 'bg-[#F3E8FF] border-[#9333EA] text-[#5D2DF5]'
                        : 'bg-white border-[#e2e8f0] text-[#64748B] hover:bg-slate-50 hover:border-[#CBD5E1]'
                    }`}
                  >
                    <BookOpen className="w-5 h-5" />
                    <div>
                      <div className="text-[11px] font-extrabold text-[#1E1B4B]">Select Classes</div>
                      <div className="text-[9px] font-semibold text-[#94A3B8] mt-0.5 leading-tight">Send to specific classes</div>
                    </div>
                  </button>

                  <button 
                    onClick={() => {
                      setAudienceType('staff');
                      setRecipientDropdowns([{ id: Date.now(), value: 'Select Staff' }]);
                    }}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 text-center transition-colors h-[84px] ${
                      audienceType === 'staff'
                        ? 'bg-[#F3E8FF] border-[#9333EA] text-[#5D2DF5]'
                        : 'bg-white border-[#e2e8f0] text-[#64748B] hover:bg-slate-50 hover:border-[#CBD5E1]'
                    }`}
                  >
                    <Users className="w-5 h-5" />
                    <div>
                      <div className="text-[11px] font-extrabold text-[#1E1B4B]">Staff</div>
                      <div className="text-[9px] font-semibold text-[#94A3B8] mt-0.5 leading-tight">Send to staff members</div>
                    </div>
                  </button>

                  <button 
                    onClick={() => {
                      setAudienceType('individual');
                      setRecipientDropdowns([{ id: Date.now(), value: 'Select Student' }]);
                    }}
                    className={`p-3 rounded-xl border flex flex-col items-center justify-center gap-2 text-center transition-colors h-[84px] ${
                      audienceType === 'individual'
                        ? 'bg-[#F3E8FF] border-[#9333EA] text-[#5D2DF5]'
                        : 'bg-white border-[#e2e8f0] text-[#64748B] hover:bg-slate-50 hover:border-[#CBD5E1]'
                    }`}
                  >
                    <Users className="w-5 h-5" />
                    <div>
                      <div className="text-[11px] font-extrabold text-[#1E1B4B]">Individual</div>
                      <div className="text-[9px] font-semibold text-[#94A3B8] mt-0.5 leading-tight">Send to individual users</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Select Batches/Classes/Students Dropdown */}
              {['batches', 'classes', 'staff', 'individual'].includes(audienceType) && (
                <div className="space-y-2">
                  <label className="text-[12px] font-bold text-[#1E1B4B] block select-none capitalize">
                    Select {audienceType === 'individual' ? 'Student(s)' : audienceType === 'classes' ? 'Class(es)' : audienceType === 'batches' ? 'Batch(es)' : 'Staff'} <span className="text-red-500">*</span>
                  </label>
                  {recipientDropdowns.map((dropdown, index) => (
                    <div key={dropdown.id} className="flex gap-3 mt-2">
                      <div className="relative flex-1">
                        <button 
                          onClick={() => setOpenDropdownId(openDropdownId === dropdown.id ? null : dropdown.id)}
                          className="w-full text-left appearance-none pl-4 pr-10 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[12px] font-medium text-[#64748B] focus:outline-none focus:border-[#5D2DF5] focus:ring-1 focus:ring-[#5D2DF5]"
                        >
                          {dropdown.value}
                        </button>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8] pointer-events-none" />
                        
                        {openDropdownId === dropdown.id && (
                          <div className="absolute top-full left-0 mt-1 w-full bg-white border border-[#e2e8f0] rounded-xl shadow-lg z-10 py-1 max-h-60 overflow-y-auto">
                            {audienceType === 'batches' && (
                              <>
                                <div 
                                  className="px-4 py-2.5 text-[12px] font-medium text-[#1E1B4B] hover:bg-[#F3E8FF] hover:text-[#5D2DF5] cursor-pointer transition-colors"
                                  onClick={() => { 
                                    setRecipientDropdowns(prev => prev.map(d => d.id === dropdown.id ? {...d, value: 'PY-2025-01 Batch'} : d));
                                    setOpenDropdownId(null);
                                  }}
                                >
                                  PY-2025-01 Batch
                                </div>
                                <div 
                                  className="px-4 py-2.5 text-[12px] font-medium text-[#1E1B4B] hover:bg-[#F3E8FF] hover:text-[#5D2DF5] cursor-pointer transition-colors"
                                  onClick={() => { 
                                    setRecipientDropdowns(prev => prev.map(d => d.id === dropdown.id ? {...d, value: 'DS-2025-02 Batch'} : d));
                                    setOpenDropdownId(null);
                                  }}
                                >
                                  DS-2025-02 Batch
                                </div>
                              </>
                            )}
                            {audienceType === 'classes' && (
                              <>
                                <div 
                                  className="px-4 py-2.5 text-[12px] font-medium text-[#1E1B4B] hover:bg-[#F3E8FF] hover:text-[#5D2DF5] cursor-pointer transition-colors"
                                  onClick={() => { 
                                    setRecipientDropdowns(prev => prev.map(d => d.id === dropdown.id ? {...d, value: 'Python Programming'} : d));
                                    setOpenDropdownId(null);
                                  }}
                                >
                                  Python Programming
                                </div>
                                <div 
                                  className="px-4 py-2.5 text-[12px] font-medium text-[#1E1B4B] hover:bg-[#F3E8FF] hover:text-[#5D2DF5] cursor-pointer transition-colors"
                                  onClick={() => { 
                                    setRecipientDropdowns(prev => prev.map(d => d.id === dropdown.id ? {...d, value: 'Data Structures'} : d));
                                    setOpenDropdownId(null);
                                  }}
                                >
                                  Data Structures
                                </div>
                              </>
                            )}
                            {audienceType === 'staff' && (
                              <>
                                <div 
                                  className="px-4 py-2.5 text-[12px] font-medium text-[#1E1B4B] hover:bg-[#F3E8FF] hover:text-[#5D2DF5] cursor-pointer transition-colors"
                                  onClick={() => { 
                                    setRecipientDropdowns(prev => prev.map(d => d.id === dropdown.id ? {...d, value: 'Rahul Kumar (Teacher)'} : d));
                                    setOpenDropdownId(null);
                                  }}
                                >
                                  Rahul Kumar (Teacher)
                                </div>
                                <div 
                                  className="px-4 py-2.5 text-[12px] font-medium text-[#1E1B4B] hover:bg-[#F3E8FF] hover:text-[#5D2DF5] cursor-pointer transition-colors"
                                  onClick={() => { 
                                    setRecipientDropdowns(prev => prev.map(d => d.id === dropdown.id ? {...d, value: 'Priya Sharma (Admin)'} : d));
                                    setOpenDropdownId(null);
                                  }}
                                >
                                  Priya Sharma (Admin)
                                </div>
                                <div 
                                  className="px-4 py-2.5 text-[12px] font-medium text-[#1E1B4B] hover:bg-[#F3E8FF] hover:text-[#5D2DF5] cursor-pointer transition-colors"
                                  onClick={() => { 
                                    setRecipientDropdowns(prev => prev.map(d => d.id === dropdown.id ? {...d, value: 'Amit Patel (Principal)'} : d));
                                    setOpenDropdownId(null);
                                  }}
                                >
                                  Amit Patel (Principal)
                                </div>
                              </>
                            )}
                            {audienceType === 'individual' && (
                              <>
                                <div 
                                  className="px-4 py-2.5 text-[12px] font-medium text-[#1E1B4B] hover:bg-[#F3E8FF] hover:text-[#5D2DF5] cursor-pointer transition-colors"
                                  onClick={() => { 
                                    setRecipientDropdowns(prev => prev.map(d => d.id === dropdown.id ? {...d, value: 'John Doe'} : d));
                                    setOpenDropdownId(null);
                                  }}
                                >
                                  John Doe
                                </div>
                                <div 
                                  className="px-4 py-2.5 text-[12px] font-medium text-[#1E1B4B] hover:bg-[#F3E8FF] hover:text-[#5D2DF5] cursor-pointer transition-colors"
                                  onClick={() => { 
                                    setRecipientDropdowns(prev => prev.map(d => d.id === dropdown.id ? {...d, value: 'Jane Smith'} : d));
                                    setOpenDropdownId(null);
                                  }}
                                >
                                  Jane Smith
                                </div>
                                <div 
                                  className="px-4 py-2.5 text-[12px] font-medium text-[#1E1B4B] hover:bg-[#F3E8FF] hover:text-[#5D2DF5] cursor-pointer transition-colors"
                                  onClick={() => { 
                                    setRecipientDropdowns(prev => prev.map(d => d.id === dropdown.id ? {...d, value: 'Michael Johnson'} : d));
                                    setOpenDropdownId(null);
                                  }}
                                >
                                  Michael Johnson
                                </div>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                      {index === recipientDropdowns.length - 1 && (
                        <button onClick={() => setRecipientDropdowns([...recipientDropdowns, { id: Date.now(), value: `Select ${audienceType === 'individual' ? 'Student' : audienceType === 'classes' ? 'Class' : audienceType === 'batches' ? 'Batch' : 'Staff'}` }])} className="flex-shrink-0 bg-white border border-[#e2e8f0] hover:bg-slate-50 text-[#1E1B4B] px-4 py-2.5 rounded-xl text-[12px] font-bold transition-colors flex items-center gap-2">
                          <Plus className="w-4 h-4" />
                          Add More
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
                              onClick={() => { setSelectedFormat(option); setIsFormatDropdownOpen(false); }}
                            >
                              {option}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="w-px h-5 bg-[#e2e8f0] mx-1"></div>
                    <button onClick={() => handleFormat('bold')} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><Bold className="w-4 h-4" /></button>
                    <button onClick={() => handleFormat('italic')} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><Italic className="w-4 h-4" /></button>
                    <button onClick={() => handleFormat('underline')} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><Underline className="w-4 h-4" /></button>
                    <div className="w-px h-5 bg-[#e2e8f0] mx-1"></div>
                    <button onClick={() => handleFormat('insertUnorderedList')} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><List className="w-4 h-4" /></button>
                    <button onClick={() => handleFormat('insertOrderedList')} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><ListOrdered className="w-4 h-4" /></button>
                    <div className="w-px h-5 bg-[#e2e8f0] mx-1"></div>
                    <button onClick={() => handleFormat('justifyLeft')} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><AlignLeft className="w-4 h-4" /></button>
                    <button onClick={() => handleFormat('justifyCenter')} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><AlignCenter className="w-4 h-4" /></button>
                    <button onClick={() => handleFormat('justifyRight')} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><AlignRight className="w-4 h-4" /></button>
                    <div className="w-px h-5 bg-[#e2e8f0] mx-1"></div>
                    <button onClick={() => {
                      const url = prompt('Enter link URL:');
                      if (url) handleFormat('createLink', url);
                    }} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><LinkIcon className="w-4 h-4" /></button>
                    <button className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors"><ImageIcon className="w-4 h-4" /></button>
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
                  <input type="file" multiple className="hidden" ref={fileInputRef} onChange={handleFileSelect} />
                  <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm mb-3 group-hover:scale-110 transition-transform">
                    <CloudUpload className="w-5 h-5 text-[#5D2DF5]" />
                  </div>
                  <p className="text-[12px] font-bold text-[#1E1B4B] mb-1">Drag and drop files here or click to browse</p>
                  <p className="text-[10px] font-semibold text-[#94A3B8]">Supports: PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, PNG, JPG (Max 20MB)</p>
                </div>
                {attachments.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {attachments.map((file, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-white border border-[#e2e8f0] rounded-xl px-3 py-2 shadow-sm transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md">
                        <File className="w-4 h-4 text-[#5D2DF5]" />
                        <span className="text-[11px] font-bold text-[#1E1B4B] max-w-[150px] truncate">{file.name}</span>
                        <button onClick={() => removeAttachment(idx)} className="w-5 h-5 rounded-full hover:bg-[#FEF2F2] hover:text-[#EF4444] text-[#94A3B8] flex items-center justify-center transition-colors ml-1">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Form Footer Action Area */}
            <div className="p-4 lg:p-6 border-t border-[#e2e8f0] bg-white flex justify-end">
              <button onClick={handleSend} className="px-6 py-2.5 rounded-xl bg-[#5D2DF5] hover:bg-[#4b22ec] text-white text-[12px] font-extrabold shadow-sm shadow-[#5D2DF5]/20 flex items-center justify-center gap-2 transition-colors">
                <Send className="w-4 h-4" />
                Publish
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
