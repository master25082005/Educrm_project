'use client';

import React, { useState } from 'react';
import { Shield, Lock, Users, Database, AlertTriangle, Activity, Zap, ChevronRight, Eye, Download, LogOut, CheckCircle, AlertCircle } from 'lucide-react';

const securityActivities = [
  { icon: '🔐', title: 'New login from Chrome on Windows', email: 'superman@educrm.ai', date: 'May 22, 2025 11:45 AM' },
  { icon: '🔑', title: 'Password changed successfully', email: 'jane.smith@educrm.ai', date: 'May 22, 2025 10:58 AM' },
  { icon: '🚫', title: 'Failed login attempt blocked', email: 'unknown@-003-0-123-45', date: 'May 22, 2025 09:55 AM' },
  { icon: '✅', title: '2FA enabled for user', email: 'john.doe@educrm.ai', date: 'May 21, 2025 04:22 PM' },
];

const quickActions = [
  { icon: <LogOut className="h-5 w-5" />, title: 'Force Logout All Users', desc: 'Sign out all users from their active sessions', color: 'text-red-600' },
  { icon: <CheckCircle className="h-5 w-5" />, title: 'Check Security Report', desc: 'View detailed security analysis and recommendations', color: 'text-blue-600' },
  { icon: <Download className="h-5 w-5" />, title: 'Download Audit Logs', desc: 'Download system security audit logs', color: 'text-purple-600' },
  { icon: <AlertCircle className="h-5 w-5" />, title: 'Security Recommendations', desc: 'View and apply security best practices', color: 'text-amber-600' },
];

