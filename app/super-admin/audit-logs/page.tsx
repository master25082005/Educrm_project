'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Search,
  Download,
  Trash2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  MoreVertical,
  Users,
  Database,
  Shield,
  Building2,
  Ticket,
  CreditCard,
  BookOpen,
  Settings,
  FileText,
  RotateCcw,
  Calendar,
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

const tabs = [
  { id: 'all', label: 'All Logs' },
  { id: 'auth', label: 'Authentication' },
  { id: 'users', label: 'User Management' },
  { id: 'changes', label: 'Data Changes' },
  { id: 'events', label: 'System Events' },
  { id: 'security', label: 'Security' },
  { id: 'integrations', label: 'Integrations' }
];

const logLevels = [
  { value: 'all', label: 'All Log Levels' },
  { value: 'info', label: 'Info' },
  { value: 'warning', label: 'Warning' },
  { value: 'error', label: 'Error' },
  { value: 'debug', label: 'Debug' }
];

const modules = [
  { value: 'all', label: 'All Modules' },
  { value: 'users', label: 'Users' },
  { value: 'institutes', label: 'Institutes' },
  { value: 'courses', label: 'Courses' },
  { value: 'system', label: 'System' },
  { value: 'security', label: 'Security' }
];

const actions = [
  { value: 'all', label: 'All Actions' },
  { value: 'created', label: 'Created' },
  { value: 'updated', label: 'Updated' },
  { value: 'deleted', label: 'Deleted' },
  { value: 'resolved', label: 'Resolved' }
];

const usersList = [
  { value: 'all', label: 'All Users' },
  { value: 'admin', label: 'Super Admin' },
  { value: 'system', label: 'System' },
  { value: 'user', label: 'Regular Users' }
];

// Helper to resolve specific modules to high-quality lucide icons
const getModuleIcon = (module: string) => {
  const className = "h-3.5 w-3.5 text-violet-500 shrink-0";
  switch (module) {
    case 'Users':
      return <Users className={className} />;
    case 'Institutes':
      return <Building2 className={className} />;
    case 'Support Tickets':
      return <Ticket className={className} />;
    case 'Subscriptions':
      return <CreditCard className={className} />;
    case 'System':
      return <Settings className={className} />;
    case 'Plans & Billing':
      return <CreditCard className={className} />;
    case 'Security':
      return <Shield className={className} />;
    case 'Courses':
      return <BookOpen className={className} />;
    default:
      return <Database className={className} />;
  }
};

// Helper for action colors and status dots
const getActionStatusDetails = (action: string) => {
  switch (action) {
    case 'Created':
    case 'Resolved':
      return { dotColor: 'bg-emerald-500', textColor: 'text-emerald-600 font-semibold' };
    case 'Updated':
    case 'Backup':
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
      return 'bg-blue-50/70 text-blue-600 border-blue-100';
    case 'Warning':
      return 'bg-amber-50/70 text-amber-600 border-amber-100';
    case 'Error':
      return 'bg-red-50/70 text-red-600 border-red-100';
    default:
      return 'bg-gray-50/70 text-gray-600 border-gray-100';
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

const mapDbLogToSystemLog = (dbLog: any): SystemLog => ({
  id: dbLog.id,
  timestamp: new Date(dbLog.timestamp).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  }),
  user: dbLog.user_name || 'System',
  userEmail: dbLog.user_email || '',
  userAvatar: dbLog.user_name === 'System' ? '⚙️' : (dbLog.user_name?.substring(0, 1) || '👤'),
  module: dbLog.module,
  action: dbLog.action,
  actionStatus: dbLog.action_status as any,
  details: dbLog.details || '',
  ipAddress: dbLog.ip_address || '',
  logLevel: dbLog.log_level as any,
  moduleIcon: null
});

