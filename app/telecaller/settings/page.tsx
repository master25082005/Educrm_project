"use client";

import React, { useState, useEffect, useRef } from 'react';
import {
  LuSettings, LuUser, LuBell, LuPhone, LuLock, LuLogOut,
  LuChevronDown, LuEye, LuEyeOff, LuUpload, LuMail, LuVolume2,
  LuCalendarClock, LuMonitor, LuCamera
} from 'react-icons/lu';
import { FaWhatsapp } from 'react-icons/fa';
import Link from 'next/link';
import { getTelecallerProfile } from '@/app/telecaller/actions';
// Removed DashboardContext import

// Helper component for Toggle Switch
interface SwitchProps {
  checked: boolean;
  onChange: (val: boolean) => void;
}

function Switch({ checked, onChange }: SwitchProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-205 ease-in-out focus:outline-none ${checked ? 'bg-violet-600' : 'bg-slate-200'
        }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-205 ease-in-out ${checked ? 'translate-x-4' : 'translate-x-0'
          }`}
      />
    </button>
  );
}

export default function SettingsPage() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Collapsible Sections State ---
  const [expanded, setExpanded] = useState({
    profile: true,
    notifications: true,
    calls: true,
    whatsapp: true,
    password: true,
    logout: true,
  });

  const toggleSection = (section: keyof typeof expanded) => {
    setExpanded(prev => ({ ...prev, [section]: !prev[section] }));
  };

  // --- Profile Settings State ---
  const [profile, setProfile] = useState({
    fullName: 'Priya Mehta',
    email: 'priya.mehta@educrm.com',
    mobile: '+91 98765 43210',
    designation: 'Telecaller',
    department: 'Sales',
    photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=150&auto=format&fit=crop'
  });

  // --- Notification Settings State ---
  const [notifications, setNotifications] = useState({
    desktop: true,
    email: true,
    sound: true,
    reminders: true,
  });

  // --- Call Settings State ---
  const [calls, setCalls] = useState({
    mode: 'Auto Dialer',
    autoCallNext: true,
    wrapUpTime: 30,
    dnd: false,
    dndStart: '09:00 PM',
    dndEnd: '08:00 AM'
  });

  // --- WhatsApp Settings State ---
  const [whatsapp, setWhatsapp] = useState({
    number: '+91 98765 43210',
    autoSync: true,
    template: 'Greetings',
    blueTick: true,
    mediaDownload: false
  });

  // --- Change Password State ---
  const [password, setPassword] = useState({
    current: '',
    new: '',
    confirm: ''
  });
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false
  });

  // --- Log Out Modal State ---
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // --- Load settings from localStorage ---
  useEffect(() => {
    async function loadProfile() {
      const res = await getTelecallerProfile();
      if (res.success && res.profile) {
        setProfile({
          fullName: res.profile.name,
          email: res.profile.email,
          mobile: res.profile.phone || '+91 98765 43210',
          designation: res.profile.role,
          department: res.profile.department,
          photo: res.profile.avatar || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=150&auto=format&fit=crop'
        });
      } else {
        if (typeof window !== 'undefined') {
          const savedName = localStorage.getItem('profile_name');
          const savedPhoto = localStorage.getItem('profile_photo');
          const savedEmail = localStorage.getItem('profile_email');
          const savedMobile = localStorage.getItem('profile_mobile');
          const savedDesignation = localStorage.getItem('profile_designation');
          const savedDept = localStorage.getItem('profile_dept');

          if (savedName || savedPhoto || savedEmail || savedMobile || savedDesignation || savedDept) {
            setProfile({
              fullName: savedName || 'Priya Mehta',
              email: savedEmail || 'priya.mehta@educrm.com',
              mobile: savedMobile || '+91 98765 43210',
              designation: savedDesignation || 'Telecaller',
              department: savedDept || 'Sales',
              photo: savedPhoto || 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=150&auto=format&fit=crop'
            });
          }
        }
      }
    }
    loadProfile();

    if (typeof window !== 'undefined') {
      // Notifications Settings
      const savedNotifs = localStorage.getItem('settings_notifications');
      if (savedNotifs) {
        try {
          setNotifications(JSON.parse(savedNotifs));
        } catch (e) {
          console.error(e);
        }
      }

      // Call Settings
      const savedCalls = localStorage.getItem('settings_calls');
      if (savedCalls) {
        try {
          setCalls(JSON.parse(savedCalls));
        } catch (e) {
          console.error(e);
        }
      }

      // WhatsApp Settings
      const savedWhatsApp = localStorage.getItem('settings_whatsapp');
      if (savedWhatsApp) {
        try {
          setWhatsapp(JSON.parse(savedWhatsApp));
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []);

  // --- State save helper ---
  const saveProfileField = (field: keyof typeof profile, value: string) => {
    const updated = { ...profile, [field]: value };
    setProfile(updated);

    // Save to localStorage
    if (field === 'fullName') localStorage.setItem('profile_name', value);
    if (field === 'photo') localStorage.setItem('profile_photo', value);
    if (field === 'email') localStorage.setItem('profile_email', value);
    if (field === 'mobile') localStorage.setItem('profile_mobile', value);
    if (field === 'designation') localStorage.setItem('profile_designation', value);
    if (field === 'department') localStorage.setItem('profile_dept', value);

    // Notify other components (Header)
    window.dispatchEvent(new Event('profileUpdate'));
  };

  const handleProfileFieldChange = (field: keyof typeof profile, value: string) => {
    saveProfileField(field, value);
  };

  const handleProfileFieldBlur = (fieldName: string) => {
    showToast(`${fieldName} saved`);
  };

  const handleToggleNotification = (field: keyof typeof notifications) => {
    const updated = { ...notifications, [field]: !notifications[field] };
    setNotifications(updated);
    localStorage.setItem('settings_notifications', JSON.stringify(updated));
    showToast('Notification preferences updated');
  };

  const handleCallSettingChange = (field: keyof typeof calls, value: any) => {
    const updated = { ...calls, [field]: value };
    setCalls(updated);
    localStorage.setItem('settings_calls', JSON.stringify(updated));
    window.dispatchEvent(new Event('settingsUpdate'));

    if (field === 'dnd') {
      showToast(value ? 'Do Not Disturb activated' : 'Do Not Disturb deactivated');
    } else {
      showToast('Call settings updated');
    }
  };

  const handleWhatsAppSettingChange = (field: keyof typeof whatsapp, value: any) => {
    const updated = { ...whatsapp, [field]: value };
    setWhatsapp(updated);
    localStorage.setItem('settings_whatsapp', JSON.stringify(updated));
    showToast('WhatsApp settings updated');
  };

  // --- Profile Photo Upload Handler ---
  const handlePhotoUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Error: File is not an image');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target?.result as string;
      if (base64String) {
        saveProfileField('photo', base64String);
        showToast('Profile photo updated successfully!');
      }
    };
    reader.readAsDataURL(file);
  };

  // --- Update Password Handler ---
  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.current) {
      showToast('Enter current password');
      return;
    }
    if (!password.new) {
      showToast('Enter new password');
      return;
    }
    if (password.new.length < 6) {
      showToast('Password must be at least 6 characters');
      return;
    }
    if (password.new !== password.confirm) {
      showToast('Passwords do not match');
      return;
    }

    localStorage.setItem('settings_password', password.new);
    showToast('Password updated successfully!');
    setPassword({ current: '', new: '', confirm: '' });
  };

  // --- Log Out Handler ---
  const handleLogOutConfirm = () => {
    setShowLogoutModal(false);
    showToast('Signing out...');
    setTimeout(() => {
      window.location.href = '/';
    }, 1200);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden animate-in fade-in duration-200 px-1 sm:px-0">

      {/* ── Page Header ── */}
      <div className="flex items-center justify-between mb-3 select-none shrink-0">
        <div>
          <div className="flex items-center gap-1 text-[9px] font-bold text-slate-400 mb-1">
            <Link href="/telecaller/dashboard" className="hover:text-slate-600 transition-colors">Dashboard</Link>
            <span>&gt;</span>
            <span className="text-slate-500">Settings</span>
          </div>
          <h1 className="text-[15px] font-extrabold text-slate-900 flex items-center gap-4 leading-none">
            Settings
            <LuSettings size={12} className="text-violet-600" />
          </h1>
          <p className="text-[9.5px] text-slate-400 font-medium mt-0.5">Manage your account and application preferences.</p>
        </div>
      </div>

      {/* ── Scrollable Content Area ── */}
      <div className="flex-1 overflow-y-auto pr-1 space-y-3 pb-2 select-none">

        {/* ① Profile Settings Card */}
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden transition-all duration-200">
          <button
            type="button"
            onClick={() => toggleSection('profile')}
            className="w-full flex items-center justify-between px-4 py-3 text-left border-b border-slate-50 hover:bg-slate-50/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-violet-50 text-violet-600 shrink-0">
                <LuUser size={15} />
              </div>
              <div>
                <h3 className="text-[11px] font-bold text-slate-800 leading-tight">Profile Settings</h3>
                <p className="text-[9.5px] text-slate-400 font-medium mt-0.5">Update your personal information</p>
              </div>
            </div>
            <LuChevronDown
              size={12}
              className={`text-slate-400 transition-transform duration-200 ${expanded.profile ? 'rotate-180' : ''}`}
            />
          </button>

          {expanded.profile && (
            <div className="p-4 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Full Name */}
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Full Name</label>
                  <input
                    type="text"
                    value={profile.fullName}
                    onChange={(e) => handleProfileFieldChange('fullName', e.target.value)}
                    onBlur={() => handleProfileFieldBlur('Full Name')}
                    placeholder="Priya Mehta"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-800 placeholder-slate-400 focus:border-violet-400 focus:outline-none transition-all"
                  />
                </div>

                {/* Email Address */}
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Email Address</label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => handleProfileFieldChange('email', e.target.value)}
                    onBlur={() => handleProfileFieldBlur('Email Address')}
                    placeholder="priya.mehta@educrm.com"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-800 placeholder-slate-400 focus:border-violet-400 focus:outline-none transition-all"
                  />
                </div>

                {/* Mobile Number */}
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Mobile Number</label>
                  <input
                    type="text"
                    value={profile.mobile}
                    onChange={(e) => handleProfileFieldChange('mobile', e.target.value)}
                    onBlur={() => handleProfileFieldBlur('Mobile Number')}
                    placeholder="+91 98765 43210"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-800 placeholder-slate-400 focus:border-violet-400 focus:outline-none transition-all"
                  />
                </div>

                {/* Designation */}
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Designation</label>
                  <input
                    type="text"
                    value={profile.designation}
                    onChange={(e) => handleProfileFieldChange('designation', e.target.value)}
                    onBlur={() => handleProfileFieldBlur('Designation')}
                    placeholder="Telecaller"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-800 placeholder-slate-400 focus:border-violet-400 focus:outline-none transition-all"
                  />
                </div>

                {/* Department */}
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Department</label>
                  <div className="relative">
                    <select
                      value={profile.department}
                      onChange={(e) => handleProfileFieldChange('department', e.target.value)}
                      className="w-full appearance-none px-3 py-2 bg-white border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-800 focus:border-violet-400 focus:outline-none transition-all cursor-pointer"
                    >
                      <option value="Sales">Sales</option>
                      <option value="Admissions">Admissions</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Support">Support</option>
                      <option value="Administration">Administration</option>
                    </select>
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[8px] text-slate-400 pointer-events-none">▼</span>
                  </div>
                </div>

                {/* Profile Photo */}
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Profile Photo</label>
                  <div className="flex items-center gap-4">
                    <div className="relative group shrink-0">
                      <img
                        src={profile.photo}
                        alt="Profile Photo"
                        className="w-7 h-7 rounded-full object-cover border border-slate-100 ring-2 ring-violet-100 shadow-sm"
                      />
                      <button
                        type="button"
                        onClick={handlePhotoUploadClick}
                        className="absolute inset-0 flex items-center justify-center bg-black/40 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        <LuCamera size={9} />
                      </button>
                    </div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={handlePhotoUploadClick}
                      className="flex items-center gap-4 px-2.5 py-0.5 border border-violet-205 text-violet-600 bg-white hover:bg-violet-50 active:scale-95 text-[9px] font-bold rounded-xl shadow-sm transition-all cursor-pointer"
                    >
                      <LuUpload size={10} />
                      <span>Change Photo</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ② Notification Settings Card */}
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden transition-all duration-200">
          <button
            type="button"
            onClick={() => toggleSection('notifications')}
            className="w-full flex items-center justify-between px-4 py-3 text-left border-b border-slate-50 hover:bg-slate-50/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-violet-50 text-violet-600 shrink-0">
                <LuBell size={15} />
              </div>
              <div>
                <h3 className="text-[11px] font-bold text-slate-800 leading-tight">Notification Settings</h3>
                <p className="text-[9.5px] text-slate-400 font-medium mt-0.5">Manage your notification preferences</p>
              </div>
            </div>
            <LuChevronDown
              size={12}
              className={`text-slate-400 transition-transform duration-200 ${expanded.notifications ? 'rotate-180' : ''}`}
            />
          </button>

          {expanded.notifications && (
            <div className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                {/* Desktop Notifications */}
                <div className="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-slate-50/30">
                  <div className="flex items-start gap-4">
                    <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-violet-100/50 text-violet-600 shrink-0 mt-0.5">
                      <LuMonitor size={13} />
                    </div>
                    <div>
                      <p className="text-[10.5px] font-bold text-slate-800">Desktop Notifications</p>
                      <p className="text-[9.5px] text-slate-400 font-semibold mt-0.5">Receive notifications on your desktop</p>
                    </div>
                  </div>
                  <Switch
                    checked={notifications.desktop}
                    onChange={() => handleToggleNotification('desktop')}
                  />
                </div>

                {/* Email Notifications */}
                <div className="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-slate-50/30">
                  <div className="flex items-start gap-4">
                    <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-violet-100/50 text-violet-600 shrink-0 mt-0.5">
                      <LuMail size={13} />
                    </div>
                    <div>
                      <p className="text-[10.5px] font-bold text-slate-800">Email Notifications</p>
                      <p className="text-[9.5px] text-slate-400 font-semibold mt-0.5">Receive important updates on your email</p>
                    </div>
                  </div>
                  <Switch
                    checked={notifications.email}
                    onChange={() => handleToggleNotification('email')}
                  />
                </div>

                {/* Sound Alert */}
                <div className="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-slate-50/30">
                  <div className="flex items-start gap-4">
                    <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-violet-100/50 text-violet-600 shrink-0 mt-0.5">
                      <LuVolume2 size={13} />
                    </div>
                    <div>
                      <p className="text-[10.5px] font-bold text-slate-800">Sound Alert</p>
                      <p className="text-[9.5px] text-slate-400 font-semibold mt-0.5">Play sound for new notifications</p>
                    </div>
                  </div>
                  <Switch
                    checked={notifications.sound}
                    onChange={() => handleToggleNotification('sound')}
                  />
                </div>

                {/* Follow Up Reminders */}
                <div className="flex items-center justify-between p-3 border border-slate-100 rounded-xl bg-slate-50/30">
                  <div className="flex items-start gap-4">
                    <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-violet-100/50 text-violet-600 shrink-0 mt-0.5">
                      <LuCalendarClock size={13} />
                    </div>
                    <div>
                      <p className="text-[10.5px] font-bold text-slate-800">Follow Up Reminders</p>
                      <p className="text-[9.5px] text-slate-400 font-semibold mt-0.5">Get reminded for pending follow ups</p>
                    </div>
                  </div>
                  <Switch
                    checked={notifications.reminders}
                    onChange={() => handleToggleNotification('reminders')}
                  />
                </div>

              </div>
            </div>
          )}
        </div>

        {/* ③ Call Settings Card */}
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden transition-all duration-200">
          <button
            type="button"
            onClick={() => toggleSection('calls')}
            className="w-full flex items-center justify-between px-4 py-3 text-left border-b border-slate-50 hover:bg-slate-50/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-violet-50 text-violet-600 shrink-0">
                <LuPhone size={15} />
              </div>
              <div>
                <h3 className="text-[11px] font-bold text-slate-800 leading-tight">Call Settings</h3>
                <p className="text-[9.5px] text-slate-400 font-medium mt-0.5">Configure call preferences and behavior</p>
              </div>
            </div>
            <LuChevronDown
              size={12}
              className={`text-slate-400 transition-transform duration-200 ${expanded.calls ? 'rotate-180' : ''}`}
            />
          </button>

          {expanded.calls && (
            <div className="p-4 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                {/* Column 1 */}
                <div className="space-y-3">
                  {/* Default Calling Mode */}
                  <div className="space-y-3">
                    <p className="text-[8.5px] font-bold text-slate-800 pl-0.5">Default Calling Mode</p>
                    <p className="text-[9.5px] text-slate-400 font-medium pl-0.5 mt-0.5 mb-1">Choose your preferred calling method</p>
                    <div className="relative">
                      <select
                        value={calls.mode}
                        onChange={(e) => handleCallSettingChange('mode', e.target.value)}
                        className="w-full appearance-none px-3 py-2 bg-white border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-800 focus:border-violet-400 focus:outline-none transition-all cursor-pointer"
                      >
                        <option value="Auto Dialer">Auto Dialer</option>
                        <option value="Manual Dialer">Manual Dialer</option>
                        <option value="Click to Call">Click to Call</option>
                      </select>
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[8px] text-slate-400 pointer-events-none">▼</span>
                    </div>
                  </div>

                  {/* Wrap Up Time */}
                  <div className="space-y-3">
                    <label className="text-[8.5px] font-bold text-slate-800 pl-0.5">Wrap Up Time (sec)</label>
                    <p className="text-[9.5px] text-slate-400 font-medium pl-0.5 mt-0.5 mb-1">Time after call before next call</p>
                    <input
                      type="number"
                      value={calls.wrapUpTime}
                      onChange={(e) => handleCallSettingChange('wrapUpTime', parseInt(e.target.value) || 0)}
                      placeholder="30"
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-800 focus:border-violet-400 focus:outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Column 2 */}
                <div className="space-y-3 pt-1">
                  {/* Auto Call Next Lead */}
                  <div className="flex items-center justify-between py-2">
                    <div>
                      <p className="text-[8.5px] font-bold text-slate-800">Auto Call Next Lead</p>
                      <p className="text-[9.5px] text-slate-400 font-medium mt-0.5">Automatically call next lead after wrap up</p>
                    </div>
                    <Switch
                      checked={calls.autoCallNext}
                      onChange={(val) => handleCallSettingChange('autoCallNext', val)}
                    />
                  </div>

                  {/* Do Not Disturb */}
                  <div className="flex items-center justify-between py-2">
                    <div>
                      <p className="text-[8.5px] font-bold text-slate-800">Do Not Disturb</p>
                      <p className="text-[9.5px] text-slate-400 font-medium mt-0.5">Pause incoming calls and notifications</p>
                    </div>
                    <Switch
                      checked={calls.dnd}
                      onChange={(val) => handleCallSettingChange('dnd', val)}
                    />
                  </div>
                </div>

                {/* Column 3 */}
                <div className="space-y-3">
                  {/* DND Start Time */}
                  <div className={`space-y-3 transition-opacity duration-200 ${!calls.dnd ? 'opacity-50 pointer-events-none' : ''}`}>
                    <p className="text-[8.5px] font-bold text-slate-800 pl-0.5">DND Start Time</p>
                    <p className="text-[9.5px] text-slate-400 font-medium pl-0.5 mt-0.5 mb-1">Select start time for DND</p>
                    <div className="relative">
                      <select
                        value={calls.dndStart}
                        onChange={(e) => handleCallSettingChange('dndStart', e.target.value)}
                        disabled={!calls.dnd}
                        className="w-full appearance-none px-3 py-2 bg-white border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-800 focus:border-violet-400 focus:outline-none transition-all cursor-pointer"
                      >
                        {['07:00 PM', '08:00 PM', '09:00 PM', '10:00 PM', '11:00 PM', '12:00 AM'].map(time => (
                          <option key={time} value={time}>{time}</option>
                        ))}
                      </select>
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[8px] text-slate-400 pointer-events-none">▼</span>
                    </div>
                  </div>

                  {/* DND End Time */}
                  <div className={`space-y-3 transition-opacity duration-200 ${!calls.dnd ? 'opacity-50 pointer-events-none' : ''}`}>
                    <p className="text-[8.5px] font-bold text-slate-800 pl-0.5">DND End Time</p>
                    <p className="text-[9.5px] text-slate-400 font-medium pl-0.5 mt-0.5 mb-1">Select end time for DND</p>
                    <div className="relative">
                      <select
                        value={calls.dndEnd}
                        onChange={(e) => handleCallSettingChange('dndEnd', e.target.value)}
                        disabled={!calls.dnd}
                        className="w-full appearance-none px-3 py-2 bg-white border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-800 focus:border-violet-400 focus:outline-none transition-all cursor-pointer"
                      >
                        {['06:00 AM', '07:00 AM', '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM'].map(time => (
                          <option key={time} value={time}>{time}</option>
                        ))}
                      </select>
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[8px] text-slate-400 pointer-events-none">▼</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}
        </div>

        {/* ④ WhatsApp Settings Card */}
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden transition-all duration-200">
          <button
            type="button"
            onClick={() => toggleSection('whatsapp')}
            className="w-full flex items-center justify-between px-4 py-3 text-left border-b border-slate-50 hover:bg-slate-50/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-violet-50 text-violet-600 shrink-0">
                <FaWhatsapp size={15} />
              </div>
              <div>
                <h3 className="text-[11px] font-bold text-slate-800 leading-tight">WhatsApp Settings</h3>
                <p className="text-[9.5px] text-slate-400 font-medium mt-0.5">Manage WhatsApp integration and preferences</p>
              </div>
            </div>
            <LuChevronDown
              size={12}
              className={`text-slate-400 transition-transform duration-200 ${expanded.whatsapp ? 'rotate-180' : ''}`}
            />
          </button>

          {expanded.whatsapp && (
            <div className="p-4 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                {/* Column 1: Number */}
                <div className="space-y-3 pt-1">
                  <label className="text-[8.5px] font-bold text-slate-800 pl-0.5">WhatsApp Number</label>
                  <p className="text-[9.5px] text-slate-400 font-medium pl-0.5 mt-0.5 mb-1">Connected WhatsApp number</p>
                  <input
                    type="text"
                    value={whatsapp.number}
                    onChange={(e) => handleWhatsAppSettingChange('number', e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-800 focus:border-violet-400 focus:outline-none transition-all"
                  />
                </div>

                {/* Column 2: Toggles */}
                <div className="space-y-3 pt-1">
                  {/* Auto Sync Messages */}
                  <div className="flex items-center justify-between py-2">
                    <div>
                      <p className="text-[8.5px] font-bold text-slate-800">Auto Sync Messages</p>
                      <p className="text-[9.5px] text-slate-400 font-medium mt-0.5">Sync WhatsApp messages automatically</p>
                    </div>
                    <Switch
                      checked={whatsapp.autoSync}
                      onChange={(val) => handleWhatsAppSettingChange('autoSync', val)}
                    />
                  </div>

                  {/* Show Blue Tick */}
                  <div className="flex items-center justify-between py-2">
                    <div>
                      <p className="text-[8.5px] font-bold text-slate-800">Show Blue Tick</p>
                      <p className="text-[9.5px] text-slate-400 font-medium mt-0.5">Show blue tick after sending message</p>
                    </div>
                    <Switch
                      checked={whatsapp.blueTick}
                      onChange={(val) => handleWhatsAppSettingChange('blueTick', val)}
                    />
                  </div>
                </div>

                {/* Column 3: Template & Media */}
                <div className="space-y-3 pt-1">
                  {/* Default Template */}
                  <div className="space-y-3">
                    <p className="text-[8.5px] font-bold text-slate-800 pl-0.5">Default Message Template</p>
                    <p className="text-[9.5px] text-slate-400 font-medium pl-0.5 mt-0.5 mb-1">Select default template for new chats</p>
                    <div className="relative">
                      <select
                        value={whatsapp.template}
                        onChange={(e) => handleWhatsAppSettingChange('template', e.target.value)}
                        className="w-full appearance-none px-3 py-2 bg-white border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-800 focus:border-violet-400 focus:outline-none transition-all cursor-pointer"
                      >
                        <option value="Greetings">Greetings</option>
                        <option value="Follow-up">Follow-up</option>
                        <option value="Course Fee">Course Fee Details</option>
                        <option value="Welcome Template">Welcome Template</option>
                      </select>
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[8px] text-slate-400 pointer-events-none">▼</span>
                    </div>
                  </div>

                  {/* Media Auto Download */}
                  <div className="flex items-center justify-between py-2">
                    <div>
                      <p className="text-[8.5px] font-bold text-slate-800">Media Auto Download</p>
                      <p className="text-[9.5px] text-slate-400 font-medium mt-0.5">Automatically download media files</p>
                    </div>
                    <Switch
                      checked={whatsapp.mediaDownload}
                      onChange={(val) => handleWhatsAppSettingChange('mediaDownload', val)}
                    />
                  </div>
                </div>

              </div>
            </div>
          )}
        </div>

        {/* ⑤ Change Password Card */}
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden transition-all duration-200">
          <button
            type="button"
            onClick={() => toggleSection('password')}
            className="w-full flex items-center justify-between px-4 py-3 text-left border-b border-slate-50 hover:bg-slate-50/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-violet-50 text-violet-600 shrink-0">
                <LuLock size={15} />
              </div>
              <div>
                <h3 className="text-[11px] font-bold text-slate-800 leading-tight">Change Password</h3>
                <p className="text-[9.5px] text-slate-400 font-medium mt-0.5">Update your account password</p>
              </div>
            </div>
            <LuChevronDown
              size={12}
              className={`text-slate-400 transition-transform duration-200 ${expanded.password ? 'rotate-180' : ''}`}
            />
          </button>

          {expanded.password && (
            <form onSubmit={handleUpdatePassword} className="p-4 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                {/* Current Password */}
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Current Password</label>
                  <div className="relative">
                    <input
                      type={showPassword.current ? 'text' : 'password'}
                      value={password.current}
                      onChange={(e) => setPassword(prev => ({ ...prev, current: e.target.value }))}
                      placeholder="Enter current password"
                      className="w-full pl-3 pr-9 py-2 bg-white border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-800 placeholder-slate-400 focus:border-violet-400 focus:outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(prev => ({ ...prev, current: !prev.current }))}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 cursor-pointer"
                    >
                      {showPassword.current ? <LuEyeOff size={11} /> : <LuEye size={11} />}
                    </button>
                  </div>
                </div>

                {/* New Password */}
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">New Password</label>
                  <div className="relative">
                    <input
                      type={showPassword.new ? 'text' : 'password'}
                      value={password.new}
                      onChange={(e) => setPassword(prev => ({ ...prev, new: e.target.value }))}
                      placeholder="Enter new password"
                      className="w-full pl-3 pr-9 py-2 bg-white border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-800 placeholder-slate-400 focus:border-violet-400 focus:outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(prev => ({ ...prev, new: !prev.new }))}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 cursor-pointer"
                    >
                      {showPassword.new ? <LuEyeOff size={11} /> : <LuEye size={11} />}
                    </button>
                  </div>
                </div>

                {/* Confirm New Password */}
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Confirm New Password</label>
                  <div className="relative">
                    <input
                      type={showPassword.confirm ? 'text' : 'password'}
                      value={password.confirm}
                      onChange={(e) => setPassword(prev => ({ ...prev, confirm: e.target.value }))}
                      placeholder="Confirm new password"
                      className="w-full pl-3 pr-9 py-2 bg-white border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-800 placeholder-slate-400 focus:border-violet-400 focus:outline-none transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(prev => ({ ...prev, confirm: !prev.confirm }))}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 cursor-pointer"
                    >
                      {showPassword.confirm ? <LuEyeOff size={11} /> : <LuEye size={11} />}
                    </button>
                  </div>
                </div>

              </div>

              {/* Submit Button aligned to right */}
              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  className="px-3 py-1 bg-violet-650 hover:bg-violet-700 active:scale-95 text-white text-[10px] font-bold rounded-xl shadow-sm transition-all cursor-pointer"
                >
                  Update Password
                </button>
              </div>
            </form>
          )}
        </div>

        {/* ⑥ Log Out Card */}
        <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden transition-all duration-200">
          <button
            type="button"
            onClick={() => toggleSection('logout')}
            className="w-full flex items-center justify-between px-4 py-3 text-left border-b border-slate-50 hover:bg-slate-50/40 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 flex items-center justify-center rounded-xl bg-violet-50 text-violet-600 shrink-0">
                <LuLogOut size={11} />
              </div>
              <div>
                <h3 className="text-[11px] font-bold text-slate-800 leading-tight">Log Out</h3>
                <p className="text-[9.5px] text-slate-400 font-medium mt-0.5">Sign out from your account</p>
              </div>
            </div>
            <LuChevronDown
              size={12}
              className={`text-slate-400 transition-transform duration-200 ${expanded.logout ? 'rotate-180' : ''}`}
            />
          </button>

          {expanded.logout && (
            <div className="p-3 flex justify-end">
              <button
                type="button"
                onClick={() => setShowLogoutModal(true)}
                className="flex items-center gap-4 px-3 py-1 border border-red-200 hover:border-red-300 text-red-600 bg-white hover:bg-red-50 active:scale-95 text-[10px] font-bold rounded-xl shadow-sm transition-all cursor-pointer"
              >
                <LuLogOut size={11} />
                <span>Log Out</span>
              </button>
            </div>
          )}
        </div>

      </div>

      {/* ── Log Out Confirmation Modal ── */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white border border-slate-100 rounded-2xl p-3 shadow-2xl w-full max-w-sm mx-4 space-y-3 animate-in zoom-in-95 duration-200 select-none">
            <div className="flex items-start gap-4">
              <div className="w-7 h-7 flex items-center justify-center rounded-lg bg-red-50 text-red-650 shrink-0">
                <LuLogOut size={14} />
              </div>
              <div>
                <h4 className="text-[13px] font-bold text-slate-800 leading-tight">Confirm Sign Out</h4>
                <p className="text-[9px] text-slate-500 font-medium mt-0.5 leading-relaxed">
                  Are you sure you want to log out from EduCRM AI? You will need to log back in to manage calls and leads.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-4 text-[8.5px] font-bold pt-1">
              <button
                type="button"
                onClick={() => setShowLogoutModal(false)}
                className="px-3.5 py-1 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl transition-all cursor-pointer active:scale-95"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLogOutConfirm}
                className="px-3.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-sm transition-all cursor-pointer active:scale-95"
              >
                Log Out
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-[9999] bg-slate-900 text-white text-[11px] font-bold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 animate-in slide-in-from-bottom-5 duration-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>{toastMessage}</span>
        </div>
      )}

    </div>
  );
}