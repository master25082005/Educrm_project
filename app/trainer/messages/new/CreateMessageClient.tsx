"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MessageSquarePlus } from "lucide-react";
import { MessageOptionsResult } from "../types";
import { createConversation } from "../actions";
import ConversationForm from "../components/ConversationForm";

interface CreateMessageClientProps {
  options: MessageOptionsResult;
}

export default function CreateMessageClient({
  options
}: CreateMessageClientProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (formData: FormData) => {
    setIsSubmitting(true);
    try {
      const res = await createConversation(formData);
      if (res.success && res.conversationId) {
        router.push("/trainer/messages");
        router.refresh();
      }
      return res;
    } catch (err) {
      console.error("Create message error:", err);
      return { success: false, message: "An unexpected error occurred while sending." };
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-full w-full overflow-y-auto no-scrollbar text-[#1E293B] font-inter bg-[#F8FAFC] p-4 lg:p-6 pb-20">
      
      {/* Breadcrumbs */}
      <div className="flex items-center text-[10.5px] font-extrabold text-[#64748B] mb-4 gap-2 text-left">
        <Link href="/" className="hover:text-[#5D2DF5] transition-colors">Home</Link>
        <span>›</span>
        <Link href="/trainer/messages" className="hover:text-[#5D2DF5] transition-colors">Messages</Link>
        <span>›</span>
        <span className="text-[#5D2DF5]">New Message</span>
      </div>

      {/* Header Info */}
      <div className="flex items-center justify-between mb-6 flex-shrink-0">
        <div className="flex items-center gap-4 text-left">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-[#e2e8f0]">
            <MessageSquarePlus className="w-6 h-6 text-[#5D2DF5]" />
          </div>
          <div>
            <h2 className="text-[17px] font-extrabold text-[#1E1B4B] tracking-tight">New Message</h2>
            <p className="text-[11.5px] font-semibold text-[#64748B] mt-0.5">Start a conversation with students, batches or staff.</p>
          </div>
        </div>
        <Link 
          href="/trainer/messages"
          className="bg-white border border-[#e2e8f0] hover:bg-slate-50 text-[#1E1B4B] px-4 py-2 rounded-xl text-[11px] font-extrabold transition-colors flex items-center gap-2 shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Messages
        </Link>
      </div>

      {/* Compose Form Wrapper */}
      <div className="max-w-3xl mx-auto w-full">
        <ConversationForm
          options={options}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      </div>

    </div>
  );
}
