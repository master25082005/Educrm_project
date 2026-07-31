import React from "react";
import { BarChart3, CalendarDays, Download, Plus, Search, Users } from "lucide-react";

const rows = [
  ["North Campus", "Admin", "Active", "May 22, 2025"],
  ["City Learning Center", "Coordinator", "Active", "May 21, 2025"],
  ["Digital Education Hub", "Trainer", "Review", "May 20, 2025"],
  ["Future Tech Academy", "Counsellor", "Active", "May 18, 2025"]
];

export default function ReportsAnalyticsPage() {
  return (
    <div className="dashboard-viewport module-page">
      <header className="page-header">
        <div>
          <h1 className="page-title">Reports & Analytics</h1>
          <p className="page-subtitle">Explore performance reports, trends, and operational insights.</p>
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
          <strong>48</strong>
          <small>Reports available</small>
        </article>
        <article className="crm-card module-kpi">
          <BarChart3 className="h-5 w-5 text-emerald-600" />
          <span>Active Rate</span>
          <strong>86%</strong>
          <small>Healthy performance</small>
        </article>
        <article className="crm-card module-kpi">
          <CalendarDays className="h-5 w-5 text-amber-600" />
          <span>This Week</span>
          <strong>42</strong>
          <small>Updated recently</small>
        </article>
      </div>

      <section className="crm-card module-table-card">
        <div className="module-card-header">
          <div>
            <h2>Reports & Analytics Overview</h2>
            <p>Monitor recent records, ownership, status, and activity.</p>
          </div>
          <label className="module-search">
            <Search className="h-4 w-4" />
            <input type="search" placeholder="Search reports & analytics..." />
          </label>
        </div>

        <table className="module-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Owner</th>
              <th>Status</th>
              <th>Last Updated</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]}>
                <td>{row[0]}</td>
                <td>{row[1]}</td>
                <td>
                  <span className={row[2] === "Active" ? "status-pill status-active" : "status-pill status-review"}>{row[2]}</span>
                </td>
                <td>{row[3]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
