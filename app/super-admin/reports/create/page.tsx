'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, X, Plus, Eye } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

interface FormState {
  reportName: string;
  description: string;
  category: string;
  reportType: string;
  selectedModules: string[];
  selectedFields: Array<{ id: string; label: string }>;
  searchFields: string;
  aggregation: string;
  filters: Array<{ id: string; field: string; operator: string; value: string }>;
  layout: 'table' | 'summary' | 'pivot' | 'chart';
  exportFormat: string;
  scheduleReport: boolean;
  scheduleFrequency: string;
}

const AVAILABLE_MODULES = [
  { id: 'students', label: 'Students' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'subscriptions', label: 'Subscriptions' },
  { id: 'invoices', label: 'Invoices' },
  { id: 'users', label: 'Users' },
];

const DEFAULT_FIELDS = [
  { id: 'transactionId', label: 'Transaction ID' },
  { id: 'instituteName', label: 'Institute Name' },
  { id: 'transactionType', label: 'Transaction Type' },
  { id: 'amount', label: 'Amount (MRR)' },
  { id: 'paymentMethod', label: 'Payment Method' },
  { id: 'status', label: 'Status' },
  { id: 'dateTime', label: 'Date & Time' },
];

export default function CreateCustomReportPage() {
  const router = useRouter();
  const [formState, setFormState] = useState<FormState>({
    reportName: '',
    description: '',
    category: '',
    reportType: '',
    selectedModules: [],
    selectedFields: DEFAULT_FIELDS.slice(0, 8),
    searchFields: '',
    aggregation: 'None',
    filters: [],
    layout: 'table',
    exportFormat: '',
    scheduleReport: false,
    scheduleFrequency: 'weekly',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormState((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleModuleToggle = (moduleId: string) => {
    setFormState((prev) => ({
      ...prev,
      selectedModules: prev.selectedModules.includes(moduleId)
        ? prev.selectedModules.filter((m) => m !== moduleId)
        : [...prev.selectedModules, moduleId],
    }));
  };

  const handleFieldToggle = (field: { id: string; label: string }) => {
    setFormState((prev) => ({
      ...prev,
      selectedFields: prev.selectedFields.find((f) => f.id === field.id)
        ? prev.selectedFields.filter((f) => f.id !== field.id)
        : [...prev.selectedFields, field],
    }));
  };

  const removeField = (fieldId: string) => {
    setFormState((prev) => ({
      ...prev,
      selectedFields: prev.selectedFields.filter((f) => f.id !== fieldId),
    }));
  };

  const handleAddFilter = () => {
    setFormState((prev) => ({
      ...prev,
      filters: [
        ...prev.filters,
        { id: String(Date.now()), field: '', operator: 'equals', value: '' },
      ],
    }));
  };

  const removeFilter = (filterId: string) => {
    setFormState((prev) => ({
      ...prev,
      filters: prev.filters.filter((f) => f.id !== filterId),
    }));
  };

  const clearAllFilters = () => {
    setFormState((prev) => ({
      ...prev,
      filters: [],
    }));
  };

  const handleCancel = () => {
    router.push('/super-admin/reports');
  };

  const [saving, setSaving] = useState(false);

  const handleSaveAndGenerate = async () => {
    if (!formState.reportName.trim()) {
      alert('Please enter a Report Name.');
      return;
    }
    setSaving(true);
    try {
      await supabase.from('saved_reports').insert([
        {
          name: formState.reportName.trim(),
          description: formState.description.trim(),
          category: formState.category || 'Financial',
          report_type: formState.reportType || 'Summary',
          selected_modules: formState.selectedModules,
          selected_fields: formState.selectedFields,
          aggregation: formState.aggregation,
          filters: formState.filters,
          layout: formState.layout,
          export_format: formState.exportFormat,
          schedule_report: formState.scheduleReport,
          schedule_frequency: formState.scheduleFrequency,
          created_by: 'Super Admin',
          created_at: new Date().toISOString()
        }
      ]);
      try {
        await supabase.from('system_logs').insert([{
          timestamp: new Date().toISOString(),
          user_name: "Super Admin",
          user_email: "admin@educrm.ai",
          module: "Reports",
          action: "Generated",
          action_status: "success",
          details: `Generated custom report: ${formState.reportName.trim()}`,
          ip_address: "127.0.0.1",
          log_level: "Info"
        }]);
      } catch (logErr) {
        console.warn("Could not write to system_logs:", logErr);
      }
    } catch (err) {
      console.warn('Error saving report to Supabase:', err);
    } finally {
      setSaving(false);
      router.push('/super-admin/reports');
    }
  };

  return (
    <div className="flex-1 min-h-screen overflow-auto bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-4">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-gray-600 mb-4">
          <button onClick={handleCancel} className="flex items-center justify-center h-8 w-8 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 text-gray-600">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <Link href="/super-admin/reports" className="hover:text-gray-900">Reports</Link>
          <span>›</span>
          <span className="text-gray-900 font-medium">Create Custom Report</span>
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Create Custom Report</h1>
            <p className="text-sm text-gray-600 mt-0.5">Build a custom report by selecting data, filters, and layout.</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleCancel}
              className="px-3 py-2 h-9 text-xs font-semibold border border-gray-200 rounded-lg bg-white hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveAndGenerate}
              disabled={saving}
              className="px-3 py-2 h-9 text-xs font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save & Generate'}
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4">
          {/* Form */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            {/* Section 1: Report Information */}
            <div className="px-5 py-4 border-b border-gray-100">
              <div className="flex gap-3 mb-3">
                <div className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold">1</div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Report Information</h3>
                  <p className="text-xs text-gray-600">Provide basic details about your custom report.</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Report Name *</label>
                  <input
                    type="text"
                    name="reportName"
                    value={formState.reportName}
                    onChange={handleInputChange}
                    placeholder="Enter report name"
                    className="w-full h-8 px-2 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Description (Optional)</label>
                  <input
                    type="text"
                    name="description"
                    value={formState.description}
                    onChange={handleInputChange}
                    placeholder="Enter report description"
                    className="w-full h-8 px-2 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Category</label>
                  <select
                    name="category"
                    value={formState.category}
                    onChange={handleInputChange}
                    className="w-full h-8 px-2 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="">Select category</option>
                    <option value="financial">Financial</option>
                    <option value="operational">Operational</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Report Type</label>
                  <select
                    name="reportType"
                    value={formState.reportType}
                    onChange={handleInputChange}
                    className="w-full h-8 px-2 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="">Select report type</option>
                    <option value="summary">Summary</option>
                    <option value="detailed">Detailed</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 2: Select Data & Metrics */}
            <div className="px-5 py-4 border-b border-gray-100">
              <div className="flex gap-3 mb-3">
                <div className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold">2</div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Select Data & Metrics</h3>
                  <p className="text-xs text-gray-600">Choose the modules and fields you want to include in this report.</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {/* Modules */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2">Select Module(s) *</label>
                  <div className="space-y-1 text-xs">
                    {AVAILABLE_MODULES.map((m) => (
                      <label key={m.id} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formState.selectedModules.includes(m.id)}
                          onChange={() => handleModuleToggle(m.id)}
                          className="w-4 h-4"
                        />
                        <span className="text-gray-700">{m.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Fields */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2">Select Fields</label>
                  <input
                    type="text"
                    value={formState.searchFields}
                    onChange={(e) => setFormState((prev) => ({ ...prev, searchFields: e.target.value }))}
                    placeholder="Search fields..."
                    className="w-full h-8 px-2 text-xs border border-gray-300 rounded-md mb-2 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <div className="space-y-1 text-xs max-h-32">
                    {DEFAULT_FIELDS.map((field) => (
                      <label key={field.id} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formState.selectedFields.some((f) => f.id === field.id)}
                          onChange={() => handleFieldToggle(field)}
                          className="w-4 h-4"
                        />
                        <span className="text-gray-700">{field.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Selected Fields & Aggregation */}
                <div>
                  <div className="mb-3">
                    <label className="block text-xs font-semibold text-gray-700 mb-2">
                      Selected Fields <span className="text-gray-500">({formState.selectedFields.length} fields)</span>
                    </label>
                    <div className="space-y-1 text-xs max-h-28 overflow-hidden">
                      {formState.selectedFields.map((field) => (
                        <div key={field.id} className="flex items-center justify-between gap-2 bg-gray-50 px-2 py-1 rounded border border-gray-200">
                          <span className="text-gray-700">{field.label}</span>
                          <button
                            onClick={() => removeField(field.id)}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 mb-2">Aggregation</label>
                    <select
                      name="aggregation"
                      value={formState.aggregation}
                      onChange={handleInputChange}
                      className="w-full h-8 px-2 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      <option value="None">None</option>
                      <option value="Sum">Sum</option>
                      <option value="Avg">Average</option>
                      <option value="Count">Count</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 3: Filters */}
            <div className="px-5 py-4 border-b border-gray-100">
              <div className="flex gap-3 mb-3">
                <div className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold">3</div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Filters</h3>
                  <p className="text-xs text-gray-600">Add filters to narrow down the data in your report.</p>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2 items-end">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Data & Time</label>
                  <select className="w-full h-8 px-2 text-xs border border-gray-300 rounded-md">
                    <option>Data & Time</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">Custom Range</label>
                  <select className="w-full h-8 px-2 text-xs border border-gray-300 rounded-md">
                    <option>Custom range</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">From Date</label>
                  <input type="date" defaultValue="2026-05-16" className="w-full h-8 px-2 text-xs border border-gray-300 rounded-md" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">To Date</label>
                  <input type="date" defaultValue="2026-05-22" className="w-full h-8 px-2 text-xs border border-gray-300 rounded-md" />
                </div>
              </div>
            </div>

            {/* Section 4: Report Layout & Output */}
            <div className="px-5 py-4">
              <div className="flex gap-3 mb-3">
                <div className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold">4</div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Report Layout & Output</h3>
                  <p className="text-xs text-gray-600">Choose how you want the report to be displayed and exported.</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Layout */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2">Layout</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'table', icon: '📊', label: 'Table' },
                      { id: 'summary', icon: '📋', label: 'Summary' },
                      { id: 'pivot', icon: '📈', label: 'Pivot Table' },
                      { id: 'chart', icon: '📉', label: 'Chart' },
                    ].map((layout) => (
                      <button
                        key={layout.id}
                        onClick={() => setFormState((prev) => ({ ...prev, layout: layout.id as any }))}
                        className={`flex flex-col items-center justify-center gap-1 p-2 rounded-lg border-2 text-xs font-semibold transition ${
                          formState.layout === layout.id
                            ? 'border-indigo-600 bg-indigo-50'
                            : 'border-gray-200 bg-white hover:border-gray-300'
                        }`}
                      >
                        <span className="text-lg">{layout.icon}</span>
                        <span className="text-[11px]">{layout.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Export & Schedule */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-2">Export Format</label>
                  <select
                    name="exportFormat"
                    value={formState.exportFormat}
                    onChange={handleInputChange}
                    className="w-full h-8 px-2 text-xs border border-gray-300 rounded-md mb-3 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="">Select export format</option>
                    <option value="pdf">PDF</option>
                    <option value="excel">Excel</option>
                    <option value="csv">CSV</option>
                  </select>

                  <div className="flex items-center justify-between p-2 rounded-lg border border-gray-200 bg-gray-50">
                    <div>
                      <p className="text-xs font-semibold text-gray-700">Schedule Report</p>
                      <p className="text-xs text-gray-500">Set a schedule to run automatically</p>
                    </div>
                    <button
                      onClick={() => setFormState((prev) => ({ ...prev, scheduleReport: !prev.scheduleReport }))}
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition ${
                        formState.scheduleReport ? 'bg-indigo-600' : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                          formState.scheduleReport ? 'translate-x-4' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar: Report Preview */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm px-4 py-4 h-fit">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-gray-900">Report Preview</h3>
              <button className="flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700">
                <Eye className="h-3 w-3" />
                Preview Data
              </button>
            </div>

            <div className="flex items-center justify-center p-6 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 min-h-40">
              <div className="text-center">
                <p className="text-xs font-semibold text-gray-600">Your report will appear here</p>
                <p className="text-xs text-gray-500 mt-1">Add fields and filters to see a preview of your report data.</p>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-xs">
              <div>
                <p className="font-semibold text-gray-600">Report Size</p>
                <p className="font-bold text-gray-900">~2.5 MB</p>
              </div>
              <div>
                <p className="font-semibold text-gray-600">Estimated Time to Generate</p>
                <p className="font-bold text-gray-900">~5-10 seconds</p>
              </div>
              <div>
                <p className="font-semibold text-gray-600">Total Records</p>
                <p className="font-bold text-gray-900">~12,543 records</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