export default function AuditLogsPage() {
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [logLevel, setLogLevel] = useState('all');
  const [module, setModule] = useState('all');
  const [action, setAction] = useState('all');
  const [userFilter, setUserFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function loadLogs() {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from("system_logs")
          .select("*")
          .order("timestamp", { ascending: false });

        if (error) {
          console.warn("Error fetching system logs from Supabase:", error);
          setLogs([]);
        } else if (data) {
          setLogs(data.map(mapDbLogToSystemLog));
        } else {
          setLogs([]);
        }
      } catch (err) {
        console.warn("Unexpected error fetching logs:", err);
        setLogs([]);
      } finally {
        setLoading(false);
      }
    }

    loadLogs();

    const channel = supabase
      .channel("audit-logs-page-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "system_logs" }, () => {
        loadLogs();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Filtered logs
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchSearch = log.details.toLowerCase().includes(search.toLowerCase()) ||
                         log.user.toLowerCase().includes(search.toLowerCase());
      
      const matchLogLevel = logLevel === 'all' || log.logLevel.toLowerCase() === logLevel;
      const matchModule = module === 'all' || log.module.toLowerCase() === module;
      const matchAction = action === 'all' || log.action.toLowerCase() === action;
      
      return matchSearch && matchLogLevel && matchModule && matchAction;
    });
  }, [logs, search, logLevel, module, action]);

  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredLogs.slice(start, start + pageSize);
  }, [filteredLogs, currentPage, pageSize]);

  const totalPages = Math.ceil(filteredLogs.length / pageSize) || 1;
  const startRecord = filteredLogs.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endRecord = Math.min(currentPage * pageSize, filteredLogs.length);

  return (
    <div className="h-screen w-full bg-gray-50 flex flex-col overflow-hidden text-gray-700">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-2.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 border border-violet-100 shrink-0">
            <FileText className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold text-gray-900 leading-tight">System Logs</h1>
            <p className="text-[11px] text-gray-500 leading-none mt-0.5">View system activity logs and track all important events.</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            className="inline-flex items-center justify-center gap-1.5 h-8.5 rounded-lg border border-gray-200 bg-white px-3 text-[11px] font-semibold text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition shadow-xs cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-gray-500" />
            Export Logs
          </button>
          <button
            type="button"
            className="inline-flex items-center justify-center gap-1.5 h-8.5 rounded-lg bg-violet-600 px-3 text-[11px] font-semibold text-white hover:bg-violet-700 transition shadow-xs cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5 text-white" />
            Clear Logs
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200 px-4 shrink-0">
        <div className="flex items-center gap-4 overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-0.5 text-[11px] font-semibold border-b-2 transition cursor-pointer ${
                activeTab === tab.id
                  ? 'border-violet-600 text-violet-600'
                  : 'border-transparent text-gray-500 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Filters (Single rounded bordered container) */}
      <div className="px-4 pt-2.5 pb-1.5 shrink-0">
        <div className="flex items-center gap-3 rounded-2xl border border-gray-200/70 bg-[#fafafa]/50 p-3 shadow-xs">
          {/* Search Box */}
          <div className="relative flex-[1.4] min-w-[170px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-600" />
            <input
              type="text"
              placeholder="Search logs..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full h-9 pl-9 pr-3 bg-white border border-gray-200 rounded-lg text-xs text-gray-800 placeholder-gray-400 outline-none focus:border-violet-500 transition"
            />
          </div>

          {/* Log Levels */}
          <div className="relative flex-1 min-w-[110px]">
            <select
              value={logLevel}
              onChange={(e) => {
                setLogLevel(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full h-9 appearance-none rounded-lg border border-gray-200 bg-white pl-3 pr-8 text-xs font-medium text-gray-700 outline-none transition focus:border-violet-500 cursor-pointer"
            >
              {logLevels.map(level => (
                <option key={level.value} value={level.value}>{level.label}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-violet-600" />
          </div>

          {/* Modules */}
          <div className="relative flex-1 min-w-[110px]">
            <select
              value={module}
              onChange={(e) => {
                setModule(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full h-9 appearance-none rounded-lg border border-gray-200 bg-white pl-3 pr-8 text-xs font-medium text-gray-700 outline-none transition focus:border-violet-500 cursor-pointer"
            >
              {modules.map(mod => (
                <option key={mod.value} value={mod.value}>{mod.label}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-violet-600" />
          </div>

          {/* Actions */}
          <div className="relative flex-1 min-w-[110px]">
            <select
              value={action}
              onChange={(e) => {
                setAction(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full h-9 appearance-none rounded-lg border border-gray-200 bg-white pl-3 pr-8 text-xs font-medium text-gray-700 outline-none transition focus:border-violet-500 cursor-pointer"
            >
              {actions.map(act => (
                <option key={act.value} value={act.value}>{act.label}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-violet-600" />
          </div>

          {/* Users */}
          <div className="relative flex-1 min-w-[110px]">
            <select
              value={userFilter}
              onChange={(e) => {
                setUserFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full h-9 appearance-none rounded-lg border border-gray-200 bg-white pl-3 pr-8 text-xs font-medium text-gray-700 outline-none transition focus:border-violet-500 cursor-pointer"
            >
              {usersList.map(usr => (
                <option key={usr.value} value={usr.value}>{usr.label}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-violet-600" />
          </div>

          {/* Date Picker */}
          <div className="relative flex-[1.2] min-w-[160px] h-9 flex items-center justify-between border border-gray-200 bg-white rounded-lg px-3 text-xs font-medium text-gray-600 cursor-pointer hover:border-gray-300">
            <span>May 16, 2025 → May 22, 2025</span>
            <Calendar className="h-3.5 w-3.5 text-violet-600" />
          </div>

          {/* Reset */}
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setLogLevel('all');
              setModule('all');
              setAction('all');
              setUserFilter('all');
              setCurrentPage(1);
            }}
            className="h-9 flex items-center justify-center gap-1.5 rounded-lg border border-violet-200 bg-white px-4 text-xs font-semibold text-violet-600 hover:bg-violet-50 hover:border-violet-300 transition cursor-pointer ml-auto"
          >
            <RotateCcw className="h-3.5 w-3.5 text-violet-600" />
            Reset
          </button>
        </div>
      </div>

      {/* Table Container - Rounded Card */}
      <div className="px-4 pb-2 pt-1 flex flex-col">
        <div className="border border-gray-200 rounded-lg bg-white flex flex-col shadow-xs">
          <div>
            <table className="w-full text-[11px] text-gray-600 border-collapse table-auto">
              <thead className="sticky top-0 bg-white border-b border-gray-200 z-10">
                <tr className="text-gray-400 font-bold uppercase tracking-wider text-[9px] h-7">
                  <th className="py-1 px-2.5 text-left font-bold select-none cursor-pointer hover:text-gray-600">
                    <div className="flex items-center gap-0.5">
                      Date & Time
                      <ArrowUpDown className="h-2.5 w-2.5 text-gray-400" />
                    </div>
                  </th>
                  <th className="py-1 px-2.5 text-left font-bold select-none cursor-pointer hover:text-gray-600">
                    <div className="flex items-center gap-0.5">
                      User
                      <ArrowUpDown className="h-2.5 w-2.5 text-gray-400" />
                    </div>
                  </th>
                  <th className="py-1 px-2.5 text-left font-bold">Module</th>
                  <th className="py-1 px-2.5 text-left font-bold">Action</th>
                  <th className="py-1 px-2.5 text-left font-bold">Details</th>
                  <th className="py-1 px-2.5 text-left font-bold">IP Address</th>
                  <th className="py-1 px-2.5 text-center font-bold">Log Level</th>
                  <th className="py-1 px-2.5 text-center font-bold w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginatedLogs.map(log => {
                  const avatarUrl = getUserAvatarUrl(log.user);
                  return (
                    <tr key={log.id} className="hover:bg-gray-50/50 transition">
                      {/* Date & Time */}
                      <td className="py-1 px-2.5 text-gray-500 font-medium text-[10px] whitespace-nowrap">{log.timestamp}</td>
                      
                      {/* User */}
                      <td className="py-1 px-2.5">
                        <div className="flex items-center gap-2">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt={log.user}
                              className="h-5 w-5 rounded-full object-cover border border-gray-100 shrink-0"
                            />
                          ) : (
                            <div className="h-5 w-5 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200 shrink-0">
                              <Settings className="h-3 w-3 text-slate-500" />
                            </div>
                          )}
                          <div className="min-w-0 flex flex-col leading-tight">
                            <span className="text-gray-900 font-semibold text-[10px] truncate">{log.user}</span>
                            <span className="text-gray-400 text-[9px] truncate">{log.userEmail}</span>
                          </div>
                        </div>
                      </td>

                      {/* Module */}
                      <td className="py-1 px-2.5">
                        <div className="flex items-center gap-1.5">
                          {getModuleIcon(log.module)}
                          <span className="text-gray-700 font-medium text-[10px]">{log.module}</span>
                        </div>
                      </td>

                      {/* Action */}
                      <td className="py-1 px-2.5">
                        <div className="flex items-center gap-1.5">
                          <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${getActionStatusDetails(log.action).dotColor}`} />
                          <span className={`text-[10px] ${getActionStatusDetails(log.action).textColor}`}>
                            {log.action}
                          </span>
                        </div>
                      </td>

                      {/* Details (No truncation, wraps nicely) */}
                      <td className="py-1 px-2.5 text-gray-600 text-[10px] leading-snug break-words">
                        {log.details}
                      </td>

                      {/* IP Address */}
                      <td className="py-1 px-2.5 text-gray-500 font-mono text-[10px] whitespace-nowrap">{log.ipAddress}</td>

                      {/* Log Level */}
                      <td className="py-1 px-2.5 text-center">
                        <span className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[9px] font-bold border ${getLogLevelBadgeStyles(log.logLevel)}`}>
                          {log.logLevel}
                        </span>
                      </td>

                      {/* Actions Menu */}
                      <td className="py-1 px-2.5 text-center">
                        <button className="text-gray-400 hover:text-gray-600 transition cursor-pointer p-0.5">
                          <MoreVertical className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer (Inside card at bottom) */}
          <div className="bg-white border-t border-gray-200 px-4 py-2 flex items-center justify-between shrink-0 h-9">
            <div className="text-[11px] text-gray-400 font-medium uppercase tracking-wider">
              Showing {startRecord} to {endRecord} of {filteredLogs.length} logs
            </div>

            <div className="flex items-center gap-1">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(1)}
                className="flex h-5 w-5 items-center justify-center rounded border border-gray-200 bg-white text-gray-400 hover:bg-violet-50 hover:text-violet-600 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronsLeft className="h-2.5 w-2.5" />
              </button>
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                className="flex h-5 w-5 items-center justify-center rounded border border-gray-200 bg-white text-gray-400 hover:bg-violet-50 hover:text-violet-600 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-2.5 w-2.5" />
              </button>

              {Array.from({ length: totalPages }).map((_, idx) => {
                const pageNum = idx + 1;
                const isActive = pageNum === currentPage;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold transition cursor-pointer ${
                      isActive
                        ? 'bg-violet-600 text-white shadow-xs'
                        : 'border border-gray-200 bg-white text-gray-500 hover:bg-violet-50 hover:text-violet-600'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                className="flex h-5 w-5 items-center justify-center rounded border border-gray-200 bg-white text-gray-400 hover:bg-violet-50 hover:text-violet-600 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="h-2.5 w-2.5" />
              </button>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(totalPages)}
                className="flex h-5 w-5 items-center justify-center rounded border border-gray-200 bg-white text-gray-400 hover:bg-violet-50 hover:text-violet-600 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronsRight className="h-2.5 w-2.5" />
              </button>

              {/* Page Size Selector */}
              <div className="relative ml-1">
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="appearance-none rounded border border-gray-200 bg-white pl-2 pr-6 py-0.5 text-[10px] font-semibold text-gray-600 hover:bg-gray-50 hover:text-violet-600 transition cursor-pointer outline-none h-6"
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
