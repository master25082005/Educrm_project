/**
 * Application route constants for the Super Admin module.
 * Centralising all paths avoids hard-coded strings scattered across pages.
 */
export const ROUTES = {
  // Super Admin
  DASHBOARD: "/super-admin/dashboard",
  INSTITUTES: "/super-admin/institutes",
  SUBSCRIPTIONS: "/super-admin/subscriptions",
  TRANSACTIONS: "/super-admin/transactions",
  SUPPORT_TICKETS: "/super-admin/support-tickets",
  ANNOUNCEMENTS: "/super-admin/announcements",
  AUDIT_LOGS: "/super-admin/audit-logs",
  REPORTS: "/super-admin/reports",
  STUDENTS: "/super-admin/students",
  USERS: "/super-admin/users",
  SETTINGS: "/super-admin/settings",
  SYSTEM_LOGS: "/super-admin/system-logs",
  SECURITY: "/super-admin/security",
  AI_INSIGHTS: "/super-admin/ai-insights",
  ANALYTICS: "/super-admin/analytics",
  INTEGRATIONS: "/super-admin/integrations",
  HELP: "/super-admin/help",
} as const;

export type RouteKey = keyof typeof ROUTES;
