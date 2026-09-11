"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { supabase } from "@/lib/supabase";
import EduSelect, { EduSelectOption } from "@/components/ui/EduSelect";

export default function AddFeeCollectionPage() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [studentOptions, setStudentOptions] = useState<EduSelectOption[]>([]);
  const [studentsData, setStudentsData] = useState<any[]>([]);
  const [instituteId, setInstituteId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    studentId: "",
    studentName: "",
    course: "",
    amount: "",
    receiptNo: `RCPT-${Math.floor(100000 + Math.random() * 900000)}`,
    paymentMode: "UPI",
    status: "Collected",
  });

  useEffect(() => {
    async function initPage() {
      try {
        setLoadingStudents(true);
        const { data: { user } } = await supabase.auth.getUser();
        let userInstId: number | null = null;

        if (user) {
          const { data: profile } = await supabase
            .from("users")
            .select("institute_id")
            .eq("id", user.id)
            .single();

          if (profile?.institute_id) {
            userInstId = profile.institute_id;
            setInstituteId(profile.institute_id);
          }
        }

        // Fetch real students for this institute
        let query = supabase.from("students").select("id, name, username, course, batch, institute_id");
        if (userInstId) {
          query = query.or(`institute_id.eq.${userInstId},institute_id.is.null`);
        }

        const { data: students, error } = await query;
        if (!error && students) {
          setStudentsData(students);
          const options: EduSelectOption[] = students.map((s) => ({
            value: String(s.id),
            label: `${s.name} — ${s.username || s.id}`,
            course: s.course || "",
            name: s.name,
            username: s.username || String(s.id),
            batch: s.batch || "",
          }));
          setStudentOptions(options);
        }
      } catch (err) {
        console.error("Error loading students for fee collection:", err);
      } finally {
        setLoadingStudents(false);
      }
    }

    initPage();
  }, []);

  const handleStudentSelect = (val: string) => {
    const selected = studentsData.find((s) => String(s.id) === val);
    if (selected) {
      setFormData((prev) => ({
        ...prev,
        studentId: String(selected.id),
        studentName: selected.name,
        course: selected.course || "",
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        studentId: "",
        studentName: "",
        course: "",
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.studentName || !formData.amount) {
      alert("Please select a Student and enter Fee Amount.");
      return;
    }

    try {
      setSubmitting(true);

      const selectedStu = studentsData.find((s) => String(s.id) === formData.studentId);
      const targetInstId = selectedStu?.institute_id || instituteId || null;

      const payload: any = {
        receipt: formData.receiptNo,
        name: formData.studentName,
        student_id: selectedStu?.username || selectedStu?.id || `STU-${formData.studentId}`,
        course: formData.course || "General",
        batch: selectedStu?.batch || "2024-2026",
        invoice: `INV-${Math.floor(100000 + Math.random() * 900000)}`,
        mode: formData.paymentMode,
        amount: Number(formData.amount),
        date: new Date().toISOString().split("T")[0],
        time: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
        status: formData.status === "Collected" ? "Paid" : formData.status,
      };

      if (targetInstId) {
        payload.institute_id = targetInstId;
      }

      const { error } = await supabase.from("fee_collections").insert([payload]);

      if (error) {
        console.error("Error creating fee collection record:", error);
        alert("Failed to save fee payment: " + error.message);
      } else {
        router.push("/institution-admin/fee-collection");
      }
    } catch (err) {
      console.error("Save fee collection error:", err);
      alert("An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 text-slate-800 font-sans text-xs">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2 text-slate-400 font-medium">
            <Link href="/institution-admin/fee-collection" className="hover:text-indigo-600">Fee Collection</Link>
            <span>&gt;</span>
            <span className="text-indigo-600 font-bold">Collect Fee</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Record Fee Collection</h1>
          <p className="text-slate-500 font-medium mt-0.5">Record student fee payment in real-time.</p>
        </div>

        <Link href="/institution-admin/fee-collection" className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 font-bold hover:bg-slate-50 shadow-sm">
          <ArrowLeft className="w-4 h-4 text-slate-500" />
          <span>Back to Fee Collection</span>
        </Link>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5 max-w-2xl">
        <h2 className="text-sm font-extrabold text-slate-900 border-b border-slate-100 pb-2">Payment Details</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <EduSelect
              label="Student Name"
              required={true}
              placeholder="Search and select student..."
              value={formData.studentId}
              options={studentOptions}
              onChange={handleStudentSelect}
              searchable={true}
              loading={loadingStudents}
            />
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
              Amount Collected (₹) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              name="amount"
              value={formData.amount}
              onChange={(e) => setFormData((prev) => ({ ...prev, amount: e.target.value }))}
              required
              placeholder="Enter amount"
              className="w-full h-10 px-3 border border-slate-200 rounded-xl font-medium focus:outline-none focus:border-[#613AF5] text-[11px]"
            />
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
              Course Name
            </label>
            <input
              type="text"
              name="course"
              value={formData.course}
              readOnly
              placeholder="Auto-populated on student select"
              className="w-full h-10 px-3 border border-slate-200 rounded-xl font-semibold bg-slate-50 text-slate-700 text-[11px] cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">
              Receipt Number (Auto-Generated)
            </label>
            <input
              type="text"
              name="receiptNo"
              value={formData.receiptNo}
              readOnly
              disabled
              className="w-full h-10 px-3 border border-slate-200 rounded-xl font-mono font-bold bg-slate-50 text-indigo-600 text-[11px] cursor-not-allowed"
            />
          </div>

          <div>
            <EduSelect
              label="Payment Mode"
              value={formData.paymentMode}
              options={[
                { value: "UPI", label: "UPI / GPay / PhonePe" },
                { value: "Net Banking", label: "Net Banking" },
                { value: "Credit Card", label: "Credit / Debit Card" },
                { value: "Cash", label: "Cash" },
                { value: "Cheque", label: "Cheque" },
              ]}
              onChange={(val) => setFormData((prev) => ({ ...prev, paymentMode: val }))}
            />
          </div>

          <div>
            <EduSelect
              label="Payment Status"
              value={formData.status}
              options={[
                { value: "Collected", label: "Collected / Paid" },
                { value: "Pending", label: "Pending" },
              ]}
              onChange={(val) => setFormData((prev) => ({ ...prev, status: val }))}
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
          <Link href="/institution-admin/fee-collection" className="px-4 py-2 border border-slate-200 rounded-lg font-bold text-slate-700 hover:bg-slate-50">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-1.5 px-5 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 shadow-sm disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{submitting ? "Saving..." : "Save Receipt"}</span>
          </button>
        </div>
      </div>
    </form>
  );
}