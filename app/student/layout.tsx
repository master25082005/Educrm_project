import './globals.css';
import React from 'react';
import DashboardLayout from './dashboard-layout';

export const metadata = {
  title: 'EduCRM AI - Student Portal',
  description: 'Smart Education CRM Student Portal',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <DashboardLayout>{children}</DashboardLayout>;
}
