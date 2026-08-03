import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "EduCRM AI" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Sora:wght@800&display=swap" rel="stylesheet" />
      </head>
      <body className="font-inter antialiased text-slate-600 bg-slate-50">{children}</body>
    </html>
  );
}
