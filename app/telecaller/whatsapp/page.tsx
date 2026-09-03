"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Laptop, ExternalLink, MessageSquare, AlertCircle, Sparkles } from "lucide-react";

export default function WhatsAppPage() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const launchWhatsAppWindow = () => {
    const width = 1100;
    const height = 750;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;
    
    window.open(
      "https://web.whatsapp.com/",
      "WhatsAppWebWindow",
      `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes,status=yes`
    );
    triggerToast("Launched Standalone WhatsApp Web Window!");
  };
  return (
    <div className="flex flex-col min-h-[80vh] select-none gap-4 p-3 sm:p-6 text-left max-w-full relative bg-gradient-to-b from-white to-slate-50">
      {/* ── 1. Page Header ────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-1 text-left">
        <div className="flex-1 min-w-0">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 mb-1.5 flex-wrap">
            <div className="flex items-center text-[10px] font-bold">
              <Link href="/telecaller/dashboard" className="text-[#613AF5] hover:text-[#4f2de8] transition-colors">
                Dashboard
              </Link>
            </div>
            <span className="text-[10px] font-bold text-slate-400 mx-0.5">&gt;</span>
            <span className="text-[10px] font-bold text-[#64748B]">WhatsApp</span>
          </nav>
          <h1 className="text-[20px] font-black text-[#07104d] tracking-tight leading-none">
            WhatsApp Web Workspace
          </h1>
          <p className="text-[12px] font-semibold text-[#64748B] mt-1.5">
            Connect with leads using the official WhatsApp Web application.
          </p>
        </div>
      </div>

      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 z-50 animate-in slide-in-from-bottom-5 duration-200">
          <Sparkles className="w-4 h-4 text-emerald-450" />
          <span className="text-[11px] font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Centered launch container */}
      <div className="flex-1 flex items-center justify-center py-4">
        <div className="w-full max-w-lg border border-slate-200 rounded-3xl bg-white p-8 shadow-xl flex flex-col items-center text-center gap-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-450 to-teal-500"></div>
          
          <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500 shrink-0 shadow-inner">
            <MessageSquare className="w-10 h-10 animate-pulse" />
          </div>

          <div>
            <h2 className="text-xl font-black text-slate-900 leading-tight">WhatsApp Web Workspace</h2>
            <p className="text-xs text-slate-400 mt-2 max-w-xs leading-normal font-semibold">
              Access the official WhatsApp Web application to connect with leads and manage customer communications.
            </p>
          </div>
        {/* Security / CSP Notice */}
        <div className="p-3 bg-amber-50/70 border border-amber-150 rounded-2xl text-left flex items-start gap-2.5">
          <AlertCircle className="w-4.5 h-4.5 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-[10px] text-amber-800 leading-normal font-medium">
            Note: WhatsApp security headers prevent embedding the app in iframes. Please launch the official app window below.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3.5 w-full mt-2">
          <button
            onClick={launchWhatsAppWindow}
            className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-[#25D366] hover:bg-[#20ba5a] text-white rounded-2xl text-xs font-black transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
          >
            <Laptop className="w-4 h-4" />
            <span>Launch App Window</span>
          </button>
          
          <a
            href="https://web.whatsapp.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-2xl text-xs font-black transition-all cursor-pointer shadow-sm"
          >
            <ExternalLink className="w-4 h-4 text-slate-400" />
            <span>Open in New Tab</span>
          </a>
        </div>

        <div className="border-t border-slate-100 w-full pt-4 text-left">
          <h4 className="text-[10px] font-black text-slate-550 uppercase tracking-widest mb-2">How to connect:</h4>
          <ol className="list-decimal list-inside text-[10px] font-bold text-slate-455 flex flex-col gap-1.5 leading-relaxed">
            <li>Launch the App Window or click Open in New Tab.</li>
            <li>Open WhatsApp on your mobile phone.</li>
            <li>Tap Menu or Settings and select Linked Devices.</li>
            <li>Point your phone to the popped screen to scan the QR code.</li>
          </ol>
        </div>
      </div>
      </div>

      <div className="flex items-center gap-1.5 text-[10px] text-[#475569] font-bold mt-2">
        <AlertCircle className="w-4 h-4 text-slate-400" />
        <span>Directly integrated with the official WhatsApp Web application.</span>
      </div>

    </div>
  );
}
