"use client";

import React, { useState, useEffect } from 'react';
import { supabase, STUDENT_ID } from '@/lib/supabase';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { jsPDF } from 'jspdf';
import {
  BookOpen,
  CalendarDays,
  User,
  Clock,
  ChevronDown,
  Play,
  Info,
  SlidersHorizontal,
  Home,
  ChevronRight,
  Trophy,
  Activity,
  Flame,
  LayoutGrid,
  Search,
  BookOpenText,
  AlertCircle,
  CheckCircle,
  Lock,
  Settings,
  Maximize,
  Volume2,
  VolumeX,
  ArrowLeft,
  CheckCircle2,
  MessageSquare,
  Paperclip,
  Book,
  Plus,
  Award,
  Download
} from 'lucide-react';


interface Course {
  id: number;
  title: string;
  code: string;
  instructor: string;
  batch: string;
  duration: string;
  startDate: string;
  progress: number;
  modulesCompleted: number;
  totalModules: number;
  status: 'In Progress' | 'Completed' | 'Dropped';
  theme: 'indigo' | 'blue' | 'emerald';
}

interface Lesson {
  name: string;
  duration: string;
  isCompleted: boolean;
  isLocked: boolean;
}

interface Module {
  name: string;
  completedLessons: number;
  totalLessons: number;
  lessons: Lesson[];
}

const initialCourseModules: Module[] = [
  {
    name: "Module 1: Introduction",
    completedLessons: 2,
    totalLessons: 2,
    lessons: [
      { name: "Lesson 1: Welcome to the Course", duration: "10:15", isCompleted: true, isLocked: false },
      { name: "Lesson 2: Course Roadmap & Setup", duration: "15:30", isCompleted: true, isLocked: false },
    ]
  },
  {
    name: "Module 2: HTML & CSS Basics",
    completedLessons: 2,
    totalLessons: 2,
    lessons: [
      { name: "Lesson 1: HTML5 Semantic Markup", duration: "20:45", isCompleted: true, isLocked: false },
      { name: "Lesson 2: CSS3 Grid & Flexbox", duration: "32:10", isCompleted: true, isLocked: false },
    ]
  },
  {
    name: "Module 3: JavaScript Essentials",
    completedLessons: 2,
    totalLessons: 2,
    lessons: [
      { name: "Lesson 1: JS Variables & Functions", duration: "25:15", isCompleted: true, isLocked: false },
      { name: "Lesson 2: DOM Manipulation & Events", duration: "30:40", isCompleted: true, isLocked: false },
    ]
  },
  {
    name: "Module 4: Frontend Development",
    completedLessons: 3,
    totalLessons: 5,
    lessons: [
      { name: "Lesson 1: Introduction to React", duration: "24:10", isCompleted: true, isLocked: false },
      { name: "Lesson 2: JSX Basics", duration: "18:45", isCompleted: true, isLocked: false },
      { name: "Lesson 3: Components in React", duration: "22:30", isCompleted: true, isLocked: false },
      { name: "Lesson 4: React Components & Props", duration: "24:35", isCompleted: false, isLocked: false },
      { name: "Lesson 5: State and Events", duration: "18:50", isCompleted: false, isLocked: true },
    ]
  },
  {
    name: "Module 5: Backend with Node.js",
    completedLessons: 2,
    totalLessons: 3,
    lessons: [
      { name: "Lesson 1: Introduction to Node.js", duration: "18:20", isCompleted: true, isLocked: false },
      { name: "Lesson 2: Express.js Routing", duration: "22:15", isCompleted: true, isLocked: false },
      { name: "Lesson 3: Middleware & APIs", duration: "28:10", isCompleted: false, isLocked: true },
    ]
  },
  {
    name: "Module 6: Database with MongoDB",
    completedLessons: 1,
    totalLessons: 2,
    lessons: [
      { name: "Lesson 1: NoSQL & MongoDB Setup", duration: "15:40", isCompleted: true, isLocked: false },
      { name: "Lesson 2: Mongoose Schemas & Queries", duration: "25:30", isCompleted: false, isLocked: true },
    ]
  },
  {
    name: "Module 7: Authentication",
    completedLessons: 0,
    totalLessons: 2,
    lessons: [
      { name: "Lesson 1: JWT & Password Hashing", duration: "30:15", isCompleted: false, isLocked: true },
      { name: "Lesson 2: Protected Routes & Sessions", duration: "28:40", isCompleted: false, isLocked: true },
    ]
  },
  {
    name: "Module 8: Deployment",
    completedLessons: 0,
    totalLessons: 1,
    lessons: [
      { name: "Lesson 1: Deploying to Vercel & Render", duration: "35:10", isCompleted: false, isLocked: true },
    ]
  }
];


