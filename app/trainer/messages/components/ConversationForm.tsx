"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { 
  Plus, 
  Bold, 
  Italic, 
  Underline, 
  List, 
  ListOrdered, 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  Link as LinkIcon, 
  CloudUpload, 
  File, 
  X, 
  Send,
  Loader2,
  ChevronDown
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { MessageOptionsResult, OptionItem } from "../types";

interface ConversationFormProps {
  options: MessageOptionsResult;
  onSubmit: (formData: FormData) => Promise<{ success: boolean; validationErrors?: Record<string, string>; message?: string }>;
  isSubmitting: boolean;
}

export default function ConversationForm({
  options,
  onSubmit,
  isSubmitting
}: ConversationFormProps) {
  const [recipientType, setRecipientType] = useState<"students" | "staff" | "individual">("students");
  
  // Track selected IDs in an array
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [subject, setSubject] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter option items based on category selection
  const currentOptions: OptionItem[] = 
    recipientType === "students" 
      ? options.batches 
      : recipientType === "staff" 
        ? options.staff 
        : options.students;

  const handleFormat = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setAttachments(prev => [...prev, ...Array.from(e.target.files!)]);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const toggleRecipientId = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) 
        ? prev.filter(x => x !== id) 
        : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationErrors({});
    setServerError(null);

    const content = editorRef.current?.innerHTML || "";

    const formData = new FormData();
    formData.append("recipientType", recipientType);
    formData.append("recipientIds", JSON.stringify(selectedIds));
    formData.append("subject", subject);
    formData.append("content", content);
    
    attachments.forEach(file => {
      formData.append("attachments", file);
    });

    const res = await onSubmit(formData);
    if (!res.success) {
      if (res.validationErrors) {
        setValidationErrors(res.validationErrors);
      } else {
        setServerError(res.message || "Failed to create conversation.");
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-[#e2e8f0] shadow-sm overflow-hidden flex flex-col transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md text-left">
      
      <div className="p-5 border-b border-[#e2e8f0]">
        <h2 className="text-[15px] font-extrabold text-[#1E1B4B]">Message details</h2>
      </div>
      
      <div className="p-6 space-y-6">
        {serverError && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-[11px] font-bold">
            {serverError}
          </div>
        )}

        {/* Classification Selection tabs */}
        <div className="space-y-2">
          <label className="text-[11.5px] font-extrabold text-[#1E1B4B] block">
            To <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {[
              { type: "students", label: "Students / Batches" },
              { type: "staff", label: "Staff Members" },
              { type: "individual", label: "Individual Students" }
            ].map((tab) => (
              <button 
                type="button"
                key={tab.type}
                onClick={() => {
                  setRecipientType(tab.type as any);
                  setSelectedIds([]);
                  setDropdownOpen(false);
                }}
                className={cn(
                  "px-4 py-2 rounded-xl text-[11px] font-extrabold transition-colors border cursor-pointer",
                  recipientType === tab.type 
                    ? "bg-[#F3E8FF] border-[#9333EA]/30 text-[#5D2DF5]" 
                    : "bg-white border-[#e2e8f0] text-[#64748B] hover:bg-slate-50"
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {validationErrors.recipientType && (
            <p className="text-[10px] text-red-500 font-bold">{validationErrors.recipientType}</p>
          )}
        </div>

        {/* Recipients Multi Selection selector */}
        <div className="space-y-2">
          <label className="text-[11.5px] font-extrabold text-[#1E1B4B] block">
            Select {recipientType === "students" ? "Batches" : recipientType === "staff" ? "Staff" : "Students"} <span className="text-red-500">*</span>
          </label>
          
          <div className="relative">
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="w-full text-left appearance-none px-4 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[11.5px] font-bold text-[#64748B] flex items-center justify-between focus:outline-none focus:border-[#5D2DF5] cursor-pointer"
            >
              <span className="truncate">
                {selectedIds.length === 0 
                  ? `-- Select Recipients --` 
                  : `${selectedIds.length} recipient(s) selected`
                }
              </span>
              <ChevronDown className="w-4 h-4 text-[#94A3B8]" />
            </button>

            {dropdownOpen && (
              <div className="absolute top-full left-0 mt-1 w-full bg-white border border-[#e2e8f0] rounded-xl shadow-lg z-25 max-h-60 overflow-y-auto p-1.5 space-y-1">
                {currentOptions.length === 0 ? (
                  <div className="px-3 py-2 text-[11px] font-bold text-slate-400">
                    No recipients available.
                  </div>
                ) : (
                  currentOptions.map((opt) => {
                    const isSelected = selectedIds.includes(opt.id);
                    return (
                      <div
                        key={opt.id}
                        onClick={() => toggleRecipientId(opt.id)}
                        className={cn(
                          "px-3 py-2 rounded-lg text-[11px] font-bold cursor-pointer transition-colors flex items-center justify-between",
                          isSelected ? "bg-[#F3E8FF] text-[#5D2DF5]" : "hover:bg-[#F8FAFC] text-[#1E1B4B]"
                        )}
                      >
                        <span>{opt.title}</span>
                        {isSelected && <span className="text-[10px] font-extrabold">Selected</span>}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
          {validationErrors.recipients && (
            <p className="text-[10px] text-red-500 font-bold">{validationErrors.recipients}</p>
          )}
        </div>

        {/* Subject input */}
        <div className="space-y-2">
          <label className="text-[11.5px] font-extrabold text-[#1E1B4B] block">
            Subject <span className="text-red-500">*</span>
          </label>
          <input 
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Enter message subject"
            className="w-full px-4 py-2.5 bg-white border border-[#e2e8f0] rounded-xl text-[11.5px] font-bold text-[#1E1B4B] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#5D2DF5] focus:ring-1 focus:ring-[#5D2DF5] transition-all"
          />
          {validationErrors.subject && (
            <p className="text-[10px] text-red-500 font-bold">{validationErrors.subject}</p>
          )}
        </div>

        {/* Message editor body */}
        <div className="space-y-2">
          <label className="text-[11.5px] font-extrabold text-[#1E1B4B] block">
            Message <span className="text-red-500">*</span>
          </label>
          <div className="border border-[#e2e8f0] rounded-xl overflow-hidden bg-white">
            
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-1 p-2 border-b border-[#e2e8f0] bg-[#F8FAFC]">
              <button type="button" onClick={() => handleFormat('bold')} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors cursor-pointer"><Bold className="w-4 h-4" /></button>
              <button type="button" onClick={() => handleFormat('italic')} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors cursor-pointer"><Italic className="w-4 h-4" /></button>
              <button type="button" onClick={() => handleFormat('underline')} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors cursor-pointer"><Underline className="w-4 h-4" /></button>
              <div className="w-px h-5 bg-[#e2e8f0] mx-1"></div>
              <button type="button" onClick={() => handleFormat('insertUnorderedList')} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors cursor-pointer"><List className="w-4 h-4" /></button>
              <button type="button" onClick={() => handleFormat('insertOrderedList')} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors cursor-pointer"><ListOrdered className="w-4 h-4" /></button>
              <div className="w-px h-5 bg-[#e2e8f0] mx-1"></div>
              <button type="button" onClick={() => handleFormat('justifyLeft')} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors cursor-pointer"><AlignLeft className="w-4 h-4" /></button>
              <button type="button" onClick={() => handleFormat('justifyCenter')} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors cursor-pointer"><AlignCenter className="w-4 h-4" /></button>
              <button type="button" onClick={() => handleFormat('justifyRight')} className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors cursor-pointer"><AlignRight className="w-4 h-4" /></button>
              <div className="w-px h-5 bg-[#e2e8f0] mx-1"></div>
              <button 
                type="button" 
                onClick={() => {
                  const url = prompt("Enter link URL:");
                  if (url) handleFormat("createLink", url);
                }} 
                className="p-1.5 text-[#64748B] hover:bg-slate-200 hover:text-[#1E1B4B] rounded-lg transition-colors cursor-pointer"
              >
                <LinkIcon className="w-4 h-4" />
              </button>
            </div>

            <div 
              ref={editorRef}
              contentEditable
              className="w-full p-4 text-[12px] font-medium text-[#1E1B4B] focus:outline-none min-h-[160px] overflow-y-auto whitespace-pre-wrap outline-none"
              style={{ outline: "none" }}
            ></div>
          </div>
          {validationErrors.content && (
            <p className="text-[10px] text-red-500 font-bold">{validationErrors.content}</p>
          )}
        </div>

        {/* Attachments drag drop box */}
        <div className="space-y-2">
          <label className="text-[11.5px] font-extrabold text-[#1E1B4B] block">Attachments</label>
          <div 
            className="border-2 border-dashed border-[#CBD5E1] rounded-2xl p-4 flex flex-col items-center justify-center bg-[#F8FAFC] hover:bg-slate-50 hover:border-[#5D2DF5]/50 transition-colors cursor-pointer group max-w-lg mx-auto w-full"
            onClick={() => fileInputRef.current?.click()}
          >
            <input type="file" multiple className="hidden" ref={fileInputRef} onChange={handleFileSelect} />
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm mb-2 group-hover:scale-110 transition-transform">
              <CloudUpload className="w-5 h-5 text-[#5D2DF5]" />
            </div>
            <p className="text-[11.5px] font-bold text-[#1E1B4B] mb-0.5">Drag and drop files here or click to browse</p>
            <p className="text-[9.5px] font-semibold text-[#94A3B8]">PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, PNG, JPG (Max 20MB)</p>
          </div>

          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {attachments.map((file, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-white border border-[#e2e8f0] rounded-xl px-3 py-2 shadow-sm transition-all duration-300 hover:border-[#5D2DF5] hover:shadow-md">
                  <File className="w-4 h-4 text-[#5D2DF5]" />
                  <span className="text-[11px] font-bold text-[#1E1B4B] max-w-[150px] truncate">{file.name}</span>
                  <button type="button" onClick={(e) => { e.stopPropagation(); removeAttachment(idx); }} className="w-5 h-5 rounded-full hover:bg-[#FEF2F2] hover:text-[#EF4444] text-[#94A3B8] flex items-center justify-center transition-colors ml-1 cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Form Action Buttons Footer */}
      <div className="p-4 lg:p-6 border-t border-[#e2e8f0] bg-[#F8FAFC] flex justify-end gap-3">
        <Link 
          href="/trainer/messages"
          className="bg-white border border-[#e2e8f0] hover:bg-slate-50 text-[#1E1B4B] px-5 py-2.5 rounded-xl text-[11px] font-extrabold flex items-center justify-center transition-colors shadow-sm"
        >
          Cancel
        </Link>
        <button 
          type="submit"
          disabled={isSubmitting}
          className="bg-[#5D2DF5] hover:bg-[#4b22ec] text-white px-5 py-2.5 rounded-xl text-[11px] font-extrabold shadow-sm shadow-[#5D2DF5]/20 flex items-center justify-center gap-2 transition-colors disabled:opacity-70 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              Send Message
            </>
          )}
        </button>
      </div>

    </form>
  );
}
