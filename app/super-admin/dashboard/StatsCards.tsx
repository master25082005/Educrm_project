import React, { useMemo, useState, useEffect } from "react";
import {
  Building2,
  Users,
  GraduationCap,
  IndianRupee,
  CreditCard,
  LifeBuoy
} from "lucide-react";
import KpiGrid from "@/components/common/kpi/KpiGrid";
import { KpiCardProps } from "@/components/common/kpi/KpiCard";
import { supabase } from "@/lib/supabase";

/**
 * Dashboard KPI data configuration
 * Defines the key performance indicators displayed on the dashboard
 * Each card includes title, value, growth metrics, and styling properties
 */
const initialCards: KpiCardProps[] = [
  {
    title: "Total Institutes",
    value: "0",
    growth: "0% vs last week",
    positive: true,
    icon: Building2,
    iconColor: "#6c3bff",
    iconBg: "rgba(108, 59, 255, 0.16)",
    iconBgHover: "rgba(108, 59, 255, 0.1)",
    cardBgHover: "#ffffff",
    cardBorderHover: "rgba(108, 59, 255, 0.3)",
    cardShadowHover: "0 10px 20px -5px rgba(108, 59, 255, 0.2)"
  },
  {
    title: "Total Users",
    value: "0",
    growth: "0% vs last week",
    positive: true,
    icon: Users,
    iconColor: "#10b981",
    iconBg: "rgba(16, 185, 129, 0.16)",
    iconBgHover: "rgba(16, 185, 129, 0.1)",
    cardBgHover: "#ffffff",
    cardBorderHover: "rgba(16, 185, 129, 0.3)",
    cardShadowHover: "0 10px 20px -5px rgba(16, 185, 129, 0.2)"
  },
  {
    title: "Total Students",
    value: "0",
    growth: "0% vs last week",
    positive: true,
    icon: GraduationCap,
    iconColor: "#3b82f6",
    iconBg: "rgba(59, 130, 246, 0.16)",
    iconBgHover: "rgba(59, 130, 246, 0.1)",
    cardBgHover: "#ffffff",
    cardBorderHover: "rgba(59, 130, 246, 0.3)",
    cardShadowHover: "0 10px 20px -5px rgba(59, 130, 246, 0.2)"
  },
  {
    title: "Total Revenue",
    value: "₹ 0",
    growth: "0% vs last week",
    positive: true,
    icon: IndianRupee,
    iconColor: "#f59e0b",
    iconBg: "rgba(245, 158, 11, 0.18)",
    iconBgHover: "rgba(245, 158, 11, 0.12)",
    cardBgHover: "#ffffff",
    cardBorderHover: "rgba(245, 158, 11, 0.3)",
    cardShadowHover: "0 10px 20px -5px rgba(245, 158, 11, 0.2)"
  },
  {
    title: "Active Subscriptions",
    value: "0",
    growth: "0% vs last week",
    positive: true,
    icon: CreditCard,
    iconColor: "#7c3aed",
    iconBg: "rgba(124, 58, 237, 0.16)",
    iconBgHover: "rgba(124, 58, 237, 0.1)",
    cardBgHover: "#ffffff",
    cardBorderHover: "rgba(124, 58, 237, 0.3)",
    cardShadowHover: "0 10px 20px -5px rgba(124, 58, 237, 0.2)"
  },
  {
    title: "Support Tickets",
    value: "0",
    growth: "0% vs last week",
    positive: false,
    icon: LifeBuoy,
    iconColor: "#f43f5e",
    iconBg: "rgba(244, 63, 94, 0.16)",
    iconBgHover: "rgba(244, 63, 94, 0.1)",
    cardBgHover: "#ffffff",
    cardBorderHover: "rgba(244, 63, 94, 0.3)",
    cardShadowHover: "0 10px 20px -5px rgba(244, 63, 94, 0.2)"
  }
];

/**
 * StatsCards - Dashboard statistics component
 * Displays key performance indicators using the shared KpiGrid component
 */
export default function StatsCards() {
  const [stats, setStats] = useState({
    totalInstitutes: 0,
    totalUsers: 0,
    totalStudents: 0,
    totalRevenue: 0,
    activeSubscriptions: 0,
    supportTickets: 0
  });

  useEffect(() => {
    async function fetchStats() {
      try {
        // Fetch Institutes count
        const { count: instCount } = await supabase
          .from("institutes")
          .select("*", { count: "exact", head: true });
        
        // Fetch Active Subscriptions count
        const { count: subCount } = await supabase
          .from("subscriptions")
          .select("*", { count: "exact", head: true })
          .eq("status", "Active");
          
        // Fetch Support Tickets count
        const { count: ticketCount } = await supabase
          .from("support_tickets")
          .select("*", { count: "exact", head: true });

        // Fetch Total Revenue (sum of transaction amounts where status = 'Paid')
        const { data: txData } = await supabase
          .from("transactions")
          .select("amount")
          .eq("status", "Paid");

        const revenueSum = txData
          ? txData.reduce((sum, tx) => sum + Number(tx.amount || 0), 0)
          : null;

        // Fetch Users count
        let userCount = 0;
        try {
          const { count } = await supabase
            .from("users")
            .select("*", { count: "exact", head: true });
          if (count !== null) {
            userCount = count;
          }
        } catch (e) {
          // Keep as 0 if table does not exist
        }

        // Fetch Students count
        let studentCount = 0;
        try {
          const { count } = await supabase
            .from("students")
            .select("*", { count: "exact", head: true });
          if (count !== null) {
            studentCount = count;
          }
        } catch (e) {
          // Keep as 0 if table does not exist
        }

        setStats({
          totalInstitutes: instCount !== null ? instCount : 0,
          totalUsers: userCount, 
          totalStudents: studentCount, 
          totalRevenue: revenueSum !== null ? revenueSum : 0,
          activeSubscriptions: subCount !== null ? subCount : 0,
          supportTickets: ticketCount !== null ? ticketCount : 0
        });
      } catch (err) {
        console.warn("Error fetching KPI stats:", err);
      }
    }

    fetchStats();

    // Subscribe to Realtime postgres changes
    const channel = supabase
      .channel("superadmin-stats-kpi")
      .on("postgres_changes", { event: "*", schema: "public" }, () => {
        fetchStats();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const cards = useMemo(() => {
    return [
      {
        ...initialCards[0],
        value: stats.totalInstitutes.toString(),
        growth: "0% vs last week",
        positive: false
      },
      {
        ...initialCards[1],
        value: stats.totalUsers.toLocaleString("en-IN"),
        growth: "0% vs last week",
        positive: false
      },
      {
        ...initialCards[2],
        value: stats.totalStudents.toLocaleString("en-IN"),
        growth: "0% vs last week",
        positive: false
      },
      {
        ...initialCards[3],
        value: `₹ ${stats.totalRevenue.toLocaleString("en-IN")}`,
        growth: "0% vs last week",
        positive: false
      },
      {
        ...initialCards[4],
        value: stats.activeSubscriptions.toString(),
        growth: "0% vs last week",
        positive: false
      },
      {
        ...initialCards[5],
        value: stats.supportTickets.toString(),
        growth: "0% vs last week",
        positive: false
      }
    ];
  }, [stats]);

  return <KpiGrid cards={cards} columns={6} className="kpi-grid" />;
}