export default function MyCoursesPage() {
  const scrollbarHideClass = "[&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]";



  // State
  const [activeTab, setActiveTab] = useState<'All' | 'In Progress' | 'Completed' | 'Dropped'>('All');
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      setLoading(true);
      const { data: enrolled } = await supabase
        .from('enrolled_courses')
        .select('*, batch:batches(*)')
        .eq('student_id', STUDENT_ID);
      if (enrolled) {
        setCourses(enrolled.map((ec: any, idx: number) => ({
          id: idx + 1,
          title: ec.batch?.title || 'Course',
          code: ec.batch?.code || '',
          instructor: ec.batch?.instructor_name || '',
          batch: ec.batch?.schedule_days || '',
          duration: ec.batch?.duration || '',
          startDate: ec.batch?.date_range?.split(' - ')[0] || '',
          progress: ec.progress_percent || 0,
          modulesCompleted: ec.modules_completed || 0,
          totalModules: ec.total_modules || 0,
          status: (ec.batch?.status === 'Completed' ? 'Completed' : 'In Progress') as 'In Progress' | 'Completed' | 'Dropped',
          theme: ((ec.batch?.theme as 'indigo' | 'blue' | 'emerald') || 'indigo'),
        })));
      }
      setLoading(false);
    };
    fetchCourses();
  }, []);

  const handleDownloadCourseCertificate = (courseItem: Course, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });


    // Outer border decoration
    doc.setDrawColor(79, 70, 229); // Indigo
    doc.setLineWidth(1.5);
    doc.rect(10, 10, 277, 190);

    doc.setDrawColor(241, 245, 249); // Light border inside
    doc.setLineWidth(0.5);
    doc.rect(12, 12, 273, 186);

    // Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(28);
    doc.setTextColor(79, 70, 229);
    doc.text("CERTIFICATE OF COMPLETION", 148.5, 45, { align: "center" });

    // Subtitle
    doc.setFont("helvetica", "normal");
    doc.setFontSize(14);
    doc.setTextColor(71, 85, 105);
    doc.text("THIS CERTIFICATE IS PROUDLY PRESENTED TO", 148.5, 62, { align: "center" });

    // Student Name
    doc.setFont("helvetica", "bold");
    doc.setFontSize(24);
    doc.setTextColor(15, 23, 42);
    doc.text("Anjali Verma", 148.5, 80, { align: "center" });

    // Line under name
    doc.setDrawColor(79, 70, 229);
    doc.setLineWidth(1);
    doc.line(80, 85, 217, 85);

    // Achievement text
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(100, 116, 139);
    doc.text("for successfully completing all academic requirements and coursework for the program", 148.5, 98, { align: "center" });
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(30, 41, 59);
    doc.text(`"${courseItem.title}"`, 148.5, 110, { align: "center" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(`conducted by Academy Student Portal under Lead Instructor ${courseItem.instructor}.`, 148.5, 120, { align: "center" });

    // Meta details (Date and Credential ID)
    doc.setFont("helvetica", "bold");
    doc.text("Batch Name:", 40, 150);
    doc.text("Status:", 180, 150);

    doc.setFont("helvetica", "normal");
    doc.text(courseItem.batch, 70, 150);
    doc.text("Completed Successfully", 200, 150);

    // Signatures
    doc.setDrawColor(203, 213, 225);
    doc.line(40, 172, 100, 172);
    doc.line(197, 172, 257, 172);

    doc.setFontSize(8);
    doc.text(courseItem.instructor, 70, 178, { align: "center" });
    doc.text("Academy Registrar", 227, 178, { align: "center" });

    // Verified Stamp
    doc.setFont("helvetica", "bold");
    doc.setTextColor(16, 185, 129); // Emerald color
    doc.text("GRADUATE DECREE VERIFIED", 148.5, 170, { align: "center" });

    doc.save(`${courseItem.title.replace(/\s+/g, '_')}_Completion_Certificate.pdf`);
  };

  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [expandedModules, setExpandedModules] = useState<Record<number, boolean>>({ 3: true });
  const [activeLessonName, setActiveLessonName] = useState<string>('Lesson 4: React Components & Props');
  const [playerTab, setPlayerTab] = useState<'overview' | 'notes'>('overview');
  const [videoPlaying, setVideoPlaying] = useState<boolean>(false);
  const [progressPercent, setProgressPercent] = useState<number>(15);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<'1x' | '1.25x' | '1.5x' | '2x'>('1x');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showSpeedMenu, setShowSpeedMenu] = useState<boolean>(false);
  const [notesText, setNotesText] = useState<string>('');
  
  const [modules, setModules] = useState<Module[]>(initialCourseModules);

  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (videoPlaying) {
      interval = setInterval(() => {
        setProgressPercent(prev => {
          if (prev >= 100) {
            setVideoPlaying(false);
            return 0;
          }
          const mult = playbackSpeed === '2x' ? 2.0 : playbackSpeed === '1.5x' ? 1.5 : playbackSpeed === '1.25x' ? 1.25 : 1.0;
          const increment = 0.4 * mult;
          return Math.min(prev + increment, 100);
        });
      }, 500);
    }
    return () => clearInterval(interval);
  }, [videoPlaying, playbackSpeed]);

  React.useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleFullscreenToggle = () => {
    const playerEl = document.getElementById('video-player-container');
    if (!playerEl) return;
    if (!document.fullscreenElement) {
      playerEl.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable full-screen mode: ${err.message}`);
        setIsFullscreen(true);
      });
    } else {
      document.exitFullscreen().catch(() => {
        setIsFullscreen(false);
      });
    }
  };

  const enrolledCount = courses.length;
  const inProgressCount = courses.filter(c => c.status === 'In Progress').length;
  const completedCount = courses.filter(c => c.status === 'Completed').length;
  const droppedCount = courses.filter(c => c.status === 'Dropped').length;

  // Filter Courses based on Tab
  const filteredCourses = courses.filter(course => {
    if (activeTab === 'All') return true;
    if (activeTab === 'In Progress') return course.status === 'In Progress';
    if (activeTab === 'Completed') return course.status === 'Completed';
    if (activeTab === 'Dropped') return course.status === 'Dropped';
    return true;
  });

  // Theme helper values
  const getThemeClasses = (theme: 'indigo' | 'blue' | 'emerald') => {
    switch (theme) {
      case 'indigo':
        return {
          bg: 'bg-[#eff2ff]',
          text: 'text-[#4f46e5]',
          border: 'border-[#e0e7ff]',
          progressBg: 'bg-[#4f46e5]',
          btnBg: 'bg-[#eff2ff] text-[#4f46e5] border-[#e0e7ff] hover:bg-[#e0e7ff]',
          thumbBg: 'bg-[#f5f3ff] text-[#7c3aed]',
          badgeDot: 'bg-[#4f46e5]'
        };
      case 'blue':
        return {
          bg: 'bg-[#eff6ff]',
          text: 'text-[#2563eb]',
          border: 'border-[#dbeafe]',
          progressBg: 'bg-[#2563eb]',
          btnBg: 'bg-[#eff6ff] text-[#2563eb] border-[#dbeafe] hover:bg-[#dbeafe]',
          thumbBg: 'bg-[#eff6ff] text-[#2563eb]',
          badgeDot: 'bg-[#2563eb]'
        };
      case 'emerald':
        return {
          bg: 'bg-[#f0fdf4]',
          text: 'text-[#16a34a]',
          border: 'border-[#dcfce7]',
          progressBg: 'bg-[#16a34a]',
          btnBg: 'bg-[#f0fdf4] text-[#16a34a] border-[#dcfce7] hover:bg-[#dcfce7]',
          thumbBg: 'bg-[#f0fdf4] text-[#16a34a]',
          badgeDot: 'bg-[#16a34a]'
        };
    }
  };

  // Helper to render course detailed view (LMS Player)
  const renderCoursePlayer = () => {
    if (!selectedCourse) return null;

    // Find active lesson in our modules state
    let activeModuleTitle = "Module 4: Frontend Development";
    let activeLesson: Lesson = { name: activeLessonName, duration: "24:35", isCompleted: false, isLocked: false };

    for (const mod of modules) {
      const found = mod.lessons.find(l => l.name === activeLessonName);
      if (found) {
        activeModuleTitle = mod.name;
        activeLesson = found;
        break;
      }
    }

    // Flat list of lessons for next/prev navigation
    const allLessons = modules.flatMap((mod, modIdx) =>
      mod.lessons.map((les, lesIdx) => ({
        ...les,
        modIdx,
        lesIdx
      }))
    );
    const activeLessonIndex = allLessons.findIndex(l => l.name === activeLessonName);

    const unlockLesson = (lessonName: string) => {
      setModules(prevModules =>
        prevModules.map(mod => ({
          ...mod,
          lessons: mod.lessons.map(les =>
            les.name === lessonName ? { ...les, isLocked: false } : les
          )
        }))
      );
    };

    const handlePrevLesson = () => {
      if (activeLessonIndex > 0) {
        const prev = allLessons[activeLessonIndex - 1];
        setActiveLessonName(prev.name);
        if (prev.isLocked) {
          unlockLesson(prev.name);
        }
      }
    };

    const handleNextLesson = () => {
      if (activeLessonIndex < allLessons.length - 1) {
        const next = allLessons[activeLessonIndex + 1];
        setActiveLessonName(next.name);
        if (next.isLocked) {
          unlockLesson(next.name);
        }
      }
    };

    const handleMarkAsComplete = () => {
      setModules(prev => {
        let targetModIdx = -1;
        let targetLesIdx = -1;
        const updated = prev.map((mod, modIdx) => {
          const lessons = mod.lessons.map((les, lesIdx) => {
            if (les.name === activeLessonName) {
              targetModIdx = modIdx;
              targetLesIdx = lesIdx;
              return { ...les, isCompleted: !les.isCompleted };
            }
            return les;
          });
          return { ...mod, lessons };
        });

        if (targetModIdx !== -1 && targetLesIdx !== -1) {
          const isNowCompleted = updated[targetModIdx].lessons[targetLesIdx].isCompleted;
          if (isNowCompleted) {
            let nextModIdx = targetModIdx;
            let nextLesIdx = targetLesIdx + 1;
            if (nextLesIdx >= updated[targetModIdx].lessons.length) {
              nextModIdx = targetModIdx + 1;
              nextLesIdx = 0;
            }
            if (nextModIdx < updated.length && updated[nextModIdx].lessons[nextLesIdx]) {
              updated[nextModIdx].lessons[nextLesIdx].isLocked = false;
            }
          }
        }

        return updated.map(mod => ({
          ...mod,
          completedLessons: mod.lessons.filter(l => l.isCompleted).length
        }));
      });
    };

    const handlePlayToggle = () => {
      setVideoPlaying(!videoPlaying);
    };

    const handleMuteToggle = () => {
      setIsMuted(!isMuted);
    };

    const handleSpeedToggle = () => {
      const speeds: ('1x' | '1.25x' | '1.5x' | '2x')[] = ['1x', '1.25x', '1.5x', '2x'];
      const nextIdx = (speeds.indexOf(playbackSpeed) + 1) % speeds.length;
      setPlaybackSpeed(speeds[nextIdx]);
    };

    const handleProgressBarClick = (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const width = rect.width;
      const newPercent = Math.min(Math.max((clickX / width) * 100, 0), 100);
      setProgressPercent(newPercent);
    };

    const getFormattedTime = (percent: number, durationStr: string) => {
      const parts = durationStr.split(':');
      if (parts.length < 2) return '00:00';
      const minutes = parseInt(parts[0], 10);
      const seconds = parseInt(parts[1], 10);
      const totalSeconds = minutes * 60 + seconds;
      const currentSeconds = Math.floor((percent / 100) * totalSeconds);
      const curMin = Math.floor(currentSeconds / 60);
      const curSec = currentSeconds % 60;
      return `${curMin.toString().padStart(2, '0')}:${curSec.toString().padStart(2, '0')}`;
    };

    // Calculate dynamic stats
    const totalLessonsCount = modules.reduce((acc, m) => acc + m.lessons.length, 0);
    const completedLessonsCount = modules.reduce((acc, m) => acc + m.lessons.filter(l => l.isCompleted).length, 0);
    const dynamicProgress = totalLessonsCount > 0 ? Math.round((completedLessonsCount / totalLessonsCount) * 100) : 0;
    const completedModulesCount = modules.filter(m => m.completedLessons === m.totalLessons).length;
    const totalModulesCount = modules.length;

    return (
      <div className="px-4 pt-3 pb-8 md:px-6 md:pb-12 bg-[#f8fafc] flex-1 flex flex-col space-y-3 overflow-y-auto font-sans [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-1 text-[10px] text-slate-500 font-semibold select-none mb-1.5 flex-shrink-0">
          <button onClick={() => setSelectedCourse(null)} className="flex items-center gap-1 hover:text-indigo-600 transition-colors cursor-pointer bg-transparent border-0 p-0 font-semibold">
            <Home className="h-2.5 w-2.5 text-slate-400" />
            <span>Dashboard</span>
          </button>
          <ChevronRight className="h-2 w-2 text-slate-300" />
          <button onClick={() => setSelectedCourse(null)} className="hover:text-indigo-600 transition-colors cursor-pointer bg-transparent border-0 p-0 font-semibold text-slate-500">
            My Courses
          </button>
          <ChevronRight className="h-2 w-2 text-slate-300" />
          <span className="text-indigo-600 font-bold">{selectedCourse.title}</span>
        </div>

        {/* Course Detailed Header */}
        <div className="bg-white border border-slate-200/60 rounded-xl p-4 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4 select-none">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 relative overflow-hidden shadow-md">
              <span className="text-[12px] font-black text-indigo-400 font-mono leading-none">&lt;/&gt;</span>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-sm font-black text-slate-800 tracking-tight leading-none">{selectedCourse.title}</h1>
                <span className="inline-flex px-1.5 py-0.5 rounded text-[7px] font-black bg-indigo-50 text-indigo-600 border border-indigo-100 uppercase tracking-wide">
                  {selectedCourse.status}
                </span>
              </div>
              {/* Metadata Grid */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-[8px] text-slate-400 font-semibold">
                <span className="flex items-center gap-1">
                  <User className="h-2.5 w-2.5 text-slate-450 shrink-0" />
                  Instructor: <strong className="text-slate-650">{selectedCourse.instructor}</strong>
                </span>
                <span className="flex items-center gap-1">
                  <CalendarDays className="h-2.5 w-2.5 text-slate-450 shrink-0" />
                  Batch: <strong className="text-slate-650">{selectedCourse.batch}</strong>
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-2.5 w-2.5 text-slate-450 shrink-0" />
                  Duration: <strong className="text-slate-650">{selectedCourse.duration}</strong>
                </span>
                <span className="flex items-center gap-1">
                  <CalendarDays className="h-2.5 w-2.5 text-slate-450 shrink-0" />
                  Start Date: <strong className="text-slate-650">{selectedCourse.startDate}</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-6 lg:ml-auto">
            {/* Progress bar */}
            <div className="w-[160px] shrink-0">
              <div className="flex items-center justify-between text-[8.5px] font-bold text-slate-500 mb-1">
                <span>Course Progress</span>
                <span className="text-indigo-600 font-black">{dynamicProgress}%</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1 overflow-hidden">
                <div className="h-full rounded-full bg-indigo-600" style={{ width: `${dynamicProgress}%` }} />
              </div>
              <span className="text-[7.5px] text-slate-400 mt-1 block font-medium">
                {completedLessonsCount} of {totalLessonsCount} lessons completed
              </span>
            </div>

            {/* Next class */}
            <div className="border-l border-slate-100 pl-4 shrink-0 flex items-center gap-3">
              <div className="flex flex-col">
                <span className="text-[7px] text-slate-400 font-black uppercase tracking-wider leading-none">Next Class</span>
                <span className="text-[9.5px] font-black text-slate-800 mt-1.5 leading-none">May 25, 2025 (Sat)</span>
                <span className="text-[8px] text-slate-500 font-bold mt-1 leading-none">10:00 AM - 11:30 AM</span>
              </div>
              <Link href="/student/batch-schedule" className="flex items-center justify-center gap-1 border border-slate-200 bg-white hover:bg-slate-55 text-slate-700 rounded-lg py-1 px-2.5 text-[8.5px] font-semibold shadow-xs transition-colors cursor-pointer">
                <CalendarDays className="h-3 w-3 text-slate-400" />
                <span>View Schedule</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch w-full">
          {/* Left: Player + Video info */}
          <div className="lg:col-span-8 flex flex-col space-y-4 h-full">
            
            {/* Player Card */}
            <div className="bg-white border border-slate-200/60 rounded-xl p-4 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex flex-col">
                  <span className="text-[7.5px] text-slate-400 font-black uppercase tracking-wider">{activeModuleTitle}</span>
                  <h2 className="text-[10px] font-black text-slate-800 mt-0.5">{activeLessonName}</h2>
                </div>
                <button
                  onClick={handleMarkAsComplete}
                  className={`flex items-center gap-1 rounded-lg py-1 px-2.5 text-[8.5px] font-semibold border transition-all cursor-pointer shadow-xs ${activeLesson.isCompleted
                    ? 'bg-emerald-50 border-emerald-250 text-emerald-700'
                    : 'bg-indigo-50 border-indigo-250 text-indigo-700 hover:bg-indigo-100'
                    }`}
                >
                  <CheckCircle className="h-3 w-3" />
                  <span>{activeLesson.isCompleted ? 'Completed' : 'Mark as Complete'}</span>
                </button>
              </div>

              {/* Video Player Display Container */}
              <div 
                id="video-player-container"
                className={`bg-slate-950 aspect-video rounded-xl relative overflow-hidden group/video flex items-center justify-center border border-slate-900 shadow-md ${
                  isFullscreen ? 'fixed inset-0 z-50 rounded-none border-none w-full h-full' : ''
                }`}
              >
                {/* Mock Video Graphic */}
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 to-indigo-950/80">
                  {/* Animated React Logo Mock */}
                  <div className="h-20 w-20 flex items-center justify-center relative">
                    <div className="absolute inset-0 border-[1.5px] border-indigo-400/30 rounded-full animate-[spin_10s_linear_infinite]" style={{ transform: 'rotateX(70deg)' }} />
                    <div className="absolute inset-0 border-[1.5px] border-indigo-400/30 rounded-full animate-[spin_10s_linear_infinite]" style={{ transform: 'rotateX(70deg) rotateY(120deg)' }} />
                    <div className="absolute inset-0 border-[1.5px] border-indigo-400/30 rounded-full animate-[spin_10s_linear_infinite]" style={{ transform: 'rotateX(70deg) rotateY(240deg)' }} />
                    <div className="h-4 w-4 bg-indigo-400 rounded-full shadow-[0_0_15px_#818cf8] animate-pulse" />
                  </div>
                  <span className="text-[14px] font-extrabold text-white mt-4 tracking-tight leading-tight select-none">React</span>
                  <span className="text-[9px] font-bold text-indigo-300 tracking-wide mt-1 select-none">Components & Props</span>
                  <span className="text-[7.5px] text-slate-500 font-semibold tracking-wider uppercase mt-1 select-none">Build reusable UI with ease</span>
                </div>

                {/* Play Overlay Button */}
                {!videoPlaying && (
                  <button
                    onClick={handlePlayToggle}
                    className="absolute h-12 w-12 rounded-full bg-white/90 text-indigo-600 hover:bg-white hover:scale-105 transition-all flex items-center justify-center shadow-lg border border-indigo-100 z-10 cursor-pointer"
                  >
                    <Play className="h-5 w-5 fill-current ml-0.5" />
                  </button>
                )}

                {/* Player Controls Bar */}
                <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent flex flex-col space-y-2 opacity-90 group-hover/video:opacity-100 transition-opacity">
                  {/* Progress Bar Slider */}
                  <div 
                    onClick={handleProgressBarClick}
                    className="h-1.5 bg-slate-700/60 rounded-full w-full relative overflow-hidden cursor-pointer hover:h-2 transition-all"
                  >
                    <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${progressPercent}%` }} />
                  </div>
                  {/* Buttons Row */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={handlePlayToggle}
                        className="text-white hover:text-indigo-400 transition-colors cursor-pointer bg-transparent border-0 p-0"
                      >
                        {videoPlaying ? (
                          <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
                            <rect x="6" y="4" width="4" height="16" />
                            <rect x="14" y="4" width="4" height="16" />
                          </svg>
                        ) : (
                          <Play className="h-3.5 w-3.5 fill-current" />
                        )}
                      </button>
                      <span className="text-[8px] font-bold text-slate-300 font-mono select-none">
                        {getFormattedTime(progressPercent, activeLesson.duration || '24:35')} / {activeLesson.duration || '24:35'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={handleMuteToggle}
                        className="text-white hover:text-indigo-400 transition-colors cursor-pointer bg-transparent border-0 p-0"
                      >
                        {isMuted ? (
                          <VolumeX className="h-3.5 w-3.5" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" />
                        )}
                      </button>

                      {/* Speed multiplier settings controls */}
                      <div className="relative flex items-center">
                        <button 
                          onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                          className="text-white hover:text-indigo-400 transition-colors cursor-pointer bg-transparent border-0 p-0 flex items-center gap-1 font-semibold"
                        >
                          <span className="text-[9px] font-black text-slate-300 select-none">
                            {playbackSpeed === '1x' ? 'Normal' : playbackSpeed}
                          </span>
                          <Settings className="h-3.5 w-3.5" />
                        </button>
                        
                        {showSpeedMenu && (
                          <div className="absolute bottom-6 right-0 bg-slate-900/95 border border-slate-700/50 rounded-lg py-1 px-1.5 flex flex-col gap-0.5 z-35 shadow-xl backdrop-blur-xs min-w-[90px] text-white text-[9px] font-semibold select-none">
                            <div className="px-2 py-0.5 text-slate-400 font-bold border-b border-slate-800 text-[8px] uppercase tracking-wider mb-1">Speed</div>
                            {['0.5x', '1x', '1.25x', '1.5x', '2x'].map((speed) => (
                              <button
                                key={speed}
                                onClick={() => {
                                  setPlaybackSpeed(speed as any);
                                  setShowSpeedMenu(false);
                                }}
                                className={`w-full text-left px-2 py-1 rounded transition-colors flex items-center justify-between border-0 bg-transparent text-[8.5px] cursor-pointer ${
                                  playbackSpeed === speed ? 'bg-indigo-600 text-white font-bold' : 'hover:bg-slate-800 text-slate-300'
                                }`}
                              >
                                <span>{speed === '1x' ? 'Normal' : speed}</span>
                                {playbackSpeed === speed && <CheckCircle className="h-2.5 w-2.5 text-white shrink-0 ml-1.5" />}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <button 
                        onClick={handleFullscreenToggle}
                        className="text-white hover:text-indigo-400 transition-colors cursor-pointer bg-transparent border-0 p-0"
                      >
                        <Maximize className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Lesson Navigation Footer */}
              <div className="flex items-center justify-between mt-3.5 pt-3.5 border-t border-slate-100">
                <button 
                  onClick={handlePrevLesson}
                  disabled={activeLessonIndex <= 0}
                  className={`flex items-center gap-1 border border-slate-200 hover:bg-slate-50 text-slate-650 rounded-lg py-1 px-3 text-[9px] font-bold shadow-sm transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                  <ArrowLeft className="h-3 w-3 text-slate-400" />
                  <span>Previous Lesson</span>
                </button>
                <button 
                  onClick={handleNextLesson}
                  disabled={activeLessonIndex >= allLessons.length - 1}
                  className={`flex items-center gap-1 border border-slate-250 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg py-1 px-3 text-[9px] font-bold shadow-sm transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                  <span>Next Lesson</span>
                  <ChevronRight className="h-3 w-3 text-indigo-500" />
                </button>
              </div>
            </div>

            {/* Lesson bottom info tabs */}
            <div className="bg-white border border-slate-200/60 rounded-xl p-5 md:p-6 shadow-sm flex-1">
              {/* Tabs bar */}
              <div className="flex items-center gap-4 border-b border-slate-100 pb-2 mb-3 select-none">
                {([
                  { key: 'overview', label: 'Overview' },
                  { key: 'notes', label: 'Notes' }
                ] as const).map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setPlayerTab(tab.key)}
                    className={`pb-1 text-[9.5px] font-semibold transition-colors relative cursor-pointer ${playerTab === tab.key ? 'text-indigo-600 font-black' : 'text-slate-500 hover:text-slate-800'
                      }`}
                  >
                    {tab.label}
                    {playerTab === tab.key && (
                      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-indigo-600 rounded-full" />
                    )}
                  </button>
                ))}
              </div>

              {/* Tab contents */}
              {playerTab === 'overview' && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-[11px] md:text-[12px] font-black text-slate-850">About this lesson</h4>
                    <p className="text-[10px] md:text-[11px] text-slate-500 font-semibold leading-relaxed mt-1.5">
                      In this lesson, you will learn about React components, props, and how to pass data between components. 
                      We will cover class components vs functional components, custom component creation, prop passing dynamics, 
                      and rendering lists using props maps.
                    </p>
                  </div>
                  {/* Metadata boxes */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                    <div className="bg-slate-50 border border-slate-100 rounded-lg p-1.5 md:p-2 flex flex-col justify-center min-w-0">
                      <span className="text-[7px] md:text-[7.5px] text-slate-400 font-black uppercase tracking-wider block">Duration</span>
                      <span className="text-[9px] md:text-[9.5px] font-black text-slate-700 mt-0.5 block">24 Min 35 Sec</span>
                    </div>
                    <div className="bg-slate-50 border border-slate-100 rounded-lg p-1.5 md:p-2 flex flex-col justify-center min-w-0">
                      <span className="text-[7px] md:text-[7.5px] text-slate-400 font-black uppercase tracking-wider block">Video Size</span>
                      <span className="text-[9px] md:text-[9.5px] font-black text-slate-700 mt-0.5 block">720p (HD)</span>
                    </div>
                    <div className="bg-slate-50 border border-slate-100 rounded-lg p-1.5 md:p-2 flex flex-col justify-center min-w-0">
                      <span className="text-[7px] md:text-[7.5px] text-slate-400 font-black uppercase tracking-wider block">Last Updated</span>
                      <span className="text-[9px] md:text-[9.5px] font-black text-slate-700 mt-0.5 block">May 10, 2025</span>
                    </div>
                    <div className="bg-slate-50 border border-slate-100 rounded-lg p-1.5 md:p-2 flex items-center gap-1.5 min-w-0">
                      <div className="h-5.5 w-5.5 md:h-6 w-6 rounded-full overflow-hidden shrink-0 shadow-xs border border-indigo-100">
                        <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" alt="Neha Sharma" className="h-full w-full object-cover" />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[7px] md:text-[7.5px] text-slate-400 font-black uppercase tracking-wider block leading-none">Instructor</span>
                        <span className="text-[9px] font-black text-slate-700 truncate mt-1 block leading-none">{selectedCourse.instructor}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {playerTab === 'notes' && (
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black text-slate-800">Add Notes for this Lesson</h4>
                  <textarea
                    placeholder="Type your notes here..."
                    value={notesText}
                    onChange={(e) => setNotesText(e.target.value)}
                    className="w-full h-20 border border-slate-250 rounded-lg p-2 text-[9.5px] font-medium outline-none focus:border-indigo-500 shadow-xs"
                  />
                  <button
                    onClick={() => {
                      if (notesText.trim()) {
                        alert('Note saved successfully!');
                        setNotesText('');
                      }
                    }}
                    className="bg-indigo-650 hover:bg-indigo-700 text-white rounded-lg py-1 px-3 text-[9px] font-bold cursor-pointer transition-colors shadow-xs"
                  >
                    Save Note
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right: Course Content Accordions */}
          <div className="lg:col-span-4 bg-white border border-slate-200/60 rounded-xl p-4 shadow-sm select-none flex flex-col h-full">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3.5">
              <div>
                <h3 className="text-[9.5px] font-black text-slate-800 uppercase tracking-wider">Course Content</h3>
                <span className="text-[8px] text-slate-400 font-bold block mt-0.5">
                  {completedModulesCount} of {totalModulesCount} modules completed
                </span>
              </div>
            </div>

            {/* Modules list */}
            <div className="space-y-2 overflow-y-auto [&::-webkit-scrollbar]:hidden flex-1">
              {modules.map((mod, modIdx) => {
                const isExpanded = !!expandedModules[modIdx];
                return (
                  <div key={modIdx} className="border border-slate-100 rounded-xl overflow-hidden bg-white">
                    {/* Header */}
                    <button
                      onClick={() => setExpandedModules({ ...expandedModules, [modIdx]: !isExpanded })}
                      className="w-full p-3 flex items-center justify-between bg-slate-50/40 hover:bg-slate-50 transition-colors text-left border-none cursor-pointer"
                    >
                      <div className="min-w-0 pr-2">
                        <span className="text-[9px] font-black text-slate-800 leading-tight block">{mod.name}</span>
                        <span className="text-[7.5px] text-slate-400 font-semibold block mt-1">
                          {mod.completedLessons} / {mod.totalLessons} Lessons Completed
                        </span>
                      </div>
                      <ChevronDown className={`h-3 w-3 text-slate-450 shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    </button>

                    {/* Lessons (expanded) */}
                    {isExpanded && (
                      <div className="divide-y divide-slate-50 border-t border-slate-100">
                        {mod.lessons.map((les, lesIdx) => {
                          const isActive = activeLessonName === les.name;
                          const isLocked = les.isLocked;
                          return (
                            <button
                              key={lesIdx}
                              disabled={isLocked}
                              onClick={() => {
                                if (!isLocked) {
                                  setActiveLessonName(les.name);
                                  setVideoPlaying(true);
                                }
                              }}
                              className={`w-full p-2.5 flex items-center justify-between text-left border-none cursor-pointer transition-colors ${isActive
                                ? 'bg-indigo-50/50 hover:bg-indigo-50/80'
                                : isLocked
                                  ? 'bg-slate-50/20 cursor-not-allowed opacity-60'
                                  : 'hover:bg-slate-55/35'
                                }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                {/* Icon */}
                                {les.isCompleted ? (
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                                ) : isActive ? (
                                  <div className="h-3.5 w-3.5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 border border-indigo-200">
                                    <Play className="h-2 w-2 fill-current ml-0.5" />
                                  </div>
                                ) : isLocked ? (
                                  <Lock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                                ) : (
                                  <div className="h-3.5 w-3.5 rounded-full bg-slate-55 text-slate-450 flex items-center justify-center shrink-0 border border-slate-150">
                                    <Play className="h-2 w-2 fill-current ml-0.5" />
                                  </div>
                                )}
                                <span className={`text-[8.5px] truncate ${isActive ? 'font-black text-indigo-700' : 'font-bold text-slate-655'}`}>
                                  {les.name}
                                </span>
                              </div>
                              <span className="text-[7.5px] text-slate-400 font-mono font-bold shrink-0 ml-1">
                                {isLocked ? 'Locked' : les.duration}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };


  if (selectedCourse) {
    return renderCoursePlayer();
  }

  return (
    <div className="px-4 pt-3 pb-8 md:px-6 md:pb-12 bg-[#f8fafc] flex-1 flex flex-col space-y-2 overflow-y-auto font-sans [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">

      {/* Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-semibold select-none">
        <Link href="/student/dashboard" className="flex items-center gap-1 hover:text-blue-600 transition-colors">
          <Home className="h-3 w-3 text-slate-400" />
          <span>Dashboard</span>
        </Link>
        <ChevronRight className="h-2.5 w-2.5 text-slate-300" />
        <span className="text-blue-600 font-bold">My Courses</span>
      </div>

      {/* Page Title */}
      <div className="flex items-center gap-2">
        <div className="p-1.5 bg-[#eff2ff] text-[#4f46e5] rounded-lg border border-[#e0e7ff] shadow-xs">
          <BookOpen className="h-4 w-4" />
        </div>
        <div>
          <h1 className="text-sm font-black text-slate-800 tracking-tight leading-tight">My Courses</h1>
          <p className="text-[9px] text-slate-500 font-medium mt-0.5">
            View and manage all your enrolled courses.
          </p>
        </div>
      </div>

      {/* KPI Row (4 Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 flex-shrink-0">
        {/* Enrolled Courses */}
        <div
          onClick={() => setActiveTab('All')}
          className={`bg-white border rounded-xl py-2.5 px-3.5 shadow-sm flex items-center gap-3 card-hover-indigo cursor-pointer transition-all duration-300 ${activeTab === 'All'
            ? 'border-indigo-500 ring-2 ring-indigo-500/10 shadow-md bg-indigo-50/10'
            : 'border-slate-200/60 hover:border-slate-300'
            }`}
        >
          <div className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-lg bg-[#eff2ff] text-[#4f46e5] border border-[#e0e7ff]">
            <BookOpen className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-[11px] text-slate-500 font-medium leading-none">Enrolled Courses</span>
            <span className="text-[11px] font-medium text-slate-800 leading-none mt-1">{enrolledCount}</span>
            <div className="flex items-center gap-1 mt-1">
              <span className="h-1 w-1 rounded-full bg-emerald-500" />
              <span className="text-[11px] font-medium text-emerald-600 leading-none">Active</span>
            </div>
          </div>
        </div>

        {/* In Progress */}
        <div
          onClick={() => setActiveTab('In Progress')}
          className={`bg-white border rounded-xl py-2.5 px-3.5 shadow-sm flex items-center gap-3 card-hover-blue cursor-pointer transition-all duration-300 ${activeTab === 'In Progress'
            ? 'border-blue-500 ring-2 ring-blue-500/10 shadow-md bg-blue-50/10'
            : 'border-slate-200/60 hover:border-slate-300'
            }`}
        >
          <div className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-lg bg-[#eff6ff] text-[#2563eb] border border-[#dbeafe]">
            <Clock className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-[11px] text-slate-500 font-medium leading-none">In Progress</span>
            <span className="text-[11px] font-medium text-slate-800 leading-none mt-1">{inProgressCount}</span>
            <span className="text-[11px] font-medium text-[#2563eb] leading-none mt-1 block">
              {enrolledCount > 0 ? Math.round((inProgressCount / enrolledCount) * 100) : 0}%
            </span>
          </div>
        </div>

        {/* Completed */}
        <div
          onClick={() => setActiveTab('Completed')}
          className={`bg-white border rounded-xl py-2.5 px-3.5 shadow-sm flex items-center gap-3 card-hover-emerald cursor-pointer transition-all duration-300 ${activeTab === 'Completed'
            ? 'border-emerald-500 ring-2 ring-emerald-500/10 shadow-md bg-emerald-50/10'
            : 'border-slate-200/60 hover:border-slate-300'
            }`}
        >
          <div className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-lg bg-[#f0fdf4] text-[#16a34a] border border-[#dcfce7]">
            <Trophy className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-[11px] text-slate-500 font-medium leading-none">Completed</span>
            <span className="text-[11px] font-medium text-slate-800 leading-none mt-1">{completedCount}</span>
            <span className="text-[11px] font-medium text-[#16a34a] leading-none mt-1 block">
              {enrolledCount > 0 ? Math.round((completedCount / enrolledCount) * 100) : 0}%
            </span>
          </div>
        </div>

        {/* Dropped */}
        <div
          onClick={() => setActiveTab('Dropped')}
          className={`bg-white border rounded-xl py-2.5 px-3.5 shadow-sm flex items-center gap-3 card-hover-rose cursor-pointer transition-all duration-300 ${activeTab === 'Dropped'
            ? 'border-rose-500 ring-2 ring-rose-500/10 shadow-md bg-rose-50/10'
            : 'border-slate-200/60 hover:border-slate-300'
            }`}
        >
          <div className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600 border border-rose-100">
            <AlertCircle className="h-4.5 w-4.5" />
          </div>
          <div className="flex flex-col justify-center min-w-0">
            <span className="text-[11px] text-slate-500 font-medium leading-none">Dropped</span>
            <span className="text-[11px] font-medium text-slate-800 leading-none mt-1">{droppedCount}</span>
            <span className="text-[11px] font-medium text-rose-600 leading-none mt-1 block">
              {enrolledCount > 0 ? Math.round((droppedCount / enrolledCount) * 100) : 0}%
            </span>
          </div>
        </div>
      </div>

      {/* Consolidated Card Container (Tabs + Course Rows) */}
      <div className="bg-white border border-slate-200/60 rounded-xl shadow-sm flex flex-col divide-y divide-slate-100">
        {/* Tabs Row (Inside Card) */}
        <div className="flex items-center px-4 pt-3.5 bg-slate-50/5 flex-shrink-0">
          {/* Left Tabs */}
          <div className="flex items-center gap-16 overflow-x-auto select-none [&::-webkit-scrollbar]:hidden">
            {(['All', 'In Progress', 'Completed', 'Dropped'] as const).map((tab) => {
              const tabName = tab === 'All' ? 'All Courses' : tab;
              const isTabActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`pb-2.5 text-[11px] font-semibold whitespace-nowrap transition-colors relative cursor-pointer ${isTabActive ? 'text-[#4f46e5]' : 'text-slate-500 hover:text-slate-800'
                    }`}
                >
                  {tabName}
                  {isTabActive && (
                    <div className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#4f46e5] rounded-t-full shadow-[0_-1px_4px_rgba(79,70,229,0.3)]"></div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Course Rows or Empty State */}
        <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] divide-y divide-slate-100">
          {filteredCourses.length > 0 ? (
            filteredCourses.map((course) => {
              const themeStyle = getThemeClasses(course.theme);
              return (
                <div
                  key={course.id}
                  onClick={() => setSelectedCourse(course)}
                  className="p-3.5 hover:bg-slate-50/50 cursor-pointer transition-colors duration-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                >
                  {/* Left block containing Thumbnail and Details */}
                  <div className="flex flex-1 items-center gap-2.5">
                    {/* Thumbnail Mockup */}
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center border shrink-0 relative overflow-hidden select-none ${themeStyle.bg} ${themeStyle.border}`}>
                      {course.theme === 'indigo' && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <div className="w-8 h-5.5 bg-slate-900 rounded border border-slate-800 flex flex-col items-center justify-center shadow-md relative">
                            <span className="text-[5px] font-bold text-indigo-400 font-mono leading-none">&lt;/&gt;</span>
                            <div className="absolute -bottom-0.5 -right-0.5 h-2 w-2 bg-indigo-500 rounded-full border border-white flex items-center justify-center text-[4px] text-white">
                              ⚙️
                            </div>
                          </div>
                        </div>
                      )}
                      {course.theme === 'blue' && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <svg className="w-5.5 h-5.5 text-[#2563eb]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <circle cx="12" cy="12" r="10" />
                            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" fill="currentColor" fillOpacity="0.15" />
                            <path d="M2 12h20" />
                          </svg>
                        </div>
                      )}
                      {course.theme === 'emerald' && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <svg className="w-5.5 h-5.5 text-[#16a34a]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="3" width="18" height="18" rx="2" strokeDasharray="3 3" />
                            <circle cx="9" cy="9" r="2.5" fill="currentColor" fillOpacity="0.2" />
                            <circle cx="15" cy="15" r="2.5" fill="currentColor" fillOpacity="0.2" />
                            <path d="m11 13 2-2" />
                          </svg>
                        </div>
                      )}
                    </div>

                    {/* Course Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                        <h3 className="text-[9.5px] font-black text-slate-800 tracking-tight leading-tight">{course.title}</h3>
                        <span className="text-[8px] text-slate-400 font-semibold tracking-wide block">{course.code}</span>
                      </div>

                      {/* Metadata Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-2 gap-y-1 mt-1">
                        {/* Instructor */}
                        <div className="flex items-start gap-1 min-w-0">
                          <User className="h-2.5 w-2.5 text-slate-400 mt-0.5 shrink-0" />
                          <div className="min-w-0">
                            <span className="text-[7.5px] text-slate-400 font-bold block leading-none">Instructor</span>
                            <span className="text-[8px] font-bold text-slate-700 leading-tight mt-0.5 truncate block">{course.instructor}</span>
                          </div>
                        </div>

                        {/* Batch */}
                        <div className="flex items-start gap-1 min-w-0">
                          <CalendarDays className="h-2.5 w-2.5 text-slate-400 mt-0.5 shrink-0" />
                          <div className="min-w-0">
                            <span className="text-[7.5px] text-slate-400 font-bold block leading-none">Batch</span>
                            <span className="text-[8px] font-bold text-slate-700 leading-tight mt-0.5 truncate block">{course.batch}</span>
                          </div>
                        </div>

                        {/* Duration */}
                        <div className="flex items-start gap-1 min-w-0">
                          <Clock className="h-2.5 w-2.5 text-slate-400 mt-0.5 shrink-0" />
                          <div className="min-w-0">
                            <span className="text-[7.5px] text-slate-400 font-bold block leading-none">Duration</span>
                            <span className="text-[8px] font-bold text-slate-700 leading-tight mt-0.5 truncate block">{course.duration}</span>
                          </div>
                        </div>

                        {/* Start Date */}
                        <div className="flex items-start gap-1 min-w-0">
                          <CalendarDays className="h-2.5 w-2.5 text-slate-400 mt-0.5 shrink-0" />
                          <div className="min-w-0">
                            <span className="text-[7.5px] text-slate-400 font-bold block leading-none">Start Date</span>
                            <span className="text-[8px] font-bold text-slate-700 leading-tight mt-0.5 truncate block">{course.startDate}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar & Action Buttons Block */}
                  <div className="flex flex-col sm:flex-row sm:items-center lg:justify-end gap-3 lg:w-[280px] shrink-0 border-t border-slate-100 pt-2 lg:pt-0 lg:border-t-0">
                    {/* Course Progress */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between text-[8px] font-bold text-slate-500 mb-0.5">
                        <span>Course Progress</span>
                        <span className={`font-black ${themeStyle.text}`}>{course.progress}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-0.5 overflow-hidden">
                        <div className={`h-full rounded-full ${themeStyle.progressBg}`} style={{ width: `${course.progress}%` }} />
                      </div>
                      <span className="text-[7.5px] text-slate-400 mt-0.5 block font-medium">
                        {course.modulesCompleted} of {course.totalModules} modules completed
                      </span>
                    </div>

                    {/* Actions Buttons */}
                    <div className="shrink-0 w-full sm:w-auto min-w-[110px]">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (course.status === 'Completed') {
                            handleDownloadCourseCertificate(course, e);
                          } else {
                            setSelectedCourse(course);
                          }
                        }}
                        className={`w-full flex items-center justify-center gap-1 rounded-lg py-1.5 px-3 text-[8.5px] font-bold border transition-colors shadow-xs cursor-pointer ${themeStyle.btnBg}`}
                      >
                        {course.status === 'Completed' ? (
                          <>
                            <Trophy className="h-2.5 w-2.5 shrink-0" />
                            <span>Download Certificate</span>
                          </>
                        ) : course.status === 'Dropped' ? (
                          <>
                            <Activity className="h-2.5 w-2.5 shrink-0" />
                            <span>Re-Enroll Course</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-2.5 w-2.5 fill-current shrink-0" />
                            <span>Continue Learning</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            /* Premium Empty State UI */
            <div className="py-12 px-6 flex flex-col items-center justify-center text-center">
              <div className="h-14 w-14 rounded-full bg-slate-50 flex items-center justify-center border border-slate-100 shadow-xs mb-4">
                <BookOpenText className="h-6 w-6 text-slate-400" />
              </div>
              <h3 className="text-[13px] font-black text-slate-800">No courses to display</h3>
              <p className="text-[10.5px] text-slate-400 font-medium max-w-xs mt-1 leading-normal">
                There are no courses matching your selected tab category. All active courses are listed in the 'All' and 'In Progress' tabs.
              </p>
            </div>
          )}
        </div>
      </div>


    </div>
  );
}
