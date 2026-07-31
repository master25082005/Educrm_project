"use client";

import React, { useState, useRef } from "react";
import * as Icons from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { formatINR } from "@/lib/utils/formatCurrency";

type StatCard = {
  title: string;
  value: number;
  delta: string;
  up: boolean;
  icon: keyof typeof Icons;
  iconClass: string;
  accentClass: string;
  hoverBorderClass: string;
};

type ChartPoint = { label: string; valueA: number; valueB: number };

type ExpenseRow = {
  id: string;
  date: string;
  category: string;
  vendor: string;
  department: string;
  paymentMode: string;
  amount: number;
  status: "Approved" | "Paid" | "Pending" | "Rejected";
  statusClass: string;
};

type ProgressItem = {
  label: string;
  value: number;
  amount: number;
  color: string;
};

const rupee = String.fromCharCode(8377);

const statCards: StatCard[] = [
  {
    title: "Total Expenses",
    value: 29845110,
    delta: "11.8%",
    up: true,
    icon: "Wallet",
    iconClass: "bg-violet-50 text-violet-600 border-violet-100",
    accentClass: "from-violet-500 to-indigo-500",
    hoverBorderClass: "hover:border-violet-400",
  },
  {
    title: "Monthly Expenses",
    value: 2485600,
    delta: "3.6%",
    up: false,
    icon: "BarChart3",
    iconClass: "bg-emerald-50 text-emerald-600 border-emerald-100",
    accentClass: "from-emerald-500 to-teal-500",
    hoverBorderClass: "hover:border-emerald-400",
  },
  {
    title: "Salary Expenses",
    value: 12000000,
    delta: "9.4%",
    up: true,
    icon: "Users",
    iconClass: "bg-blue-50 text-blue-600 border-blue-100",
    accentClass: "from-blue-500 to-cyan-500",
    hoverBorderClass: "hover:border-blue-400",
  },
  {
    title: "Marketing Expenses",
    value: 2850000,
    delta: "18.0%",
    up: true,
    icon: "Megaphone",
    iconClass: "bg-amber-50 text-amber-600 border-amber-100",
    accentClass: "from-amber-500 to-orange-500",
    hoverBorderClass: "hover:border-amber-400",
  },
  {
    title: "Operational Expenses",
    value: 8520110,
    delta: "6.2%",
    up: true,
    icon: "Building2",
    iconClass: "bg-indigo-50 text-indigo-600 border-indigo-100",
    accentClass: "from-indigo-500 to-violet-500",
    hoverBorderClass: "hover:border-indigo-400",
  },
  {
    title: "Budget Variance",
    value: 6.8,
    delta: "Over Budget",
    up: false,
    icon: "Clock3",
    iconClass: "bg-rose-50 text-rose-600 border-rose-100",
    accentClass: "from-rose-500 to-pink-500",
    hoverBorderClass: "hover:border-rose-400",
  },
];

const monthlyExpenseTrend: ChartPoint[] = [
  { label: "Dec", valueA: 22, valueB: 13 },
  { label: "Jan", valueA: 30, valueB: 21 },
  { label: "Feb", valueA: 28, valueB: 17 },
  { label: "Mar", valueA: 39, valueB: 26 },
  { label: "Apr", valueA: 35, valueB: 23 },
  { label: "May", valueA: 29, valueB: 18 },
  { label: "Jun", valueA: 41, valueB: 30 },
];

const expenseVsBudget: ChartPoint[] = [
  { label: "Jan", valueA: 28, valueB: 32 },
  { label: "Feb", valueA: 30, valueB: 35 },
  { label: "Mar", valueA: 34, valueB: 37 },
  { label: "Apr", valueA: 31, valueB: 36 },
  { label: "May", valueA: 40, valueB: 48 },
];

const topExpenseCategories: ProgressItem[] = [
  { label: "Salaries", value: 40.2, amount: 12040000, color: "#6D28D9" },
  { label: "Rent", value: 11.7, amount: 3500000, color: "#10B981" },
  { label: "Marketing", value: 9.4, amount: 2800000, color: "#F59E0B" },
  { label: "Utilities", value: 6.0, amount: 1800000, color: "#3B82F6" },
  { label: "Software", value: 4.0, amount: 1200000, color: "#8B5CF6" },
  { label: "Others", value: 28.7, amount: 8600000, color: "#94A3B8" },
];

