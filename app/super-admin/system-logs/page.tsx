'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  Download,
  Trash2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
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
  Info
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
      return <Shield className={`${className} text-red-500`} />;
    case 'Courses':
      return <BookOpen className={`${className} text-cyan-500`} />;
    default:
      return <Database className={`${className} text-gray-500`} />;
  }
};

// Helper for action colors and status dots
const getActionStatusDetails = (action: string) => {
  switch (action) {
    case 'Created':
      return { dotColor: 'bg-emerald-500', textColor: 'text-emerald-600 font-semibold' };
    case 'Resolved':
      return { dotColor: 'bg-emerald-500', textColor: 'text-emerald-600 font-semibold' };
    case 'Updated':
      return { dotColor: 'bg-blue-500', textColor: 'text-blue-600 font-semibold' };
    case 'Backup':
      return { dotColor: 'bg-blue-500', textColor: 'text-blue-600 font-semibold' };
    case 'System Event':
      return { dotColor: 'bg-blue-500', textColor: 'text-blue-600 font-semibold' };
    case 'Deleted':
      return { dotColor: 'bg-orange-500', textColor: 'text-orange-600 font-semibold' };
    case 'Failed Login':
      return { dotColor: 'bg-red-500', textColor: 'text-red-600 font-semibold' };
    default:
      return { dotColor: 'bg-gray-500', textColor: 'text-gray-600 font-semibold' };
  }
};

