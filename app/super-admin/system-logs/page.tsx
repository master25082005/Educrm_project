'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import EduSelect from '@/components/ui/EduSelect';
import {
  Search,
  Download,
  Trash2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Users,
  Database,
  Shield,
  Building2,
  Ticket,
  CreditCard,
  BookOpen,
  Settings,
  FileText,
  ArrowUpDown,
  Filter,
  Check
} from 'lucide-react';

// Log type definition
interface SystemLog {
  id: string;
  timestamp: string;
  user: string;
  userEmail: string;
  userAvatar: string;
  module: string;
  moduleIcon: React.ReactNode;
  action: string;
  actionStatus: 'success' | 'warning' | 'error' | 'info';
  details: string;
  ipAddress: string;
  logLevel: 'Info' | 'Warning' | 'Error' | 'Debug';
}

// Mock data (Do NOT modify any data values)
const mockLogs: SystemLog[] = [
  {
    id: '1',
    timestamp: 'May 22, 2025 11:45:32 AM',
    user: 'Super Admin',
    userEmail: 'superadmin@educrm.ai',
    userAvatar: '👤',
    module: 'Users',
    moduleIcon: <Users className="h-4 w-4" />,
    action: 'Created',
    actionStatus: 'success',
    details: 'Created new user: John Doe',
    ipAddress: '192.168.1.10',
    logLevel: 'Info'
  },
  {
    id: '2',
    timestamp: 'May 22, 2025 11:32:18 AM',
    user: 'Institute Admin',
    userEmail: 'admin@greenfield.edu',
    userAvatar: '🏫',
    module: 'Institutes',
    moduleIcon: <Database className="h-4 w-4" />,
    action: 'Updated',
    actionStatus: 'info',
    details: 'Updated institute: Greenfield Institute',
    ipAddress: '192.168.1.25',
    logLevel: 'Info'
  },
  {
    id: '3',
    timestamp: 'May 22, 2025 11:20:05 AM',
    user: 'Support Agent',
    userEmail: 'support@educrm.ai',
    userAvatar: '🛟',
    module: 'Support Tickets',
    moduleIcon: <Database className="h-4 w-4" />,
    action: 'Resolved',
    actionStatus: 'success',
    details: 'Resolved ticket #TK-1024',
    ipAddress: '192.168.1.18',
    logLevel: 'Info'
  },
  {
    id: '4',
    timestamp: 'May 22, 2025 10:58:44 AM',
    user: 'Jane Smith',
    userEmail: 'jane.smith@educrm.ai',
    userAvatar: '👩',
    module: 'Subscriptions',
    moduleIcon: <Database className="h-4 w-4" />,
    action: 'Created',
    actionStatus: 'success',
    details: 'Created new subscription: Basic Plan',
    ipAddress: '192.168.1.33',
    logLevel: 'Info'
  },
  {
    id: '5',
    timestamp: 'May 22, 2025 10:41:12 AM',
    user: 'System',
    userEmail: 'system@educrm.ai',
    userAvatar: '⚙️',
    module: 'System',
    moduleIcon: <Database className="h-4 w-4" />,
    action: 'Backup',
    actionStatus: 'success',
    details: 'System backup completed successfully',
    ipAddress: '127.0.0.1',
    logLevel: 'Info'
  },
  {
    id: '6',
    timestamp: 'May 22, 2025 10:25:59 AM',
    user: 'Mike Johnson',
    userEmail: 'mike.johnson@educrm.ai',
    userAvatar: '👨',
    module: 'Plans & Billing',
    moduleIcon: <Database className="h-4 w-4" />,
    action: 'Deleted',
    actionStatus: 'warning',
    details: 'Deleted plan: Old Premium Plan',
    ipAddress: '192.168.1.41',
    logLevel: 'Warning'
  },
  {
    id: '7',
    timestamp: 'May 22, 2025 10:10:21 AM',
    user: 'Sarah Williams',
    userEmail: 'sarah.w@educrm.ai',
    userAvatar: '👱',
    module: 'Users',
    moduleIcon: <Users className="h-4 w-4" />,
    action: 'Updated',
    actionStatus: 'info',
    details: 'Updated user role for: Sarah Williams',
    ipAddress: '192.168.1.27',
    logLevel: 'Info'
  },
  {
    id: '8',
    timestamp: 'May 22, 2025 09:55:07 AM',
    user: 'System',
    userEmail: 'system@educrm.ai',
    userAvatar: '⚙️',
    module: 'Security',
    moduleIcon: <Shield className="h-4 w-4" />,
    action: 'Failed Login',
    actionStatus: 'error',
    details: 'Failed login attempt for user: unknown',
    ipAddress: '203.0.113.45',
    logLevel: 'Error'
  },
  {
    id: '9',
    timestamp: 'May 22, 2025 09:40:33 AM',
    user: 'Institute Admin',
    userEmail: 'admin@eden.edu',
    userAvatar: '🏫',
    module: 'Courses',
    moduleIcon: <Database className="h-4 w-4" />,
    action: 'Created',
    actionStatus: 'success',
    details: 'Created new course: Mathematics 101',
    ipAddress: '192.168.1.25',
    logLevel: 'Info'
  },
  {
    id: '10',
    timestamp: 'May 22, 2025 09:25:11 AM',
    user: 'System',
    userEmail: 'system@educrm.ai',
    userAvatar: '⚙️',
    module: 'System',
    moduleIcon: <Database className="h-4 w-4" />,
    action: 'System Event',
    actionStatus: 'info',
    details: 'Cache cleared',
    ipAddress: '127.0.0.1',
    logLevel: 'Info'
  }
];

