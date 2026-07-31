'use client';

import { ClipboardList, ShieldCheck, Bell, Clock } from 'lucide-react';

interface StatCard {
  title: string;
  value: string;
  growth: string;
  isPositive: boolean;
  icon: React.ComponentType<any>;
  iconBgClass: string;
  iconColorClass: string;
}

const stats: StatCard[] = [
  {
    title: 'Total Subscriptions',
    value: '142',
    growth: '9.8% vs last month',
    isPositive: true,
    icon: ClipboardList,
    iconBgClass: 'bg-purple-100',
    iconColorClass: 'text-purple-600',
  },
  {
    title: 'Active Subscriptions',
    value: '98',
    growth: '12.3% vs last month',
    isPositive: true,
    icon: ShieldCheck,
    iconBgClass: 'bg-emerald-100',
    iconColorClass: 'text-emerald-600',
  },
  {
    title: 'Expiring Soon',
    value: '15',
    growth: '6.3% vs last month',
    isPositive: false,
    icon: Bell,
    iconBgClass: 'bg-orange-100',
    iconColorClass: 'text-orange-500',
  },
  {
    title: 'Expired',
    value: '29',
    growth: '21.6% vs last month',
    isPositive: false,
    icon: Clock,
    iconBgClass: 'bg-red-100',
    iconColorClass: 'text-red-600',
  },
];

export default function SubscriptionsStatsCards() {
  return (
    <div className="mb-0 grid gap-3 xl:grid-cols-4 lg:grid-cols-2">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div key={stat.title} className="rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
            <div className="flex items-start gap-2">
              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${stat.iconBgClass}`}>
                <Icon className={`h-4 w-4 ${stat.iconColorClass}`} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium leading-tight text-gray-600">{stat.title}</p>
                <p className="mt-1 text-lg font-semibold leading-tight text-gray-900">{stat.value}</p>
                <p className={`mt-1 text-xs font-medium leading-tight ${stat.isPositive ? 'text-emerald-600' : 'text-orange-500'}`}>
                  {stat.isPositive ? '↑' : '↓'} {stat.growth}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
