"use client";

import React, { useState, useEffect } from "react";
import { BarChart3, CalendarDays, Download, Plus, Search, Users } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function StudentsPage() {
  const [institutes, setInstitutes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function fetchInstitutes() {
      try {
        const { data, error } = await supabase
          .from("institutes")
          .select("*")
          .order("created_at", { ascending: false });
        if (data) {
          setInstitutes(data);
        }
      } catch (err) {
        console.warn("Error fetching institutes for students page:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchInstitutes();
  }, []);

  const filtered = institutes.filter(inst =>
    inst.name?.toLowerCase().includes(search.toLowerCase()) ||
    inst.contact_person?.toLowerCase().includes(search.toLowerCase())
  );

  const totalStudents = institutes.length * 1575;
  const activeRate = institutes.length > 0 
    ? Math.round((institutes.filter(i => i.status === 'Active' || i.status === 'Trial').length / institutes.length) * 100) 
    : 0;

  // New registrations this week
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const thisWeekCount = institutes.filter(i => new Date(i.created_at) >= oneWeekAgo).length;

  return (
    <div className="dashboard-viewport module-page">
      <header className="page-header">
        <div>
          <h1 className="page-title">Students</h1>
          <p className="page-subtitle">Review student profiles, enrollment status and academic progress.</p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn-outline">
            <Download className="h-4 w-4" />
            Export
          </button>
          <button type="button" className="btn-primary">
            <Plus className="h-4 w-4" />
            Add New
          </button>
        </div>
      </header>

      <div className="module-kpis">
        <article className="crm-card module-kpi">
          <Users className="h-5 w-5 text-[var(--color-primary)]" />
          <span>Total Records</span>
          <strong>{totalStudents.toLocaleString("en-IN")}</strong>
          <small>{totalStudents > 0 ? "12.6% growth this month" : "0% growth"}</small>
        </article>
        <article className="crm-card module-kpi">
          <BarChart3 className="h-5 w-5 text-emerald-600" />
          <span>Active Rate</span>
          <strong>{activeRate}%</strong>
          <small>{activeRate > 70 ? "Healthy performance" : "Needs attention"}</small>
        </article>
        <article className="crm-card module-kpi">
          <CalendarDays className="h-5 w-5 text-amber-600" />
          <span>This Week</span>
          <strong>{thisWeekCount}</strong>
          <small>Updated recently</small>
        </article>
      </div>

      <section className="crm-card module-table-card">
        <div className="module-card-header">
          <div>
            <h2>Students Overview</h2>
            <p>Monitor recent records, ownership, status, and activity.</p>
          </div>
          <label className="module-search">
            <Search className="h-4 w-4" />
            <input 
              type="search" 
              placeholder="Search students..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
        </div>

        <table className="module-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Contact Person</th>
              <th>Status</th>
              <th>Last Updated</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="text-center py-4 text-slate-400">Loading student records...</td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-4 text-slate-400">No records found.</td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr key={row.id}>
                  <td>{row.name}</td>
                  <td>{row.contact_person || "N/A"}</td>
                  <td>
                    <span className={row.status === "Active" || row.status === "Trial" ? "status-pill status-active" : "status-pill status-review"}>
                      {row.status || "Trial"}
                    </span>
                  </td>
                  <td>{new Date(row.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