// Helper to resolve specific modules to high-quality lucide icons
const getModuleIcon = (module: string) => {
  const className = "h-3.5 w-3.5 shrink-0";
  switch (module) {
    case 'Users':
      return <Users className={`${className} text-blue-500`} />;
    case 'Institutes':
      return <Building2 className={`${className} text-violet-500`} />;
    case 'Support Tickets':
      return <Ticket className={`${className} text-pink-500`} />;
    case 'Subscriptions':
      return <CreditCard className={`${className} text-emerald-500`} />;
    case 'System':
      return <Settings className={`${className} text-slate-500`} />;
    case 'Plans & Billing':
      return <CreditCard className={`${className} text-amber-500`} />;
    case 'Security':
      return <Shield className={`${className} text-rose-500`} />;
    case 'Courses':
      return <BookOpen className={`${className} text-cyan-500`} />;
    default:
      return <Database className={`${className} text-slate-500`} />;
  }
};

// Helper for action colors and status dots
const getActionStatusDetails = (action: string) => {
  switch (action) {
    case 'Created':
    case 'Resolved':
      return { dotColor: 'bg-emerald-500', textColor: 'text-emerald-700 font-bold' };
    case 'Updated':
    case 'Backup':
    case 'System Event':
      return { dotColor: 'bg-blue-500', textColor: 'text-blue-700 font-bold' };
    case 'Deleted':
      return { dotColor: 'bg-amber-500', textColor: 'text-amber-700 font-bold' };
    case 'Failed Login':
      return { dotColor: 'bg-rose-500', textColor: 'text-rose-700 font-bold' };
    default:
      return { dotColor: 'bg-slate-400', textColor: 'text-slate-700 font-bold' };
  }
};

