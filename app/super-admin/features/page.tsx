'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import EduSelect from '@/components/ui/EduSelect';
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
  ChevronDown,
  CheckSquare,
  AlertCircle,
  Puzzle,
  ChevronLeft,
  Filter,
  MoreVertical,
  Eye,
  Sliders,
  Check,
  X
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
  'Institutes Management': { icon: Building2, bg: '#0f3b83', color: '#ffffff' },
  'Users Management': { icon: Users, bg: '#1e3a8a', color: '#ffffff' },
  'Subscriptions': { icon: CreditCard, bg: '#6d28d9', color: '#ffffff' },
  'Plans & Billing': { icon: Layers, bg: '#2563eb', color: '#ffffff' },
  'Transactions': { icon: Receipt, bg: '#0f3b83', color: '#ffffff' },
  'Reports & Analytics': { icon: BarChart3, bg: '#6d28d9', color: '#ffffff' },
  'Role & Permissions': { icon: ShieldAlert, bg: '#1e3a8a', color: '#ffffff' },
  'Email Notifications': { icon: Mail, bg: '#0f3b83', color: '#ffffff' },
  'Support Tickets': { icon: LifeBuoy, bg: '#2563eb', color: '#ffffff' },
  'Announcements': { icon: Megaphone, bg: '#6d28d9', color: '#ffffff' },
  'Online Courses': { icon: GraduationCap, bg: '#0284c7', color: '#ffffff' },
  'Live Classes': { icon: Video, bg: '#0d9488', color: '#ffffff' },
  'Mobile App Access': { icon: Smartphone, bg: '#d97706', color: '#ffffff' },
  'Advanced Analytics': { icon: TrendingUp, bg: '#e11d48', color: '#ffffff' }
};

