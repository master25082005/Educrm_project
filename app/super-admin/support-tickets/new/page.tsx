'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import {
  ArrowLeft,
  Upload,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Link2,
  Image,
  Code,
  Lock,
  User,
  Info,
  Clock,
  Plus,
  ChevronDown,
  Ticket
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function NewSupportTicketPage() {
  const router = useRouter();
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('medium');
  const [description, setDescription] = useState('');
  const [affectedModule, setAffectedModule] = useState('');
  const [institute, setInstitute] = useState('');
  const [relatedTo, setRelatedTo] = useState('');
  const [attachments, setAttachments] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [institutes, setInstitutes] = useState<any[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function loadInstitutes() {
      try {
        const { data, error } = await supabase
          .from('institutes')
          .select('id, name')
          .order('name');
        if (data) {
          setInstitutes(data);
        }
      } catch (err) {
        console.error('Error loading institutes:', err);
      }
    }
    loadInstitutes();
  }, []);

  const handleCreateTicket = async () => {
    if (!subject || !category || !description) {
      alert('Please fill in all required fields (Subject, Category, Description)');
      return;
    }

    setIsSubmitting(true);
    try {
      const ticketNumber = `#TKT-${Math.floor(1000 + Math.random() * 9000)}`;
      const now = new Date();

      const newRecord = {
        id: ticketNumber,
        ticket_number: ticketNumber,
        subject: subject.trim(),
        description: description.trim(),
        requester_name: 'Super Admin',
        requester: 'Super Admin',
        institute_name: institute || 'Main Campus',
        institute: institute || 'Main Campus',
        category: category.charAt(0).toUpperCase() + category.slice(1),
        priority: priority.charAt(0).toUpperCase() + priority.slice(1),
        status: 'Open',
        lastUpdated: now.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
        lastUpdatedTime: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      try {
        const LOCAL_STORAGE_KEY = 'educrm_support_tickets_v3';
        const existing = localStorage.getItem(LOCAL_STORAGE_KEY);
        const parsed = existing ? JSON.parse(existing) : [];
        const updated = [newRecord, ...parsed];
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        console.warn('LocalStorage write failed:', e);
      }

      await supabase.from('support_tickets').insert({
        ticket_number: ticketNumber,
        subject,
        description,
        requester_name: 'Super Admin',
        institute_name: institute || 'Main Campus',
        category: category.charAt(0).toUpperCase() + category.slice(1),
        priority: priority.charAt(0).toUpperCase() + priority.slice(1),
        status: 'Open'
      });

      router.push('/super-admin/support-tickets');
    } catch (err: any) {
      console.error('Unexpected error:', err);
      router.push('/super-admin/support-tickets');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const files = Array.from(e.dataTransfer.files);
      setAttachments((prev) => [...prev, ...files]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setAttachments((prev) => [...prev, ...files]);
    }
  };

  return (
    <div className="w-full bg-gray-50 flex flex-col text-gray-700 min-h-screen pb-6">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-5 py-2.5 flex flex-col gap-2 shrink-0">
        <div>
          <Link
            href="/super-admin/support-tickets"
            className="flex items-center gap-1 text-[11px] font-bold text-gray-500 hover:text-violet-600 transition cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Tickets
          </Link>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 border border-violet-100 shrink-0">
              <Ticket className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-[18px] font-bold text-gray-900 leading-tight">New Support Ticket</h1>
              <p className="text-xs text-gray-500 leading-none mt-1">Create a new support ticket and our team will get back to you.</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => router.back()}
              className="inline-flex items-center justify-center h-9 rounded-lg border border-gray-200 bg-white px-4 text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition shadow-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleCreateTicket}
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-1.5 h-9 rounded-lg bg-violet-600 px-4 text-xs font-semibold text-white hover:bg-violet-700 transition shadow-xs cursor-pointer disabled:opacity-50"
            >
              <Plus className="h-4 w-4 text-white" />
              {isSubmitting ? 'Creating...' : 'Create Ticket'}
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 px-5 py-4 flex gap-4">
        {/* Left Form Section */}
        <section className="flex-1 rounded-xl border border-gray-200 bg-white p-4 shadow-sm flex flex-col gap-4">
          <div>
            <h2 className="text-[12px] font-bold text-gray-900 mb-4 pb-1 border-b border-gray-100">Ticket Details</h2>

            {/* Subject */}
            <div className="mb-4">
              <label className="block text-[11px] font-bold text-gray-900 mb-1.5">
                Subject <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Briefly describe your issue"
                className="h-8 w-full rounded border border-gray-200 bg-white px-3 text-[11px] text-gray-700 placeholder-gray-400 outline-none transition focus:border-violet-400"
              />
            </div>

            {/* Category */}
            <div className="mb-4">
              <label className="block text-[11px] font-bold text-gray-900 mb-1.5">
                Category <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="appearance-none h-8 w-full rounded border border-gray-200 bg-white px-3 text-[11px] text-gray-700 outline-none transition focus:border-violet-400 cursor-pointer"
                >
                  <option value="">Select a category</option>
                  <option value="technical">Technical Issue</option>
                  <option value="billing">Billing</option>
                  <option value="how-to">How To / FAQ</option>
                  <option value="feature">Feature Request</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              </div>
            </div>

            {/* Priority grid selection */}
            <div className="mb-4">
              <label className="block text-[11px] font-bold text-gray-900 mb-2">
                Priority <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { id: 'low', label: 'Low', desc: 'Minor issue', dotColor: 'bg-emerald-500', activeClass: 'border-violet-500 shadow-2xs' },
                  { id: 'medium', label: 'Medium', desc: 'Moderate impact', dotColor: 'bg-amber-500', activeClass: 'border-violet-500 shadow-2xs' },
                  { id: 'high', label: 'High', desc: 'Major issue', dotColor: 'bg-red-500', activeClass: 'border-violet-500 shadow-2xs' },
                  { id: 'critical', label: 'Critical', desc: 'System down', dotColor: 'bg-violet-500', activeClass: 'border-violet-500 shadow-2xs' }
                ].map((pri) => {
                  const isSelected = priority === pri.id;
                  return (
                    <button
                      key={pri.id}
                      type="button"
                      onClick={() => setPriority(pri.id)}
                      className={`relative flex flex-col items-start p-3 rounded-lg border text-left transition cursor-pointer ${
                        isSelected
                          ? pri.activeClass
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className={`h-2.5 w-2.5 rounded-full ${pri.dotColor}`} />
                        <span className="text-[11px] font-bold text-gray-900">{pri.label}</span>
                      </div>
                      <span className="text-[10px] text-gray-400 font-medium">{pri.desc}</span>
                      {isSelected && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center h-4.5 w-4.5 rounded-full border border-violet-600 p-0.5">
                          <span className="h-2 w-2 rounded-full bg-violet-600" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Description Editor */}
            <div className="mb-4">
              <label className="block text-[11px] font-bold text-gray-900 mb-1.5">
                Description <span className="text-red-500">*</span>
              </label>
              <div className="rounded-lg border border-gray-200 bg-white overflow-hidden shadow-2xs">
                {/* Editor Toolbar */}
                <div className="flex flex-wrap items-center gap-0.5 border-b border-gray-200 bg-slate-50 p-2">
                  <span className="text-[10px] font-bold text-gray-600 px-2 py-1 rounded hover:bg-white transition cursor-pointer select-none">
                    Paragraph
                  </span>
                  <ChevronDown className="h-3 w-3 text-gray-400 mr-2 -ml-1" />
                  <div className="w-px bg-gray-200 h-4 mx-1" />
                  <button type="button" className="p-1.5 rounded hover:bg-white text-gray-500 hover:text-gray-900 transition" title="Bold">
                    <Bold className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" className="p-1.5 rounded hover:bg-white text-gray-500 hover:text-gray-900 transition" title="Italic">
                    <Italic className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" className="p-1.5 rounded hover:bg-white text-gray-500 hover:text-gray-900 transition" title="Underline">
                    <Underline className="h-3.5 w-3.5" />
                  </button>
                  <div className="w-px bg-gray-200 h-4 mx-1" />
                  <button type="button" className="p-1.5 rounded hover:bg-white text-gray-500 hover:text-gray-900 transition" title="Bullet List">
                    <List className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" className="p-1.5 rounded hover:bg-white text-gray-500 hover:text-gray-900 transition" title="Numbered List">
                    <ListOrdered className="h-3.5 w-3.5" />
                  </button>
                  <div className="w-px bg-gray-200 h-4 mx-1" />
                  <button type="button" className="p-1.5 rounded hover:bg-white text-gray-500 hover:text-gray-900 transition" title="Link">
                    <Link2 className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" className="p-1.5 rounded hover:bg-white text-gray-500 hover:text-gray-900 transition" title="Image">
                    <Image className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" className="p-1.5 rounded hover:bg-white text-gray-500 hover:text-gray-900 transition" title="Code">
                    <Code className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Text Area */}
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Please provide detailed information about your issue..."
                  className="h-32 w-full px-3 py-2.5 text-[11px] text-gray-700 placeholder-gray-400 outline-none resize-none leading-relaxed"
                />
              </div>
              <div className="text-right text-[10px] text-gray-400 font-semibold mt-1">
                {description.length} / 5000 characters
              </div>
            </div>

            {/* Drag attachments dropzone */}
            <div>
              <label className="block text-[11px] font-bold text-gray-900 mb-1.5">Attachments</label>
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`rounded-lg border-2 border-dashed p-5 text-center transition ${
                  dragActive
                    ? 'border-violet-500 bg-violet-50/50'
                    : 'border-gray-200 bg-slate-50 hover:border-gray-300'
                }`}
              >
                <input
                  type="file"
                  multiple
                  onChange={handleFileInput}
                  className="hidden"
                  id="file-upload"
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <div className="flex justify-center mb-2">
                    <Upload className="h-5 w-5 text-violet-500" />
                  </div>
                  <div className="text-[11px] text-gray-600 font-bold mb-0.5">
                    Drag and drop files here or <span className="text-violet-600 underline">click to browse</span>
                  </div>
                  <div className="text-[10px] text-gray-400 font-medium">
                    Max file size: 10MB per file. Supported formats: JPG, PNG, PDF, DOCX, XLS, XLSX, TXT
                  </div>
                </label>
              </div>
              <div className="text-[10px] text-gray-400 font-medium mt-1.5">
                You can upload up to 5 files
              </div>
            </div>
          </div>
        </section>

        {/* Right Sidebar Section */}
        <section className="w-72 shrink-0 flex flex-col gap-3.5">
          {/* Card 1: Requester Info */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <h3 className="text-[12px] font-bold text-gray-900 mb-4 pb-1 border-b border-gray-100 flex items-center gap-2">
              <User className="h-4 w-4 text-violet-500" />
              Requester Information
            </h3>
            <div className="space-y-3">
              <div>
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Name</div>
                <div className="text-[11px] font-bold text-gray-900">Super Admin</div>
              </div>
              <div>
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Email</div>
                <div className="text-[11px] font-bold text-gray-900 break-all">superadmin@educrm.ai</div>
              </div>
              <div>
                <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">Role</div>
                <div className="text-[11px] font-bold text-gray-900">Platform Owner</div>
              </div>
            </div>
          </div>

          {/* Card 2: Additional Info dropdowns */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <h3 className="text-[12px] font-bold text-gray-900 mb-4 pb-1 border-b border-gray-100 flex items-center gap-2">
              <Info className="h-4 w-4 text-violet-500" />
              Additional Information
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Affected Module</label>
                <div className="relative">
                  <select
                    value={affectedModule}
                    onChange={(e) => setAffectedModule(e.target.value)}
                    className="appearance-none h-8 w-full rounded border border-gray-200 bg-white px-2.5 text-[11px] text-gray-700 outline-none focus:border-violet-400 cursor-pointer"
                  >
                    <option value="">Select module (optional)</option>
                    <option value="dashboard">Dashboard</option>
                    <option value="students">Students</option>
                    <option value="courses">Courses</option>
                    <option value="finance">Finance</option>
                    <option value="reports">Reports</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Institute</label>
                <div className="relative">
                  <select
                    value={institute}
                    onChange={(e) => setInstitute(e.target.value)}
                    className="appearance-none h-8 w-full rounded border border-gray-200 bg-white px-2.5 text-[11px] text-gray-700 outline-none focus:border-violet-400 cursor-pointer"
                  >
                    <option value="">Select institute (optional)</option>
                    {institutes.map((inst: any) => (
                      <option key={inst.id} value={inst.name}>
                        {inst.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Related To</label>
                <div className="relative">
                  <select
                    value={relatedTo}
                    onChange={(e) => setRelatedTo(e.target.value)}
                    className="appearance-none h-8 w-full rounded border border-gray-200 bg-white px-2.5 text-[11px] text-gray-700 outline-none focus:border-violet-400 cursor-pointer"
                  >
                    <option value="">Select related item (optional)</option>
                    <option value="subscription">Subscription</option>
                    <option value="payment">Payment</option>
                    <option value="user">User Account</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Card 3: Support Hours */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm flex flex-col gap-2">
            <h3 className="text-[12px] font-bold text-gray-900 flex items-center gap-2">
              <Clock className="h-4 w-4 text-violet-500" />
              Support Hours
            </h3>
            <p className="text-[11px] font-bold text-gray-600">Our support team is available</p>
            <p className="text-[10px] text-gray-400 font-semibold leading-none -mt-1">Monday - Saturday: 9:00 AM - 7:00 PM (IST)</p>
            <div className="flex items-start gap-2 p-2.5 rounded-lg bg-blue-50/50 border border-blue-100 mt-1">
              <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
              <p className="text-[10px] text-blue-700 font-semibold leading-normal">
                We typically respond within a few hours during business hours.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
