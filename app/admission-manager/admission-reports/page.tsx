"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Users,
  UserCheck,
  TrendingUp,
  IndianRupee,
  Download,
} from "lucide-react";

const monthlyData = [
  { month: "Jan", admissions: 65 },
  { month: "Feb", admissions: 82 },
  { month: "Mar", admissions: 95 },
  { month: "Apr", admissions: 120 },
  { month: "May", admissions: 142 },
  { month: "Jun", admissions: 168 },
];

const courseData = [
  { name: "Full Stack", value: 280 },
  { name: "Data Science", value: 220 },
  { name: "Python", value: 180 },
  { name: "UI/UX", value: 120 },
];

const COLORS = ["#6d28d9", "#2563eb", "#16a34a", "#ea580c"];

const admissions = [
  {
    id: "ADM001",
    student: "Rohit Kumar",
    course: "Full Stack Development",
    counsellor: "Neha Sharma",
    fee: "₹45,000",
    status: "Confirmed",
  },
  {
    id: "ADM002",
    student: "Priya Mehta",
    course: "Data Science",
    counsellor: "Amit Kumar",
    fee: "₹55,000",
    status: "Confirmed",
  },
  {
    id: "ADM003",
    student: "Karan Patel",
    course: "Python",
    counsellor: "Sneha Kapoor",
    fee: "₹30,000",
    status: "Pending",
  },
];

export default function AdmissionReportsPage() {
  const cards = [
    {
      title: "Total Admissions",
      value: "842",
      icon: Users,
    },
    {
      title: "Confirmed",
      value: "785",
      icon: UserCheck,
    },
    {
      title: "Conversion Rate",
      value: "6.76%",
      icon: TrendingUp,
    },
    {
      title: "Revenue",
      value: "₹24.8L",
      icon: IndianRupee,
    },
  ];

  return (
    <div className="space-y-6 p-6 bg-slate-50 min-h-screen">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold text-slate-900">
            Admission Reports
          </h1>
          <p className="text-sm text-slate-500">
            Track admissions, revenue and enrollment performance.
          </p>
        </div>

        <button className="flex items-center gap-2 bg-violet-600 text-white px-4 py-2 rounded-xl font-semibold">
          <Download size={18} />
          Export Report
        </button>
      </div>

      <div className="bg-white border rounded-2xl p-4 flex flex-wrap gap-4">
        <input type="date" className="border rounded-lg px-3 py-2" />
        <input type="date" className="border rounded-lg px-3 py-2" />
        <select className="border rounded-lg px-3 py-2">
          <option>All Courses</option>
          <option>Full Stack</option>
          <option>Data Science</option>
          <option>Python</option>
        </select>
        <button className="bg-violet-600 text-white px-4 py-2 rounded-lg">
          Generate
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div key={card.title} className="bg-white rounded-2xl border p-5">
              <div className="flex justify-between">
                <div>
                  <p className="text-sm text-slate-500">{card.title}</p>
                  <h2 className="text-[36px] font-bold mt-2">{card.value}</h2>
                </div>
                <Icon className="h-8 w-8 text-violet-600" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border p-5">
          <h2 className="text-[22px] font-semibold mb-4">
            Monthly Admissions
          </h2>

          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="admissions" fill="#6d28d9" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border p-5">
          <h2 className="text-[22px] font-semibold mb-4">
            Course-wise Admissions
          </h2>

          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={courseData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="value"
                  label
                >
                  {courseData.map((_, index) => (
                    <Cell
                      key={index}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl border p-5">
          <p className="text-sm text-slate-500">Total Revenue</p>
          <h3 className="text-3xl font-bold mt-2">₹24.8L</h3>
        </div>

        <div className="bg-white rounded-2xl border p-5">
          <p className="text-sm text-slate-500">Paid Revenue</p>
          <h3 className="text-3xl font-bold mt-2">₹22.1L</h3>
        </div>

        <div className="bg-white rounded-2xl border p-5">
          <p className="text-sm text-slate-500">Pending Revenue</p>
          <h3 className="text-3xl font-bold mt-2">₹2.4L</h3>
        </div>

        <div className="bg-white rounded-2xl border p-5">
          <p className="text-sm text-slate-500">Refunds</p>
          <h3 className="text-3xl font-bold mt-2">₹0.3L</h3>
        </div>
      </div>

      <div className="bg-white rounded-2xl border overflow-hidden">
        <div className="p-5 border-b">
          <h2 className="text-[22px] font-semibold">
            Admission Summary
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-4 text-left">ID</th>
                <th className="px-6 py-4 text-left">Student</th>
                <th className="px-6 py-4 text-left">Course</th>
                <th className="px-6 py-4 text-left">Counsellor</th>
                <th className="px-6 py-4 text-left">Fee</th>
                <th className="px-6 py-4 text-left">Status</th>
              </tr>
            </thead>

            <tbody>
              {admissions.map((item) => (
                <tr key={item.id} className="border-t">
                  <td className="px-6 py-4">{item.id}</td>
                  <td className="px-6 py-4">{item.student}</td>
                  <td className="px-6 py-4">{item.course}</td>
                  <td className="px-6 py-4">{item.counsellor}</td>
                  <td className="px-6 py-4">{item.fee}</td>
                  <td className="px-6 py-4">
                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs">
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