const departmentExpenses: ProgressItem[] = [
  { label: "Finance", value: 26.3, amount: 7845200, color: "#6D28D9" },
  { label: "HR", value: 24.2, amount: 7230600, color: "#7C3AED" },
  { label: "Training", value: 18.8, amount: 5612400, color: "#6366F1" },
  { label: "Placement", value: 12.8, amount: 3825000, color: "#8B5CF6" },
  { label: "Marketing", value: 11.2, amount: 3331910, color: "#64748B" },
  { label: "Others", value: 6.7, amount: 2000000, color: "#A78BFA" },
];

const expenseRows: ExpenseRow[] = [
  {
    id: "EXP25001",
    date: "May 22, 2025",
    category: "Salary",
    vendor: "Staff Payroll",
    department: "HR",
    paymentMode: "Bank Transfer",
    amount: 520000,
    status: "Approved",
    statusClass: "bg-emerald-50 text-emerald-700 border-emerald-100",
  },
  {
    id: "EXP25002",
    date: "May 21, 2025",
    category: "Marketing",
    vendor: "Google Ads",
    department: "Marketing",
    paymentMode: "UPI",
    amount: 45000,
    status: "Approved",
    statusClass: "bg-emerald-50 text-emerald-700 border-emerald-100",
  },
  {
    id: "EXP25003",
    date: "May 20, 2025",
    category: "Rent",
    vendor: "Building Owner",
    department: "Admin",
    paymentMode: "Bank Transfer",
    amount: 150000,
    status: "Paid",
    statusClass: "bg-blue-50 text-blue-700 border-blue-100",
  },
  {
    id: "EXP25004",
    date: "May 19, 2025",
    category: "Software",
    vendor: "Microsoft",
    department: "IT",
    paymentMode: "Card",
    amount: 18000,
    status: "Paid",
    statusClass: "bg-blue-50 text-blue-700 border-blue-100",
  },
  {
    id: "EXP25005",
    date: "May 18, 2025",
    category: "Utilities",
    vendor: "Tata Power",
    department: "Admin",
    paymentMode: "Net Banking",
    amount: 32450,
    status: "Approved",
    statusClass: "bg-emerald-50 text-emerald-700 border-emerald-100",
  },
  {
    id: "EXP25006",
    date: "May 17, 2025",
    category: "Office Supplies",
    vendor: "Amazon",
    department: "Admin",
    paymentMode: "Card",
    amount: 12850,
    status: "Pending",
    statusClass: "bg-amber-50 text-amber-700 border-amber-100",
  },
  {
    id: "EXP25007",
    date: "May 16, 2025",
    category: "Travel",
    vendor: "MakeMyTrip",
    department: "Training",
    paymentMode: "UPI",
    amount: 24600,
    status: "Approved",
    statusClass: "bg-emerald-50 text-emerald-700 border-emerald-100",
  },
  {
    id: "EXP25008",
    date: "May 15, 2025",
    category: "Event",
    vendor: "Dream Events",
    department: "Training",
    paymentMode: "Bank Transfer",
    amount: 65000,
    status: "Rejected",
    statusClass: "bg-rose-50 text-rose-700 border-rose-100",
  },
  {
    id: "EXP25009",
    date: "May 14, 2025",
    category: "Training",
    vendor: "Coursera",
    department: "HR",
    paymentMode: "Card",
    amount: 38500,
    status: "Approved",
    statusClass: "bg-emerald-50 text-emerald-700 border-emerald-100",
  },
  {
    id: "EXP25010",
    date: "May 13, 2025",
    category: "Maintenance",
    vendor: "FixIt Services",
    department: "Admin",
    paymentMode: "Net Banking",
    amount: 21200,
    status: "Pending",
    statusClass: "bg-amber-50 text-amber-700 border-amber-100",
  },
];

function formatPercent(value: number) {
  return `${value.toFixed(1)}%`;
}

function Icon({ name, className }: { name: keyof typeof Icons; className?: string }) {
  const Component = Icons[name] as React.ComponentType<{ className?: string }>;
  return Component ? <Component className={className} /> : <Icons.HelpCircle className={className} />;
}

function CardShell({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-xl border border-slate-100 bg-white shadow-sm shadow-slate-100/50", className)}>{children}</div>;
}

function SectionTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <h3 className="text-sm font-bold tracking-tight text-[#1E1B4B]">{title}</h3>
      {action}
    </div>
  );
}