// Helper for log level badge styling
const getLogLevelBadgeStyles = (level: string) => {
  switch (level) {
    case 'Info':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'Warning':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'Error':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

// Premium user avatar helper
const getUserAvatarUrl = (user: string) => {
  if (user === 'System') return null;
  if (user === 'Super Admin') return 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&h=80&q=80';
  if (user === 'Institute Admin') return 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=80&h=80&q=80';
  if (user === 'Support Agent') return 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=80&h=80&q=80';
  if (user === 'Jane Smith') return 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=80&h=80&q=80';
  if (user === 'Mike Johnson') return 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=80&h=80&q=80';
  if (user === 'Sarah Williams') return 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&h=80&q=80';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(user)}&background=6366f1&color=fff&size=40`;
};

// ─── MAIN SYSTEM LOGS PAGE COMPONENT ──────────────────────────────────────────
export default function SystemLogsPage() {
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Filter States
  const [moduleFilter, setModuleFilter] = useState('all');
  const [logLevelFilter, setLogLevelFilter] = useState('all');
  const [tempModuleFilter, setTempModuleFilter] = useState('all');
  const [tempLogLevelFilter, setTempLogLevelFilter] = useState('all');
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  // Filtered logs
  const filteredLogs = useMemo(() => {
    return mockLogs.filter(log => {
      // 1. Search Query
      if (search) {
        const searchLower = search.toLowerCase();
        const matchesSearch =
          log.details.toLowerCase().includes(searchLower) ||
          log.user.toLowerCase().includes(searchLower) ||
          log.userEmail.toLowerCase().includes(searchLower) ||
          log.module.toLowerCase().includes(searchLower) ||
          log.action.toLowerCase().includes(searchLower) ||
          log.ipAddress.includes(searchLower);
        if (!matchesSearch) return false;
      }

      // 2. Module Filter
      if (moduleFilter !== 'all' && log.module !== moduleFilter) return false;

      // 3. Log Level Filter
      if (logLevelFilter !== 'all' && log.logLevel !== logLevelFilter) return false;

      return true;
    });
  }, [search, moduleFilter, logLevelFilter]);

  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredLogs.slice(start, start + pageSize);
  }, [filteredLogs, currentPage, pageSize]);

  const totalPages = Math.ceil(filteredLogs.length / pageSize) || 1;
  const totalMockCount = 1248;
  const startRecord = filteredLogs.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endRecord = Math.min(currentPage * pageSize, filteredLogs.length);

  const handleExport = () => {
    window.alert("System logs exported successfully!");
  };

  const handleClearLogs = () => {
    if (confirm("Are you sure you want to clear system logs?")) {
      window.alert("System logs cleared.");
    }
  };

  return (
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans min-h-screen">
      <div className="flex-grow p-4 md:p-6 flex flex-col space-y-4 w-full max-w-7xl mx-auto">
        
        {/* ── 1. Page Header (No background card) ───────────────────────── */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-1 text-left">
          <div className="flex-1 min-w-0">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
              <div className="flex items-center text-[10px] font-bold">
                <Link href="/super-admin/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
                  Dashboard
                </Link>
              </div>
              <ChevronRight className="w-3 h-3 text-[#94A3B8] mx-0.5" />
              <span className="text-[10px] font-bold text-[#64748B]">System Logs</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              System Logs
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              View system activity logs and track all important events.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0 self-end md:self-center">
            <button
              type="button"
              onClick={handleExport}
              className="h-9 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              Export Logs
            </button>
            <button
              type="button"
              onClick={handleClearLogs}
              className="h-9 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[12px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Logs
            </button>
          </div>
        </div>

        {/* ── 2. Search & Filter Bar ─────────────────────────────────────── */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by user, module, action or details..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors font-medium"
            />
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (!showFilterPanel) {
                    setTempModuleFilter(moduleFilter);
                    setTempLogLevelFilter(logLevelFilter);
                  }
                  setShowFilterPanel(!showFilterPanel);
                }}
                className={`h-9 px-3 border rounded-lg text-[13px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors ${
                  showFilterPanel
                    ? "bg-violet-50 text-[#613AF5] border-[#613AF5]/20"
                    : "bg-white hover:bg-slate-50 text-[#613AF5] border-slate-200"
                }`}
              >
                <Filter className="w-3.5 h-3.5 text-slate-400" /> Filter
              </button>

              {/* Filter Popover Dropdown */}
              {showFilterPanel && (
                <div className="absolute right-0 mt-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-xl w-72 z-[100] space-y-4 animate-in fade-in slide-in-from-top-2 duration-150 text-left">
                  <h4 className="text-[13px] font-bold text-slate-800 border-b border-slate-100 pb-2">
                    Filter System Logs
                  </h4>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Module
                    </label>
                    <EduSelect
                      value={tempModuleFilter}
                      onChange={(val) => setTempModuleFilter(val)}
                      placeholder="All Modules"
                      options={[
                        { value: "all", label: "All Modules" },
                        { value: "Users", label: "Users" },
                        { value: "Institutes", label: "Institutes" },
                        { value: "Support Tickets", label: "Support Tickets" },
                        { value: "Subscriptions", label: "Subscriptions" },
                        { value: "System", label: "System" },
                        { value: "Security", label: "Security" },
                        { value: "Courses", label: "Courses" },
                      ]}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Log Level
                    </label>
                    <EduSelect
                      value={tempLogLevelFilter}
                      onChange={(val) => setTempLogLevelFilter(val)}
                      placeholder="All Log Levels"
                      options={[
                        { value: "all", label: "All Levels" },
                        { value: "Info", label: "Info" },
                        { value: "Warning", label: "Warning" },
                        { value: "Error", label: "Error" },
                        { value: "Debug", label: "Debug" },
                      ]}
                      className="w-full"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTempModuleFilter("all");
                        setTempLogLevelFilter("all");
                        setModuleFilter("all");
                        setLogLevelFilter("all");
                        setShowFilterPanel(false);
                      }}
                      className="px-3 py-2 text-slate-500 hover:text-rose-600 font-semibold text-[12px] hover:underline cursor-pointer"
                    >
                      Clear Filters
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setModuleFilter(tempModuleFilter);
                        setLogLevelFilter(tempLogLevelFilter);
                        setShowFilterPanel(false);
                      }}
                      className="bg-[#613AF5] hover:bg-[#4f2de8] text-white font-bold text-[12px] px-3.5 py-2 rounded-xl shadow-sm transition-colors cursor-pointer"
                    >
                      Apply Filters
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex-shrink-0 bg-violet-50 text-[#613AF5] border border-[#613AF5]/20 rounded-lg px-3 h-9 flex items-center justify-center font-semibold text-[12px]">
              {totalMockCount.toLocaleString()} Logs
            </div>
          </div>
        </div>

        {/* ── 3. System Logs Table Card ──────────────────────────────────── */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                  <th className="py-2.5 px-4 rounded-tl-2xl min-w-[170px]">
                    <div className="flex items-center gap-1">
                      Date &amp; Time
                      <ArrowUpDown className="h-3 w-3 text-slate-400" />
                    </div>
                  </th>
                  <th className="py-2.5 px-4 min-w-[180px]">
                    <div className="flex items-center gap-1">
                      User
                      <ArrowUpDown className="h-3 w-3 text-slate-400" />
                    </div>
                  </th>
                  <th className="py-2.5 px-4 min-w-[130px]">Module</th>
                  <th className="py-2.5 px-4 min-w-[120px]">Action</th>
                  <th className="py-2.5 px-4 min-w-[260px]">Details</th>
                  <th className="py-2.5 px-4 min-w-[120px]">IP Address</th>
                  <th className="py-2.5 px-4 text-right min-w-[100px] rounded-tr-2xl">Log Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedLogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                      No system logs match your search.
                    </td>
                  </tr>
                ) : (
                  paginatedLogs.map((log) => {
                    const avatarUrl = getUserAvatarUrl(log.user);
                    const actionDetails = getActionStatusDetails(log.action);
                    return (
                      <tr key={log.id} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px]">
                        {/* Date & Time */}
                        <td className="py-3 px-4 text-slate-600 font-medium whitespace-nowrap">
                          {log.timestamp}
                        </td>

                        {/* User */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5 min-w-0">
                            {avatarUrl ? (
                              <img
                                src={avatarUrl}
                                alt={log.user}
                                className="h-7 w-7 rounded-full object-cover border border-slate-200 shrink-0"
                              />
                            ) : (
                              <div className="h-7 w-7 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200 shrink-0 text-slate-500">
                                <Settings className="h-3.5 w-3.5" />
                              </div>
                            )}
                            <div className="min-w-0 flex flex-col">
                              <strong className="text-slate-800 text-[12px] leading-tight truncate">
                                {log.user}
                              </strong>
                              <span className="text-[10px] text-slate-400 leading-tight font-medium truncate">
                                {log.userEmail}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Module */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            {getModuleIcon(log.module)}
                            <span className="text-slate-800 font-semibold text-[12px]">{log.module}</span>
                          </div>
                        </td>

                        {/* Action */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1.5">
                            <span className={`h-2 w-2 rounded-full shrink-0 ${actionDetails.dotColor}`} />
                            <span className={`text-[12px] ${actionDetails.textColor}`}>
                              {log.action}
                            </span>
                          </div>
                        </td>

                        {/* Details */}
                        <td className="py-3 px-4 text-slate-600 font-medium truncate max-w-[280px]" title={log.details}>
                          {log.details}
                        </td>

                        {/* IP Address */}
                        <td className="py-3 px-4 text-slate-500 font-mono text-[11px] whitespace-nowrap">
                          {log.ipAddress}
                        </td>

                        {/* Log Level */}
                        <td className="py-3 px-4 text-right">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getLogLevelBadgeStyles(log.logLevel)}`}>
                            {log.logLevel}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* ── 4. Pagination Footer ────────────────────────────────────────── */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0 flex-wrap gap-2">
            <span className="text-[12px] font-semibold text-slate-500">
              Showing {startRecord} to {endRecord} of {totalMockCount.toLocaleString()} logs
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(1)}
                className="p-1.5 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
              >
                <ChevronLeft className="w-4 h-4 text-slate-600" />
              </button>

              {/* Page numbers: 1 2 3 4 ... 125 */}
              {[1, 2, 3, 4].map(pageNum => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${
                    pageNum === currentPage
                      ? 'bg-violet-600 text-white shadow-md shadow-violet-100'
                      : 'text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  {pageNum}
                </button>
              ))}
              <span className="text-slate-400 text-[10px] font-bold px-0.5">...</span>
              <button
                type="button"
                onClick={() => setCurrentPage(125)}
                className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${
                  currentPage === 125 ? "bg-violet-600 text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"
                }`}
              >
                125
              </button>

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                className="p-1.5 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
              >
                <ChevronRight className="w-4 h-4 text-slate-600" />
              </button>

              {/* Page Size Selector */}
              <div className="w-24 ml-1">
                <EduSelect
                  value={String(pageSize)}
                  onChange={(val) => {
                    setPageSize(Number(val));
                    setCurrentPage(1);
                  }}
                  options={[
                    { value: "5", label: "5 / page" },
                    { value: "10", label: "10 / page" },
                    { value: "25", label: "25 / page" },
                    { value: "50", label: "50 / page" }
                  ]}
                  size="sm"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