export default function SecurityPage() {
  const [activeTab, setActiveTab] = useState('overview');
  const [twoFactorAuth, setTwoFactorAuth] = useState(true);
  const [mfaEnforcement, setMfaEnforcement] = useState(true);
  const [passwordPolicy, setPasswordPolicy] = useState(true);
  const [ipWhitelist, setIpWhitelist] = useState(false);
  const [deviceManagement, setDeviceManagement] = useState(true);
  const [sessionManagement, setSessionManagement] = useState(true);
  const [rbac, setRbac] = useState(true);
  const [dataEncryption, setDataEncryption] = useState(true);
  const [backupRecovery, setBackupRecovery] = useState(true);
  const [dataRetention, setDataRetention] = useState(true);
  const [ipBlocking, setIpBlocking] = useState(true);
  const [threatDetection, setThreatDetection] = useState(true);
  const [waf, setWaf] = useState(true);
  const [spamProtection, setSpamProtection] = useState(true);

  const tabs = ['Overview', 'Authentication', 'Access Control', 'Data Protection', 'Threat Protection', 'Activity'];
  const tabValues = ['overview', 'auth', 'access', 'data', 'threat', 'activity'];

  return (
    <div className="h-screen w-full bg-gray-50 flex flex-col overflow-hidden text-gray-700">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-5 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 border border-violet-100 shrink-0">
            <Shield className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[18px] font-bold text-gray-900 leading-tight">Security</h1>
            <p className="text-xs text-gray-500 leading-none mt-1">Manage platform security settings and protect your data.</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            className="inline-flex items-center justify-center gap-1.5 h-9 rounded-lg border border-gray-200 bg-white px-4 text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition shadow-xs cursor-pointer"
          >
            <Shield className="h-4 w-4 text-gray-500" />
            Security Report
          </button>
          <button
            type="button"
            className="inline-flex items-center justify-center gap-1.5 h-9 rounded-lg bg-violet-600 px-4 text-xs font-semibold text-white hover:bg-violet-700 transition shadow-xs cursor-pointer"
          >
            <Lock className="h-4 w-4 text-white" />
            Save Changes
          </button>
        </div>
      </div>


      {/* Scrollable Viewport */}
      <div className="flex-1 px-5 py-4 overflow-y-auto min-h-0 flex flex-col gap-4">
        {activeTab === 'overview' && (
          <section className="grid gap-4 xl:grid-cols-4">
            {/* Security Score */}
            <div className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-[0_10px_20px_-5px_rgba(124,58,237,0.15)] flex flex-col justify-between min-h-[92px]">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600 border border-violet-100">
                  <Shield className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block leading-none">Security Score</span>
                  <div className="text-[18px] font-bold text-slate-800 leading-tight mt-1.5 flex items-baseline">
                    <span className="text-emerald-500 font-extrabold">92</span>
                    <span className="text-gray-400 font-semibold text-xs ml-0.5"> / 100</span>
                  </div>
                  <span className="text-[10px] text-gray-400 font-semibold mt-1 block leading-none">Excellent</span>
                </div>
              </div>
              <div className="mt-3.5 w-full bg-slate-100 rounded-full h-1">
                <div className="bg-emerald-500 h-1 rounded-full" style={{ width: '92%' }} />
              </div>
            </div>

            {/* MFA Coverage */}
            <div className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-[0_10px_20px_-5px_rgba(59,130,246,0.15)] flex flex-col justify-between min-h-[92px]">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
                  <Lock className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block leading-none">MFA Coverage</span>
                  <div className="text-[18px] font-extrabold text-slate-800 leading-tight mt-1.5">78%</div>
                  <span className="text-[10px] text-gray-400 font-semibold mt-1 block leading-none">Across all users</span>
                </div>
              </div>
              <div className="mt-3.5 w-full bg-slate-100 rounded-full h-1">
                <div className="bg-blue-600 h-1 rounded-full" style={{ width: '78%' }} />
              </div>
            </div>

            {/* Active Sessions */}
            <div className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-[0_10px_20px_-5px_rgba(16,185,129,0.15)] flex flex-col justify-between min-h-[92px]">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                    <Activity className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block leading-none">Active Sessions</span>
                    <div className="text-[18px] font-extrabold text-slate-800 leading-tight mt-1.5">42</div>
                    <span className="text-[10px] text-gray-400 font-semibold mt-1 block leading-none">Across all users</span>
                  </div>
                </div>
                <svg viewBox="0 0 80 30" className="w-16 h-7 shrink-0 self-end mb-0.5" fill="none">
                  <defs>
                    <linearGradient id="gradGreen" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <polygon points="0,22 10,20 20,24 30,18 40,22 50,14 60,16 70,10 80,8 80,30 0,30" fill="url(#gradGreen)" />
                  <polyline points="0,22 10,20 20,24 30,18 40,22 50,14 60,16 70,10 80,8" stroke="#10b981" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
              </div>
            </div>

            {/* Security Alerts */}
            <div className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm transition-all duration-200 hover:border-orange-300 hover:shadow-[0_10px_20px_-5px_rgba(245,158,11,0.15)] flex flex-col justify-between min-h-[92px]">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500 border border-orange-100">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block leading-none">Security Alerts</span>
                  <div className="text-[18px] font-extrabold text-slate-800 leading-tight mt-1.5">2</div>
                  <span className="text-[10px] text-orange-500 font-semibold mt-1 block leading-none">Require attention</span>
                </div>
              </div>
              <button
                type="button"
                className="mt-2 text-[10px] font-bold text-violet-600 hover:text-violet-700 flex items-center gap-1 transition self-start leading-none cursor-pointer"
              >
                View alerts &rarr;
              </button>
            </div>
          </section>
        )}

        {/* Content Grid - Row 1 */}
        <section className="grid gap-3 xl:grid-cols-3">
          {/* Authentication Settings */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600 border border-violet-100 shrink-0">
                <Lock className="h-4 w-4" />
              </div>
              <h3 className="text-[12px] font-bold text-gray-900">Authentication Settings</h3>
            </div>
            <div className="space-y-0 divide-y divide-gray-100">
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <div className="text-[11px] font-bold text-gray-900">Two-Factor Authentication (2FA)</div>
                  <div className="text-[10px] text-gray-400">Require 2FA for all platform users</div>
                </div>
                <label className="relative inline-flex h-5 w-10 shrink-0 cursor-pointer items-center rounded-full transition" style={{ backgroundColor: twoFactorAuth ? '#6366f1' : '#cbd5e1' }}>
                  <input type="checkbox" checked={twoFactorAuth} onChange={(e) => setTwoFactorAuth(e.target.checked)} className="sr-only" />
                  <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${twoFactorAuth ? 'left-[22px]' : 'left-0.5'}`} />
                </label>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <div className="text-[11px] font-bold text-gray-900">MFA Enforcement</div>
                  <div className="text-[10px] text-gray-400">Enforce 2FA for Super Admin and Admin roles</div>
                </div>
                <label className="relative inline-flex h-5 w-10 shrink-0 cursor-pointer items-center rounded-full transition" style={{ backgroundColor: mfaEnforcement ? '#6366f1' : '#cbd5e1' }}>
                  <input type="checkbox" checked={mfaEnforcement} onChange={(e) => setMfaEnforcement(e.target.checked)} className="sr-only" />
                  <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${mfaEnforcement ? 'left-[22px]' : 'left-0.5'}`} />
                </label>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <div className="text-[11px] font-bold text-gray-900">Password Policy</div>
                  <div className="text-[10px] text-gray-400">Enforce strong password policy for all users</div>
                </div>
                <button className="text-[10px] font-bold text-violet-600 hover:text-violet-700 transition shrink-0">Configure</button>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <div className="text-[11px] font-bold text-gray-900">Session Timeout</div>
                  <div className="text-[10px] text-gray-400">Automatically log out inactive users</div>
                </div>
                <span className="text-[10px] font-bold text-gray-500 shrink-0">30 minutes</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <div className="text-[11px] font-bold text-gray-900">Login Attempts Limit</div>
                  <div className="text-[10px] text-gray-400">Lock account after multiple failed attempts</div>
                </div>
                <span className="text-[10px] font-bold text-gray-500 shrink-0">5 attempts</span>
              </div>
            </div>
          </div>

          {/* Access Control */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 border border-blue-100 shrink-0">
                <Shield className="h-4 w-4" />
              </div>
              <h3 className="text-[12px] font-bold text-gray-900">Access Control</h3>
            </div>
            <div className="space-y-0 divide-y divide-gray-100">
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <div className="text-[11px] font-bold text-gray-900">IP Allowlist</div>
                  <div className="text-[10px] text-gray-400">Restrict access to allowed IP addresses</div>
                </div>
                <label className="relative inline-flex h-5 w-10 shrink-0 cursor-pointer items-center rounded-full transition" style={{ backgroundColor: ipWhitelist ? '#6366f1' : '#cbd5e1' }}>
                  <input type="checkbox" checked={ipWhitelist} onChange={(e) => setIpWhitelist(e.target.checked)} className="sr-only" />
                  <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${ipWhitelist ? 'left-[22px]' : 'left-0.5'}`} />
                </label>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <div className="text-[11px] font-bold text-gray-900">Device Management</div>
                  <div className="text-[10px] text-gray-400">Manage trusted devices for users</div>
                </div>
                <button className="text-[10px] font-bold text-violet-600 hover:text-violet-700 transition shrink-0">Manage</button>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <div className="text-[11px] font-bold text-gray-900">User Session Management</div>
                  <div className="text-[10px] text-gray-400">View and terminate active user sessions</div>
                </div>
                <button className="text-[10px] font-bold text-violet-600 hover:text-violet-700 transition shrink-0">Manage</button>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <div className="text-[11px] font-bold text-gray-900">Role-Based Access Control</div>
                  <div className="text-[10px] text-gray-400">Manage permissions and role restrictions</div>
                </div>
                <button className="text-[10px] font-bold text-violet-600 hover:text-violet-700 transition shrink-0">Manage</button>
              </div>
            </div>
          </div>

          {/* Data Protection */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100 shrink-0">
                <Database className="h-4 w-4" />
              </div>
              <h3 className="text-[12px] font-bold text-gray-900">Data Protection</h3>
            </div>
            <div className="space-y-0 divide-y divide-gray-100">
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <div className="text-[11px] font-bold text-gray-900">Data Encryption</div>
                  <div className="text-[10px] text-gray-400">Encrypt sensitive data at rest and in transit</div>
                </div>
                <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 border border-emerald-200 shrink-0">Enabled</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <div className="text-[11px] font-bold text-gray-900">Backup &amp; Recovery</div>
                  <div className="text-[10px] text-gray-400">Configure automated backups and recovery</div>
                </div>
                <button className="text-[10px] font-bold text-violet-600 hover:text-violet-700 transition shrink-0">Configure</button>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <div className="text-[11px] font-bold text-gray-900">Data Retention Policy</div>
                  <div className="text-[10px] text-gray-400">Manage data retention and deletion rules</div>
                </div>
                <button className="text-[10px] font-bold text-violet-600 hover:text-violet-700 transition shrink-0">Configure</button>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <div className="text-[11px] font-bold text-gray-900">Export Data Requests</div>
                  <div className="text-[10px] text-gray-400">Manage user data export requests</div>
                </div>
                <button className="text-[10px] font-bold text-violet-600 hover:text-violet-700 transition shrink-0">Manage</button>
              </div>
            </div>
          </div>
        </section>

        {/* Content Grid - Row 2 */}
        <section className="grid gap-3 xl:grid-cols-3">
          {/* Threat Protection */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600 border border-amber-100 shrink-0">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <h3 className="text-[12px] font-bold text-gray-900">Threat Protection</h3>
            </div>
            <div className="space-y-0 divide-y divide-gray-100">
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <div className="text-[11px] font-bold text-gray-900">Malicious IP Blocking</div>
                  <div className="text-[10px] text-gray-400">Block IPs with suspicious activities</div>
                </div>
                <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 border border-emerald-200 shrink-0">Enabled</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <div className="text-[11px] font-bold text-gray-900">Real-time Threat Detection</div>
                  <div className="text-[10px] text-gray-400">Monitor and block suspicious activities</div>
                </div>
                <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 border border-emerald-200 shrink-0">Enabled</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <div className="text-[11px] font-bold text-gray-900">Web Application Firewall (WAF)</div>
                  <div className="text-[10px] text-gray-400">Protect against common web attacks</div>
                </div>
                <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 border border-emerald-200 shrink-0">Enabled</span>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <div>
                  <div className="text-[11px] font-bold text-gray-900">Spam Protection</div>
                  <div className="text-[10px] text-gray-400">Protect against spam and phishing attacks</div>
                </div>
                <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 border border-emerald-200 shrink-0">Enabled</span>
              </div>
            </div>
          </div>

          {/* Security Activity */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-50 text-cyan-600 border border-cyan-100 shrink-0">
                <Activity className="h-4 w-4" />
              </div>
              <h3 className="text-[12px] font-bold text-gray-900">Security Activity</h3>
            </div>
            <div className="space-y-0 divide-y divide-gray-100">
              {securityActivities.map((activity, index) => (
                <div key={index} className="flex items-center gap-3 py-2.5">
                  <div className="text-lg shrink-0">{activity.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-bold text-gray-900 truncate">{activity.title}</div>
                    <div className="text-[10px] text-gray-400 truncate">{activity.email}</div>
                  </div>
                  <div className="text-[10px] text-gray-400 shrink-0 whitespace-nowrap">{activity.date}</div>
                </div>
              ))}
            </div>
            <button className="text-[10px] font-bold text-violet-600 hover:text-violet-700 transition mt-3 flex items-center gap-1">
              View all activity logs <span>→</span>
            </button>
          </div>

          {/* Quick Actions */}
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600 border border-rose-100 shrink-0">
                <Zap className="h-4 w-4" />
              </div>
              <h3 className="text-[12px] font-bold text-gray-900">Quick Actions</h3>
            </div>
            <div className="space-y-0 divide-y divide-gray-100">
              {quickActions.map((action, index) => (
                <button key={index} className="w-full flex items-center gap-3 py-2.5 hover:bg-slate-50 transition text-left rounded-lg px-1 -mx-1">
                  <div className={`${action.color} shrink-0`}>{action.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[11px] font-bold text-gray-900">{action.title}</div>
                    <div className="text-[10px] text-gray-400">{action.desc}</div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-gray-300 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Footer Info Bar */}
        <div className="flex items-center gap-2 rounded-xl bg-blue-50/70 border border-blue-100 px-4 py-2 text-[11px] text-blue-700">
          <Shield className="h-4 w-4 text-blue-500 shrink-0" />
          <span>Regularly review your security settings and activity logs to keep your platform secure.</span>
        </div>
      </div>
    </div>
  );
}