// Helper for log level badge styling
const getLogLevelBadgeStyles = (level: string) => {
  switch (level) {
    case 'Info':
      return 'text-blue-600';
    case 'Warning':
      return 'text-amber-600';
    case 'Error':
      return 'text-red-600';
    default:
      return 'text-gray-600';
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

export default function SystemLogsPage() {
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Filtered logs
  const filteredLogs = useMemo(() => {
    return mockLogs.filter(log => {
      const matchSearch = log.details.toLowerCase().includes(search.toLowerCase()) ||
                         log.user.toLowerCase().includes(search.toLowerCase()) ||
                         log.module.toLowerCase().includes(search.toLowerCase());
      return matchSearch;
    });
  }, [search]);

  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredLogs.slice(start, start + pageSize);
  }, [filteredLogs, currentPage, pageSize]);

  const totalPages = Math.ceil(filteredLogs.length / pageSize) || 1;
  const totalMockCount = 1248;
  const startRecord = filteredLogs.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endRecord = Math.min(currentPage * pageSize, filteredLogs.length);

  return (
    <div className="h-screen w-full bg-gray-50 flex flex-col overflow-hidden text-gray-700">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-5 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 border border-violet-100 shrink-0">
            <FileText className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[18px] font-bold text-gray-900 leading-tight">System Logs</h1>
            <p className="text-xs text-gray-500 leading-none mt-1">View system activity logs and track all important events.</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            className="inline-flex items-center justify-center gap-1.5 h-9 rounded-lg border border-gray-200 bg-white px-4 text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition shadow-xs cursor-pointer"
          >
            <Download className="h-4 w-4 text-gray-500" />
            Export Logs
          </button>
          <button
            type="button"
            className="inline-flex items-center justify-center gap-1.5 h-9 rounded-lg bg-violet-600 px-4 text-xs font-semibold text-white hover:bg-violet-700 transition shadow-xs cursor-pointer"
          >
            <Trash2 className="h-4 w-4 text-white" />
            Clear Logs
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="px-5 pt-2 pb-1 shrink-0">
        <section className="rounded-lg border border-gray-200 bg-white p-2 shadow-xs h-12 flex items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by user, module, action or details..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              className="w-full rounded bg-white py-1.5 pl-8 pr-3 text-[11px] text-gray-700 placeholder-gray-400 border border-gray-200 outline-none transition focus:border-violet-400 h-8"
            />
          </div>
        </section>
      </div>

      {/* Table Container */}
      <div className="px-4 py-1.5 shrink-0 flex flex-col">
        <div className="border border-gray-200 rounded-lg bg-white overflow-hidden flex flex-col shadow-xs">
          <div className="max-h-[440px] overflow-y-auto overflow-x-hidden">
            <table className="w-full text-[11px] text-gray-600 border-collapse">
              <thead className="sticky top-0 bg-white z-10">
                <tr className="text-gray-400 font-bold uppercase tracking-wider text-[9px]">
                  <th style={{ width: "15%" }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200 bg-white select-none cursor-pointer hover:text-gray-600">
                    <div className="flex items-center gap-1">
                      Date &amp; Time
                      <ArrowUpDown className="h-3 w-3 text-gray-300" />
                    </div>
                  </th>
                  <th style={{ width: "15%" }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200 bg-white select-none cursor-pointer hover:text-gray-600">
                    <div className="flex items-center gap-1">
                      User
                      <ArrowUpDown className="h-3 w-3 text-gray-300" />
                    </div>
                  </th>
                  <th style={{ width: "12%" }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200 bg-white">Module</th>
                  <th style={{ width: "10%" }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200 bg-white">Action</th>
                  <th style={{ width: "28%" }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200 bg-white">Details</th>
                  <th style={{ width: "12%" }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200 bg-white">IP Address</th>
                  <th style={{ width: "8%" }} className="py-2.5 px-3 text-right font-bold border-b border-gray-200 bg-white">Log Level</th>
                </tr>
              </thead>
              <tbody>
                {paginatedLogs.map((log, index) => {
                  const avatarUrl = getUserAvatarUrl(log.user);
                  const actionDetails = getActionStatusDetails(log.action);
                  return (
                    <tr key={log.id} className={`${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'} hover:bg-slate-50 transition-colors`}>
                      {/* Date & Time */}
                      <td className="py-2.5 px-3 text-gray-500 font-medium whitespace-nowrap border-b border-gray-100 text-[11px]">{log.timestamp}</td>

                      {/* User */}
                      <td className="py-2.5 px-3 border-b border-gray-100">
                        <div className="flex items-center gap-2">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt={log.user}
                              className="h-7 w-7 rounded-full object-cover border border-gray-100 shrink-0"
                            />
                          ) : (
                            <div className="h-7 w-7 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200 shrink-0">
                              <Settings className="h-3.5 w-3.5 text-slate-500" />
                            </div>
                          )}
                          <div className="min-w-0 flex flex-col">
                            <span className="text-gray-900 font-bold text-[11px] leading-tight truncate">{log.user}</span>
                            <span className="text-gray-400 text-[10px] leading-tight truncate">{log.userEmail}</span>
                          </div>
                        </div>
                      </td>

                      {/* Module */}
                      <td className="py-2.5 px-3 border-b border-gray-100">
                        <div className="flex items-center gap-1.5">
                          {getModuleIcon(log.module)}
                          <span className="text-gray-700 font-medium text-[11px]">{log.module}</span>
                        </div>
                      </td>

                      {/* Action */}
                      <td className="py-2.5 px-3 border-b border-gray-100">
                        <div className="flex items-center gap-1.5">
                          <span className={`h-2 w-2 rounded-full shrink-0 ${actionDetails.dotColor}`} />
                          <span className={`text-[11px] ${actionDetails.textColor}`}>
                            {log.action}
                          </span>
                        </div>
                      </td>

                      {/* Details */}
                      <td className="py-2.5 px-3 text-gray-600 font-medium border-b border-gray-100 truncate max-w-[280px] text-[11px]" title={log.details}>
                        {log.details}
                      </td>

                      {/* IP Address */}
                      <td className="py-2.5 px-3 text-gray-500 font-mono text-[11px] whitespace-nowrap border-b border-gray-100">{log.ipAddress}</td>

                      {/* Log Level */}
                      <td className="py-2.5 px-3 text-right border-b border-gray-100">
                        <span className={`text-[11px] font-bold ${getLogLevelBadgeStyles(log.logLevel)}`}>
                          {log.logLevel}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="bg-white border-t border-gray-200 px-4 py-2.5 flex items-center justify-between shrink-0">
            <div className="text-[11px] text-gray-400 font-medium">
              Showing {startRecord} to {endRecord} of {totalMockCount.toLocaleString()} logs
            </div>

            <div className="flex items-center gap-1.5">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(1)}
                className="flex h-7 w-7 items-center justify-center rounded border border-gray-200 bg-white text-gray-400 hover:bg-violet-50 hover:text-violet-600 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-[11px] font-bold"
              >
                «
              </button>
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                className="flex h-7 w-7 items-center justify-center rounded border border-gray-200 bg-white text-gray-400 hover:bg-violet-50 hover:text-violet-600 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-[11px] font-bold"
              >
                ‹
              </button>

              {/* Page numbers: 1 2 3 4 ... 125 */}
              {[1, 2, 3, 4].map(pageNum => (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`flex h-7 w-7 items-center justify-center rounded text-[11px] font-bold transition cursor-pointer ${
                    pageNum === currentPage
                      ? 'bg-violet-600 text-white shadow-xs'
                      : 'border border-gray-200 bg-white text-gray-500 hover:bg-violet-50 hover:text-violet-600'
                  }`}
                >
                  {pageNum}
                </button>
              ))}
              <span className="text-gray-400 text-[11px] font-bold px-0.5">…</span>
              <button
                onClick={() => setCurrentPage(125)}
                className="flex h-7 w-7 items-center justify-center rounded text-[11px] font-bold transition cursor-pointer border border-gray-200 bg-white text-gray-500 hover:bg-violet-50 hover:text-violet-600"
              >
                125
              </button>

              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                className="flex h-7 w-7 items-center justify-center rounded border border-gray-200 bg-white text-gray-400 hover:bg-violet-50 hover:text-violet-600 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-[11px] font-bold"
              >
                ›
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(totalPages)}
                className="flex h-7 w-7 items-center justify-center rounded border border-gray-200 bg-white text-gray-400 hover:bg-violet-50 hover:text-violet-600 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-[11px] font-bold"
              >
                »
              </button>

              {/* Page Size Selector */}
              <div className="relative ml-1">
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="appearance-none rounded border border-gray-200 bg-white pl-2 pr-6 py-0.5 text-[10px] font-semibold text-gray-600 hover:bg-gray-50 hover:text-violet-600 transition cursor-pointer outline-none h-7"
                >
                  <option value={5}>5 / page</option>
                  <option value={10}>10 / page</option>
                  <option value={25}>25 / page</option>
                  <option value={50}>50 / page</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3 w-3 text-gray-400" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Info Footer Bar */}
      <div className="flex items-center gap-2 rounded-lg bg-blue-50/70 border border-blue-100 px-3 py-1.5 text-[11px] text-blue-700 shrink-0 mx-4 mb-3">
        <Info className="h-4 w-4 text-blue-600 shrink-0" />
        <span>Logs are retained for 180 days. Older logs are automatically archived and can be exported if needed.</span>
      </div>
    </div>
  );
}
