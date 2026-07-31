"use client";

import React from "react";
import * as Icons from "lucide-react";

const courses = [
  { name: "Full Stack Development", enrollments: 1245, growth: "+14.2%", trend: "up" },
  { name: "Data Science & AI", enrollments: 984, growth: "+18.7%", trend: "up" },
  { name: "UI/UX Design", enrollments: 756, growth: "+8.4%", trend: "up" },
  { name: "Digital Marketing", enrollments: 520, growth: "-2.1%", trend: "down" }
];

export default function TopCourses() {
  return (
    <div className="h-full bg-white rounded-2xl border border-slate-100 shadow-2xs p-4 flex flex-col justify-between text-left">
      <div>
        <h3 className="text-[14px] font-semibold text-slate-800 tracking-tight">Top Performing Courses</h3>
        <p className="text-[11px] text-slate-400 font-medium mt-0.5">Top enrolling programs and monthly trends</p>
      </div>

      <div className="mt-4 space-y-3 flex-1 justify-center flex flex-col">
        {courses.map((course) => (
          <div key={course.name} className="flex items-center justify-between py-1 border-b border-slate-50 last:border-0">
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-slate-700 truncate">{course.name}</p>
              <p className="text-[11px] text-slate-400 font-medium">{course.enrollments} Students enrolled</p>
            </div>
            <div className={`flex items-center gap-1 text-[11px] font-bold shrink-0 ${course.trend === "up" ? "text-emerald-500" : "text-rose-500"}`}>
              {course.trend === "up" ? <Icons.TrendingUp className="w-3.5 h-3.5" /> : <Icons.TrendingDown className="w-3.5 h-3.5" />}
              <span>{course.growth}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
