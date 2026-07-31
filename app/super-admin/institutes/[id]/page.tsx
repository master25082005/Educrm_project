"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ChevronLeft, Save, Trash2, Building2, AlertCircle } from "lucide-react";

export default function InstituteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [institute, setInstitute] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [contactPerson, setContactPerson] = useState("");
  const [planName, setPlanName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState("");
  const [address, setAddress] = useState("");

  useEffect(() => {
    async function loadInstitute() {
      if (!id) return;
      try {
        const isUUID = id.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);
        const query = supabase.from("institutes").select("*");
        if (isUUID) {
          query.eq("id", id);
        } else {
          query.eq("code", id);
        }

        const { data, error } = await query.single();
        if (error) {
          console.warn("Error loading institute details:", error);
          setInstitute(null);
        } else if (data) {
          setInstitute(data);
          setName(data.name);
          setCode(data.code);
          setContactPerson(data.contact_person || "");
          setPlanName(data.plan_name || "Basic");
          setEmail(data.email || "");
          setPhone(data.phone || "");
          setStatus(data.status || "Active");
          setAddress(data.address || "");
        }
      } catch (err) {
        console.warn("Unexpected error:", err);
      } finally {
        setLoading(false);
      }
    }
    loadInstitute();
  }, [id]);

  const handleUpdate = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from("institutes")
        .update({
          name,
          code,
          contact_person: contactPerson,
          plan_name: planName,
          email,
          phone,
          status,
          address
        })
        .eq("id", id);

      if (error) {
        alert(`Error updating: ${error.message}`);
      } else {
        alert("Institute details updated successfully!");
        router.push("/super-admin/institutes");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred while saving.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this institute? This action cannot be undone.")) {
      return;
    }

    try {
      const { error } = await supabase
        .from("institutes")
        .delete()
        .eq("id", id);

      if (error) {
        alert(`Error deleting: ${error.message}`);
      } else {
        alert("Institute deleted successfully.");
        router.push("/super-admin/institutes");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred during deletion.");
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-slate-500 font-medium">Loading institute details...</div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl p-6">
      <header className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/super-admin/institutes" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors">
            <ChevronLeft className="h-5 w-5 text-slate-600" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Institute details</h1>
            <p className="text-xs text-slate-500">Edit fields and update parameters for the institute.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={handleDelete} className="flex items-center gap-1.5 px-3 py-1.5 border border-red-200 text-red-600 bg-red-50/50 hover:bg-red-50 rounded-lg text-xs font-semibold transition-colors">
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
          <button type="button" onClick={handleUpdate} disabled={saving} className="flex items-center gap-1.5 px-4 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors">
            <Save className="h-3.5 w-3.5" />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-[1fr_280px]">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-5">
          <h2 className="text-sm font-bold text-slate-800 border-b pb-2 flex items-center gap-2">
            <Building2 className="h-4 w-4 text-purple-600" /> General Details
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-[11px] font-semibold text-slate-500">
              Name *
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="mt-1 px-3 py-2 border rounded-lg text-xs text-slate-900 outline-none focus:border-purple-500" />
            </label>
            <label className="flex flex-col gap-1 text-[11px] font-semibold text-slate-500">
              Code *
              <input type="text" value={code} onChange={(e) => setCode(e.target.value)} className="mt-1 px-3 py-2 border rounded-lg text-xs text-slate-900 outline-none focus:border-purple-500" />
            </label>
            <label className="flex flex-col gap-1 text-[11px] font-semibold text-slate-500">
              Contact Person *
              <input type="text" value={contactPerson} onChange={(e) => setContactPerson(e.target.value)} className="mt-1 px-3 py-2 border rounded-lg text-xs text-slate-900 outline-none focus:border-purple-500" />
            </label>
            <label className="flex flex-col gap-1 text-[11px] font-semibold text-slate-500">
              Plan *
              <select value={planName} onChange={(e) => setPlanName(e.target.value)} className="mt-1 px-3 py-2 border rounded-lg text-xs text-slate-900 outline-none focus:border-purple-500 bg-white">
                <option>Basic</option>
                <option>Professional</option>
                <option>Enterprise</option>
                <option>Trial</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-[11px] font-semibold text-slate-500">
              Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 px-3 py-2 border rounded-lg text-xs text-slate-900 outline-none focus:border-purple-500" />
            </label>
            <label className="flex flex-col gap-1 text-[11px] font-semibold text-slate-500">
              Phone
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="mt-1 px-3 py-2 border rounded-lg text-xs text-slate-900 outline-none focus:border-purple-500" />
            </label>
            <label className="flex flex-col gap-1 text-[11px] font-semibold text-slate-500 sm:col-span-2">
              Address
              <textarea value={address} onChange={(e) => setAddress(e.target.value)} className="mt-1 px-3 py-2 border rounded-lg text-xs text-slate-900 outline-none focus:border-purple-500 min-h-[60px]" />
            </label>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-bold text-slate-800 border-b pb-2">Status & Admin</h2>
          <label className="flex flex-col gap-1 text-[11px] font-semibold text-slate-500">
            Current Status
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="mt-1 px-3 py-2 border rounded-lg text-xs text-slate-900 outline-none focus:border-purple-500 bg-white">
              <option>Active</option>
              <option>Trial</option>
              <option>Pending</option>
              <option>Suspended</option>
              <option>Cancelled</option>
            </select>
          </label>
          <div className="rounded-lg bg-slate-50 p-3 text-[10px] text-slate-500 space-y-1">
            <p className="font-semibold text-slate-700 flex items-center gap-1">
              <AlertCircle className="h-3 w-3 text-slate-400" /> RLS and Permissions
            </p>
            <p>Active status enables billing cycles. Suspended status revokes workspace logins.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
