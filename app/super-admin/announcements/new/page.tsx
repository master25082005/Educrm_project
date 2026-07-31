'use client';

import React, { useState } from 'react';
import {
  ArrowLeft,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Link2,
  Image,
  Code,
  Calendar,
  Megaphone,
  ChevronDown,
  Upload,
  Eye,
  Info,
  Clock,
  Send,
  Users,
  Compass,
  FileText,
  Lock,
  Plus,
  ExternalLink
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function NewAnnouncementPage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [announcementType, setAnnouncementType] = useState('general');
  const [sendTo, setSendTo] = useState('allusers');
  const [specificAudience, setSpecificAudience] = useState('');
  const [message, setMessage] = useState('');
  const [publishDate, setPublishDate] = useState('2025-05-22');
  const [publishTime, setPublishTime] = useState('10:00 AM');
  const [scheduleLater, setScheduleLater] = useState(false);
  const [expiryDate, setExpiryDate] = useState('');
  const [pinToTop, setPinToTop] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleCreate = async () => {
    if (!title.trim() || !message.trim()) {
      alert('Please enter both title and message.');
      return;
    }
    setSaving(true);
    try {
      await supabase.from('announcements').insert([
        {
          title: title.trim(),
          content: message.trim(),
          type: announcementType,
          target_audience: sendTo,
          status: scheduleLater ? 'Scheduled' : 'Published',
          publish_date: scheduleLater ? publishDate : new Date().toISOString(),
          publish_time: publishTime,
          pin_to_top: pinToTop,
          created_at: new Date().toISOString()
        }
      ]);
      try {
        await supabase.from('system_logs').insert([{
          timestamp: new Date().toISOString(),
          user_name: "Super Admin",
          user_email: "admin@educrm.ai",
          module: "Announcements",
          action: "Created",
          action_status: "success",
          details: `Created new announcement: ${title.trim()}`,
          ip_address: "127.0.0.1",
          log_level: "Info"
        }]);
      } catch (logErr) {
        console.warn("Could not write to system_logs:", logErr);
      }
    } catch (err) {
      console.warn('Could not save to announcements table (may not exist):', err);
    } finally {
      setSaving(false);
      router.push('/super-admin/announcements');
    }
  };

  const typeOptions = [
    { key: 'general', label: 'General', subtitle: 'General information', dotColor: 'bg-violet-500' },
    { key: 'update', label: 'Update', subtitle: 'Product or system update', dotColor: 'bg-emerald-500' },
    { key: 'event', label: 'Event', subtitle: 'Upcoming events', dotColor: 'bg-amber-500' },
    { key: 'alert', label: 'Alert', subtitle: 'Important alerts', dotColor: 'bg-red-500' },
    { key: 'maintenance', label: 'Maintenance', subtitle: 'Maintenance or downtime', dotColor: 'bg-violet-500' },
  ];

  return (
    <div className="w-full bg-gray-50 flex flex-col text-gray-700 min-h-screen pb-6">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-5 py-2.5 flex flex-col gap-2 shrink-0">
        <div>
          <Link
            href="/super-admin/announcements"
            className="flex items-center gap-1 text-[11px] font-bold text-gray-500 hover:text-violet-600 transition cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Announcements
          </Link>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 border border-violet-100 shrink-0">
              <Megaphone className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-[18px] font-bold text-gray-900 leading-tight">New Announcement</h1>
              <p className="text-xs text-gray-500 leading-none mt-1">Create a new announcement and publish it to your audience.</p>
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
              onClick={handleCreate}
              disabled={saving}
              className="inline-flex items-center justify-center gap-1.5 h-9 rounded-lg bg-violet-600 px-4 text-xs font-semibold text-white hover:bg-violet-700 transition shadow-xs cursor-pointer disabled:opacity-50"
            >
              <Send className="h-4 w-4 text-white" />
              {saving ? 'Creating...' : 'Create Announcement'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="flex-1 px-5 py-4 flex gap-4">
        {/* Left Form Section */}
        <section className="flex-1 rounded-xl border border-gray-200 bg-white p-4 shadow-sm flex flex-col gap-4">
          <div>
            <h2 className="text-[12px] font-bold text-gray-900 mb-4 pb-1 border-b border-gray-100">Announcement Details</h2>

            {/* Title */}
            <div className="mb-4">
              <label className="block text-[11px] font-bold text-gray-900 mb-1.5">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter announcement title"
                maxLength={150}
                className="h-8 w-full rounded border border-gray-200 bg-white px-3 text-[11px] text-gray-700 placeholder-gray-400 outline-none transition focus:border-violet-400"
              />
              <div className="mt-1 text-right text-[10px] text-gray-400 font-semibold">{title.length} / 150</div>
            </div>

            {/* Type grid selection */}
            <div className="mb-4">
              <label className="block text-[11px] font-bold text-gray-900 mb-2">
                Announcement Type <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-5 gap-2.5">
                {typeOptions.map((option) => {
                  const isSelected = announcementType === option.key;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      onClick={() => setAnnouncementType(option.key)}
                      className={`relative flex flex-col items-start p-3 rounded-lg border text-left transition cursor-pointer ${
                        isSelected
                          ? 'border-violet-500 bg-violet-50/10 shadow-2xs'
                          : 'border-gray-200 bg-white hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <span className={`h-2.5 w-2.5 rounded-full ${option.dotColor}`} />
                        <span className="text-[11px] font-bold text-gray-900">{option.label}</span>
                      </div>
                      <span className="text-[10px] text-gray-400 font-medium leading-tight">{option.subtitle}</span>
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

            {/* Description / Message Editor */}
            <div className="mb-4">
              <label className="block text-[11px] font-bold text-gray-900 mb-1.5">
                Message <span className="text-red-500">*</span>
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
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your announcement message..."
                  className="h-32 w-full px-3 py-2.5 text-[11px] text-gray-700 placeholder-gray-400 outline-none resize-none leading-relaxed"
                />
              </div>
              <div className="text-right text-[10px] text-gray-400 font-semibold mt-1">
                {message.length} / 5000 characters
              </div>
            </div>

            {/* Attachments */}
            <div>
              <label className="block text-[11px] font-bold text-gray-900 mb-1.5">Attachments (Optional)</label>
              <div className="rounded-lg border-2 border-dashed border-gray-200 bg-slate-50 p-5 text-center transition hover:border-gray-300">
                <input
                  type="file"
                  multiple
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
                    Supported formats: JPG, PNG, PDF, DOC, DOCX, XLS, XLSX, TXT
                  </div>
                  <div className="text-[10px] text-gray-400 font-medium mt-0.5">
                    Max file size: 10MB per file. You can upload up to 5 files.
                  </div>
                </label>
              </div>
            </div>
          </div>
        </section>

        {/* Right Sidebar Section */}
        <section className="w-72 shrink-0 flex flex-col gap-3.5">
          {/* Card 1: Audience */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <h3 className="text-[12px] font-bold text-gray-900 mb-4 pb-1 border-b border-gray-100 flex items-center gap-2">
              <Users className="h-4 w-4 text-violet-500" />
              Audience
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Send To *</label>
                <div className="relative">
                  <select
                    value={sendTo}
                    onChange={(e) => setSendTo(e.target.value)}
                    className="appearance-none h-8 w-full rounded border border-gray-200 bg-white px-2.5 text-[11px] text-gray-700 outline-none focus:border-violet-400 cursor-pointer"
                  >
                    <option value="allusers">All Users</option>
                    <option value="instituteadmins">Institute Admins</option>
                    <option value="students">Students</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                </div>
                <span className="text-[10px] text-gray-400 font-medium mt-1 block">Select the audience who will see this announcement.</span>
              </div>

              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Specific Audience (Optional)</label>
                <div className="relative">
                  <select
                    value={specificAudience}
                    onChange={(e) => setSpecificAudience(e.target.value)}
                    className="appearance-none h-8 w-full rounded border border-gray-200 bg-white px-2.5 text-[11px] text-gray-700 outline-none focus:border-violet-400 cursor-pointer"
                  >
                    <option value="">Select audience (optional)</option>
                    <option value="teachers">Teachers</option>
                    <option value="parents">Parents</option>
                    <option value="admins">Admins</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                </div>
                <span className="text-[10px] text-gray-400 font-medium mt-1 block">Leave empty to send to all selected users.</span>
              </div>
            </div>
          </div>

          {/* Card 2: Publish Settings */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <h3 className="text-[12px] font-bold text-gray-900 mb-4 pb-1 border-b border-gray-100 flex items-center gap-2">
              <Calendar className="h-4 w-4 text-violet-500" />
              Publish Settings
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Publish Date &amp; Time *</label>
                <div className="grid gap-2 grid-cols-2">
                  <div className="relative">
                    <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400 pointer-events-none" />
                    <input
                      type="text"
                      value="May 22, 2025"
                      disabled
                      className="h-8 w-full rounded border border-gray-200 bg-slate-50/50 pl-8 pr-1.5 text-[10.5px] text-gray-600 outline-none cursor-not-allowed"
                    />
                  </div>
                  <div className="relative">
                    <Clock className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400 pointer-events-none" />
                    <input
                      type="text"
                      value={publishTime}
                      onChange={(e) => setPublishTime(e.target.value)}
                      className="h-8 w-full rounded border border-gray-200 bg-white pl-8 pr-1.5 text-[10.5px] text-gray-700 outline-none focus:border-violet-400"
                    />
                  </div>
                </div>
              </div>

              {/* Schedule toggle */}
              <div className="flex items-center justify-between py-1">
                <div>
                  <div className="text-[11px] font-bold text-gray-900">Schedule for later</div>
                  <div className="text-[10px] text-gray-400 leading-tight mt-0.5">Announcement will be published at the selected date and time.</div>
                </div>
                <label className="relative inline-flex h-5 w-10 shrink-0 cursor-pointer items-center rounded-full transition" style={{ backgroundColor: scheduleLater ? '#6366f1' : '#cbd5e1' }}>
                  <input type="checkbox" checked={scheduleLater} onChange={(e) => setScheduleLater(e.target.checked)} className="sr-only" />
                  <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${scheduleLater ? 'left-[22px]' : 'left-0.5'}`} />
                </label>
              </div>

              {/* Expiry Date */}
              <div>
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Expiry Date (Optional)</label>
                <div className="relative">
                  <input
                    type="text"
                    value={expiryDate}
                    onChange={(e) => setExpiryDate(e.target.value)}
                    placeholder="Select expiry date and time"
                    className="h-8 w-full rounded border border-gray-200 bg-white px-3 text-[11px] text-gray-700 placeholder-gray-400 outline-none transition focus:border-violet-400"
                  />
                  <Calendar className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-450 pointer-events-none" />
                </div>
                <span className="text-[10px] text-gray-400 font-medium mt-1 block">Announcement will be hidden after this date.</span>
              </div>

              {/* Pin to Top toggle */}
              <div className="flex items-center justify-between py-1 border-t border-gray-100 pt-3">
                <div>
                  <div className="text-[11px] font-bold text-gray-900">Pin to Top</div>
                  <div className="text-[10px] text-gray-400 leading-tight mt-0.5">Pin this announcement to the top of the list.</div>
                </div>
                <label className="relative inline-flex h-5 w-10 shrink-0 cursor-pointer items-center rounded-full transition" style={{ backgroundColor: pinToTop ? '#6366f1' : '#cbd5e1' }}>
                  <input type="checkbox" checked={pinToTop} onChange={(e) => setPinToTop(e.target.checked)} className="sr-only" />
                  <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${pinToTop ? 'left-[22px]' : 'left-0.5'}`} />
                </label>
              </div>
            </div>
          </div>

          {/* Card 3: Preview */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm flex flex-col gap-2">
            <h3 className="text-[12px] font-bold text-gray-900 flex items-center gap-2 pb-1 border-b border-gray-100">
              <Eye className="h-4 w-4 text-violet-500" />
              Preview
            </h3>
            <p className="text-[10px] text-gray-400 font-medium">
              This is how your announcement will appear to the audience.
            </p>
            <button
              type="button"
              className="inline-flex items-center justify-center gap-1.5 w-full h-8 rounded border border-gray-200 bg-white text-[11px] font-bold text-gray-700 hover:bg-slate-50 hover:text-gray-900 transition shadow-2xs mt-1 cursor-pointer"
            >
              <ExternalLink className="h-3.5 w-3.5 text-gray-400" />
              Preview Announcement
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
