"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  RefreshCcw,
  ChevronLeft,
  ChevronRight,
  Video,
  MapPin,
  X,
  Eye,
} from "lucide-react";
import { SchedulePageData, ClassItem } from "./types";
import { formatTimeRange, formatDateLabel } from "../my-classes/mapper";

// Design System Components
import PageHeader from "@/components/ui/PageHeader";
import KpiCard from "@/components/ui/KpiCard";
import Card from "@/components/ui/card";
import Badge from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import TrainerPageLayout from "@/components/ui/TrainerPageLayout";
import ListCard from "@/components/ui/ListCard";
import { useUIStore } from "@/store/uiStore";

interface ScheduleClientProps {
  initialData: SchedulePageData;
}

export default function ScheduleClient({ initialData }: ScheduleClientProps) {
  const { classes, stats } = initialData;
  const { sidebarOpen } = useUIStore();

  const gridClass = sidebarOpen
    ? "grid grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-4 min-[1440px]:grid-cols-5 gap-5 mb-6 flex-shrink-0"
    : "grid grid-cols-1 min-[400px]:grid-cols-2 lg:grid-cols-4 min-[1440px]:grid-cols-5 gap-5 mb-6 flex-shrink-0";

  const card123Class = "col-span-1";
  const card45Class = "col-span-1";

  const [currentView, setCurrentView] = useState<"Month" | "Week" | "Day">("Month");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewingClass, setViewingClass] = useState<ClassItem | null>(null);

  // Client-side pagination state for Scheduled Classes
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 5;
  const totalPages = Math.ceil(classes.length / PAGE_SIZE) || 1;
  const activePage = Math.min(currentPage, totalPages);

  const paginatedClasses = useMemo(() => {
    const startIndex = (activePage - 1) * PAGE_SIZE;
    return classes.slice(startIndex, startIndex + PAGE_SIZE);
  }, [classes, activePage]);

  // Keyboard accessibility: close modal on Escape keypress
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setViewingClass(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const calendarDays = useMemo(() => {
    const days = [];
    const prevMonthDays = getDaysInMonth(year, month - 1);
    for (let i = 0; i < firstDay; i++) {
      days.push({ date: prevMonthDays - firstDay + i + 1, isPrev: true });
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ date: i, isCurrent: true });
    }
    const totalSlots = Math.ceil(days.length / 7) * 7;
    for (let i = days.length; i < totalSlots; i++) {
      days.push({ date: i - days.length + 1, isNext: true });
    }
    return days;
  }, [year, month, daysInMonth, firstDay]);

  // Matches live classes to dates, returns all matching classes for the cell
  const getClassesForDay = (day: number, isCurrent: boolean): ClassItem[] => {
    if (!isCurrent) return [];
    return classes.filter((c) => {
      const d = new Date(c.startsAt);
      return d.getDate() === day && d.getMonth() === month && d.getFullYear() === year;
    });
  };

  // Selected Day's Classes for Day view
  const selectedDayClasses = useMemo(() => {
    return classes.filter((c) => {
      const d = new Date(c.startsAt);
      return (
        d.getDate() === currentDate.getDate() &&
        d.getMonth() === currentDate.getMonth() &&
        d.getFullYear() === currentDate.getFullYear()
      );
    });
  }, [classes, currentDate]);

  // Today's Classes for sidebar
  const todayClasses = useMemo(() => {
    const today = new Date();
    return classes.filter((c) => {
      const d = new Date(c.startsAt);
      return d.getDate() === today.getDate() && d.getMonth() === today.getMonth() && d.getFullYear() === today.getFullYear();
    });
  }, [classes]);

  // Upcoming classes (startsAt > now)
  const upcomingClasses = useMemo(() => {
    const now = new Date().getTime();
    return classes.filter((c) => new Date(c.startsAt).getTime() > now).slice(0, 5);
  }, [classes]);

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "Live":
        return "active";
      case "Upcoming":
        return "scheduled";
      case "Completed":
        return "completed";
      case "Cancelled":
        return "cancelled";
      default:
        return "default";
    }
  };

  const handleCellClick = (day: number, isCurrent: boolean) => {
    if (!isCurrent) return;
    const newDate = new Date(year, month, day);
    setCurrentDate(newDate);
    setCurrentView("Day");
  };

  // Pagination details
  const startIdx = classes.length > 0 ? (activePage - 1) * PAGE_SIZE + 1 : 0;
  const endIdx = Math.min(activePage * PAGE_SIZE, classes.length);

  return (
    <TrainerPageLayout scrollable={true} className="pb-8 pr-2">
      {/* Header section */}
      <PageHeader title="Schedule" description="Manage your class schedule, view upcoming classes and plan your sessions." />

      {/* Top KPI Cards Row */}
      <div className={gridClass}>
        <KpiCard className={card123Class} title="Total Classes" value={stats.totalClasses} icon={Calendar} color="text-[#613AF5]" bgColor="bg-[#F5F2FF]" />
        <KpiCard className={card123Class} title="Upcoming" value={stats.upcomingClasses} icon={Clock} color="text-indigo-600" bgColor="bg-indigo-50" />
        <KpiCard className={card123Class} title="Completed" value={stats.completedClasses} icon={CheckCircle2} color="text-emerald-600" bgColor="bg-emerald-50" />
        <KpiCard className={card45Class} title="Cancelled" value={stats.cancelledClasses} icon={XCircle} color="text-rose-600" bgColor="bg-rose-50" />
        <KpiCard className={card45Class} title="Rescheduled" value={stats.rescheduledClasses} icon={RefreshCcw} color="text-[#F59E0B]" bgColor="bg-[#FFF4E5]" />
      </div>

      {/* Main Layout Wrappers */}
      <div className="flex flex-col lg:flex-row gap-5 items-stretch">
        {/* Left Column (Main Content) */}
        <div className="flex flex-col flex-1 min-w-0">
          {/* Calendar Widget */}
          <Card className="flex flex-col min-h-[500px]">
            <div className="flex flex-wrap items-center justify-between mb-4 gap-2 border-b border-[#e2e8f0] pb-3">
              <div className="flex items-center gap-1.5 bg-[#FAFBFD] p-1 rounded-xl border border-[#e2e8f0]">
                {["Month", "Week", "Day"].map((view) => (
                  <button
                    key={view}
                    onClick={() => setCurrentView(view as "Month" | "Week" | "Day")}
                    className={cn(
                      "px-4 py-1.5 rounded-lg text-[10px] font-extrabold transition-all cursor-pointer",
                      currentView === view
                        ? "bg-[#613AF5] text-white shadow-xs"
                        : "text-[#64748B] hover:text-[#1E1B4B] hover:bg-slate-100"
                    )}
                  >
                    {view} View
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-4">
                {currentView === "Month" && (
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
                      className="w-7 h-7 flex items-center justify-center text-[#64748B] hover:text-[#1E1B4B] border border-[#e2e8f0] rounded-xl bg-white cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="w-4.5 h-4.5" />
                    </button>
                    <span className="text-[12.5px] font-extrabold text-[#1E1B4B] w-32 text-center">
                      {currentDate.toLocaleString("default", { month: "long", year: "numeric" })}
                    </span>
                    <button
                      onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
                      className="w-7 h-7 flex items-center justify-center text-[#64748B] hover:text-[#1E1B4B] border border-[#e2e8f0] rounded-xl bg-white cursor-pointer transition-colors"
                    >
                      <ChevronRight className="w-4.5 h-4.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {currentView === "Month" && (
              <div className="flex flex-col flex-1 min-h-0 overflow-x-auto">
                <div className="min-w-[700px] flex flex-col flex-1 min-h-0">
                  {/* Calendar Grid Header */}
                  <div className="grid grid-cols-7 border-b border-[#e2e8f0] pb-2 mb-2">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                      <div key={day} className="text-[10px] font-extrabold text-[#64748B] text-center uppercase tracking-wider">
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Calendar Grid Body */}
                  <div className="grid grid-cols-7 gap-y-1.5 flex-grow">
                    {calendarDays.map((dayObj, i) => {
                      const today = new Date();
                      const isToday =
                        dayObj.isCurrent &&
                        dayObj.date === today.getDate() &&
                        month === today.getMonth() &&
                        year === today.getFullYear();
                      const dayClasses = getClassesForDay(dayObj.date, !!dayObj.isCurrent);
                      const isBorderRight = (i + 1) % 7 !== 0;

                      return (
                        <div
                          key={i}
                          onClick={() => handleCellClick(dayObj.date, !!dayObj.isCurrent)}
                          className={cn(
                            "h-[65px] border-b p-1.5 relative group flex flex-col items-center justify-start transition-colors rounded-xl",
                            isBorderRight ? "border-r border-[#f1f5f9]" : "",
                            dayObj.isCurrent ? "hover:bg-[#F8FAFC] cursor-pointer" : "opacity-40",
                            isToday ? "bg-[#F5F2FF] border border-[#e9d5ff]" : ""
                          )}
                        >
                          {isToday ? (
                            <span className="text-[11px] font-extrabold text-white bg-[#613AF5] w-5.5 h-5.5 flex items-center justify-center rounded-full leading-none flex-shrink-0">
                              {dayObj.date}
                            </span>
                          ) : (
                            <span
                              className={cn(
                                "text-[11px] font-bold text-center block leading-none flex-shrink-0",
                                dayObj.isCurrent ? "text-[#1E1B4B]" : "text-[#94A3B8]"
                              )}
                            >
                              {dayObj.date}
                            </span>
                          )}

                          {dayClasses.length > 0 && (
                            <div className="mt-1 flex items-center justify-center gap-1 select-none w-full leading-none flex-wrap max-w-full">
                              {dayClasses.slice(0, 3).map((cls) => {
                                let dotBg = "bg-[#613AF5]"; // Upcoming / Default
                                if (cls.status === "Completed") dotBg = "bg-[#10B981]";
                                else if (cls.status === "Cancelled") dotBg = "bg-[#F43F5E]";
                                else if (cls.status === "Live") dotBg = "bg-[#10B981]";
                                
                                return (
                                  <span 
                                    key={cls.id} 
                                    className={cn("w-1.5 h-1.5 rounded-full flex-shrink-0", dotBg)} 
                                    title={`${cls.topic} (${cls.status})`}
                                  />
                                );
                              })}
                              {dayClasses.length > 3 && (
                                <span className="text-[8px] font-black text-[#613AF5] leading-none">
                                  +{dayClasses.length - 3}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {currentView === "Week" && (
              <div className="flex flex-col flex-1 min-h-0 overflow-x-auto">
                <div className="min-w-[700px] flex flex-col flex-1 min-h-0">
                  <div className="grid grid-cols-7 border-b border-[#e2e8f0] pb-2 mb-2">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                      <div key={day} className="text-[10px] font-extrabold text-[#64748B] text-center uppercase tracking-wider">
                        {day}
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-1.5 flex-1 overflow-y-auto no-scrollbar">
                    {(() => {
                      const currentDay = currentDate.getDay();
                      const startOfWeek = new Date(currentDate);
                      startOfWeek.setDate(currentDate.getDate() - currentDay);

                      return Array.from({ length: 7 }).map((_, index) => {
                        const cellDate = new Date(startOfWeek);
                        cellDate.setDate(startOfWeek.getDate() + index);
                        const isCurrentMonth = cellDate.getMonth() === month;
                        const dayClasses = getClassesForDay(cellDate.getDate(), isCurrentMonth);
                        const today = new Date();
                        const isToday =
                          cellDate.getDate() === today.getDate() &&
                          cellDate.getMonth() === today.getMonth() &&
                          cellDate.getFullYear() === today.getFullYear();

                        return (
                          <div
                            key={index}
                            onClick={() => handleCellClick(cellDate.getDate(), isCurrentMonth)}
                            className={cn(
                              "border border-[#f1f5f9] p-2 relative group hover:bg-[#F8FAFC] transition-colors cursor-pointer min-h-[220px] rounded-xl text-left",
                              isToday ? "bg-[#F5F2FF] border-[#e9d5ff]" : "",
                              isCurrentMonth ? "" : "opacity-40"
                            )}
                          >
                            <span
                              className={cn(
                                "text-[12px] font-bold block mb-2",
                                isToday
                                  ? "text-white bg-[#613AF5] w-6 h-6 flex items-center justify-center rounded-full leading-none"
                                  : "text-[#1E1B4B]"
                              )}
                            >
                              {cellDate.getDate()}
                            </span>

                            {dayClasses.length > 0 && (
                              <div className="flex flex-col gap-1.5">
                                {dayClasses.slice(0, 3).map((item) => (
                                  <div key={item.id} className="bg-[#613AF5]/10 border border-[#613AF5]/20 p-2 rounded-xl truncate">
                                    <div className="text-[8.5px] font-extrabold text-[#613AF5]">
                                      {formatTimeRange(item.startsAt, item.endsAt).split(" – ")[0]}
                                    </div>
                                    <div className="text-[10px] font-extrabold text-[#1E1B4B] truncate">{item.topic}</div>
                                  </div>
                                ))}
                                {dayClasses.length > 3 && (
                                  <div className="text-[8.5px] text-center text-[#613AF5] font-black leading-none">
                                    +{dayClasses.length - 3} more
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      });
                    })()}
                  </div>
                </div>
              </div>
            )}

            {currentView === "Day" && (
              <div className="flex flex-col flex-grow border border-[#f1f5f9] rounded-2xl overflow-hidden bg-[#FAFBFD] min-h-0">
                <div className="bg-[#F8FAFC] py-3 text-center border-b border-[#e2e8f0] flex items-center justify-between px-4">
                  <button
                    onClick={() => setCurrentDate(new Date(year, month, currentDate.getDate() - 1))}
                    className="text-[#64748B] hover:text-[#1E1B4B] cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <h3 className="text-[13px] font-extrabold text-[#1E1B4B]">{formatDateLabel(currentDate.toISOString())}</h3>
                  <button
                    onClick={() => setCurrentDate(new Date(year, month, currentDate.getDate() + 1))}
                    className="text-[#64748B] hover:text-[#1E1B4B] cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex-grow p-4 overflow-x-auto no-scrollbar flex items-center gap-4 min-h-[200px]">
                  {selectedDayClasses.length === 0 ? (
                    <div className="w-full text-center text-slate-400 font-bold text-[11px] py-12">
                      No classes scheduled for this day.
                    </div>
                  ) : (
                    selectedDayClasses.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => setViewingClass(item)}
                        className="w-[280px] flex-shrink-0 bg-white border border-[#E2E8F0] hover:border-[#613AF5] rounded-2xl p-4 shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between h-[140px] text-left"
                      >
                        <div>
                          <div className="text-[9.5px] font-extrabold text-[#613AF5] mb-1">
                            {formatTimeRange(item.startsAt, item.endsAt)}
                          </div>
                          <h4 className="text-[13px] font-extrabold text-[#1E1B4B] mb-0.5 truncate">{item.topic}</h4>
                          <div className="text-[10px] font-semibold text-[#64748B] truncate">
                            {item.description || "No description"}
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-3 text-[10px] font-semibold text-[#64748B]">
                          <span className="bg-[#FAFBFD] px-2 py-0.5 rounded-lg border border-slate-100 shadow-xs truncate max-w-[130px] font-bold">
                            Batch: {item.batchCode}
                          </span>
                          <span className="flex items-center gap-1 flex-shrink-0">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            {item.mode === "online" ? "Online" : "Offline"}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Legend */}
            <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-[#e2e8f0] pt-3.5 flex-shrink-0">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#613AF5]"></span>
                <span className="text-[9.5px] font-bold text-[#64748B]">Upcoming</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#10B981]"></span>
                <span className="text-[9.5px] font-bold text-[#64748B]">Completed</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#F43F5E]"></span>
                <span className="text-[9.5px] font-bold text-[#64748B]">Cancelled</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Sidebar */}
        <div className="w-full lg:w-[250px] xl:w-[280px] flex-shrink-0 flex flex-col gap-5">
          {/* Today's Classes */}
          <Card className="p-4 flex flex-col h-[240px] lg:flex-1 lg:min-h-0 text-left">
            <h3 className="text-[13px] font-black text-[#1E1B4B] uppercase tracking-wider mb-4 border-b border-[#e2e8f0] pb-2 flex-shrink-0">
              Today's Classes
            </h3>
            <div className="flex-grow overflow-y-auto pr-1 space-y-3 relative [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-200 hover:[&::-webkit-scrollbar-thumb]:bg-[#613AF5]/40 [&::-webkit-scrollbar-thumb]:rounded-full">
              {todayClasses.length === 0 ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-slate-400 font-semibold p-4">
                  <Calendar className="w-8 h-8 text-slate-350 stroke-[1.5] mb-2" />
                  <span className="text-[10.5px] block">No classes today.</span>
                </div>
              ) : (
                todayClasses.map((item) => (
                  <div
                    key={item.id}
                    className="border border-[#e2e8f0] rounded-xl p-2.5 hover:border-[#613AF5]/30 transition-colors shadow-xs bg-[#FAFBFD] cursor-pointer text-left"
                    onClick={() => setViewingClass(item)}
                  >
                    <div className="flex items-start justify-between mb-1.5">
                      <div>
                        <div className="text-[9px] font-extrabold text-[#613AF5] mb-1 tracking-wider uppercase">{item.time}</div>
                        <div className="text-[11.5px] font-extrabold text-[#1E1B4B] leading-tight line-clamp-1">{item.topic}</div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[8.5px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center leading-none">
                        {item.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#64748B]">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" /> {item.mode === "online" ? "Online" : "Offline"}
                      </div>
                      <span className="w-1 h-1 rounded-full bg-[#cbd5e1]"></span>
                      <div className="text-blue-600 font-extrabold bg-blue-50 px-2 rounded-full">{item.batchCode}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Upcoming Classes */}
          <Card className="p-4 flex flex-col h-[240px] lg:flex-1 lg:min-h-0 text-left">
            <h3 className="text-[13px] font-black text-[#1E1B4B] uppercase tracking-wider mb-4 border-b border-[#e2e8f0] pb-2 flex-shrink-0">
              Upcoming Classes
            </h3>
            <div className="flex-grow overflow-y-auto pr-1 space-y-3 relative [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-slate-200 hover:[&::-webkit-scrollbar-thumb]:bg-[#613AF5]/40 [&::-webkit-scrollbar-thumb]:rounded-full">
              {upcomingClasses.length === 0 ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-slate-400 font-semibold p-4">
                  <Calendar className="w-8 h-8 text-slate-350 stroke-[1.5] mb-2" />
                  <span className="text-[10.5px] block">No upcoming classes.</span>
                </div>
              ) : (
                upcomingClasses.map((item) => (
                  <div
                    key={item.id}
                    className="border border-[#e2e8f0] rounded-xl p-2.5 hover:border-[#613AF5]/30 transition-colors shadow-xs bg-[#FAFBFD] cursor-pointer text-left"
                    onClick={() => setViewingClass(item)}
                  >
                    <div className="flex items-start justify-between mb-1.5">
                      <div>
                        <div className="text-[9px] font-extrabold text-[#613AF5] mb-1 tracking-wider uppercase">
                          {formatDateLabel(item.startsAt).split(",")[0]}
                        </div>
                        <div className="text-[11.5px] font-extrabold text-[#1E1B4B] leading-tight line-clamp-1">{item.topic}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#64748B]">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" /> {item.time.split(" – ")[0]}
                      </div>
                      <span className="w-1 h-1 rounded-full bg-[#cbd5e1]"></span>
                      <div className="text-blue-600 font-extrabold bg-blue-50 px-2 rounded-full">{item.batchCode}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Scheduled Classes */}
      <div className="mt-5 flex flex-col bg-white border border-[#E2E8F0] rounded-2xl shadow-sm overflow-hidden transition-all duration-300 hover:border-[#613AF5]/40 hover:shadow-md w-full select-none">
        <div className="p-4 border-b border-[#E2E8F0] flex items-center justify-between flex-shrink-0 bg-white">
          <h3 className="text-[13px] font-black text-[#1E1B4B] uppercase tracking-wider">Scheduled Classes</h3>
        </div>

        <div className="flex-grow p-4 bg-[#FAFBFD] no-scrollbar relative min-h-[140px]">
          <div className="overflow-x-auto pb-2">
            <div className="min-w-[1100px] space-y-3">
              {paginatedClasses.length > 0 ? (
                paginatedClasses.map((cls) => {
                  return (
                    <ListCard
                      key={cls.id}
                      onClick={() => setViewingClass(cls)}
                      className="hover:border-[#613AF5]/60 hover:shadow-md hover:-translate-y-0.5 hover:bg-white p-5 bg-white border border-[#E2E8F0] transition-all duration-300"
                      icon={
                        <div className="w-8 h-8 rounded-lg bg-[#F5F2FF] flex items-center justify-center">
                          <Calendar className="w-4 h-4 text-[#613AF5]" />
                        </div>
                      }
                      title={
                        <h3 className="text-[13px] font-extrabold text-[#1E1B4B] tracking-tight truncate leading-tight">
                          {cls.topic}
                        </h3>
                      }
                      leftBadge={
                        <span className="px-1.5 py-0.5 rounded text-[8px] font-extrabold leading-none bg-blue-50 text-blue-700 border border-blue-100 uppercase tracking-wider">
                          {cls.batchCode}
                        </span>
                      }
                      subtitle={`Course: ${cls.courseName}`}
                      columns={[
                        {
                          label: "Date",
                          content: (
                            <span className="flex items-center gap-1.5 text-slate-700 font-bold whitespace-nowrap">
                              <Calendar className="w-3.5 h-3.5 text-[#94A3B8]" />
                              {formatDateLabel(cls.startsAt).split(",")[0]}
                            </span>
                          ),
                          widthClass: "w-[140px]"
                        },
                        {
                          label: "Time",
                          content: (
                            <span className="flex items-center gap-1.5 text-slate-600 font-semibold whitespace-nowrap">
                              <Clock className="w-3.5 h-3.5 text-[#94A3B8]" />
                              {cls.time}
                            </span>
                          ),
                          widthClass: "w-[120px]"
                        },
                        {
                          label: "Mode",
                          content: cls.mode === "offline" ? (
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[9px] font-extrabold bg-[#D1FAE5] text-[#10B981] border border-[#A7F3D0] uppercase tracking-wider">
                              <MapPin className="w-3 h-3 text-[#10B981]" />
                              Offline
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[9px] font-extrabold bg-[#E0F2FE] text-[#3B82F6] border border-[#BAE6FD] uppercase tracking-wider">
                              <Video className="w-3 h-3 text-[#3B82F6]" />
                              Online
                            </span>
                          ),
                          widthClass: "w-[100px]"
                        },
                        {
                          label: "Status",
                          content: <Badge variant={getStatusBadgeVariant(cls.status)}>{cls.status}</Badge>,
                          widthClass: "w-20"
                        }
                      ]}
                      actions={
                        <Button variant="ghost" size="sm" onClick={() => setViewingClass(cls)} leftIcon={<Eye className="w-3.5 h-3.5" />}>
                          View
                        </Button>
                      }
                    />
                  );
                })
              ) : (
                <div className="flex flex-col items-center justify-center p-12 text-center bg-white border border-[#E2E8F0] rounded-2xl w-full h-[300px] shadow-sm select-none">
                  <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center mb-6">
                    <Calendar className="w-8 h-8 text-slate-400 stroke-[1.5]" />
                  </div>
                  <h3 className="text-[15px] font-extrabold text-[#1E1B4B] mb-1.5 leading-none">
                    No Scheduled Classes
                  </h3>
                  <p className="text-xs font-semibold text-slate-400 max-w-xs leading-relaxed mb-6">
                    There are no classes scheduled for the selected filters.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Pagination Panel */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-[#E2E8F0] bg-white flex-shrink-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={activePage === 1 || classes.length === 0}
            className="text-[11px] h-8 px-3 rounded-lg font-bold text-slate-700 bg-white border border-[#E2E8F0] hover:bg-slate-50 transition cursor-pointer"
          >
            &lt; Previous
          </Button>

          <span className="text-[11.5px] font-extrabold text-[#64748B]">
            {classes.length === 0 ? "Showing 0 to 0 of 0 records" : `Showing ${startIdx} to ${endIdx} of ${classes.length} records`}
          </span>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={activePage === totalPages || totalPages === 0}
            className="text-[11px] h-8 px-3 rounded-lg font-bold text-slate-700 bg-white border border-[#E2E8F0] hover:bg-slate-50 transition cursor-pointer"
          >
            Next &gt;
          </Button>
        </div>
      </div>

      {/* Viewing Details Modal */}
      {viewingClass && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none animate-in fade-in duration-200">
          <div className="bg-white border border-[#E2E8F0] w-full max-w-[420px] rounded-2xl p-6 shadow-2xl relative select-none animate-in fade-in zoom-in-95 duration-200 text-left">
            <button
              onClick={() => setViewingClass(null)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-[16px] font-extrabold text-[#07104d] tracking-tight leading-none mb-1 flex items-center gap-2">
              {viewingClass.topic}
              <span className="px-1.5 py-0.5 rounded text-[8px] font-extrabold leading-none bg-indigo-50 text-indigo-700 border border-indigo-100">
                Class
              </span>
            </h3>
            <span className="text-[10px] font-extrabold text-[#64748B] block mb-4">
              Batch: {viewingClass.batchName} ({viewingClass.batchCode})
            </span>

            <div className="space-y-4 text-[11.5px] font-bold text-[#475569] border-b border-[#F1F5F9] pb-4 mb-4">
              <div>
                <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Description</span>
                <span className="font-semibold text-[#1E293B] block leading-relaxed whitespace-pre-line">
                  {viewingClass.description || "No description provided."}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Class Date</span>
                  <span className="font-bold text-[#1E1B4B]">{viewingClass.date}</span>
                </div>
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Duration</span>
                  <span className="font-bold text-[#1E1B4B]">{viewingClass.duration}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Timings</span>
                  <span className="font-bold text-[#1E1B4B]">{viewingClass.time}</span>
                </div>
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Status</span>
                  <Badge variant={getStatusBadgeVariant(viewingClass.status)}>{viewingClass.status}</Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Room / Location</span>
                  <span className="font-bold text-[#1E1B4B]">
                    {viewingClass.mode === "online" ? "Online" : "Offline"}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">Mode</span>
                  <span className="font-bold text-[#1E1B4B] uppercase">{viewingClass.mode}</span>
                </div>
              </div>
            </div>

            {viewingClass.mode === "online" && viewingClass.meetingUrl && (
              <div className="mb-4 bg-[#FAFBFD] p-3 rounded-xl border border-slate-100">
                <span className="text-[9px] font-extrabold text-[#94A3B8] uppercase block mb-1">Meeting Link</span>
                <a
                  href={viewingClass.meetingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 hover:text-indigo-800 break-all hover:underline text-[11px] font-extrabold flex items-center gap-1.5"
                >
                  <Video className="w-4 h-4" />
                  {viewingClass.meetingUrl}
                </a>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setViewingClass(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </TrainerPageLayout>
  );
}