// ─── Status Toggle Component ──────────────────────────────────────────────────
function StatusToggle({ enabled }: { enabled: boolean }) {
  const [active, setActive] = useState(enabled);
  return (
    <button
      type="button"
      onClick={() => setActive(!active)}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ${
        active ? 'bg-[#613AF5]' : 'bg-slate-300'
      }`}
      aria-label="Toggle feature status"
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
          active ? 'translate-x-4.5' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
}

// ─── Feature Detail Modal Component ───────────────────────────────────────────
function FeatureDetailModal({ feature, onClose }: { feature: any; onClose: () => void }) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!feature) return null;

  const theme = iconMap[feature.name] || { icon: Building2, bg: '#4F46E5', color: '#ffffff' };
  const FeatureIcon = theme.icon;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" onClick={onClose} />
      <div className="relative z-10 bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-in fade-in zoom-in-95 duration-150 text-left">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-xs"
              style={{ background: theme.bg, color: theme.color }}
            >
              <FeatureIcon className="h-4.5 w-4.5" />
            </span>
            <div>
              <h3 className="text-[15px] font-extrabold text-slate-800">{feature.name}</h3>
              <p className="text-[11px] text-slate-400 font-semibold">{feature.category}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 text-[13px] font-semibold">
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-400">Category</span>
            <span className="text-slate-800 font-bold">{feature.category}</span>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-400">Target Plan</span>
            <span className="text-slate-800 font-bold">{feature.plan}</span>
          </div>
          <div className="flex justify-between border-b border-slate-100 pb-2">
            <span className="text-slate-400">Status</span>
            <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${feature.enabled ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"}`}>
              {feature.enabled ? "Enabled" : "Disabled"}
            </span>
          </div>
          <div className="flex flex-col gap-1 border-b border-slate-100 pb-2">
            <span className="text-slate-400">Description</span>
            <span className="text-slate-800 font-normal">{feature.description}</span>
          </div>
        </div>

        <div className="flex justify-end pt-4 mt-4 border-t border-slate-100">
          <button
            onClick={onClose}
            className="h-9 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[12px] font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN FEATURES PAGE COMPONENT ─────────────────────────────────────────────
export default function FeaturesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [planFilter, setPlanFilter] = useState('all');

  const [tempCategoryFilter, setTempCategoryFilter] = useState('all');
  const [tempStatusFilter, setTempStatusFilter] = useState('all');
  const [tempPlanFilter, setTempPlanFilter] = useState('all');
  const [showFilterPanel, setShowFilterPanel] = useState(false);

  // Pagination state
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  // 3-dot Action Menu Portal State
  const [activeMenuName, setActiveMenuName] = useState<string | null>(null);
  const [menuCoords, setMenuCoords] = useState<{ top: number; left: number } | null>(null);
  const [mounted, setMounted] = useState(false);

  // Selected feature modal
  const [selectedFeature, setSelectedFeature] = useState<any | null>(null);

  useEffect(() => {
    setMounted(true);
    const handleScrollOrResize = () => {
      setActiveMenuName(null);
      setMenuCoords(null);
    };
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, []);

  const handleMenuToggle = (e: React.MouseEvent<HTMLButtonElement>, featureName: string) => {
    e.stopPropagation();
    if (activeMenuName === featureName) {
      setActiveMenuName(null);
      setMenuCoords(null);
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const popoverWidth = 144;
      const popoverHeight = 88;
      const left = Math.min(rect.right - popoverWidth, window.innerWidth - popoverWidth - 12);
      const top = rect.bottom + popoverHeight > window.innerHeight
        ? rect.top - popoverHeight - 4
        : rect.bottom + 4;
      setMenuCoords({ top, left });
      setActiveMenuName(featureName);
    }
  };

  // Filtered rows calculation
  const filteredFeatures = useMemo(() => {
    return featureRows.filter((row) => {
      // Search term
      if (searchTerm) {
        const matchesSearch = 
          row.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          row.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          row.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
          row.plan.toLowerCase().includes(searchTerm.toLowerCase());
        if (!matchesSearch) return false;
      }

      // Category filter
      if (categoryFilter !== 'all') {
        if (categoryFilter === 'core' && row.category !== 'Core Module') return false;
        if (categoryFilter === 'addon' && row.category !== 'Add-on') return false;
      }

      // Status filter
      if (statusFilter !== 'all') {
        if (statusFilter === 'enabled' && !row.enabled) return false;
        if (statusFilter === 'disabled' && row.enabled) return false;
      }

      // Plan filter
      if (planFilter !== 'all') {
        if (planFilter === 'allplans' && row.plan !== 'All Plans') return false;
        if (planFilter === 'premium' && row.plan !== 'Premium') return false;
      }

      return true;
    });
  }, [searchTerm, categoryFilter, statusFilter, planFilter]);

  // Reset page on filter change
  useEffect(() => {
    setPage(1);
  }, [searchTerm, categoryFilter, statusFilter, planFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredFeatures.length / itemsPerPage));
  const currentPage = Math.min(page, totalPages);
  const indexOfFirstItem = (currentPage - 1) * itemsPerPage;
  const visibleFeatures = filteredFeatures.slice(indexOfFirstItem, currentPage * itemsPerPage);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
      setActiveMenuName(null);
      setMenuCoords(null);
    }
  };

  const renderPaginationLinks = () => {
    const links: React.ReactNode[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        links.push(
          <button
            key={i}
            type="button"
            onClick={() => handlePageChange(i)}
            className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${
              currentPage === i ? "bg-violet-600 text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            {i}
          </button>
        );
      }
    } else {
      for (let i = 1; i <= 3; i++) {
        links.push(
          <button
            key={i}
            type="button"
            onClick={() => handlePageChange(i)}
            className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${
              currentPage === i ? "bg-violet-600 text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"
            }`}
          >
            {i}
          </button>
        );
      }
      if (currentPage > 3 && currentPage < totalPages) {
        links.push(<span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
        links.push(
          <button
            key={currentPage}
            type="button"
            onClick={() => handlePageChange(currentPage)}
            className="w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center bg-violet-600 text-white shadow-md shadow-violet-100 cursor-pointer"
          >
            {currentPage}
          </button>
        );
      } else {
        links.push(<span key="ell1" className="text-slate-400 text-[10px] font-bold px-0.5">...</span>);
      }
      links.push(
        <button
          key={totalPages}
          type="button"
          onClick={() => handlePageChange(totalPages)}
          className={`w-7 h-7 rounded-lg text-[11px] font-extrabold flex items-center justify-center cursor-pointer transition-colors ${
            currentPage === totalPages ? "bg-violet-600 text-white shadow-md shadow-violet-100" : "text-slate-500 hover:bg-slate-100"
          }`}
        >
          {totalPages}
        </button>
      );
    }
    return links;
  };

  const totalCount = featureRows.length;
  const enabledCount = featureRows.filter(f => f.enabled).length;
  const disabledCount = featureRows.filter(f => !f.enabled).length;
  const addonCount = featureRows.filter(f => f.category === 'Add-on').length;

  return (
    <div className="flex-grow flex flex-col bg-slate-50/40 relative font-sans min-h-screen">
      {/* Feature detail modal */}
      {selectedFeature && (
        <FeatureDetailModal
          feature={selectedFeature}
          onClose={() => setSelectedFeature(null)}
        />
      )}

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
              <span className="text-[10px] font-bold text-[#64748B]">Features</span>
            </nav>
            <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
              Features
            </h1>
            <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
              Enable or disable platform features and modules.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0 self-end md:self-center">
            <button
              type="button"
              onClick={() => window.alert("Feature request modal opened")}
              className="h-9 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer shadow-xs transition-colors"
            >
              <Lightbulb className="w-3.5 h-3.5 text-slate-500" />
              Feature Requests
            </button>
            <button
              type="button"
              onClick={() => window.alert("Changes saved successfully!")}
              className="h-9 px-4 bg-[#613AF5] hover:bg-[#4f2de8] text-white font-semibold rounded-xl text-[12px] shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center cursor-pointer gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              Save Changes
            </button>
          </div>
        </div>

        {/* ── 2. KPI Cards ───────────────────────────────────────────────── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 flex-shrink-0">
          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-violet-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100/60 flex-shrink-0">
              <Layers className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{totalCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Total Features</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-emerald-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100/60 flex-shrink-0">
              <CheckSquare className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{enabledCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Enabled Features</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-rose-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100/60 flex-shrink-0">
              <AlertCircle className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{disabledCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Disabled Features</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200/60 rounded-2xl py-3 px-3.5 flex items-center gap-3 shadow-sm transition-all duration-200 hover:border-blue-300 hover:shadow-md">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100/60 flex-shrink-0">
              <Puzzle className="w-4.5 h-4.5" />
            </div>
            <div>
              <span className="text-[22px] font-bold text-slate-800 block leading-tight">{addonCount}</span>
              <span className="text-[12px] font-semibold text-slate-500 block">Add-on Features</span>
            </div>
          </div>
        </div>

        {/* ── 3. Search & Filter Bar ─────────────────────────────────────── */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shadow-sm flex-shrink-0 relative">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Search features..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-9 bg-white border border-slate-200 rounded-lg pl-10 pr-3 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors"
            />
          </div>

          <div className="flex items-center gap-3 justify-between sm:justify-end">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (!showFilterPanel) {
                    setTempCategoryFilter(categoryFilter);
                    setTempStatusFilter(statusFilter);
                    setTempPlanFilter(planFilter);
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
                    Filter Features
                  </h4>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Category
                    </label>
                    <EduSelect
                      value={tempCategoryFilter}
                      onChange={(val) => setTempCategoryFilter(val)}
                      placeholder="All Categories"
                      options={[
                        { value: "all", label: "All Categories" },
                        { value: "core", label: "Core Module" },
                        { value: "addon", label: "Add-on" },
                      ]}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Status
                    </label>
                    <EduSelect
                      value={tempStatusFilter}
                      onChange={(val) => setTempStatusFilter(val)}
                      placeholder="All Statuses"
                      options={[
                        { value: "all", label: "All Statuses" },
                        { value: "enabled", label: "Enabled" },
                        { value: "disabled", label: "Disabled" },
                      ]}
                      className="w-full"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Plan
                    </label>
                    <EduSelect
                      value={tempPlanFilter}
                      onChange={(val) => setTempPlanFilter(val)}
                      placeholder="All Plans"
                      options={[
                        { value: "all", label: "All Plans" },
                        { value: "allplans", label: "All Plans Only" },
                        { value: "premium", label: "Premium Only" },
                      ]}
                      className="w-full"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setTempCategoryFilter("all");
                        setTempStatusFilter("all");
                        setTempPlanFilter("all");
                        setCategoryFilter("all");
                        setStatusFilter("all");
                        setPlanFilter("all");
                        setShowFilterPanel(false);
                      }}
                      className="px-3 py-2 text-slate-500 hover:text-rose-600 font-semibold text-[12px] hover:underline cursor-pointer"
                    >
                      Clear Filters
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCategoryFilter(tempCategoryFilter);
                        setStatusFilter(tempStatusFilter);
                        setPlanFilter(tempPlanFilter);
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
              {filteredFeatures.length} Features
            </div>
          </div>
        </div>

        {/* ── 4. Features Table Card ─────────────────────────────────────── */}
        <div className="bg-white border border-slate-200/80 rounded-2xl flex flex-col shadow-sm overflow-hidden">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase text-[11px] font-semibold tracking-wide bg-[#F8FAFC]">
                  <th className="py-2.5 px-4 rounded-tl-2xl min-w-[200px]">Feature</th>
                  <th className="py-2.5 px-4 min-w-[130px]">Category</th>
                  <th className="py-2.5 px-4 min-w-[100px]">Status</th>
                  <th className="py-2.5 px-4 min-w-[110px]">Plan</th>
                  <th className="py-2.5 px-4 min-w-[260px]">Description</th>
                  <th className="py-2.5 px-4 text-center min-w-[70px] rounded-tr-2xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleFeatures.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400 font-semibold text-[13px]">
                      No features match your search.
                    </td>
                  </tr>
                ) : (
                  visibleFeatures.map((row) => {
                    const theme = iconMap[row.name] || { icon: Building2, bg: "#4F46E5", color: "#ffffff" };
                    const FeatureIcon = theme.icon;

                    return (
                      <tr key={row.name} className="hover:bg-[#F8FAFC] transition-colors duration-150 text-[12px]">
                        {/* Feature Name & Icon */}
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg shadow-xs"
                              style={{ background: theme.bg, color: theme.color }}
                            >
                              <FeatureIcon className="h-3.5 w-3.5" />
                            </span>
                            <strong className="text-slate-800 text-[12px] leading-tight truncate">
                              {row.name}
                            </strong>
                          </div>
                        </td>

                        {/* Category Badge */}
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                              row.category === 'Core Module'
                                ? 'bg-violet-50 text-violet-700 border-violet-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            {row.category}
                          </span>
                        </td>

                        {/* Status Toggle Switch */}
                        <td className="py-3 px-4">
                          <StatusToggle enabled={row.enabled} />
                        </td>

                        {/* Plan Badge */}
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                              row.plan === 'All Plans'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-blue-50 text-blue-700 border-blue-200'
                            }`}
                          >
                            {row.plan}
                          </span>
                        </td>

                        {/* Description */}
                        <td className="py-3 px-4 text-slate-500 font-medium">
                          <span className="truncate block max-w-[360px]">
                            {row.description}
                          </span>
                        </td>

                        {/* Actions — 3-dot dropdown menu trigger */}
                        <td className="py-3 px-4 text-center">
                          <button
                            type="button"
                            aria-label={`Actions for ${row.name}`}
                            onClick={(e) => handleMenuToggle(e, row.name)}
                            className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* ── 5. Pagination Footer ────────────────────────────────────────── */}
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-slate-100 bg-[#F8FAFC] rounded-b-2xl flex-shrink-0 flex-wrap gap-2">
            <span className="text-[12px] font-semibold text-slate-500">
              Showing {filteredFeatures.length === 0 ? 0 : indexOfFirstItem + 1} to{" "}
              {Math.min(currentPage * itemsPerPage, filteredFeatures.length)} of {filteredFeatures.length} features
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="p-1.5 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
              >
                <ChevronLeft className="w-4 h-4 text-slate-600" />
              </button>
              <div className="flex items-center gap-1">{renderPaginationLinks()}</div>
              <button
                type="button"
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages || totalPages === 0}
                className="p-1.5 border border-slate-200 bg-white rounded-xl hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors shadow-xs"
              >
                <ChevronRight className="w-4 h-4 text-slate-600" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── 3-dot action menu portal ────────────────────────────────────────── */}
      {mounted && activeMenuName && menuCoords && createPortal(
        <div
          style={{ position: "fixed", top: menuCoords.top, left: menuCoords.left, zIndex: 9999 }}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <div className="w-36 bg-white border border-slate-200 rounded-xl shadow-lg py-1 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-100 text-left">
            <button
              type="button"
              onClick={() => {
                const feat = featureRows.find(f => f.name === activeMenuName);
                setSelectedFeature(feat);
                setActiveMenuName(null);
                setMenuCoords(null);
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[12px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              View / Details
            </button>
            <button
              type="button"
              onClick={() => {
                window.alert(`Managing feature: ${activeMenuName}`);
                setActiveMenuName(null);
                setMenuCoords(null);
              }}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[12px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Sliders className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              Open / Manage
            </button>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
