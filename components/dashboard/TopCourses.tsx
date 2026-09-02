"use client";

import React from "react";
import * as Icons from "lucide-react";

export interface CoursePerfItem {
  id?: string | number;
  name: string;
  enrollments: number;
  growth?: string;
  trend?: "up" | "down";
}

interface TopCoursesProps {
  data?: CoursePerfItem[];
}

export default function TopCourses({ data = [] }: TopCoursesProps) {
  return (
    <div className="h-full bg-white rounded-2xl border border-slate-100 shadow-2xs p-4 flex flex-col justify-between text-left font-sans">
      <div>
        <h3 className="text-[14px] font-semibold text-slate-800 tracking-tight">Top Performing Courses</h3>
        <p className="text-[11px] text-slate-400 font-medium mt-0.5">Top enrolling programs and monthly trends</p>
      </div>

      {data.length === 0 ? (
        <div className="mt-4 flex-1 flex flex-col items-center justify-center p-4 text-center">
          <p className="text-[12px] font-medium text-slate-400">No course performance data available</p>
        </div>
      ) : (
        <div className="mt-4 space-y-3 flex-1 justify-center flex flex-col">
          {data.map((course) => (
            <div key={course.name} className="flex items-center justify-between py-1 border-b border-slate-50 last:border-0">
              <div className="min-w-0">
                <p className="text-[12px] font-semibold text-slate-700 truncate">{course.name}</p>
                <p className="text-[11px] text-slate-400 font-medium">{course.enrollments} Students enrolled</p>
              </div>
              {course.growth && (
                <div className={`flex items-center gap-1 text-[11px] font-bold shrink-0 ${course.trend === "down" ? "text-rose-500" : "text-emerald-500"}`}>
                  {course.trend === "down" ? <Icons.TrendingDown className="w-3.5 h-3.5" /> : <Icons.TrendingUp className="w-3.5 h-3.5" />}
                  <span>{course.growth}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
