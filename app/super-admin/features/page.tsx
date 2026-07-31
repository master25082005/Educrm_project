'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  ChevronRight,
  Info,
  Building2,
  Users,
  CreditCard,
  Layers,
  Receipt,
  BarChart3,
  ShieldAlert,
  Mail,
  LifeBuoy,
  Megaphone,
  GraduationCap,
  Video,
  Smartphone,
  TrendingUp,
  LayoutGrid,
  Lightbulb,
  Save,
  RotateCcw,
  ChevronDown,
  CheckSquare,
  AlertCircle,
  Puzzle,
  ChevronsLeft,
  ChevronLeft,
  ChevronRight as ChevronRightIcon,
  ChevronsRight
} from 'lucide-react';

const featureRows = [
  { name: 'Institutes Management', category: 'Core Module', enabled: true, plan: 'All Plans', description: 'Manage institutes, branches and related information.' },
  { name: 'Users Management', category: 'Core Module', enabled: true, plan: 'All Plans', description: 'Manage platform users and their access.' },
  { name: 'Subscriptions', category: 'Core Module', enabled: true, plan: 'All Plans', description: 'Create and manage subscriptions and plans.' },
  { name: 'Plans & Billing', category: 'Core Module', enabled: true, plan: 'All Plans', description: 'Manage plans, pricing and billing settings.' },
  { name: 'Transactions', category: 'Core Module', enabled: true, plan: 'All Plans', description: 'Track and manage all financial transactions.' },
  { name: 'Reports & Analytics', category: 'Core Module', enabled: true, plan: 'All Plans', description: 'Generate reports and analyze platform data.' },
  { name: 'Role & Permissions', category: 'Core Module', enabled: true, plan: 'All Plans', description: 'Manage roles and permissions for users.' },
  { name: 'Email Notifications', category: 'Core Module', enabled: true, plan: 'All Plans', description: 'Send automated emails and notifications.' },
  { name: 'Support Tickets', category: 'Core Module', enabled: true, plan: 'All Plans', description: 'Manage support tickets and customer queries.' },
  { name: 'Announcements', category: 'Core Module', enabled: true, plan: 'All Plans', description: 'Create and manage announcements.' },
  { name: 'Online Courses', category: 'Add-on', enabled: true, plan: 'Premium', description: 'Create and manage online courses.' },
  { name: 'Live Classes', category: 'Add-on', enabled: false, plan: 'Premium', description: 'Conduct and manage live classes.' },
  { name: 'Mobile App Access', category: 'Add-on', enabled: false, plan: 'Premium', description: 'Allow access via mobile applications.' },
  { name: 'Advanced Analytics', category: 'Add-on', enabled: false, plan: 'Premium', description: 'Advanced analytics and insights.' }
];

const iconMap: Record<string, { icon: any; bg: string; color: string }> = {
  'Institutes Management': { icon: Building2, bg: 'bg-indigo-50', color: 'text-indigo-600' },
  'Users Management': { icon: Users, bg: 'bg-blue-50', color: 'text-blue-600' },
  'Subscriptions': { icon: CreditCard, bg: 'bg-violet-50', color: 'text-violet-600' },
  'Plans & Billing': { icon: Layers, bg: 'bg-purple-50', color: 'text-purple-600' },
  'Transactions': { icon: Receipt, bg: 'bg-indigo-50', color: 'text-indigo-600' },
  'Reports & Analytics': { icon: BarChart3, bg: 'bg-violet-50', color: 'text-violet-600' },
  'Role & Permissions': { icon: ShieldAlert, bg: 'bg-blue-50', color: 'text-blue-600' },
  'Email Notifications': { icon: Mail, bg: 'bg-indigo-50', color: 'text-indigo-600' },
  'Support Tickets': { icon: LifeBuoy, bg: 'bg-purple-50', color: 'text-purple-600' },
  'Announcements': { icon: Megaphone, bg: 'bg-violet-50', color: 'text-violet-600' },
  'Online Courses': { icon: GraduationCap, bg: 'bg-cyan-50', color: 'text-cyan-600' },
  'Live Classes': { icon: Video, bg: 'bg-emerald-50', color: 'text-emerald-600' },
  'Mobile App Access': { icon: Smartphone, bg: 'bg-amber-50', color: 'text-amber-600' },
  'Advanced Analytics': { icon: TrendingUp, bg: 'bg-rose-50', color: 'text-rose-600' }
};

