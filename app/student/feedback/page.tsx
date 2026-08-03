"use client";

import React, { useState, useMemo, useRef, useEffect } from 'react';
import Link from 'next/link';
import { supabase, STUDENT_ID } from '@/lib/supabase';
import { Loader2 } from 'lucide-react';
import {
  MessageSquare,
  Plus,
  Search,
  ChevronDown,
  MoreVertical,
  BookOpen,
  User,
  Headphones,
  Layout,
  Lightbulb,
  Star,
  Clock,
  CheckCircle2,
  X,
  Home,
  ChevronRight,
  UserCheck,
  ArrowLeft,
  Upload,
  Trash2
} from 'lucide-react';

interface FeedbackItem {
  id: number | string;
  title: string;
  description: string;
  category: 'Course Content' | 'Instructor' | 'Support' | 'Platform' | 'Suggestion';
  status: 'Under Review' | 'Resolved';
  date: string;
  time: string;
  rating?: number;
  relatedTo?: string;
  specificItem?: string;
  feedbackType?: string;
  responseRequired?: string;
}

const LOCAL_STORAGE_KEY = 'educrm_student_feedback_v2';

const DEFAULT_FEEDBACKS: FeedbackItem[] = [
  {
    id: 'fb-seed-1',
    title: 'Course Content Feedback - Full Stack React Project Examples',
    description: 'Would love to have more real-world project modules covering Next.js App Router and Server Actions.',
    category: 'Course Content',
    status: 'Under Review',
    date: 'Aug 02, 2026',
    time: '11:20 AM',
    rating: 5,
    relatedTo: 'Course',
    specificItem: 'Full Stack Project Workspace',
    feedbackType: 'Suggestion',
    responseRequired: 'yes'
  },
  {
    id: 'fb-seed-2',
    title: 'Platform Feedback - Dashboard Video Player Controls',
    description: 'The video player playback speed control is working great! Thanks for adding 1.5x option.',
    category: 'Platform',
    status: 'Resolved',
    date: 'Jul 28, 2026',
    time: '04:45 PM',
    rating: 5,
    relatedTo: 'Platform',
    specificItem: 'Other / Platform Itself',
    feedbackType: 'Compliment',
    responseRequired: 'no'
  }
];

const getCategoryIconStyle = (category: string) => {
  switch (category) {
    case 'Course Content':
      return { Icon: BookOpen, iconBg: 'bg-purple-50 border-purple-100', iconColor: 'text-purple-600' };
    case 'Instructor':
      return { Icon: User, iconBg: 'bg-blue-50 border-blue-100', iconColor: 'text-blue-600' };
    case 'Support':
      return { Icon: Headphones, iconBg: 'bg-orange-50 border-orange-100', iconColor: 'text-orange-600' };
    case 'Platform':
      return { Icon: Layout, iconBg: 'bg-pink-50 border-pink-100', iconColor: 'text-pink-600' };
    default:
      return { Icon: Lightbulb, iconBg: 'bg-emerald-50 border-emerald-100', iconColor: 'text-emerald-600' };
  }
};

