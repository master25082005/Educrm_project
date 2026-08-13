"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  Calendar as CalendarIcon,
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
  CalendarDays,
  Sparkles,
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
import DataTable from "@/components/ui/DataTable";
import Pagination from "@/components/ui/Pagination";

interface ScheduleClientProps {
  initialData: SchedulePageData;
}

// Date comparison helper (pure local date, no UTC offset shift)
function isSameDay(d1: Date, d2: Date): boolean {
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  );
}

function formatMonthYear(date: Date): string {
  return date.toLocaleString("default", { month: "long", year: "numeric" });
}

function formatDayFull(date: Date): string {
  return date.toLocaleString("default", { weekday: "long", month: "short", day: "numeric", year: "numeric" });
}

function formatWeekRange(startDate: Date): string {
  const endOfWeek = new Date(startDate);
  endOfWeek.setDate(startDate.getDate() + 6);
  const startStr = startDate.toLocaleString("default", { month: "short", day: "numeric" });
  const endStr = endOfWeek.toLocaleString("default", { month: "short", day: "numeric", year: "numeric" });
  return `${startStr} – ${endStr}`;
}

export default function ScheduleClient({ initialData }: ScheduleClientProps) {
  const { classes, stats } = initialData;

  const [currentView, setCurrentView] = useState<"Month" | "Week" | "Day">("Month");
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [viewingClass, setViewingClass] = useState<ClassItem | null>(null);

  // Filter scheduled classes for the bottom table: ONLY upcoming/scheduled classes
  const upcomingScheduledClasses = useMemo(() => {
    const now = new Date().getTime();
    return classes
      .filter((c) => {
        const status = (c.status || "").toLowerCase();
        if (status === "completed" || status === "cancelled" || status === "rescheduled") {
          return false;
        }
        // Check end time (or start time if endsAt is missing)
        const endTimestamp = c.endsAt ? new Date(c.endsAt).getTime() : new Date(c.startsAt).getTime();
        if (!isNaN(endTimestamp) && endTimestamp < now) {
          return false;
        }
        return true;
      })
      .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  }, [classes]);

  // Client-side pagination state for Scheduled Classes table
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 6;
  const totalPages = Math.ceil(upcomingScheduledClasses.length / PAGE_SIZE) || 1;
  const activePage = Math.min(currentPage, totalPages);

  const paginatedClasses = useMemo(() => {
    const startIndex = (activePage - 1) * PAGE_SIZE;
    return upcomingScheduledClasses.slice(startIndex, startIndex + PAGE_SIZE);
  }, [upcomingScheduledClasses, activePage]);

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

  // Today reference
  const today = useMemo(() => new Date(), []);

  // Calendar dates generation for Month View
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const calendarDays = useMemo(() => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 = Sun
    const prevMonthDays = new Date(year, month, 0).getDate();

    const days: Array<{
      dateObj: Date;
      dayNumber: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      isSelected: boolean;
    }> = [];

    // Previous month padding
    for (let i = 0; i < firstDayIndex; i++) {
      const prevDate = prevMonthDays - firstDayIndex + i + 1;
      const d = new Date(year, month - 1, prevDate);
      days.push({
        dateObj: d,
        dayNumber: prevDate,
        isCurrentMonth: false,
        isToday: isSameDay(d, today),
        isSelected: isSameDay(d, selectedDate),
      });
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      const d = new Date(year, month, i);
      days.push({
        dateObj: d,
        dayNumber: i,
        isCurrentMonth: true,
        isToday: isSameDay(d, today),
        isSelected: isSameDay(d, selectedDate),
      });
    }

    // Next month padding to complete full 35 or 42 grid
    const totalSlots = Math.ceil(days.length / 7) * 7;
    const remaining = totalSlots - days.length;
    for (let i = 1; i <= remaining; i++) {
      const d = new Date(year, month + 1, i);
      days.push({
        dateObj: d,
        dayNumber: i,
        isCurrentMonth: false,
        isToday: isSameDay(d, today),
        isSelected: isSameDay(d, selectedDate),
      });
    }

    return days;
  }, [year, month, today, selectedDate]);

  // Week View start day (Sunday of the current week)
  const weekStart = useMemo(() => {
    const d = new Date(currentDate);
    const dayOfWeek = d.getDay();
    d.setDate(d.getDate() - dayOfWeek);
    return d;
  }, [currentDate]);

  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }).map((_, index) => {
      const d = new Date(weekStart);
      d.setDate(weekStart.getDate() + index);
      return {
        dateObj: d,
        dayName: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][index],
        dayNumber: d.getDate(),
        isToday: isSameDay(d, today),
        isSelected: isSameDay(d, selectedDate),
      };
    });
  }, [weekStart, today, selectedDate]);

  // Helper to get classes for any given Date
  const getClassesForDate = (targetDate: Date): ClassItem[] => {
    return classes.filter((c) => {
      const d = new Date(c.startsAt);
      return !isNaN(d.getTime()) && isSameDay(d, targetDate);
    });
  };

  // Classes for the currently selected date (shown in right contextual panel)
  const selectedDateClasses = useMemo(() => {
    return getClassesForDate(selectedDate);
  }, [classes, selectedDate]);

  // Classes for the Day view
  const dayViewClasses = useMemo(() => {
    return getClassesForDate(currentDate);
  }, [classes, currentDate]);

  // Upcoming classes (startsAt >= now)
  const upcomingClasses = useMemo(() => {
    const now = new Date().getTime();
    return classes
      .filter((c) => {
        const t = new Date(c.startsAt).getTime();
        return !isNaN(t) && t >= now && c.status !== "Cancelled";
      })
      .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())
      .slice(0, 5);
  }, [classes]);

  // Navigation handlers
  const handlePrev = () => {
    if (currentView === "Month") {
      setCurrentDate(new Date(year, month - 1, 1));
    } else if (currentView === "Week") {
      const newD = new Date(currentDate);
      newD.setDate(newD.getDate() - 7);
      setCurrentDate(newD);
    } else {
      const newD = new Date(currentDate);
      newD.setDate(newD.getDate() - 1);
      setCurrentDate(newD);
      setSelectedDate(newD);
    }
  };

  const handleNext = () => {
    if (currentView === "Month") {
      setCurrentDate(new Date(year, month + 1, 1));
    } else if (currentView === "Week") {
      const newD = new Date(currentDate);
      newD.setDate(newD.getDate() + 7);
      setCurrentDate(newD);
    } else {
      const newD = new Date(currentDate);
      newD.setDate(newD.getDate() + 1);
      setCurrentDate(newD);
      setSelectedDate(newD);
    }
  };

  const handleGoToToday = () => {
    const now = new Date();
    setCurrentDate(now);
    setSelectedDate(now);
  };

  const handleSelectDate = (d: Date) => {
    setSelectedDate(d);
    setCurrentDate(d);
  };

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

  const getStatusDotColor = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-[#10B981]";
      case "Cancelled":
        return "bg-[#F43F5E]";
      case "Rescheduled":
        return "bg-[#F59E0B]";
      case "Live":
        return "bg-[#10B981]";
      case "Upcoming":
      default:
        return "bg-[#613AF5]";
    }
  };

  const getStatusPillStyle = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100";
      case "Cancelled":
        return "bg-rose-50 text-rose-700 border-rose-100 hover:bg-rose-100";
      case "Rescheduled":
        return "bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-100";
      case "Live":
        return "bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100";
      case "Upcoming":
      default:
        return "bg-[#613AF5]/10 text-[#613AF5] border-[#613AF5]/20 hover:bg-[#613AF5]/15";
    }
  };

  // Pagination details
  const startIdx = classes.length > 0 ? (activePage - 1) * PAGE_SIZE + 1 : 0;
  const endIdx = Math.min(activePage * PAGE_SIZE, classes.length);

  return (
    <TrainerPageLayout scrollable={true} className="pb-10 pr-2">
      {/* Header Section */}
      <PageHeader
        title="Schedule"
        description="Manage your class schedule, view upcoming classes and plan your sessions."
      />

      {/* 1. TOP KPI CARDS — FIVE CARDS RESPONSIVELY SIZED */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-5 mb-6 w-full flex-shrink-0">
        <KpiCard
          title="Total Classes"
          value={stats.totalClasses}
          icon={CalendarIcon}
          color="text-[#613AF5]"
          bgColor="bg-[#F5F2FF]"
        />
        <KpiCard
          title="Upcoming"
          value={stats.upcomingClasses}
          icon={Clock}
          color="text-indigo-600"
          bgColor="bg-indigo-50"
        />
        <KpiCard
          title="Completed"
          value={stats.completedClasses}
          icon={CheckCircle2}
          color="text-emerald-600"
          bgColor="bg-emerald-50"
        />
        <KpiCard
          title="Cancelled"
          value={stats.cancelledClasses}
          icon={XCircle}
          color="text-rose-600"
          bgColor="bg-rose-50"
        />
        <KpiCard
          title="Rescheduled"
          value={stats.rescheduledClasses}
          icon={RefreshCcw}
          color="text-[#F59E0B]"
          bgColor="bg-[#FFF4E5]"
        />
      </div>

      {/* 2. MAIN CALENDAR & CONTEXTUAL SIDEBAR WRAPPER */}
      <div className="flex flex-col lg:flex-row gap-5 items-stretch">
        
        {/* Left: Interactive Calendar Container */}
        <div className="flex flex-col flex-1 min-w-0">
          <Card className="flex flex-col p-4 sm:p-5 min-h-[540px]">
            
            {/* Calendar Toolbar Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 mb-3 border-b border-[#E2E8F0]">
              
              {/* Left: Month / Week / Day Navigation Controls */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous"
                    className="w-8 h-8 flex items-center justify-center text-[#64748B] hover:text-[#1E1B4B] hover:bg-slate-100 border border-[#E2E8F0] rounded-xl bg-white transition cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next"
                    className="w-8 h-8 flex items-center justify-center text-[#64748B] hover:text-[#1E1B4B] hover:bg-slate-100 border border-[#E2E8F0] rounded-xl bg-white transition cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Dynamic Title */}
                <h2 className="text-[14px] font-extrabold text-[#1E1B4B] tracking-tight px-1.5 min-w-[170px] text-left">
                  {currentView === "Month" && formatMonthYear(currentDate)}
                  {currentView === "Week" && formatWeekRange(weekStart)}
                  {currentView === "Day" && formatDayFull(currentDate)}
                </h2>

                {/* Today Button */}
                <button
                  type="button"
                  onClick={handleGoToToday}
                  aria-label="Go to today"
                  className="px-2.5 py-1 text-[10.5px] font-bold text-[#613AF5] hover:bg-[#613AF5]/10 border border-[#613AF5]/30 rounded-lg bg-white transition cursor-pointer shadow-2xs"
                >
                  Today
                </button>
              </div>

              {/* Right: View Switcher (Month / Week / Day) */}
              <div className="flex items-center gap-1 bg-[#FAFBFD] p-1 rounded-xl border border-[#E2E8F0] self-end sm:self-auto">
                {(["Month", "Week", "Day"] as const).map((view) => (
                  <button
                    key={view}
                    type="button"
                    onClick={() => setCurrentView(view)}
                    className={cn(
                      "px-3.5 py-1.5 rounded-lg text-[10.5px] font-extrabold transition-all cursor-pointer",
                      currentView === view
                        ? "bg-[#613AF5] text-white shadow-xs"
                        : "text-[#64748B] hover:text-[#1E1B4B] hover:bg-slate-100"
                    )}
                  >
                    {view}
                  </button>
                ))}
              </div>

            </div>

            {/* MONTH VIEW */}
            {currentView === "Month" && (
              <div className="flex flex-col flex-1 min-h-0 overflow-x-auto">
                <div className="min-w-[620px] flex flex-col flex-1 min-h-0">
                  
                  {/* Days of Week Header */}
                  <div className="grid grid-cols-7 border-b border-[#E2E8F0] pb-2 mb-1.5">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                      <div
                        key={day}
                        className="text-[10px] font-extrabold text-[#64748B] text-center uppercase tracking-wider"
                      >
                        {day}
                      </div>
                    ))}
                  </div>

                  {/* Monthly 7-Column Grid */}
                  <div className="grid grid-cols-7 gap-1.5 flex-grow">
                    {calendarDays.map((dayItem, i) => {
                      const dayClasses = getClassesForDate(dayItem.dateObj);
                      const isSelected = isSameDay(dayItem.dateObj, selectedDate);

                      return (
                        <div
                          key={i}
                          onClick={() => handleSelectDate(dayItem.dateObj)}
                          className={cn(
                            "min-h-[72px] sm:min-h-[82px] border rounded-xl p-1.5 flex flex-col justify-between transition-all cursor-pointer relative text-left select-none group",
                            isSelected
                              ? "border-[#613AF5] ring-2 ring-[#613AF5]/20 bg-[#FAF9FF]"
                              : dayItem.isCurrentMonth
                              ? "border-[#F1F5F9] bg-white hover:border-[#613AF5]/40 hover:bg-[#FAFBFD]"
                              : "border-transparent bg-slate-50/50 opacity-40 hover:opacity-75"
                          )}
                        >
                          {/* Date Header / Indicator */}
                          <div className="flex items-center justify-between">
                            <span
                              className={cn(
                                "text-[11px] font-extrabold w-5.5 h-5.5 flex items-center justify-center rounded-full leading-none",
                                dayItem.isToday
                                  ? "bg-[#613AF5] text-white shadow-xs"
                                  : isSelected
                                  ? "bg-[#613AF5]/15 text-[#613AF5] font-black"
                                  : dayItem.isCurrentMonth
                                  ? "text-[#1E1B4B]"
                                  : "text-[#94A3B8]"
                              )}
                            >
                              {dayItem.dayNumber}
                            </span>

                            {dayItem.isToday && (
                              <span className="text-[7.5px] font-black uppercase text-[#613AF5] tracking-tight mr-0.5">
                                Today
                              </span>
                            )}
                          </div>

                          {/* Event Indicators in Month Cell */}
                          <div className="mt-1 space-y-1 flex-1 overflow-hidden">
                            {dayClasses.slice(0, 2).map((cls) => (
                              <button
                                key={cls.id}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSelectDate(dayItem.dateObj);
                                  setViewingClass(cls);
                                }}
                                className={cn(
                                  "w-full text-left px-1.5 py-0.5 rounded-md border text-[9px] font-bold truncate flex items-center gap-1 transition-all cursor-pointer block leading-tight",
                                  getStatusPillStyle(cls.status)
                                )}
                                title={`${cls.topic} (${cls.time})`}
                              >
                                <span
                                  className={cn(
                                    "w-1.5 h-1.5 rounded-full flex-shrink-0",
                                    getStatusDotColor(cls.status)
                                  )}
                                />
                                <span className="truncate">{cls.topic}</span>
                              </button>
                            ))}

                            {dayClasses.length > 2 && (
                              <span className="text-[8px] font-black text-[#613AF5] block text-center leading-none">
                                +{dayClasses.length - 2} more
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                </div>
              </div>
            )}

            {/* WEEK VIEW */}
            {currentView === "Week" && (
              <div className="flex flex-col flex-1 min-h-0 overflow-x-auto">
                <div className="min-w-[700px] flex flex-col flex-1 min-h-0">
                  
                  {/* Weekday Column Headers */}
                  <div className="grid grid-cols-7 border-b border-[#E2E8F0] pb-2 mb-2">
                    {weekDays.map((wDay) => {
                      const isSelected = isSameDay(wDay.dateObj, selectedDate);
                      return (
                        <div
                          key={wDay.dayName}
                          onClick={() => handleSelectDate(wDay.dateObj)}
                          className={cn(
                            "flex flex-col items-center justify-center p-1.5 rounded-xl transition cursor-pointer",
                            isSelected
                              ? "bg-[#613AF5]/10 text-[#613AF5]"
                              : "hover:bg-slate-50 text-[#64748B]"
                          )}
                        >
                          <span className="text-[9.5px] font-extrabold uppercase tracking-wider">
                            {wDay.dayName}
                          </span>
                          <span
                            className={cn(
                              "text-[12px] font-extrabold mt-0.5 w-6 h-6 flex items-center justify-center rounded-full leading-none",
                              wDay.isToday
                                ? "bg-[#613AF5] text-white shadow-xs"
                                : isSelected
                                ? "text-[#613AF5] font-black"
                                : "text-[#1E1B4B]"
                            )}
                          >
                            {wDay.dayNumber}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* 7 Days Columns Body */}
                  <div className="grid grid-cols-7 gap-2 flex-grow min-h-[360px]">
                    {weekDays.map((wDay, idx) => {
                      const dayClasses = getClassesForDate(wDay.dateObj);
                      const isSelected = isSameDay(wDay.dateObj, selectedDate);

                      return (
                        <div
                          key={idx}
                          onClick={() => handleSelectDate(wDay.dateObj)}
                          className={cn(
                            "border rounded-xl p-2 flex flex-col gap-2 transition cursor-pointer",
                            isSelected
                              ? "border-[#613AF5] bg-[#FAF9FF]"
                              : "border-[#F1F5F9] bg-[#FAFBFD] hover:border-[#613AF5]/30 hover:bg-white"
                          )}
                        >
                          {dayClasses.length === 0 ? (
                            <div className="flex-1 flex items-center justify-center text-slate-350 text-[10px] font-semibold text-center select-none py-6">
                              No classes
                            </div>
                          ) : (
                            dayClasses.map((cls) => (
                              <div
                                key={cls.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setViewingClass(cls);
                                }}
                                className="bg-white border border-[#E2E8F0] hover:border-[#613AF5] p-2 rounded-xl shadow-2xs hover:shadow-xs transition text-left cursor-pointer flex flex-col justify-between"
                              >
                                <div>
                                  <div className="text-[8.5px] font-extrabold text-[#613AF5] leading-none mb-1">
                                    {cls.time.split(" – ")[0]}
                                  </div>
                                  <div className="text-[10.5px] font-extrabold text-[#1E1B4B] leading-snug line-clamp-2">
                                    {cls.topic}
                                  </div>
                                </div>

                                <div className="mt-2 flex items-center justify-between gap-1 flex-wrap">
                                  <span className="text-[8px] font-extrabold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100">
                                    {cls.batchCode}
                                  </span>
                                  <span
                                    className={cn(
                                      "w-1.5 h-1.5 rounded-full flex-shrink-0",
                                      getStatusDotColor(cls.status)
                                    )}
                                    title={cls.status}
                                  />
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      );
                    })}
                  </div>

                </div>
              </div>
            )}

            {/* DAY VIEW */}
            {currentView === "Day" && (
              <div className="flex flex-col flex-grow border border-[#F1F5F9] rounded-2xl overflow-hidden bg-[#FAFBFD] min-h-[360px]">
                
                {/* Day Header */}
                <div className="bg-[#F8FAFC] py-2.5 px-4 text-center border-b border-[#E2E8F0] flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#64748B]">
                    Showing classes for:
                  </span>
                  <h3 className="text-[13px] font-extrabold text-[#1E1B4B]">
                    {formatDateLabel(currentDate.toISOString())}
                  </h3>
                  <span className="text-[10px] font-extrabold text-[#613AF5] bg-[#613AF5]/10 px-2 py-0.5 rounded-full">
                    {dayViewClasses.length} {dayViewClasses.length === 1 ? "Class" : "Classes"}
                  </span>
                </div>

                {/* Day Class List */}
                <div className="flex-grow p-4 overflow-y-auto space-y-3">
                  {dayViewClasses.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-12 text-center text-slate-400 font-semibold select-none">
                      <CalendarDays className="w-10 h-10 text-slate-300 stroke-[1.5] mb-2" />
                      <span className="text-[12px] font-bold text-[#1E1B4B] block mb-1">
                        No classes scheduled
                      </span>
                      <span className="text-[10px] text-slate-400">
                        There are no training sessions scheduled for this date.
                      </span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {dayViewClasses.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => setViewingClass(item)}
                          className="bg-white border border-[#E2E8F0] hover:border-[#613AF5] rounded-2xl p-4 shadow-2xs hover:shadow-md transition-all cursor-pointer flex flex-col justify-between text-left"
                        >
                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-[9.5px] font-extrabold text-[#613AF5]">
                                {formatTimeRange(item.startsAt, item.endsAt)}
                              </span>
                              <Badge variant={getStatusBadgeVariant(item.status)}>
                                {item.status}
                              </Badge>
                            </div>
                            <h4 className="text-[13px] font-extrabold text-[#1E1B4B] mb-1 line-clamp-1">
                              {item.topic}
                            </h4>
                            <p className="text-[10px] font-semibold text-[#64748B] line-clamp-2">
                              {item.description || "No description provided."}
                            </p>
                          </div>

                          <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-[#F1F5F9] text-[10px] font-semibold text-[#64748B]">
                            <span className="bg-purple-50 text-purple-700 border border-purple-100 px-2 py-0.5 rounded-lg text-[9px] font-bold">
                              Batch: {item.batchCode}
                            </span>
                            <span className="flex items-center gap-1 font-bold text-slate-600">
                              {item.mode === "online" ? (
                                <>
                                  <Video className="w-3.5 h-3.5 text-blue-500" /> Online
                                </>
                              ) : (
                                <>
                                  <MapPin className="w-3.5 h-3.5 text-emerald-500" /> Offline
                                </>
                              )}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* Compact Status Legend */}
            <div className="mt-4 flex flex-wrap items-center gap-4 sm:gap-6 border-t border-[#E2E8F0] pt-3 flex-shrink-0 text-left">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#613AF5]"></span>
                <span className="text-[10px] font-bold text-[#64748B]">Upcoming</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#10B981]"></span>
                <span className="text-[10px] font-bold text-[#64748B]">Completed</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#F43F5E]"></span>
                <span className="text-[10px] font-bold text-[#64748B]">Cancelled</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#F59E0B]"></span>
                <span className="text-[10px] font-bold text-[#64748B]">Rescheduled</span>
              </div>
            </div>

          </Card>
        </div>

        {/* Right: Contextual Selected Date Classes + Upcoming Classes Sidebar */}
        <div className="w-full lg:w-[260px] xl:w-[290px] flex-shrink-0 flex flex-col gap-5">
          
          {/* Contextual Selected Date Classes Card */}
          <Card className="p-4 flex flex-col h-[260px] lg:flex-1 lg:min-h-0 text-left">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5 mb-3 flex-shrink-0">
              <div>
                <span className="text-[8.5px] font-black text-slate-400 uppercase tracking-wider block leading-none">
                  Selected Date
                </span>
                <h3 className="text-[12.5px] font-extrabold text-[#1E1B4B] mt-0.5 leading-tight">
                  {selectedDate.toLocaleString("default", { month: "short", day: "numeric", year: "numeric" })}
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-[#613AF5]/10 text-[#613AF5]">
                {selectedDateClasses.length} {selectedDateClasses.length === 1 ? "Class" : "Classes"}
              </span>
            </div>

            <div className="flex-grow overflow-y-auto pr-1 space-y-2.5 relative no-scrollbar">
              {selectedDateClasses.length === 0 ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-slate-400 font-semibold p-4 select-none">
                  <CalendarIcon className="w-7 h-7 text-slate-300 stroke-[1.5] mb-1.5" />
                  <span className="text-[11px] font-bold text-[#1E1B4B]">No classes scheduled</span>
                  <span className="text-[9.5px] text-slate-400">Click another date to inspect</span>
                </div>
              ) : (
                selectedDateClasses.map((item) => (
                  <div
                    key={item.id}
                    className="border border-[#E2E8F0] rounded-xl p-2.5 hover:border-[#613AF5] transition shadow-2xs bg-[#FAFBFD] hover:bg-white cursor-pointer text-left"
                    onClick={() => setViewingClass(item)}
                  >
                    <div className="flex items-start justify-between mb-1">
                      <div>
                        <div className="text-[9px] font-extrabold text-[#613AF5] tracking-wider uppercase">
                          {item.time}
                        </div>
                        <div className="text-[11.5px] font-extrabold text-[#1E1B4B] leading-tight line-clamp-1 mt-0.5">
                          {item.topic}
                        </div>
                      </div>
                      <Badge variant={getStatusBadgeVariant(item.status)} className="scale-90 origin-top-right">
                        {item.status}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-1.5 text-[9.5px] font-semibold text-[#64748B] mt-2">
                      <div className="flex items-center gap-1">
                        {item.mode === "online" ? (
                          <>
                            <Video className="w-3 h-3 text-blue-500" /> Online
                          </>
                        ) : (
                          <>
                            <MapPin className="w-3 h-3 text-emerald-500" /> Offline
                          </>
                        )}
                      </div>
                      <span className="w-1 h-1 rounded-full bg-[#CBD5E1]"></span>
                      <div className="text-blue-600 font-extrabold bg-blue-50 px-1.5 rounded-md">
                        {item.batchCode}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Upcoming Classes Card */}
          <Card className="p-4 flex flex-col h-[260px] lg:flex-1 lg:min-h-0 text-left">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5 mb-3 flex-shrink-0">
              <h3 className="text-[12.5px] font-extrabold text-[#1E1B4B] uppercase tracking-wider">
                Upcoming Classes
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-indigo-50 text-indigo-700">
                Next {upcomingClasses.length}
              </span>
            </div>

            <div className="flex-grow overflow-y-auto pr-1 space-y-2.5 relative no-scrollbar">
              {upcomingClasses.length === 0 ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-slate-400 font-semibold p-4 select-none">
                  <Sparkles className="w-7 h-7 text-slate-300 stroke-[1.5] mb-1.5" />
                  <span className="text-[11px] font-bold text-[#1E1B4B]">No upcoming classes</span>
                  <span className="text-[9.5px] text-slate-400">All planned sessions are done</span>
                </div>
              ) : (
                upcomingClasses.map((item) => (
                  <div
                    key={item.id}
                    className="border border-[#E2E8F0] rounded-xl p-2.5 hover:border-[#613AF5] transition shadow-2xs bg-[#FAFBFD] hover:bg-white cursor-pointer text-left"
                    onClick={() => setViewingClass(item)}
                  >
                    <div className="flex items-start justify-between mb-1">
                      <div>
                        <div className="text-[9px] font-extrabold text-[#613AF5] tracking-wider uppercase">
                          {formatDateLabel(item.startsAt).split(",")[0]} • {item.time.split(" – ")[0]}
                        </div>
                        <div className="text-[11.5px] font-extrabold text-[#1E1B4B] leading-tight line-clamp-1 mt-0.5">
                          {item.topic}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-[9.5px] font-semibold text-[#64748B] mt-2">
                      <div className="flex items-center gap-1">
                        {item.mode === "online" ? (
                          <Video className="w-3 h-3 text-blue-500" />
                        ) : (
                          <MapPin className="w-3 h-3 text-emerald-500" />
                        )}
                        <span className="capitalize">{item.mode}</span>
                      </div>
                      <span className="w-1 h-1 rounded-full bg-[#CBD5E1]"></span>
                      <div className="text-blue-600 font-extrabold bg-blue-50 px-1.5 rounded-md">
                        {item.batchCode}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

        </div>
      </div>

      {/* 3. SCHEDULED CLASSES FULL LIST / TABLE */}
      <div className="mt-6 flex flex-col select-none">
        {/* Section header */}
        <div className="bg-white rounded-t-2xl border border-[#E2E8F0] shadow-sm px-6 py-4 flex items-center justify-between flex-shrink-0 border-b border-[#E2E8F0] transition-all duration-300">
          <div>
            <h3 className="text-[13px] font-black text-[#1E1B4B] tracking-tight">
              Scheduled Classes
            </h3>
            <p className="text-[10px] font-semibold text-slate-400 mt-0.5">
              Full curriculum schedule across your assigned batches.
            </p>
          </div>
          <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-lg bg-[#F5F2FF] border border-[#613AF5]/15 text-[#613AF5]">
            {upcomingScheduledClasses.length} Scheduled Sessions
          </span>
        </div>

        {/* DataTable */}
        <DataTable
          hasData={paginatedClasses.length > 0}
          className="rounded-t-none border-t-0"
          emptyState={
            <div className="flex flex-col items-center justify-center py-6 text-center w-full min-h-[260px] select-none bg-slate-50/20">
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-8 max-w-[460px] w-full shadow-sm flex flex-col items-center justify-center">
                <div className="w-14 h-14 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center mb-4">
                  <CalendarIcon className="w-7 h-7 text-slate-400 stroke-[1.5]" />
                </div>
                <h3 className="text-[14px] font-extrabold text-[#1E1B4B] mb-1 leading-none">
                  No Scheduled Classes
                </h3>
                <p className="text-xs font-semibold text-slate-400 max-w-xs leading-relaxed">
                  There are currently no upcoming classes scheduled in your calendar.
                </p>
              </div>
            </div>
          }
        >
          <thead>
            <tr className="bg-[#F8FAFC] border-b border-[#e2e8f0] text-[10px] font-extrabold text-[#64748B] uppercase tracking-wider select-none">
              <th className="px-5 py-3 font-extrabold select-none text-left align-middle" style={{ minWidth: "240px" }}>
                Topic / Batch
              </th>
              <th className="px-5 py-3 font-extrabold select-none text-left align-middle" style={{ minWidth: "140px", width: "140px" }}>
                Date
              </th>
              <th className="px-5 py-3 font-extrabold select-none text-left align-middle" style={{ minWidth: "140px", width: "140px" }}>
                Time
              </th>
              <th className="px-5 py-3 font-extrabold select-none text-left align-middle" style={{ minWidth: "110px", width: "110px" }}>
                Mode
              </th>
              <th className="px-5 py-3 font-extrabold select-none text-center align-middle" style={{ minWidth: "120px", width: "120px" }}>
                Status
              </th>
              <th className="px-5 py-3 font-extrabold select-none text-center align-middle" style={{ minWidth: "80px", width: "80px" }}>
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="text-[11px] font-bold text-slate-800 divide-y divide-[#F1F5F9]">
            {paginatedClasses.map((cls) => (
              <tr
                key={cls.id}
                onClick={() => setViewingClass(cls)}
                className="border-b border-[#f1f5f9] hover:bg-[#F8FAFC] transition-colors group cursor-pointer"
              >
                {/* Topic / Batch */}
                <td className="px-5 py-4 align-middle">
                  <div className="flex items-center gap-3 min-w-0 pr-2">
                    <div className="w-8 h-8 rounded-full border border-[#613AF5]/15 bg-[#F5F2FF] text-[#613AF5] flex items-center justify-center font-bold text-[10px] flex-shrink-0 select-none">
                      <CalendarIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 text-left">
                      <div className="text-[11.5px] font-extrabold text-[#1E1B4B] line-clamp-2 break-words leading-tight group-hover:text-[#613AF5] transition-colors">
                        {cls.topic}
                      </div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[9px] font-bold text-[#64748B]">{cls.courseName}</span>
                        <span className="px-1.5 py-0.5 rounded text-[8px] font-extrabold leading-none bg-blue-50 text-blue-700 border border-blue-100 uppercase tracking-wider">
                          {cls.batchCode}
                        </span>
                      </div>
                    </div>
                  </div>
                </td>

                {/* Date */}
                <td className="px-5 py-4 align-middle text-left whitespace-nowrap">
                  <span className="flex items-center gap-1.5 text-[10.5px] font-bold text-[#1E1B4B]">
                    <CalendarIcon className="w-3.5 h-3.5 text-[#94A3B8]" />
                    {formatDateLabel(cls.startsAt).split(",")[0]}
                  </span>
                </td>

                {/* Time */}
                <td className="px-5 py-4 align-middle text-left whitespace-nowrap">
                  <span className="flex items-center gap-1.5 text-[10.5px] font-bold text-[#1E1B4B]">
                    <Clock className="w-3.5 h-3.5 text-[#94A3B8]" />
                    {cls.time}
                  </span>
                </td>

                {/* Mode */}
                <td className="px-5 py-4 align-middle text-left whitespace-nowrap">
                  {cls.mode === "offline" ? (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[9px] font-extrabold bg-[#D1FAE5] text-[#10B981] border border-[#A7F3D0] uppercase tracking-wider">
                      <MapPin className="w-3 h-3" />
                      Offline
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[9px] font-extrabold bg-[#E0F2FE] text-[#3B82F6] border border-[#BAE6FD] uppercase tracking-wider">
                      <Video className="w-3 h-3" />
                      Online
                    </span>
                  )}
                </td>

                {/* Status */}
                <td className="px-5 py-4 align-middle text-center whitespace-nowrap">
                  <Badge variant={getStatusBadgeVariant(cls.status)}>{cls.status}</Badge>
                </td>

                {/* Actions */}
                <td
                  className="px-5 py-4 align-middle text-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setViewingClass(cls)}
                    leftIcon={<Eye className="w-3.5 h-3.5" />}
                  >
                    View
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </DataTable>

        {/* Pagination Footer */}
        <Pagination
          currentPage={activePage}
          totalCount={upcomingScheduledClasses.length}
          itemsPerPage={PAGE_SIZE}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* 4. CLASS DETAILS MODAL */}
      {viewingClass && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none animate-in fade-in duration-200">
          <div className="bg-white border border-[#E2E8F0] w-full max-w-[440px] rounded-2xl p-6 shadow-2xl relative select-none animate-in fade-in zoom-in-95 duration-200 text-left">
            <button
              onClick={() => setViewingClass(null)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 transition cursor-pointer p-1 rounded-lg hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-[16px] font-extrabold text-[#07104d] tracking-tight leading-snug mb-1 pr-6">
              {viewingClass.topic}
            </h3>
            <span className="text-[10.5px] font-extrabold text-[#64748B] block mb-4">
              Batch: {viewingClass.batchName} ({viewingClass.batchCode}) • {viewingClass.courseName}
            </span>

            <div className="space-y-3.5 text-[11px] font-bold text-[#475569] border-b border-[#F1F5F9] pb-4 mb-4">
              <div>
                <span className="text-[8.5px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">
                  Description
                </span>
                <span className="font-semibold text-[#1E293B] block leading-relaxed whitespace-pre-line text-[11px]">
                  {viewingClass.description || "No description provided."}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[8.5px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">
                    Class Date
                  </span>
                  <span className="font-bold text-[#1E1B4B]">{viewingClass.date}</span>
                </div>
                <div>
                  <span className="text-[8.5px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">
                    Duration
                  </span>
                  <span className="font-bold text-[#1E1B4B]">{viewingClass.duration}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[8.5px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">
                    Timings
                  </span>
                  <span className="font-bold text-[#1E1B4B]">{viewingClass.time}</span>
                </div>
                <div>
                  <span className="text-[8.5px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">
                    Status
                  </span>
                  <Badge variant={getStatusBadgeVariant(viewingClass.status)}>
                    {viewingClass.status}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[8.5px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">
                    Mode
                  </span>
                  <span className="font-bold text-[#1E1B4B] uppercase">{viewingClass.mode}</span>
                </div>
                <div>
                  <span className="text-[8.5px] font-extrabold text-[#94A3B8] uppercase block mb-0.5">
                    Students Enrolled
                  </span>
                  <span className="font-bold text-[#1E1B4B]">
                    {viewingClass.studentsEnrolled} / {viewingClass.studentsCapacity}
                  </span>
                </div>
              </div>
            </div>

            {viewingClass.mode === "online" && viewingClass.meetingUrl && (
              <div className="mb-4 bg-[#FAFBFD] p-3 rounded-xl border border-slate-100">
                <span className="text-[8.5px] font-extrabold text-[#94A3B8] uppercase block mb-1">
                  Meeting Link
                </span>
                <a
                  href={viewingClass.meetingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 hover:text-indigo-800 break-all hover:underline text-[11px] font-extrabold flex items-center gap-1.5"
                >
                  <Video className="w-4 h-4 flex-shrink-0" />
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