function Sparkline({
  data,
  stroke,
  secondStroke,
  height = 210,
}: {
  data: ChartPoint[];
  stroke: string;
  secondStroke?: string;
  height?: number;
}) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const width = 600;
  const paddingLeft = 55;
  const paddingRight = 15;
  const paddingTop = 15;
  const paddingBottom = 30;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;
  const maxValue = Math.max(...data.flatMap((item) => [item.valueA, item.valueB]));

  // Nice ticks calculation: 4 intervals (5 ticks)
  const tickSteps = 4;
  const ticks = Array.from({ length: tickSteps + 1 }, (_, i) => (maxValue / tickSteps) * i);

  const pointSeries = (key: "valueA" | "valueB") =>
    data.map((item, index) => {
      const x = paddingLeft + (index * chartWidth) / Math.max(data.length - 1, 1);
      const y = paddingTop + chartHeight - (item[key] / maxValue) * chartHeight;
      return { x, y };
    });

  const seriesA = pointSeries("valueA");
  const seriesB = pointSeries("valueB");
  const pathFor = (points: { x: number; y: number }[]) => points.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
  const areaPath = `${pathFor(seriesA)} L ${seriesA[seriesA.length - 1].x} ${paddingTop + chartHeight} L ${seriesA[0].x} ${paddingTop + chartHeight} Z`;

  // Overlay hit zone settings
  const zoneWidth = chartWidth / Math.max(data.length - 1, 1);
  const tooltipLeftPct = hoveredIndex !== null
    ? Math.min(90, Math.max(10, (seriesA[hoveredIndex].x / width) * 100))
    : 0;

  return (
    <div className="relative w-full h-full">
      {/* Floating tooltip */}
      {hoveredIndex !== null && (
        <div
          className="pointer-events-none absolute top-2 z-10 min-w-[140px] rounded-xl border border-slate-100 bg-white p-3 shadow-lg shadow-slate-200/50 transition-all duration-150 ease-out"
          style={{
            left: `${tooltipLeftPct}%`,
            transform: "translateX(-50%)",
          }}
        >
          <div className="font-bold text-[#1E1B4B] border-b border-slate-50 pb-1 mb-1.5">
            {data[hoveredIndex].label} 2025
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 text-slate-500 font-medium text-[10px]">
                <span className="h-2 w-2 shrink-0 rounded-full bg-violet-600" />
                Expenses
              </div>
              <span className="font-black text-[#1E1B4B] text-[11px]">
                ₹{data[hoveredIndex].valueA}L
              </span>
            </div>
            {secondStroke && (
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-1.5 text-slate-500 font-medium text-[10px]">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-sky-500" />
                  Budget
                </div>
                <span className="font-black text-[#1E1B4B] text-[11px]">
                  ₹{data[hoveredIndex].valueB}L
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      <svg ref={svgRef} viewBox={`0 0 ${width} ${height}`} className="h-full w-full">
        <defs>
          <linearGradient id={`area-${stroke.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stroke} stopOpacity="0.2" />
            <stop offset="100%" stopColor={stroke} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Grid Lines and Y-axis Labels */}
        {ticks.map((tickVal, index) => {
          const y = paddingTop + chartHeight - (tickVal / maxValue) * chartHeight;
          return (
            <g key={index}>
              <line
                x1={paddingLeft}
                x2={width - paddingRight}
                y1={y}
                y2={y}
                stroke="#F1F5F9"
                strokeWidth="1.5"
                strokeDasharray={index === 0 ? "0" : "4 4"}
              />
              <text
                x={paddingLeft - 10}
                y={y}
                textAnchor="end"
                dominantBaseline="middle"
                className="fill-slate-400 text-[11px] font-bold"
              >
                {`₹${Math.round(tickVal)}L`}
              </text>
            </g>
          );
        })}

        {/* Vertical crosshair on hover */}
        {hoveredIndex !== null && (
          <line
            x1={seriesA[hoveredIndex].x}
            x2={seriesA[hoveredIndex].x}
            y1={paddingTop}
            y2={paddingTop + chartHeight}
            stroke="#CBD5E1"
            strokeWidth="1.5"
            strokeDasharray="4 3"
          />
        )}

        {/* Area under the line */}
        <path d={areaPath} fill={`url(#area-${stroke.replace("#", "")})`} />

        {/* X-axis Line */}
        <line
          x1={paddingLeft}
          x2={width - paddingRight}
          y1={paddingTop + chartHeight}
          y2={paddingTop + chartHeight}
          stroke="#E2E8F0"
          strokeWidth="1.5"
        />

        {/* Paths for the series */}
        <path d={pathFor(seriesA)} fill="none" stroke={stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        {secondStroke && <path d={pathFor(seriesB)} fill="none" stroke={secondStroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}

        {/* X-axis Labels and ticks */}
        {data.map((item, index) => {
          const x = paddingLeft + (index * chartWidth) / Math.max(data.length - 1, 1);
          return (
            <g key={index}>
              <line
                x1={x}
                x2={x}
                y1={paddingTop + chartHeight}
                y2={paddingTop + chartHeight + 4}
                stroke="#E2E8F0"
                strokeWidth="1.5"
              />
              <text
                x={x}
                y={height - 8}
                textAnchor="middle"
                className="fill-slate-400 text-[11px] font-bold"
              >
                {item.label}
              </text>
            </g>
          );
        })}

        {/* Interactive circles with tooltips */}
        {seriesA.map((point, index) => {
          const isActive = hoveredIndex === index;
          return (
            <g key={`a-${index}`}>
              {isActive && (
                <circle cx={point.x} cy={point.y} r="9" fill={stroke} fillOpacity="0.15" />
              )}
              <circle
                cx={point.x}
                cy={point.y}
                r={isActive ? 5.5 : 4.5}
                fill={stroke}
                stroke="white"
                strokeWidth="2"
                style={{ transition: "r 120ms ease" }}
                className="cursor-pointer"
              />
            </g>
          );
        })}
        {secondStroke &&
          seriesB.map((point, index) => {
            const isActive = hoveredIndex === index;
            return (
              <g key={`b-${index}`}>
                {isActive && (
                  <circle cx={point.x} cy={point.y} r="8" fill={secondStroke} fillOpacity="0.15" />
                )}
                <circle
                  cx={point.x}
                  cy={point.y}
                  r={isActive ? 5 : 4}
                  fill={secondStroke}
                  stroke="white"
                  strokeWidth="2"
                  style={{ transition: "r 120ms ease" }}
                  className="cursor-pointer"
                />
              </g>
            );
          })}

        {/* Invisible hit zones for smooth hover triggers */}
        {data.map((_, index) => {
          const x = paddingLeft + (index * chartWidth) / Math.max(data.length - 1, 1);
          const rectX = index === 0 ? paddingLeft : x - zoneWidth / 2;
          const rectW = index === 0 || index === data.length - 1 ? zoneWidth / 2 : zoneWidth;
          return (
            <rect
              key={`zone-${index}`}
              x={rectX}
              y={paddingTop}
              width={rectW}
              height={chartHeight}
              fill="transparent"
              className="cursor-crosshair"
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseMove={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            />
          );
        })}
      </svg>
    </div>
  );
}

function BarComparison({
  data,
  firstColor,
  secondColor,
  height = 230,
}: {
  data: ChartPoint[];
  firstColor: string;
  secondColor: string;
  height?: number;
}) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const width = 600;
  const paddingLeft = 55;
  const paddingRight = 15;
  const paddingTop = 15;
  const paddingBottom = 30;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;
  const maxValue = Math.max(...data.flatMap((item) => [item.valueA, item.valueB]));

  // Nice ticks calculation: 4 intervals (5 ticks)
  const tickSteps = 4;
  const ticks = Array.from({ length: tickSteps + 1 }, (_, i) => (maxValue / tickSteps) * i);

  const numGroups = data.length;
  const groupWidth = chartWidth / numGroups;
  const barWidth = 16;
  const barGap = 4;
  const totalBarWidth = barWidth * 2 + barGap;

  const tooltipLeftPct = hoveredIndex !== null
    ? Math.min(90, Math.max(10, ((paddingLeft + hoveredIndex * groupWidth + groupWidth / 2) / width) * 100))
    : 0;

  return (
    <div className="relative h-full w-full">
      {/* Floating tooltip */}
      {hoveredIndex !== null && (
        <div
          className="pointer-events-none absolute top-2 z-10 min-w-[140px] rounded-xl border border-slate-100 bg-white p-3 shadow-lg shadow-slate-200/50 transition-all duration-150 ease-out"
          style={{
            left: `${tooltipLeftPct}%`,
            transform: "translateX(-50%)",
          }}
        >
          <div className="font-bold text-[#1E1B4B] border-b border-slate-50 pb-1 mb-1.5">
            {data[hoveredIndex].label} 2025
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 text-slate-500 font-medium text-[10px]">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: firstColor }} />
                Actual
              </div>
              <span className="font-black text-[#1E1B4B] text-[11px]">
                ₹{data[hoveredIndex].valueA}L
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 text-slate-500 font-medium text-[10px]">
                <span className="h-2 w-2 shrink-0 rounded-full border border-slate-200" style={{ backgroundColor: secondColor }} />
                Budget
              </div>
              <span className="font-black text-[#1E1B4B] text-[11px]">
                ₹{data[hoveredIndex].valueB}L
              </span>
            </div>
          </div>
        </div>
      )}

      <svg viewBox={`0 0 ${width} ${height}`} className="h-full w-full">
        {/* Grid Lines and Y-axis Labels */}
        {ticks.map((tickVal, index) => {
          const y = paddingTop + chartHeight - (tickVal / maxValue) * chartHeight;
          return (
            <g key={index}>
              <line
                x1={paddingLeft}
                x2={width - paddingRight}
                y1={y}
                y2={y}
                stroke="#F1F5F9"
                strokeWidth="1.5"
                strokeDasharray={index === 0 ? "0" : "4 4"}
              />
              <text
                x={paddingLeft - 10}
                y={y}
                textAnchor="end"
                dominantBaseline="middle"
                className="fill-slate-400 text-[11px] font-bold"
              >
                {`₹${Math.round(tickVal)}L`}
              </text>
            </g>
          );
        })}

        {/* X-axis Line */}
        <line
          x1={paddingLeft}
          x2={width - paddingRight}
          y1={paddingTop + chartHeight}
          y2={paddingTop + chartHeight}
          stroke="#E2E8F0"
          strokeWidth="1.5"
        />

        {/* Render Bars */}
        {data.map((item, index) => {
          const groupCenterX = paddingLeft + index * groupWidth + groupWidth / 2;
          const barStartX = groupCenterX - totalBarWidth / 2;

          const hA = (item.valueA / maxValue) * chartHeight;
          const hB = (item.valueB / maxValue) * chartHeight;

          const yA = paddingTop + chartHeight - hA;
          const yB = paddingTop + chartHeight - hB;

          const isHovered = hoveredIndex === index;
          const isDimmed = hoveredIndex !== null && !isHovered;

          return (
            <g
              key={item.label}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseMove={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="cursor-pointer"
              style={{
                opacity: isDimmed ? 0.35 : 1,
                transition: "opacity 150ms ease",
              }}
            >
              {/* Bar A: Actual */}
              <rect
                x={barStartX}
                y={yA}
                width={barWidth}
                height={Math.max(1, hA)}
                rx={3}
                fill={firstColor}
                style={{
                  filter: isHovered ? "brightness(1.1)" : "none",
                  transition: "filter 150ms ease",
                }}
              />

              {/* Bar B: Budget */}
              <rect
                x={barStartX + barWidth + barGap}
                y={yB}
                width={barWidth}
                height={Math.max(1, hB)}
                rx={3}
                fill={secondColor}
                stroke="#E2E8F0"
                strokeWidth="1"
                style={{
                  filter: isHovered ? "brightness(0.95)" : "none",
                  transition: "filter 150ms ease",
                }}
              />

              {/* X-axis label */}
              <text
                x={groupCenterX}
                y={height - 8}
                textAnchor="middle"
                className="fill-slate-400 text-[11px] font-bold"
              >
                {item.label}
              </text>

              {/* Small X-axis tick */}
              <line
                x1={groupCenterX}
                x2={groupCenterX}
                y1={paddingTop + chartHeight}
                y2={paddingTop + chartHeight + 4}
                stroke="#E2E8F0"
                strokeWidth="1.5"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// Responsive donut chart
// Layout: vertical (donut centred, legend below) on ALL screen sizes.
// Labels are NEVER truncated — the bar is flexible and absorbs available width.
function DonutSummary({ items }: { items: ProgressItem[] }) {
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const gradient = items
    .map((item, index) => {
      const prev = items.slice(0, index).reduce((sum, current) => sum + current.value, 0);
      const start = (prev / total) * 100;
      const end = ((prev + item.value) / total) * 100;
      return `${item.color} ${start}% ${end}%`;
    })
    .join(", ");

  return (
    <div className="flex flex-col items-center gap-5">
      {/* Donut — 120 px at all breakpoints; centre label always readable */}
      <div className="relative flex shrink-0 h-[120px] w-[120px] items-center justify-center rounded-full">
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: `conic-gradient(${gradient})`,
            mask: "radial-gradient(transparent 0 28px, #000 29px)",
            WebkitMask: "radial-gradient(transparent 0 28px, #000 29px)",
          }}
        />
        <div className="relative flex h-[64px] w-[64px] flex-col items-center justify-center rounded-full bg-white shadow-inner">
          <span className="text-[10px] font-black text-[#1E1B4B] leading-tight">{rupee} 2.98 Cr</span>
          <span className="text-[8px] font-bold uppercase tracking-wide text-slate-400">Total</span>
        </div>
      </div>

      {/* Legend — each row: dot · label · [flex bar] · percent
          Label and percent use whitespace-nowrap so they are NEVER clipped.
          The progress bar (flex-1 min-w-0) absorbs whatever space remains. */}
      <div className="w-full space-y-2.5">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            {/* colour dot */}
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ background: item.color }}
            />
            {/* label — never truncated */}
            <span className="w-16 shrink-0 text-[11px] font-semibold text-slate-600">
              {item.label}
            </span>
            {/* flexible bar — absorbs remaining width */}
            <div className="h-1.5 min-w-0 flex-1 rounded-full bg-slate-100">
              <div
                className="h-full rounded-full"
                style={{ width: `${item.value}%`, background: item.color }}
              />
            </div>
            {/* percentage — always shown, never hidden */}
            <span className="w-10 shrink-0 text-right text-[11px] font-semibold text-slate-600">
              {formatPercent(item.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ExpenseReportsPage() {
  const [trendFilter, setTrendFilter] = useState("Monthly");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-500">
        <span>Dashboard</span>
        <Icons.ChevronRight className="h-3 w-3" />
        <span>Finance</span>
        <Icons.ChevronRight className="h-3 w-3" />
        <span className="text-[#1E1B4B]">Expense Reports</span>
      </div>

      <div className="space-y-1">
        <h1 className="text-2xl font-black tracking-tight text-[#1E1B4B]">Expense Reports</h1>
        <p className="text-sm text-slate-500">Track, analyze, and manage all institutional expenses.</p>
      </div>

      {/* ── KPI Cards — Dashboard-style layout ── */}
      {/*
        CHANGE 7, 8, 9:
        - Matches dashboard card structure: title top-right icon, large value, badge + comparison below
        - Hover border matches icon theme color (via hoverBorderClass)
        - Responsive: 2-col on mobile, 3-col on md, 6-col on xl
        - transition-colors for smooth 200ms border animation
      */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-6">
        {statCards.map((item) => (
          <div
            key={item.title}
            className={cn(
              "flex flex-col items-start gap-2 cursor-pointer overflow-hidden rounded-2xl border border-slate-100 bg-white p-3 shadow-sm transition-colors duration-200 sm:flex-row sm:items-center sm:gap-3 sm:p-4",
              item.hoverBorderClass
            )}
          >
            {/* Icon — top left on mobile, left on desktop; reduced slightly on mobile */}
            <div
              className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border sm:h-11 sm:w-11",
                item.iconClass
              )}
            >
              <Icon name={item.icon} className="h-3.5 w-3.5 sm:h-5 sm:w-5" />
            </div>

            {/* Content — below icon on mobile, right on desktop; full width */}
            <div className="min-w-0 flex-1 w-full">
              {/* Title */}
              <p className="truncate text-[9px] font-bold uppercase tracking-wider text-slate-400 sm:text-[10px]">
                {item.title}
              </p>

              {/* Main value — whitespace-nowrap to prevent truncation */}
              <p className="mt-0.5 whitespace-nowrap text-[13px] font-black tracking-tight text-slate-800 leading-tight sm:text-[15px]">
                {item.title === "Budget Variance" ? formatPercent(item.value) : formatINR(item.value)}
              </p>

              {/* Badge + comparison */}
              <div className="mt-1 flex flex-wrap items-center gap-1">
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 rounded-md px-1 py-0.5 text-[9px] font-bold sm:px-1.5 sm:text-[10px]",
                    item.up ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
                  )}
                >
                  <Icon
                    name={item.up ? "ArrowUpRight" : "ArrowDownRight"}
                    className={cn("h-2.5 w-2.5 shrink-0 sm:h-3 sm:w-3", item.up ? "text-emerald-600" : "text-rose-600")}
                  />
                  {item.delta}
                </span>
                <span className="hidden text-[9px] font-semibold uppercase tracking-wide text-slate-400 sm:inline">
                  vs Last Month
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/*
        CHANGE 1: Responsive 2-col / 3-col chart grid.
        - Below 768px (mobile): 1 column (stacked)
        - 768px–1279px (tablet/laptop): 2 columns per row → 6 cards = 3 rows of 2
        - 1280px+ (desktop): 3 columns per row → 6 cards = 2 rows of 3

        ROW 1 (desktop): Expense Trend Analysis | Expense vs Budget | Expense Summary
        ROW 2 (desktop): Expense Category Distribution | Top Expense Categories | Department-wise Expenses

        At tablet/laptop these become:
        Row 1: Trend | Budget
        Row 2: Summary | Category Distribution
        Row 3: Top Categories | Dept Expenses
      */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">

        {/* Expense Trend Analysis */}
        <CardShell className="flex flex-col p-4">
          <SectionTitle
            title="Expense Trend Analysis"
            action={
              <select
                value={trendFilter}
                onChange={(e) => setTrendFilter(e.target.value)}
                className="rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 outline-none"
              >
                <option>Monthly</option>
                <option>Weekly</option>
              </select>
            }
          />
          <div className="mt-3 min-h-0 flex-1" style={{ minHeight: "200px" }}>
            <Sparkline data={monthlyExpenseTrend} stroke="#5B21B6" secondStroke="#3B82F6" />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-[11px] font-semibold text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-violet-600" />
              Expenses ({rupee})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-4 shrink-0 rounded-full bg-sky-500" />
              Budget ({rupee})
            </span>
          </div>
        </CardShell>

        {/* Expense vs Budget */}
        <CardShell className="flex flex-col p-4">
          <SectionTitle title="Expense vs Budget" />
          <div className="mt-3 min-h-0 flex-1" style={{ minHeight: "200px" }}>
            <BarComparison data={expenseVsBudget} firstColor="#6D28D9" secondColor="#DBEAFE" />
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-4 text-[11px] font-semibold text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-violet-600" />
              Actual Expense ({rupee})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 shrink-0 rounded-sm border border-slate-300 bg-blue-100" />
              Budget ({rupee})
            </span>
          </div>
        </CardShell>

        {/* Expense Summary */}
        <CardShell className="flex flex-col p-4">
          <h3 className="text-sm font-bold tracking-tight text-[#1E1B4B]">Expense Summary</h3>
          <div className="mt-4 flex flex-1 flex-col justify-between">
            {/* Total Expenses */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-500">Total Expenses</span>
              <span className="text-[13px] font-black tracking-tight text-slate-800">{rupee} 2,98,45,110</span>
            </div>

            {/* Divider 1 — below Total Expenses */}
            <div className="my-3.5 border-t border-slate-100" />

            {/* Approval group */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-500">Approved Expenses</span>
                <span className="text-[13px] font-black tracking-tight text-emerald-600">{rupee} 2,57,80,450</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-500">Pending Expenses</span>
                <span className="text-[13px] font-black tracking-tight text-amber-600">{rupee} 29,45,600</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-500">Rejected Expenses</span>
                <span className="text-[13px] font-black tracking-tight text-rose-600">{rupee} 11,19,060</span>
              </div>
            </div>

            {/* Divider 2 — below Rejected Expenses */}
            <div className="my-3.5 border-t border-slate-100" />

            {/* Payment group */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-500">Paid Expenses</span>
                <span className="text-[13px] font-black tracking-tight text-slate-800">{rupee} 2,41,65,900</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-500">Unpaid Expenses</span>
                <span className="text-[13px] font-black tracking-tight text-slate-800">{rupee} 56,79,210</span>
              </div>
            </div>
          </div>
        </CardShell>

        {/* Expense Category Distribution — CHANGE 2 & 3: fully responsive donut */}
        <CardShell className="p-4">
          <SectionTitle title="Expense Category Distribution" />
          <div className="mt-4">
            <DonutSummary items={topExpenseCategories} />
          </div>
        </CardShell>

        {/* Top Expense Categories */}
        <CardShell className="p-4">
          <SectionTitle title="Top Expense Categories" />
          <div className="mt-4 space-y-4">
            {topExpenseCategories.slice(0, 6).map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                  <span>{item.label}</span>
                  <span>{formatPercent(item.value)}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div className="h-full rounded-full" style={{ width: `${item.value}%`, background: item.color }} />
                </div>
              </div>
            ))}
          </div>
        </CardShell>

        {/* Department-wise Expenses — CHANGE 6: no percentages */}
        <CardShell className="p-4">
          <SectionTitle title="Department-wise Expenses" />
          <div className="mt-4 space-y-4">
            {departmentExpenses.map((item) => (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                  <span>{item.label}</span>
                  {/* CHANGE 6: amount only, percentage removed */}
                  <span className="text-right">{formatINR(item.amount)}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div className="h-full rounded-full" style={{ width: `${item.value}%`, background: item.color }} />
                </div>
              </div>
            ))}
          </div>
        </CardShell>
      </div>

      {/* ── ROW 3: Expense Report List (full width) ── */}
      {/* CHANGE 4: Actions column removed. CHANGE 5: table responsive. */}
      <CardShell className="p-4 sm:p-5">
        <SectionTitle title="Expense Report List" />
        <div className="mt-4 -mx-4 sm:-mx-5 overflow-x-auto">
          {/* Scroll container on mobile/tablet; fixed table layout on laptop/desktop (1024px+) */}
          <table className="min-w-[850px] lg:min-w-full border-separate border-spacing-0 text-left lg:table-fixed">
            <colgroup>
              <col />
              <col />
              <col />
              <col />
              <col />
              <col />
              <col />
              <col />
            </colgroup>
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th style={{ width: "13%" }} className="py-3.5 pl-4 pr-3 whitespace-nowrap">Expense ID</th>
                <th style={{ width: "12%" }} className="py-3.5 px-3 whitespace-nowrap">Date</th>
                <th style={{ width: "14%" }} className="py-3.5 px-3 whitespace-nowrap">Category</th>
                <th style={{ width: "13%" }} className="py-3.5 px-3 whitespace-nowrap">Vendor</th>
                <th style={{ width: "10%" }} className="py-3.5 px-3 whitespace-nowrap">Department</th>
                <th style={{ width: "12%" }} className="py-3.5 pl-3 pr-4 whitespace-nowrap">Payment Mode</th>
                <th style={{ width: "13%" }} className="py-3.5 px-4 text-right whitespace-nowrap">Amount ({rupee})</th>
                <th style={{ width: "13%" }} className="py-3.5 px-4 text-center whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody>
              {expenseRows.map((row) => (
                <tr key={row.id} className="border-b border-slate-50 text-xs text-slate-600 last:border-b-0 hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 pl-4 pr-3 font-semibold text-[#1E1B4B] whitespace-nowrap">{row.id}</td>
                  <td className="py-3.5 px-3 whitespace-nowrap">{row.date}</td>
                  <td className="py-3.5 px-3 whitespace-nowrap">{row.category}</td>
                  <td className="py-3.5 px-3 whitespace-nowrap">{row.vendor}</td>
                  <td className="py-3.5 px-3 whitespace-nowrap">{row.department}</td>
                  <td className="py-3.5 pl-3 pr-4 whitespace-nowrap">{row.paymentMode}</td>
                  <td className="py-3.5 px-4 text-right font-bold text-[#1E1B4B] whitespace-nowrap">{formatINR(row.amount)}</td>
                  <td className="py-3.5 px-4 text-center">
                    <span className={cn("inline-flex rounded-md border px-2 py-0.5 text-[10px] font-bold whitespace-nowrap", row.statusClass)}>{row.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="text-slate-600">
            Showing <span className="font-semibold text-[#1E1B4B]">1 to 8</span> of{" "}
            <span className="font-semibold text-[#1E1B4B]">1,248</span> entries
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-500">
              <Icons.ChevronLeft className="h-4 w-4" />
            </button>
            {["1", "2", "3", "4", "5"].map((page, index) => (
              <button
                key={page}
                className={cn(
                  "h-8 min-w-8 rounded-md px-2 text-sm font-bold",
                  index === 0 ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white" : "border border-slate-200 text-slate-600",
                )}
              >
                {page}
              </button>
            ))}
            <span className="px-1 text-slate-400">...</span>
            <button className="h-8 rounded-md border border-slate-200 px-2 text-sm font-bold text-slate-600">125</button>
            <button className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-500">
              <Icons.ChevronRight className="h-4 w-4" />
            </button>
            <button className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-600">
              10 / page
              <Icons.ChevronDown className="h-4 w-4" />
            </button>
          </div>
        </div>
      </CardShell>
    </div>
  );
}