export default function FeedbackPage() {
  // Feedbacks state
  const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const saveToLocalStorage = (items: FeedbackItem[]) => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.warn('LocalStorage save failed:', e);
    }
  };

  const loadFromLocalStorage = (): FeedbackItem[] => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('LocalStorage load failed:', e);
    }
    return DEFAULT_FEEDBACKS;
  };

  const fetchFeedbacks = async () => {
    setLoading(true);
    const localFeedbacks = loadFromLocalStorage();
    setFeedbacks(localFeedbacks);

    try {
      const { data, error } = await supabase
        .from('feedback')
        .select('*')
        .eq('student_id', STUDENT_ID)
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        const mapped: FeedbackItem[] = data.map((f: any, idx: number) => {
          const dt = new Date(f.created_at || Date.now());
          return {
            id: f.id || `fb-db-${idx}`,
            title: f.title,
            description: f.description,
            category: f.category || 'Suggestion',
            status: f.status || 'Under Review',
            date: dt.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
            time: dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          };
        });

        const mergedMap = new Map<string | number, FeedbackItem>();
        localFeedbacks.forEach(item => mergedMap.set(item.id, item));
        mapped.forEach(item => mergedMap.set(item.id, item));
        const mergedList = Array.from(mergedMap.values());

        setFeedbacks(mergedList);
        saveToLocalStorage(mergedList);
      }
    } catch (err) {
      console.warn('Supabase feedback fetch skipped, using LocalStorage:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  // States
  const [view, setView] = useState<'list' | 'new'>('list');
  const [activeTab, setActiveTab] = useState<'All' | 'Under Review' | 'Resolved'>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');
  const [selectedSort, setSelectedSort] = useState<string>('Newest First');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<FeedbackItem['category']>('Course Content');
  const [newDescription, setNewDescription] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  // New form additional states
  const [newRelatedTo, setNewRelatedTo] = useState('');
  const [newSpecificItem, setNewSpecificItem] = useState('');
  const [newFeedbackType, setNewFeedbackType] = useState('Suggestion');
  const [newResponseRequired, setNewResponseRequired] = useState('yes');
  const [attachedFile, setAttachedFile] = useState<File | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Stats
  const stats = useMemo(() => {
    const total = feedbacks.length;
    const underReview = feedbacks.filter(f => f.status === 'Under Review').length;
    const resolved = feedbacks.filter(f => f.status === 'Resolved').length;
    return {
      total,
      submitted: total - underReview, // Responses submitted & recorded
      underReview,
      resolved
    };
  }, [feedbacks]);

  // Filtering & Sorting
  const filteredFeedbacks = useMemo(() => {
    return feedbacks
      .filter(item => {
        if (activeTab === 'Under Review' && item.status !== 'Under Review') return false;
        if (activeTab === 'Resolved' && item.status !== 'Resolved') return false;
        if (selectedCategory !== 'All Categories' && item.category !== selectedCategory) return false;
        return true;
      })
      .sort((a, b) => {
        const dateA = new Date(`${a.date} ${a.time}`).getTime();
        const dateB = new Date(`${b.date} ${b.time}`).getTime();
        return selectedSort === 'Newest First' ? dateB - dateA : dateA - dateB;
      });
  }, [feedbacks, activeTab, selectedCategory, selectedSort]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setAttachedFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setAttachedFile(e.dataTransfer.files[0]);
    }
  };

  // Submit new feedback
  const handleCreateFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDescription.trim()) return;

    const now = new Date();
    const newItem: FeedbackItem = {
      id: `fb-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title: `${newCategory} Feedback - ${newTitle.trim()}`,
      description: newDescription.trim(),
      category: newCategory,
      status: 'Under Review',
      date: now.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
      time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      rating: newRating,
      relatedTo: newRelatedTo,
      specificItem: newSpecificItem,
      feedbackType: newFeedbackType,
      responseRequired: newResponseRequired
    };

    // 1. Immediately update state & LocalStorage
    setFeedbacks(prev => {
      const updated = [newItem, ...prev];
      saveToLocalStorage(updated);
      return updated;
    });

    // 2. Background insert to Supabase if database table exists
    try {
      await supabase.from('feedback').insert([{
        student_id: STUDENT_ID,
        title: newItem.title,
        description: newItem.description,
        category: newItem.category,
        status: 'Under Review'
      }]);
    } catch (err) {
      console.warn('Database insert skipped, saved locally:', err);
    }

    setNewTitle('');
    setNewDescription('');
    setNewCategory('Course Content');
    setNewRating(5);
    setNewRelatedTo('');
    setNewSpecificItem('');
    setNewFeedbackType('Suggestion');
    setNewResponseRequired('yes');
    setAttachedFile(null);
    setSuccessToast(`Feedback "${newItem.title}" submitted successfully!`);
    setTimeout(() => setSuccessToast(null), 3500);
    setView('list');
  };

  const getCategoryBadgeClass = (category: string) => {
    switch (category) {
      case 'Course Content': return 'bg-purple-50 text-purple-700 border border-purple-100';
      case 'Instructor': return 'bg-blue-50 text-blue-700 border border-blue-100';
      case 'Support': return 'bg-orange-50 text-orange-700 border border-orange-100';
      case 'Platform': return 'bg-pink-50 text-pink-700 border border-pink-100';
      default: return 'bg-emerald-50 text-emerald-700 border border-emerald-100';
    }
  };

  return (
    <div className="px-4 pt-4 pb-8 md:px-6 md:pt-4 md:pb-12 bg-[#f8fafc] flex-1 flex flex-col space-y-1.5 font-sans">
      {/* Breadcrumbs */}
      <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold select-none flex-shrink-0 mb-3">
        <Link href="/student/dashboard" className="flex items-center gap-1 hover:text-indigo-600 transition-colors">
          <Home className="h-2.5 w-2.5 text-slate-400" />
          <span>Dashboard</span>
        </Link>
        <ChevronRight className="h-2 w-2 text-slate-300" />
        {view === 'new' ? (
          <>
            <button onClick={() => setView('list')} className="hover:text-indigo-600 transition-colors cursor-pointer font-semibold bg-transparent border-0 p-0">
              Feedback
            </button>
            <ChevronRight className="h-2 w-2 text-slate-300" />
            <span className="text-indigo-600 font-bold">New Feedback</span>
          </>
        ) : (
          <span className="text-indigo-600 font-bold">Feedback</span>
        )}
      </div>

      {/* Page Header */}
      <div className="flex items-center justify-between w-full flex-shrink-0 mb-4">
        <div>
          <div className="flex items-center gap-1.5">
            <h1 className="text-sm font-black text-slate-800 tracking-tight leading-tight">
              {view === 'new' ? 'New Feedback' : 'Feedback'}
            </h1>
            {view === 'new' ? (
              <MessageSquare className="h-3.5 w-3.5 text-indigo-500 fill-indigo-100" />
            ) : (
              <Star className="h-3.5 w-3.5 text-indigo-500 fill-indigo-100" />
            )}
          </div>
          <p className="text-[10px] text-slate-500 font-medium mt-0.5">
            Share your feedback and help us improve your learning experience.
          </p>
        </div>
        {view === 'list' ? (
          <button
            onClick={() => setView('new')}
            className="flex items-center gap-1 bg-[#4f46e5] hover:bg-[#4338ca] text-white rounded-lg py-1.5 px-3 text-[10px] font-semibold shadow-xs transition-all cursor-pointer border-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Give New Feedback</span>
          </button>
        ) : (
          <button
            onClick={() => setView('list')}
            className="flex items-center gap-1 bg-white border border-[#e0e7ff] text-[#4f46e5] hover:bg-[#eff2ff] rounded-lg py-1.5 px-3 text-[10px] font-semibold shadow-xs transition-all cursor-pointer"
          >
            <ArrowLeft className="h-3 w-3" />
            <span>Back to Feedback</span>
          </button>
        )}
      </div>

      {/* Success Notification Toast */}
      {successToast && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between shadow-xs mb-3 animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>{successToast}</span>
          </div>
          <button onClick={() => setSuccessToast(null)} className="text-emerald-600 hover:text-emerald-900 font-bold ml-4">
            ×
          </button>
        </div>
      )}

      {view === 'list' ? (
        <>
          {/* Metrics Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 flex-shrink-0 mb-1.5">
            {/* Total Feedback */}
            <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-indigo-200 cursor-pointer group">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                <MessageSquare className="h-4.5 w-4.5" />
              </div>
              <div className="flex flex-col justify-center min-w-0 gap-0.5">
                <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Total Feedback</span>
                <span className="text-[11px] font-black text-slate-800 leading-tight">{stats.total}</span>
                <span className="text-[8px] font-semibold text-slate-400 truncate leading-tight">All Time</span>
              </div>
            </div>

            {/* Submitted */}
            <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-emerald-200 cursor-pointer group">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                <UserCheck className="h-4.5 w-4.5" />
              </div>
              <div className="flex flex-col justify-center min-w-0 gap-0.5">
                <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Submitted</span>
                <span className="text-[11px] font-black text-slate-800 leading-tight">{stats.submitted}</span>
                <span className="text-[8px] font-semibold text-slate-400 truncate leading-tight">Responses</span>
              </div>
            </div>

            {/* Under Review */}
            <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-amber-200 cursor-pointer group">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600 border border-amber-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                <Clock className="h-4.5 w-4.5" />
              </div>
              <div className="flex flex-col justify-center min-w-0 gap-0.5">
                <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Under Review</span>
                <span className="text-[11px] font-black text-slate-800 leading-tight">{stats.underReview}</span>
                <span className="text-[8px] font-semibold text-slate-400 truncate leading-tight">Responses</span>
              </div>
            </div>

            {/* Resolved */}
            <div className="bg-white border border-slate-200/60 rounded-xl py-3 px-3.5 shadow-sm flex items-center gap-3.5 transition-all duration-300 hover:shadow-md hover:scale-[1.02] hover:border-sky-200 cursor-pointer group">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-600 border border-sky-100 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
                <CheckCircle2 className="h-4.5 w-4.5" />
              </div>
              <div className="flex flex-col justify-center min-w-0 gap-0.5">
                <span className="text-[9px] text-slate-500 font-medium truncate leading-tight">Resolved</span>
                <span className="text-[11px] font-black text-slate-800 leading-tight">{stats.resolved}</span>
                <span className="text-[8px] font-semibold text-slate-400 truncate leading-tight">Responses</span>
              </div>
            </div>
          </div>

          {/* Main Split Grid */}
          <div className="bg-white border border-slate-200/60 rounded-xl flex flex-col h-full overflow-hidden">
            {/* Tabs and Dropdown Filters Row */}
            <div className="border-b border-slate-100 px-4 pt-3.5 pb-2 sm:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/20">
              {/* Tabs */}
              <div className="flex items-center gap-16 overflow-x-auto select-none [&::-webkit-scrollbar]:hidden">
                {(['All', 'Under Review', 'Resolved'] as const).map(tab => {
                  const isTabActive = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`pb-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors relative cursor-pointer bg-transparent border-0 ${
                        isTabActive
                          ? 'text-[#4f46e5]'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {tab === 'All' ? 'All Feedback' : tab === 'Under Review' ? 'Under Review' : 'Resolved'}
                      {isTabActive && (
                        <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#4f46e5] rounded-t-full shadow-[0_-1px_4px_rgba(79,70,229,0.3)]"></div>
                      )}
                    </button>
                  );
                })}
              </div>


            </div>

            {/* List Content */}
            <div className="overflow-y-auto divide-y divide-slate-100 flex-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {filteredFeedbacks.length > 0 ? (
                filteredFeedbacks.map((item) => {
                  const { Icon, iconBg, iconColor } = getCategoryIconStyle(item.category);
                  return (
                    <div key={item.id} className="p-4 flex items-center justify-between hover:bg-slate-50/40 transition-colors">
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        {/* Icon */}
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center border shrink-0 ${iconBg}`}>
                          <Icon className={`h-4.5 w-4.5 ${iconColor}`} />
                        </div>

                        {/* Meta & Description */}
                        <div className="min-w-0 pr-4">
                          <span className="block font-black text-slate-800 text-[10px] leading-tight truncate">
                            {item.title}
                          </span>
                          <p className="text-[8.5px] text-slate-500 font-semibold mt-1 leading-snug break-words">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      {/* Status, Category, Date & Actions */}
                      <div className="flex items-center gap-6 shrink-0 text-[8px] font-bold">
                        {/* Category Badge */}
                        <span className={`px-2 py-0.5 rounded text-[7.5px] font-black uppercase tracking-wider ${getCategoryBadgeClass(item.category)}`}>
                          {item.category}
                        </span>

                        {/* Status Badge */}
                        <span
                          className={`px-2 py-0.5 rounded text-[7.5px] font-black border ${
                            item.status === 'Resolved'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                              : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                          }`}
                        >
                          {item.status}
                        </span>

                        {/* Date/Time */}
                        <div className="text-right text-slate-500 min-w-[70px]">
                          <span className="block font-bold">{item.date}</span>
                          <span className="block text-[6.5px] text-slate-400 font-medium mt-0.5">{item.time}</span>
                        </div>


                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-12 text-center flex flex-col items-center justify-center">
                  <MessageSquare className="h-8 w-8 text-slate-300 mb-2" />
                  <span className="text-[10px] text-slate-500 font-bold">No feedback entries found</span>
                  <p className="text-[8px] text-slate-400 mt-0.5">Try clearing filters or submit a new feedback.</p>
                </div>
              )}
            </div>

          </div>
        </>
      ) : (
        /* Give Feedback Form */
        <form
          onSubmit={handleCreateFeedback}
          className="bg-white border border-slate-200/60 rounded-xl p-5 md:p-6 shadow-sm space-y-5 animate-in fade-in slide-in-from-right-3 duration-350"
        >
          {/* Section 1: Feedback Details */}
          <div className="space-y-4">
            <h2 className="text-[11px] font-bold text-indigo-700 uppercase tracking-wide">1. Feedback Details</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Category selector */}
              <div className="space-y-1">
                <label className="block text-[8.5px] font-bold text-slate-500 uppercase tracking-wider">
                  Feedback Category <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <select
                    required
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as FeedbackItem['category'])}
                    className="w-full h-8 appearance-none bg-white border border-slate-200 rounded-lg px-2.5 pr-8 text-[9.5px] font-bold text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 cursor-pointer"
                  >
                    <option value="" disabled>Select Category</option>
                    <option value="Course Content">Course Content</option>
                    <option value="Instructor">Instructor</option>
                    <option value="Support">Support</option>
                    <option value="Platform">Platform</option>
                    <option value="Suggestion">Suggestion</option>
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                </div>
              </div>

              {/* Related To */}
              <div className="space-y-1">
                <label className="block text-[8.5px] font-bold text-slate-500 uppercase tracking-wider">
                  Related To <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <select
                    required
                    value={newRelatedTo}
                    onChange={(e) => setNewRelatedTo(e.target.value)}
                    className="w-full h-8 appearance-none bg-white border border-slate-200 rounded-lg px-2.5 pr-8 text-[9.5px] font-bold text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 cursor-pointer"
                  >
                    <option value="" disabled>Select (Course / Instructor / Platform / Other)</option>
                    <option value="Course">Course</option>
                    <option value="Instructor">Instructor</option>
                    <option value="Platform">Platform</option>
                    <option value="Other">Other</option>
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                </div>
              </div>

              {/* Specific Item */}
              <div className="space-y-1">
                <label className="block text-[8.5px] font-bold text-slate-500 uppercase tracking-wider">
                  Specific Item <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <select
                    required
                    value={newSpecificItem}
                    onChange={(e) => setNewSpecificItem(e.target.value)}
                    className="w-full h-8 appearance-none bg-white border border-slate-200 rounded-lg px-2.5 pr-8 text-[9.5px] font-bold text-slate-700 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 cursor-pointer"
                  >
                    <option value="" disabled>Select Related Item</option>
                    <option value="Python Programming Basics">Python Programming Basics</option>
                    <option value="Data Structures & Algorithms">Data Structures & Algorithms</option>
                    <option value="System Design Basics">System Design Basics</option>
                    <option value="Full Stack Project Workspace">Full Stack Project Workspace</option>
                    <option value="Other / Platform Itself">Other / Platform Itself</option>
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Title */}
            <div className="space-y-1">
              <label className="block text-[8.5px] font-bold text-slate-500 uppercase tracking-wider">
                Feedback Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Enter a short title for your feedback"
                className="w-full h-8 rounded-lg border border-slate-200 px-3 text-[9.5px] font-medium outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20"
              />
            </div>

            {/* Details */}
            <div className="space-y-1">
              <label className="block text-[8.5px] font-bold text-slate-500 uppercase tracking-wider">
                Detailed Feedback <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <textarea
                  required
                  rows={5}
                  maxLength={1000}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Please share your feedback in detail. Your input helps us improve."
                  className="w-full rounded-lg border border-slate-200 p-3 pr-12 text-[9.5px] outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 leading-relaxed"
                />
                <span className="absolute bottom-2.5 right-3 text-[8px] text-slate-400 font-bold select-none">
                  {newDescription.length} / 1000
                </span>
              </div>
            </div>

            {/* Rating */}
            <div className="space-y-1">
              <label className="block text-[8.5px] font-bold text-slate-500 uppercase tracking-wider">Rating (Optional)</label>
              <div className="flex items-center gap-1.5 py-0.5">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(null)}
                      className="p-0.5 transition-transform duration-100 hover:scale-115 text-amber-400 cursor-pointer bg-transparent border-0"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          star <= (hoverRating ?? newRating) ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <span className="text-[9px] text-slate-500 font-semibold ml-2">Select a rating (1 - 5 stars)</span>
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 2: Additional Information */}
          <div className="space-y-4">
            <h2 className="text-[11px] font-bold text-indigo-700 uppercase tracking-wide">2. Additional Information</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Type of Feedback */}
              <div className="space-y-2.5">
                <label className="block text-[8.5px] font-bold text-slate-500 uppercase tracking-wider">Type of Feedback</label>
                <div className="grid grid-cols-2 gap-3">
                  {['Suggestion', 'Complaint', 'Compliment', 'Other'].map((type) => (
                    <label key={type} className="flex items-center gap-2 text-[9.5px] font-semibold text-slate-700 cursor-pointer select-none">
                      <input
                        type="radio"
                        name="feedbackType"
                        value={type}
                        checked={newFeedbackType === type}
                        onChange={(e) => setNewFeedbackType(e.target.value)}
                        className="h-3.5 w-3.5 text-indigo-600 border-slate-300 focus:ring-indigo-500 cursor-pointer"
                      />
                      <span>{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Attach File */}
              <div className="space-y-1">
                <label className="block text-[8.5px] font-bold text-slate-500 uppercase tracking-wider">Attach File (Optional)</label>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                  accept=".pdf,.jpg,.jpeg,.png"
                />
                <div
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className="border border-dashed border-indigo-200/80 bg-indigo-50/20 rounded-xl p-4 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-indigo-50/40 transition-all select-none"
                >
                  <div className="h-7 w-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-1.5">
                    <Upload className="h-3.5 w-3.5" />
                  </div>
                  {attachedFile ? (
                    <div className="space-y-1 flex flex-col items-center">
                      <p className="text-[9.5px] font-bold text-slate-700 truncate max-w-[200px]">
                        {attachedFile.name}
                      </p>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setAttachedFile(null);
                        }}
                        className="text-[8px] font-bold text-rose-500 hover:text-rose-700 flex items-center gap-0.5 cursor-pointer mt-1 bg-transparent border-0"
                      >
                        <Trash2 className="h-2.5 w-2.5" />
                        <span>Remove file</span>
                      </button>
                    </div>
                  ) : (
                    <>
                      <p className="text-[9px] font-semibold text-slate-700">
                        <span className="text-indigo-600 font-bold hover:underline">Click to upload</span> or drag and drop
                      </p>
                      <p className="text-[8px] text-slate-400 font-medium mt-0.5">PDF, JPG, PNG up to 5MB</p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Would you like a response? */}
            <div className="space-y-2 pt-2">
              <label className="block text-[8.5px] font-bold text-slate-500 uppercase tracking-wider">Would you like a response?</label>
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 text-[9.5px] font-semibold text-slate-700 cursor-pointer select-none">
                  <input
                    type="radio"
                    name="responseRequired"
                    value="yes"
                    checked={newResponseRequired === 'yes'}
                    onChange={(e) => setNewResponseRequired(e.target.value)}
                    className="h-3.5 w-3.5 text-indigo-600 border-slate-300 focus:ring-indigo-500 cursor-pointer"
                  />
                  <span>Yes, I want a response</span>
                </label>
                <label className="flex items-center gap-2 text-[9.5px] font-semibold text-slate-700 cursor-pointer select-none">
                  <input
                    type="radio"
                    name="responseRequired"
                    value="no"
                    checked={newResponseRequired === 'no'}
                    onChange={(e) => setNewResponseRequired(e.target.value)}
                    className="h-3.5 w-3.5 text-indigo-600 border-slate-300 focus:ring-indigo-500 cursor-pointer"
                  />
                  <span>No, just submit feedback</span>
                </label>
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setView('list')}
              className="bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 px-4.5 py-1.5 text-[9.5px] font-bold rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-[#4f46e5] hover:bg-[#4338ca] text-white px-4.5 py-1.5 text-[9.5px] font-bold rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              Submit Feedback
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
