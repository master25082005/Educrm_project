'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ChevronRight,
  Info,
  Lightbulb,
  CheckCircle2,
  Calendar,
  Clock,
  ChevronDown
} from 'lucide-react';
import Link from 'next/link';
import { CustomSelect } from '@/components/ui/CustomSelect';
import { CustomDatePicker } from '@/components/ui/CustomDatePicker';
import { CustomTimePicker } from '@/components/ui/CustomTimePicker';

export default function CreateBatchPage() {
  const router = useRouter();
  const [selectedColor, setSelectedColor] = useState(0);
  const [allowWaitlist, setAllowWaitlist] = useState(true);
  const [autoNotify, setAutoNotify] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    course: 'Python Programming',
    code: ''
  });

  const handleSave = () => {
    if (!formData.name) {
      alert("Please enter a batch name");
      return;
    }
    const stored = localStorage.getItem('trainer_batches');
    let batches = stored ? JSON.parse(stored) : [];
    
    const newBatch = {
      id: Date.now(),
      name: formData.name,
      code: formData.code || 'NEW-BATCH',
      course: formData.course,
      branch: 'Offline',
      startDate: 'Sep 01',
      endDate: 'Dec 31, 2026',
      days: 'Mon, Wed, Fri',
      time: '09:00 AM – 10:30 AM',
      studentsEnrolled: 0,
      studentsCapacity: 30,
      attendanceAvg: 0.0,
      attendanceTrend: '',
      attendanceTrendDirection: 'none',
      progress: 0,
      status: 'Upcoming',
      isPrimary: false
    };
    
    batches = [newBatch, ...batches];
    localStorage.setItem('trainer_batches', JSON.stringify(batches));
    router.push('/my-batches');
  };

  const colors = [
    'bg-[#5D2DF5]', // Purple
    'bg-[#3B82F6]', // Blue
    'bg-[#10B981]', // Green
    'bg-[#F59E0B]', // Yellow
    'bg-[#F43F5E]', // Pink
    'bg-[#06B6D4]', // Cyan
    'bg-[#8B5CF6]', // Indigo
    'bg-[#94A3B8]', // Gray
  ];

  return (
    <div className="h-full flex flex-col overflow-hidden bg-white text-[#1E293B] font-inter">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#64748B] px-5 pt-3 pb-1.5">
        <Link href="/" className="hover:text-[#1E1B4B] transition">Dashboard</Link>
        <ChevronRight className="w-2.5 h-2.5" />
        <Link href="/my-batches" className="hover:text-[#1E1B4B] transition">My Batches</Link>
        <ChevronRight className="w-2.5 h-2.5" />
        <span className="text-[#1E1B4B] font-bold">Create Batch</span>
      </div>

      <div className="px-5 pb-3 flex-1 flex flex-col min-h-0">
        <div className="flex items-start justify-between mb-2.5 flex-shrink-0">
          <div>
            <h1 className="text-xl font-extrabold text-[#07104d] tracking-tight">Create New Batch</h1>
            <p className="text-[11px] font-semibold text-[#64748B] mt-0.5">Add batch details and schedule to get started.</p>
          </div>
          <div className="flex items-center">
            <button
              onClick={() => router.back()}
              className="px-3 py-1.5 bg-white border border-[#E2E8F0] text-[#475569] text-xs font-bold rounded-lg hover:bg-slate-50 shadow-sm transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md"
            >
              Back
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 flex-1 min-h-0">
          {/* Main Form Area */}
          <div className="lg:col-span-3 space-y-2 pr-1 pb-1">
            
            {/* Batch Information */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-3 shadow-sm transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md">
              <h2 className="text-[12px] font-extrabold text-[#1E1B4B] mb-2">Batch Information</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 mb-2.5">
                <div className="md:col-span-1">
                  <label className="text-[10px] font-bold text-[#475569] block mb-1">Batch Name <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Enter batch name"
                    className="w-full text-[11.5px] font-semibold border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#5D2DF5] focus:ring-1 focus:ring-[#5D2DF5] transition placeholder-[#94A3B8]"
                  />
                </div>
                <div className="md:col-span-1">
                  <label className="text-[10px] font-bold text-[#475569] block mb-1">Course <span className="text-rose-500">*</span></label>
                  <CustomSelect
                    options={[
                      { value: 'python', label: 'Python Programming' },
                      { value: 'ds', label: 'Data Structures' }
                    ]}
                    placeholder="Select Course"
                  />
                </div>
                <div className="md:col-span-1">
                  <label className="text-[10px] font-bold text-[#475569] block mb-1">Subject / Topic <span className="text-[#94A3B8] font-medium">(Optional)</span></label>
                  <input
                    type="text"
                    placeholder="e.g., Advanced Python"
                    className="w-full text-[11.5px] font-semibold border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#5D2DF5] focus:ring-1 focus:ring-[#5D2DF5] transition placeholder-[#94A3B8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 mb-2.5">
                <div className="md:col-span-1">
                  <label className="text-[10px] font-bold text-[#475569] flex items-center gap-1 mb-1">
                    Batch Code <span className="text-[#94A3B8] font-medium">(Optional)</span>
                    <Info className="w-2.5 h-2.5 text-[#94A3B8]" />
                  </label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({...formData, code: e.target.value})}
                    placeholder="e.g., PY-2025-07"
                    className="w-full text-[11.5px] font-semibold border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#5D2DF5] focus:ring-1 focus:ring-[#5D2DF5] transition placeholder-[#94A3B8]"
                  />
                </div>
                <div className="md:col-span-1">
                  <label className="text-[10px] font-bold text-[#475569] block mb-1">Batch Type <span className="text-rose-500">*</span></label>
                  <CustomSelect
                    options={[
                      { value: 'regular', label: 'Regular' },
                      { value: 'weekend', label: 'Weekend' }
                    ]}
                    placeholder="Select Type"
                  />
                </div>
                <div className="md:col-span-1">
                  <label className="text-[10px] font-bold text-[#475569] block mb-1">Mode of Learning <span className="text-rose-500">*</span></label>
                  <CustomSelect
                    options={[
                      { value: 'online', label: 'Online' },
                      { value: 'offline', label: 'Offline' },
                      { value: 'hybrid', label: 'Hybrid' }
                    ]}
                    placeholder="Select Mode"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold text-[#475569] block mb-1">Description <span className="text-[#94A3B8] font-medium">(Optional)</span></label>
                  <textarea
                    placeholder="Enter batch description, goals or any special instructions..."
                    className="w-full text-[11.5px] font-semibold border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 h-10 resize-none focus:outline-none focus:border-[#5D2DF5] focus:ring-1 focus:ring-[#5D2DF5] transition placeholder-[#94A3B8]"
                  ></textarea>
                </div>
                <div>
                  <label className="text-[10px] font-bold text-[#475569] block mb-0.5">Batch Color</label>
                  <p className="text-[9px] font-medium text-[#64748B] mb-1.5">Choose a color to identify this batch</p>
                  <div className="flex flex-wrap gap-2">
                    {colors.map((color, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedColor(idx)}
                        className={`w-6 h-6 rounded-full flex items-center justify-center transition-transform ${color} ${selectedColor === idx ? 'ring-2 ring-offset-1 ring-[#1E293B] scale-110' : 'hover:scale-110'}`}
                      >
                        {selectedColor === idx && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Schedule & Duration */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-3 shadow-sm transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md">
              <h2 className="text-[12px] font-extrabold text-[#1E1B4B] mb-2">Schedule & Duration</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 mb-2.5">
                <div className="md:col-span-1">
                  <label className="text-[10px] font-bold text-[#475569] block mb-1">Start Date <span className="text-rose-500">*</span></label>
                  <CustomDatePicker placeholder="Select Start Date" />
                </div>
                <div className="md:col-span-1">
                  <label className="text-[10px] font-bold text-[#475569] block mb-1">End Date (Expected) <span className="text-rose-500">*</span></label>
                  <CustomDatePicker placeholder="Select End Date" />
                </div>
                <div className="md:col-span-1">
                  <label className="text-[10px] font-bold text-[#475569] block mb-1">Days <span className="text-rose-500">*</span></label>
                  <CustomSelect
                    options={[
                      { value: 'mwf', label: 'Mon, Wed, Fri' },
                      { value: 'tts', label: 'Tue, Thu, Sat' }
                    ]}
                    placeholder="Select Days"
                  />
                  <p className="text-[9px] text-[#64748B] mt-0.5 font-medium">Select one or more days</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                <div className="md:col-span-1">
                  <label className="text-[10px] font-bold text-[#475569] block mb-1">Start Time <span className="text-rose-500">*</span></label>
                  <CustomTimePicker placeholder="Select Start Time" />
                </div>
                <div className="md:col-span-1">
                  <label className="text-[10px] font-bold text-[#475569] block mb-1">End Time <span className="text-rose-500">*</span></label>
                  <CustomTimePicker placeholder="Select End Time" />
                </div>
                <div className="md:col-span-1">
                  <label className="text-[10px] font-bold text-[#475569] block mb-1">Time Zone</label>
                  <CustomSelect
                    options={[
                      { value: 'ist', label: '(GMT+05:30) Asia/Kolkata' },
                      { value: 'utc', label: 'UTC' }
                    ]}
                    value="ist"
                  />
                </div>
              </div>
            </div>

            {/* Capacity & Settings */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-3 shadow-sm transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md">
              <h2 className="text-[12px] font-extrabold text-[#1E1B4B] mb-2">Capacity & Settings</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                <div className="md:col-span-1">
                  <label className="text-[10px] font-bold text-[#475569] block mb-1">Maximum Students <span className="text-rose-500">*</span></label>
                  <input
                    type="number"
                    placeholder="Enter maximum capacity"
                    className="w-full text-[11.5px] font-semibold border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#5D2DF5] focus:ring-1 focus:ring-[#5D2DF5] transition placeholder-[#94A3B8]"
                  />
                </div>
                <div className="md:col-span-1">
                  <label className="text-[10px] font-bold text-[#475569] block mb-1">Minimum Students <span className="text-[#94A3B8] font-medium">(Optional)</span></label>
                  <input
                    type="number"
                    placeholder="Enter minimum capacity"
                    className="w-full text-[11.5px] font-semibold border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#5D2DF5] focus:ring-1 focus:ring-[#5D2DF5] transition placeholder-[#94A3B8]"
                  />
                </div>
                <div className="md:col-span-1 space-y-2">
                  <label className="flex items-start gap-1.5 cursor-pointer group">
                    <div className="relative flex items-center justify-center mt-0.5">
                      <input
                        type="checkbox"
                        checked={allowWaitlist}
                        onChange={(e) => setAllowWaitlist(e.target.checked)}
                        className="peer appearance-none w-3.5 h-3.5 border border-[#CBD5E1] rounded-[3px] checked:bg-[#5D2DF5] checked:border-[#5D2DF5] transition-colors cursor-pointer"
                      />
                      <CheckCircle2 className="w-3 h-3 text-white absolute pointer-events-none opacity-0 peer-checked:opacity-100" />
                    </div>
                    <div>
                      <span className="text-[11.5px] font-bold text-[#1E1B4B] group-hover:text-[#5D2DF5] transition-colors leading-none block">Allow Waitlist</span>
                      <p className="text-[9.5px] text-[#64748B] font-medium mt-0.5 leading-tight">Allow students to join waitlist if batch is full</p>
                    </div>
                  </label>

                  <label className="flex items-start gap-1.5 cursor-pointer group">
                    <div className="relative flex items-center justify-center mt-0.5">
                      <input
                        type="checkbox"
                        checked={autoNotify}
                        onChange={(e) => setAutoNotify(e.target.checked)}
                        className="peer appearance-none w-3.5 h-3.5 border border-[#CBD5E1] rounded-[3px] checked:bg-[#5D2DF5] checked:border-[#5D2DF5] transition-colors cursor-pointer"
                      />
                      <CheckCircle2 className="w-3 h-3 text-white absolute pointer-events-none opacity-0 peer-checked:opacity-100" />
                    </div>
                    <div>
                      <span className="text-[11.5px] font-bold text-[#1E1B4B] group-hover:text-[#5D2DF5] transition-colors leading-none block">Auto Notify Students</span>
                      <p className="text-[9.5px] text-[#64748B] font-medium mt-0.5 leading-tight">Send notifications for class updates</p>
                    </div>
                  </label>
                </div>
              </div>
            </div>

          </div>

          {/* Right Sidebar Area */}
          <div className="lg:col-span-1 space-y-4">
            
            {/* How it works Panel */}
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4">
              <h3 className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#1E1B4B] mb-3">
                <Lightbulb className="w-3.5 h-3.5 text-[#5D2DF5]" />
                How it works
              </h3>
              <ul className="space-y-2.5">
                {[
                  'Fill in batch details and schedule',
                  'Set capacity and other preferences',
                  'Review and create your batch',
                  'Invite students and start classes'
                ].map((text, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <div className="w-3.5 h-3.5 rounded-full border border-[#5D2DF5] flex items-center justify-center mt-0.5 flex-shrink-0">
                      <CheckCircle2 className="w-2.5 h-2.5 text-[#5D2DF5]" />
                    </div>
                    <span className="text-[10.5px] font-semibold text-[#475569] leading-snug">{text}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tips Panel */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 shadow-sm transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md">
              <h3 className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#1E1B4B] mb-3">
                <Info className="w-3.5 h-3.5 text-[#3B82F6]" />
                Tips
              </h3>
              <ul className="space-y-2.5">
                {[
                  'Choose a clear and specific batch name',
                  'Set realistic capacity based on your preference',
                  'You can edit batch details anytime later',
                  'Students will be able to see the schedule after creation'
                ].map((text, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#94A3B8] mt-1 flex-shrink-0" />
                    <span className="text-[10.5px] font-semibold text-[#475569] leading-snug">{text}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </div>

        {/* Bottom Actions */}
        <div className="mt-4 flex justify-end flex-shrink-0">
          <button 
            onClick={handleSave}
            className="px-5 py-2 bg-[#5D2DF5] text-white text-xs font-bold rounded-lg hover:bg-[#4B22EC] transition shadow-sm"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