export default function FeaturesPage() {
  const [activeTab, setActiveTab] = useState('all'); // all, core, addons, soon
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [planFilter, setPlanFilter] = useState('all');

  const handleReset = () => {
    setSearchTerm('');
    setCategoryFilter('all');
    setStatusFilter('all');
    setPlanFilter('all');
  };

  const tabs = [
    { key: 'all', label: 'All Features' },
    { key: 'core', label: 'Core Modules' },
    { key: 'addons', label: 'Add-ons' },
    { key: 'soon', label: 'Coming Soon' }
  ];

  // Helper toggle component inside row context
  function StatusToggle({ id, enabled }: { id: string; enabled: boolean }) {
    const [active, setActive] = useState(enabled);
    return (
      <label
        onClick={() => setActive(!active)}
        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ${
          active ? 'bg-violet-600' : 'bg-slate-300'
        }`}
      >
        <input type="checkbox" checked={active} onChange={() => {}} className="sr-only" />
        <span
          className={`absolute left-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
            active ? 'translate-x-4.5' : 'translate-x-0'
          }`}
        />
      </label>
    );
  }

  // Filtered rows calculation
  const filteredFeatures = useMemo(() => {
    return featureRows.filter((row) => {
      // Search term
      const matchesSearch = 
        row.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.description.toLowerCase().includes(searchTerm.toLowerCase());

      // Category filter dropdown
      const matchesCategoryDropdown = 
        categoryFilter === 'all' || 
        (categoryFilter === 'core' && row.category === 'Core Module') ||
        (categoryFilter === 'addon' && row.category === 'Add-on');

      // Status filter dropdown
      const matchesStatusDropdown = 
        statusFilter === 'all' || 
        (statusFilter === 'enabled' && row.enabled) ||
        (statusFilter === 'disabled' && !row.enabled);

      // Plan filter dropdown
      const matchesPlanDropdown = 
        planFilter === 'all' || 
        (planFilter === 'allplans' && row.plan === 'All Plans') ||
        (planFilter === 'premium' && row.plan === 'Premium');

      // Tabs filter
      let matchesTab = true;
      if (activeTab === 'core') {
        matchesTab = row.category === 'Core Module';
      } else if (activeTab === 'addons') {
        matchesTab = row.category === 'Add-on';
      } else if (activeTab === 'soon') {
        matchesTab = false; // Mocked Coming Soon tab has no matching features
      }

      return matchesSearch && matchesCategoryDropdown && matchesStatusDropdown && matchesPlanDropdown && matchesTab;
    });
  }, [searchTerm, categoryFilter, statusFilter, planFilter, activeTab]);

  return (
    <div className="h-screen w-full bg-gray-50 flex flex-col overflow-hidden text-gray-700">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-5 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 border border-violet-100 shrink-0">
            <LayoutGrid className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h1 className="text-[18px] font-bold text-gray-900 leading-tight">Features</h1>
            <p className="text-xs text-gray-500 leading-none mt-1">Enable or disable platform features and modules.</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            className="inline-flex items-center justify-center gap-1.5 h-9 rounded-lg border border-gray-200 bg-white px-4 text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:text-gray-900 transition shadow-xs cursor-pointer"
          >
            <Lightbulb className="h-4 w-4 text-gray-500" />
            Feature Requests
          </button>
          <button
            type="button"
            className="inline-flex items-center justify-center gap-1.5 h-9 rounded-lg bg-violet-600 px-4 text-xs font-semibold text-white hover:bg-violet-700 transition shadow-xs cursor-pointer"
          >
            <Save className="h-4 w-4 text-white" />
            Save Changes
          </button>
        </div>
      </div>


      {/* Metrics Cards */}
      <div className="px-5 pt-3 shrink-0">
        <section className="grid gap-4 grid-cols-4">
          {/* Card 1: Total Features */}
          <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white p-3 shadow-sm hover:border-violet-300 hover:shadow-[0_10px_20px_-5px_rgba(124,58,237,0.2)] transition-all duration-200 ease-in-out h-[82px]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-violet-50 text-violet-600 border-violet-100">
              <Layers className="h-4.5 w-4.5" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block leading-none">Total Features</p>
              <p className="text-base font-bold text-slate-800 leading-tight block mt-1">28</p>
              <p className="text-[10px] font-medium text-slate-400 leading-none mt-1 block truncate">All available features</p>
            </div>
          </div>

          {/* Card 2: Enabled Features */}
          <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white p-3 shadow-sm hover:border-emerald-300 hover:shadow-[0_10px_20px_-5px_rgba(16,185,129,0.2)] transition-all duration-200 ease-in-out h-[82px]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-emerald-50 text-emerald-600 border-emerald-100">
              <CheckSquare className="h-4.5 w-4.5" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block leading-none">Enabled Features</p>
              <p className="text-base font-bold text-slate-800 leading-tight block mt-1">22</p>
              <p className="text-[10px] font-medium text-slate-400 leading-none mt-1 block truncate">78.6% of total</p>
            </div>
          </div>

          {/* Card 3: Disabled Features */}
          <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white p-3 shadow-sm hover:border-amber-300 hover:shadow-[0_10px_20px_-5px_rgba(245,158,11,0.2)] transition-all duration-200 ease-in-out h-[82px]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-amber-50 text-amber-600 border-amber-100">
              <AlertCircle className="h-4.5 w-4.5" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block leading-none">Disabled Features</p>
              <p className="text-base font-bold text-slate-800 leading-tight block mt-1">6</p>
              <p className="text-[10px] font-medium text-slate-400 leading-none mt-1 block truncate">21.4% of total</p>
            </div>
          </div>

          {/* Card 4: Add-on Features */}
          <div className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white p-3 shadow-sm hover:border-sky-300 hover:shadow-[0_10px_20px_-5px_rgba(3,105,161,0.2)] transition-all duration-200 ease-in-out h-[82px]">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border bg-sky-50 text-sky-600 border-sky-100">
              <Puzzle className="h-4.5 w-4.5" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1 text-left">
              <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block leading-none">Add-on Features</p>
              <p className="text-base font-bold text-slate-800 leading-tight block mt-1">8</p>
              <p className="text-[10px] font-medium text-slate-400 leading-none mt-1 block truncate">Premium features</p>
            </div>
          </div>
        </section>
      </div>

      {/* Filters bar */}
      <div className="px-5 pt-3 shrink-0">
        <section className="rounded-lg border border-gray-200 bg-white p-2 shadow-xs flex items-center justify-between gap-2 flex-wrap h-12">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search features..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded bg-white py-1.5 pl-8 pr-3 text-[11px] text-gray-700 placeholder-gray-400 border border-gray-200 outline-none transition focus:border-violet-400 h-8"
            />
          </div>
        </section>
      </div>

      {/* Table Container */}
      <div className="flex-1 px-5 py-2 overflow-hidden flex flex-col">
        <div className="flex-1 border border-gray-200 rounded-lg bg-white overflow-hidden flex flex-col shadow-xs">
          <div className="max-h-[520px] overflow-y-auto overflow-x-hidden">
            <table className="w-full text-[11px] text-gray-600 border-collapse">
              <thead className="sticky top-0 bg-white z-10 border-b border-gray-200">
                <tr className="text-gray-400 font-bold uppercase tracking-wider text-[9px] h-9">
                  <th style={{ width: '22%' }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200">Feature</th>
                  <th style={{ width: '13%' }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200">Category</th>
                  <th style={{ width: '10%' }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200">Status</th>
                  <th style={{ width: '12%' }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200">Plan</th>
                  <th style={{ width: '36%' }} className="py-2.5 px-3 text-left font-bold border-b border-gray-200">Description</th>
                  <th style={{ width: '7%' }} className="py-2.5 px-3 text-center font-bold border-b border-gray-200">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredFeatures.map((row, index) => {
                  const theme = iconMap[row.name] || { icon: Building2, bg: 'bg-indigo-50', color: 'text-indigo-600' };
                  const FeatureIcon = theme.icon;
                  return (
                    <tr key={row.name} className={`${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'} hover:bg-slate-50 transition-colors h-12`}>
                      {/* Feature Name & Icon */}
                      <td className="py-2 px-3 border-b border-gray-100">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-transparent ${theme.bg} ${theme.color}`}>
                            <FeatureIcon className="h-4 w-4" />
                          </span>
                          <span className="text-[11px] font-bold text-gray-900 truncate">{row.name}</span>
                        </div>
                      </td>

                      {/* Category Badge */}
                      <td className="py-2 px-3 border-b border-gray-100">
                        <span className={`inline-block rounded px-2 py-0.5 text-[9px] font-bold leading-none ${
                          row.category === 'Core Module' 
                            ? 'bg-purple-50 text-purple-700 border border-purple-150' 
                            : 'bg-orange-50 text-orange-700 border border-orange-150'
                        }`}>
                          {row.category}
                        </span>
                      </td>

                      {/* Status Switch */}
                      <td className="py-2 px-3 border-b border-gray-100">
                        <StatusToggle id={row.name} enabled={row.enabled} />
                      </td>

                      {/* Plan Badge */}
                      <td className="py-2 px-3 border-b border-gray-100">
                        <span className={`inline-block rounded px-2 py-0.5 text-[9px] font-bold leading-none ${
                          row.plan === 'All Plans'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-150'
                            : 'bg-orange-50 text-orange-700 border border-orange-150'
                        }`}>
                          {row.plan}
                        </span>
                      </td>

                      {/* Description */}
                      <td className="py-2 px-3 border-b border-gray-100">
                        <span className="text-[10.5px] text-gray-400 font-medium leading-normal block truncate max-w-[360px]">
                          {row.description}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-2 px-3 border-b border-gray-100 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button className="h-6 w-6 inline-flex items-center justify-center rounded border border-gray-200 bg-white text-gray-450 hover:border-violet-300 hover:text-violet-600 hover:bg-violet-50 transition cursor-pointer">
                            <Info className="h-3.5 w-3.5" />
                          </button>
                          <button className="h-6 w-6 inline-flex items-center justify-center rounded border border-gray-200 bg-white text-gray-450 hover:border-violet-300 hover:text-violet-600 hover:bg-violet-50 transition cursor-pointer">
                            <ChevronRightIcon className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="bg-white border-t border-gray-200 px-4 py-2 flex items-center justify-between shrink-0 h-11">
            <div className="text-[11px] text-gray-400 font-medium">
              Showing 1 to {filteredFeatures.length} of 28 features
            </div>

            <div className="flex items-center gap-1.5">
              <button
                disabled
                className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 bg-white text-gray-300 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-bold"
              >
                «
              </button>
              <button
                disabled
                className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 bg-white text-gray-300 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed text-[11px] font-bold"
              >
                ‹
              </button>

              <button className="flex h-6 w-6 items-center justify-center rounded text-[11px] font-bold bg-violet-600 text-white shadow-xs">
                1
              </button>
              <button className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 bg-white text-gray-500 hover:bg-violet-50 hover:text-violet-600 transition cursor-pointer text-[11px] font-bold">
                2
              </button>
              <button className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 bg-white text-gray-500 hover:bg-violet-50 hover:text-violet-600 transition cursor-pointer text-[11px] font-bold">
                3
              </button>

              <span>...</span>

              <button className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 bg-white text-gray-550 hover:bg-violet-50 hover:text-violet-600 transition cursor-pointer text-[11px] font-bold">
                ›
              </button>
              <button className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 bg-white text-gray-550 hover:bg-violet-50 hover:text-violet-600 transition cursor-pointer text-[11px] font-bold">
                »
              </button>

              {/* Page Size Selector */}
              <div className="relative ml-1">
                <select
                  value={10}
                  onChange={() => {}}
                  className="appearance-none rounded border border-gray-200 bg-white pl-2 pr-6 py-0.5 text-[10px] font-semibold text-gray-600 hover:bg-gray-50 hover:text-violet-600 transition cursor-pointer outline-none h-6"
                >
                  <option value={10}>10 / page</option>
                  <option value={20}>20 / page</option>
                  <option value={50}>50 / page</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
