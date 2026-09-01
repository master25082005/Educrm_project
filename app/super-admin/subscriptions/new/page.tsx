"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import {
  ArrowLeft,
  Save,
  X,
  Check,
  CreditCard,
  Building2,
  Calendar,
  Mail,
  IndianRupee,
  Tag,
  Bell,
  RefreshCw,
  ChevronRight,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { ROUTES } from "@/constants/routes";
import EduSelect from "@/components/ui/EduSelect";

// ─── Toast ────────────────────────────────────────────────────────────────────
interface Toast { id: number; message: string; type: "success" | "warning" | "error"; }

function ToastList({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="fixed bottom-4 right-4 z-[200] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-[12px] font-semibold shadow-lg border pointer-events-auto animate-in fade-in slide-in-from-bottom-3 duration-200 ${
            t.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-100"
              : t.type === "error"
              ? "bg-red-50 text-red-800 border-red-100"
              : "bg-amber-50 text-amber-800 border-amber-100"
          }`}
        >
          {t.type === "success" ? <Check className="w-3.5 h-3.5 flex-shrink-0" /> : <X className="w-3.5 h-3.5 flex-shrink-0" />}
          {t.message}
        </div>
      ))}
    </div>
  );
}

// ─── Field wrapper ────────────────────────────────────────────────────────────
function Field({
  label,
  required,
  hint,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[13px] font-semibold text-slate-700">
        {label}
        {required && <span className="text-rose-500 ml-0.5">*</span>}
      </label>
      {children}
      {hint && !error && <p className="text-[10px] text-slate-400 font-medium leading-tight">{hint}</p>}
      {error && <p className="text-[10px] text-rose-500 font-bold leading-tight">{error}</p>}
    </div>
  );
}

const inputCls = (hasError?: boolean) =>
  cn(
    "w-full h-[38px] bg-white border rounded-xl px-3.5 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors",
    hasError
      ? "border-rose-400 focus:ring-rose-400/20 focus:border-rose-400"
      : "border-slate-200 focus:ring-[#613AF5]/20 focus:border-[#613AF5]"
  );

const textareaCls =
  "w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-[13px] text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#613AF5]/20 focus:border-[#613AF5] transition-colors resize-none min-h-[80px]";

// ─── Toggle component ─────────────────────────────────────────────────────────
function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <div className="flex items-center justify-between border border-slate-200 py-2.5 px-3.5 rounded-xl bg-slate-50/40">
      <span className="text-[13px] font-semibold text-slate-700">{label}</span>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer outline-none flex-shrink-0 ${checked ? "bg-[#613AF5]" : "bg-slate-300"}`}
        aria-checked={checked}
        role="switch"
      >
        <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${checked ? "translate-x-5" : "translate-x-0"}`} />
      </button>
    </div>
  );
}

// ─── Status badge ─────────────────────────────────────────────────────────────
const statusBadgeCls: Record<string, string> = {
  Active:          "bg-emerald-50 text-emerald-700 border-emerald-100",
  Draft:           "bg-slate-100  text-slate-600   border-slate-200",
  Pending:         "bg-amber-50   text-amber-700   border-amber-100",
  "Expiring Soon": "bg-orange-50  text-orange-700  border-orange-100",
  Expired:         "bg-red-50     text-red-700     border-red-100",
};

// ─── Step definitions ─────────────────────────────────────────────────────────
const STEPS = [
  { num: 1, label: "Institute & Plan" },
  { num: 2, label: "Dates" },
  { num: 3, label: "Pricing" },
  { num: 4, label: "Billing & Notifs" },
  { num: 5, label: "Additional Info" },
];

// ─── Option helpers ───────────────────────────────────────────────────────────
const PLAN_OPTS            = [{ value: "Professional", label: "Professional" }, { value: "Enterprise", label: "Enterprise" }, { value: "Basic", label: "Basic" }, { value: "Premium Annual", label: "Premium Annual" }, { value: "Custom Enterprise", label: "Custom Enterprise" }];
const PLAN_VARIANT_OPTS    = [{ value: "", label: "None" }, { value: "Standard Pro", label: "Standard Pro" }, { value: "Ultimate Ent", label: "Ultimate Ent" }, { value: "Lite Basic", label: "Lite Basic" }];
const BILLING_CYCLE_OPTS   = [{ value: "Monthly", label: "Monthly" }, { value: "Quarterly", label: "Quarterly" }, { value: "Annual", label: "Annual" }, { value: "Custom", label: "Custom" }];
const PAYMENT_METHOD_OPTS  = [{ value: "VISA •••• 4242", label: "VISA •••• 4242" }, { value: "Mastercard •••• 8888", label: "Mastercard •••• 8888" }, { value: "GPay •••• 1234", label: "G Pay •••• 1234" }, { value: "Paytm •••• 7666", label: "Paytm •••• 7666" }];
const REMINDER_OPTS        = [{ value: "3 Days Before", label: "3 Days Before" }, { value: "5 Days Before", label: "5 Days Before" }, { value: "7 Days Before", label: "7 Days Before" }];
const STATUS_OPTS          = [{ value: "Active", label: "Active" }, { value: "Draft", label: "Draft" }, { value: "Pending", label: "Pending" }, { value: "Expiring Soon", label: "Expiring Soon" }, { value: "Expired", label: "Expired" }];
const REF_SOURCE_OPTS      = [{ value: "", label: "None" }, { value: "Google Search", label: "Google Search" }, { value: "Social Media", label: "Social Media" }, { value: "Word of Mouth", label: "Word of Mouth" }, { value: "Direct Outreach", label: "Direct Outreach" }];
const ASSIGNED_TO_OPTS     = [{ value: "", label: "None" }, { value: "Super Admin", label: "Super Admin" }, { value: "Rajesh Patel", label: "Rajesh Patel" }, { value: "Neha Sharma", label: "Neha Sharma" }];
const TAGS_OPTS            = [{ value: "", label: "None" }, { value: "Premium", label: "Premium" }, { value: "VIP Partner", label: "VIP Partner" }, { value: "Corporate", label: "Corporate" }, { value: "Edu Partner", label: "Edu Partner" }];

// ─────────────────────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function NewSubscriptionPage() {
  const router = useRouter();

  // ── Step state ────────────────────────────────────────────────────────────
  const [formStep, setFormStep]           = useState(1);
  const [completedSteps, setCompletedSteps] = useState<Record<number, boolean>>({});

  // ── Institutes ────────────────────────────────────────────────────────────
  const [institutesList, setInstitutesList] = useState<any[]>([]);
  const [instituteOpts, setInstituteOpts]   = useState<{ value: string; label: string }[]>([]);

  // ── Step 1: Institute & Plan ──────────────────────────────────────────────
  const [institute, setInstitute]       = useState("");
  const [plan, setPlan]                 = useState("");
  const [planVariant, setPlanVariant]   = useState("");
  const [billingCycle, setBillingCycle] = useState("");

  // ── Step 2: Dates ─────────────────────────────────────────────────────────
  const [startDate, setStartDate]             = useState("");
  const [nextBillingDate, setNextBillingDate] = useState("");
  const [endDate, setEndDate]                 = useState("");
  const [autoRenew, setAutoRenew]             = useState(true);

  // ── Step 3: Pricing ───────────────────────────────────────────────────────
  const [amount, setAmount]                 = useState("");
  const [discount, setDiscount]             = useState("");
  const [tax, setTax]                       = useState("");
  const [totalAmount, setTotalAmount]       = useState(0);
  const [paymentMethod, setPaymentMethod]   = useState("");
  const [paymentReference, setPaymentReference] = useState("");
  const [notes, setNotes]                   = useState("");

  // ── Step 4: Billing & Notifications ──────────────────────────────────────
  const [billingContactEmail, setBillingContactEmail] = useState("");
  const [sendInvoiceEmail, setSendInvoiceEmail]       = useState(true);
  const [paymentReminder, setPaymentReminder]         = useState("3 Days Before");
  const [subscriptionStatus, setSubscriptionStatus]   = useState("Active");

  // ── Step 5: Additional Info ───────────────────────────────────────────────
  const [poNumber, setPoNumber]           = useState("");
  const [referenceSource, setReferenceSource] = useState("");
  const [assignedTo, setAssignedTo]       = useState("");
  const [tags, setTags]                   = useState("");

  // ── Validation errors ─────────────────────────────────────────────────────
  const [errors, setErrors] = useState<Record<string, string>>({});

  // ── Toasts ────────────────────────────────────────────────────────────────
  const [toasts, setToasts] = useState<Toast[]>([]);
  const addToast = (message: string, type: Toast["type"] = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500);
  };

  // ── Load institutes ───────────────────────────────────────────────────────
  useEffect(() => {
    async function loadInstitutes() {
      try {
        const { data } = await supabase
          .from("institutes")
          .select("id, name, code")
          .order("name", { ascending: true });
        if (data) {
          setInstitutesList(data);
          setInstituteOpts(data.map((i: any) => ({ value: i.name, label: i.name })));
        }
      } catch (err) {
        console.error("Error loading institutes:", err);
      }
    }
    loadInstitutes();
  }, []);

  // ── Calculate total amount ────────────────────────────────────────────────
  useEffect(() => {
    const amt  = parseFloat(amount)   || 0;
    const disc = parseFloat(discount) || 0;
    const tx   = parseFloat(tax)      || 0;
    const discounted = amt - (amt * (disc / 100));
    const total = discounted + (discounted * (tx / 100));
    setTotalAmount(parseFloat(total.toFixed(2)));
  }, [amount, discount, tax]);

  // ── Step validators ───────────────────────────────────────────────────────
  const validateStep1 = () => {
    const errs: Record<string, string> = {};
    if (!institute)    errs.institute    = "Institute is required";
    if (!plan)         errs.plan         = "Plan is required";
    if (!billingCycle) errs.billingCycle = "Billing cycle is required";
    setErrors((prev) => ({ ...prev, ...errs }));
    return Object.keys(errs).length === 0;
  };

  const validateStep2 = () => {
    const errs: Record<string, string> = {};
    if (!startDate)       errs.startDate       = "Start date is required";
    if (!nextBillingDate) errs.nextBillingDate  = "Next billing date is required";
    if (!endDate)         errs.endDate          = "End date is required";
    setErrors((prev) => ({ ...prev, ...errs }));
    return Object.keys(errs).length === 0;
  };

  const validateStep3 = () => {
    const errs: Record<string, string> = {};
    if (!amount || parseFloat(amount) <= 0) errs.amount        = "Valid amount is required";
    if (!paymentMethod)                      errs.paymentMethod = "Payment method is required";
    setErrors((prev) => ({ ...prev, ...errs }));
    return Object.keys(errs).length === 0;
  };

  const validateStep1Silent = () => !!institute && !!plan && !!billingCycle;
  const validateStep2Silent = () => !!startDate && !!nextBillingDate && !!endDate;
  const validateStep3Silent = () => !!amount && parseFloat(amount) > 0 && !!paymentMethod;

  // ── Navigation ────────────────────────────────────────────────────────────
  const handleNext = () => {
    let valid = false;
    if (formStep === 1) valid = validateStep1();
    if (formStep === 2) valid = validateStep2();
    if (formStep === 3) valid = validateStep3();
    if (formStep === 4 || formStep === 5) valid = true;

    if (valid) {
      setCompletedSteps((prev) => ({ ...prev, [formStep]: true }));
      setFormStep((prev) => Math.min(prev + 1, STEPS.length));
    } else {
      addToast("Please fill in the required fields.", "warning");
    }
  };

  const handleBack = () => setFormStep((prev) => Math.max(prev - 1, 1));

  // ── Save ──────────────────────────────────────────────────────────────────
  const handleSave = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!validateStep1() || !validateStep2() || !validateStep3()) {
      addToast("Please fix all required fields before saving.", "error");
      return;
    }

    const selectedInst = institutesList.find((i) => i.name === institute);
    if (!selectedInst) {
      addToast("Invalid institute selected.", "error");
      return;
    }

    try {
      const { error } = await supabase.from("subscriptions").insert({
        institute_id:       selectedInst.id,
        institute_name:     selectedInst.name,
        institute_code:     selectedInst.code,
        plan_name:          plan,
        billing_cycle:      billingCycle,
        status:             subscriptionStatus,
        start_date:         new Date(startDate).toISOString(),
        next_billing_date:  new Date(nextBillingDate).toISOString(),
        amount:             parseFloat(amount),
        total_amount:       totalAmount,
        payment_method:     paymentMethod,
      });

      if (error) {
        addToast("Error saving subscription: " + error.message, "error");
      } else {
        try {
          await supabase.from("system_logs").insert([{
            timestamp:     new Date().toISOString(),
            user_name:     "Super Admin",
            user_email:    "admin@educrm.ai",
            module:        "Subscriptions",
            action:        "Created",
            action_status: "success",
            details:       `Created new subscription: ${plan} (${selectedInst.name})`,
            ip_address:    "127.0.0.1",
            log_level:     "Info",
          }]);
        } catch (logErr) {
          console.warn("Could not write to system_logs:", logErr);
        }
        addToast("Subscription created successfully!", "success");
        setTimeout(() => router.push(ROUTES.SUBSCRIPTIONS), 1200);
      }
    } catch (err) {
      console.error("Save error:", err);
      addToast("Unexpected error saving subscription.", "error");
    }
  };

  const clearError = (key: string) =>
    setErrors((prev) => { const c = { ...prev }; delete c[key]; return c; });

  // ── Live preview data ─────────────────────────────────────────────────────
  const previewInstitute    = institute     || "—";
  const previewPlan         = plan          || "—";
  const previewBillingCycle = billingCycle  || "—";
  const previewStartDate    = startDate     ? new Date(startDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";
  const previewNextBilling  = nextBillingDate ? new Date(nextBillingDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";
  const previewTotal        = totalAmount   > 0 ? `₹ ${totalAmount.toLocaleString("en-IN")}` : "₹ 0";
  const statusCls           = statusBadgeCls[subscriptionStatus] || "bg-slate-100 text-slate-600 border-slate-200";

  // ─────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────
  return (
    <>
      <ToastList toasts={toasts} />

      <div className="flex flex-col min-h-0 select-none">

        {/* ── Page header ──────────────────────────────────────────────────── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href={ROUTES.SUBSCRIPTIONS}
              className="w-9 h-9 flex items-center justify-center rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors flex-shrink-0"
            >
              <ArrowLeft className="w-4 h-4 text-slate-600" />
            </Link>
            <div className="min-w-0">
              {/* Breadcrumb */}
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 mb-0.5">
                <Link href={ROUTES.SUBSCRIPTIONS} className="hover:text-[#613AF5] transition-colors">Subscriptions</Link>
                <ChevronRight className="w-3 h-3" />
                <span className="text-slate-600">New Subscription</span>
              </div>
              <h1 className="text-[18px] font-black text-[#07104d] tracking-tight leading-none">New Subscription</h1>
              <p className="text-[12px] font-semibold text-slate-500 mt-0.5">Create and configure a new subscription for an institute.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => router.push(ROUTES.SUBSCRIPTIONS)}
              className="h-9 px-4 flex items-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[12px] font-semibold rounded-xl transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="h-9 px-4 flex items-center gap-1.5 bg-[#613AF5] hover:bg-[#4f2de8] text-white text-[12px] font-bold rounded-xl shadow-sm transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              Save Subscription
            </button>
          </div>
        </div>

        {/* ── Stepper ───────────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between w-full mb-4 bg-white border border-slate-200/60 px-4 py-3.5 rounded-xl shadow-sm">
          {STEPS.map((s, idx) => {
            const isActive    = formStep === s.num;
            const isCompleted = completedSteps[s.num] &&
              (s.num === 1 ? validateStep1Silent() :
               s.num === 2 ? validateStep2Silent() :
               s.num === 3 ? validateStep3Silent() : true);
            return (
              <React.Fragment key={s.num}>
                <div
                  onClick={() => { if (s.num <= formStep) setFormStep(s.num); }}
                  className={`flex items-center gap-2 ${s.num <= formStep ? "cursor-pointer hover:opacity-80" : ""}`}
                >
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-[12px] font-bold border transition-colors flex-shrink-0 ${
                    isActive
                      ? "bg-[#613AF5] text-white border-[#613AF5]"
                      : isCompleted
                      ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                      : "bg-slate-50 text-slate-400 border-slate-200"
                  }`}>
                    {isCompleted ? "✓" : s.num}
                  </div>
                  <span className={`text-[12px] font-semibold hidden sm:inline whitespace-nowrap ${
                    isActive ? "text-slate-800" : isCompleted ? "text-emerald-600" : "text-slate-400"
                  }`}>
                    {s.label}
                  </span>
                </div>
                {idx < STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 md:mx-3 ${isCompleted ? "bg-emerald-200" : "bg-slate-100"}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* ── Main content: Form + Status card ─────────────────────────────── */}
        <div className="flex flex-col xl:flex-row gap-4 items-start">

          {/* ── Form card ───────────────────────────────────────────────────── */}
          <div className="flex-1 min-w-0 bg-white border border-slate-200/60 rounded-2xl p-6 shadow-sm">

            {/* ── STEP 1: Institute & Plan ──────────────────────────────────── */}
            {formStep === 1 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-[16px] font-bold text-slate-800">1. Institute &amp; Plan</h3>
                  <p className="text-[12px] text-slate-500 font-semibold mt-1">Select the institute, subscription plan, and billing cycle.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Field label="Institute" required error={errors.institute}>
                    <EduSelect
                      value={institute}
                      onChange={(v) => { setInstitute(v); clearError("institute"); }}
                      placeholder="Select institute"
                      options={instituteOpts}
                      size="md"
                      icon={<Building2 className="w-3.5 h-3.5" />}
                    />
                  </Field>

                  <Field label="Plan" required error={errors.plan}>
                    <EduSelect
                      value={plan}
                      onChange={(v) => { setPlan(v); clearError("plan"); }}
                      placeholder="Select plan"
                      options={PLAN_OPTS}
                      size="md"
                      icon={<CreditCard className="w-3.5 h-3.5" />}
                    />
                  </Field>

                  <Field label="Plan Variant" hint="Optional add-on tier for the selected plan">
                    <EduSelect
                      value={planVariant}
                      onChange={setPlanVariant}
                      placeholder="None"
                      options={PLAN_VARIANT_OPTS}
                      size="md"
                    />
                  </Field>

                  <Field label="Billing Cycle" required error={errors.billingCycle}>
                    <EduSelect
                      value={billingCycle}
                      onChange={(v) => { setBillingCycle(v); clearError("billingCycle"); }}
                      placeholder="Select billing cycle"
                      options={BILLING_CYCLE_OPTS}
                      size="md"
                      icon={<RefreshCw className="w-3.5 h-3.5" />}
                    />
                  </Field>
                </div>
              </div>
            )}

            {/* ── STEP 2: Subscription Dates ────────────────────────────────── */}
            {formStep === 2 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-[16px] font-bold text-slate-800">2. Subscription Dates</h3>
                  <p className="text-[12px] text-slate-500 font-semibold mt-1">Configure start, billing, and expiry dates.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Field label="Start Date" required error={errors.startDate}>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => { setStartDate(e.target.value); clearError("startDate"); }}
                        className={cn(inputCls(!!errors.startDate), "pl-9")}
                      />
                    </div>
                  </Field>

                  <Field label="Next Billing Date" required error={errors.nextBillingDate} hint="Date the next invoice will be generated">
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                      <input
                        type="date"
                        value={nextBillingDate}
                        onChange={(e) => { setNextBillingDate(e.target.value); clearError("nextBillingDate"); }}
                        className={cn(inputCls(!!errors.nextBillingDate), "pl-9")}
                      />
                    </div>
                  </Field>

                  <Field label="End Date" required error={errors.endDate} hint="Subscription will expire on this date">
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => { setEndDate(e.target.value); clearError("endDate"); }}
                        className={cn(inputCls(!!errors.endDate), "pl-9")}
                      />
                    </div>
                  </Field>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 invisible select-none">Auto Renew</label>
                    <Toggle
                      checked={autoRenew}
                      onChange={setAutoRenew}
                      label="Auto Renew"
                    />
                    <p className="text-[10px] text-slate-400 font-medium leading-tight">Automatically renew at the end of the billing cycle</p>
                  </div>
                </div>
              </div>
            )}

            {/* ── STEP 3: Pricing & Payment ─────────────────────────────────── */}
            {formStep === 3 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-[16px] font-bold text-slate-800">3. Pricing &amp; Payment</h3>
                  <p className="text-[12px] text-slate-500 font-semibold mt-1">Set pricing, discounts, taxes, and payment information.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Field label="Amount (MRR)" required error={errors.amount} hint="Monthly Recurring Revenue">
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-[13px] pointer-events-none font-semibold">₹</span>
                      <input
                        type="number"
                        placeholder="0"
                        value={amount}
                        onChange={(e) => { setAmount(e.target.value); clearError("amount"); }}
                        className={cn(inputCls(!!errors.amount), "pl-7")}
                      />
                    </div>
                  </Field>

                  <Field label="Discount (%)" hint="Discount on the subscription amount">
                    <div className="relative">
                      <input
                        type="number"
                        placeholder="0"
                        value={discount}
                        onChange={(e) => setDiscount(e.target.value)}
                        className={cn(inputCls(), "pr-7")}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-[13px] pointer-events-none">%</span>
                    </div>
                  </Field>

                  <Field label="Tax (%)" hint="Applicable tax percentage">
                    <div className="relative">
                      <input
                        type="number"
                        placeholder="0"
                        value={tax}
                        onChange={(e) => setTax(e.target.value)}
                        className={cn(inputCls(), "pr-7")}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-[13px] pointer-events-none">%</span>
                    </div>
                  </Field>

                  <Field label="Total Amount">
                    <div className="h-[38px] flex items-center px-3.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] font-bold text-slate-800">
                      ₹ {totalAmount.toLocaleString("en-IN")}
                    </div>
                  </Field>

                  <Field label="Payment Method" required error={errors.paymentMethod}>
                    <EduSelect
                      value={paymentMethod}
                      onChange={(v) => { setPaymentMethod(v); clearError("paymentMethod"); }}
                      placeholder="Select payment method"
                      options={PAYMENT_METHOD_OPTS}
                      size="md"
                    />
                  </Field>

                  <Field label="Payment Reference">
                    <input
                      type="text"
                      placeholder="Transaction ID / reference number"
                      value={paymentReference}
                      onChange={(e) => setPaymentReference(e.target.value)}
                      className={inputCls()}
                    />
                  </Field>

                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[13px] font-semibold text-slate-700">Notes</label>
                      <span className="text-[10px] text-slate-400 font-semibold">{notes.length}/300</span>
                    </div>
                    <textarea
                      placeholder="Enter any additional notes about this subscription..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value.slice(0, 300))}
                      rows={3}
                      className={textareaCls}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ── STEP 4: Billing & Notifications ──────────────────────────── */}
            {formStep === 4 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-[16px] font-bold text-slate-800">4. Billing &amp; Notifications</h3>
                  <p className="text-[12px] text-slate-500 font-semibold mt-1">Configure billing contact, invoice preferences, and subscription status.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Field label="Billing Contact Email" hint="Invoices and billing notifications will be sent here">
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                      <input
                        type="email"
                        placeholder="billing@institute.com"
                        value={billingContactEmail}
                        onChange={(e) => setBillingContactEmail(e.target.value)}
                        className={cn(inputCls(), "pl-9")}
                      />
                    </div>
                  </Field>

                  <Field label="Payment Reminder" hint="Send reminder before due date">
                    <EduSelect
                      value={paymentReminder}
                      onChange={setPaymentReminder}
                      placeholder="3 Days Before"
                      options={REMINDER_OPTS}
                      size="md"
                      icon={<Bell className="w-3.5 h-3.5" />}
                    />
                  </Field>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[13px] font-semibold text-slate-700 invisible select-none">Invoice</label>
                    <Toggle
                      checked={sendInvoiceEmail}
                      onChange={setSendInvoiceEmail}
                      label="Send Invoice Email"
                    />
                  </div>

                  <Field label="Subscription Status" hint="Active subscriptions are enabled immediately">
                    <EduSelect
                      value={subscriptionStatus}
                      onChange={setSubscriptionStatus}
                      placeholder="Active"
                      options={STATUS_OPTS}
                      size="md"
                    />
                  </Field>
                </div>
              </div>
            )}

            {/* ── STEP 5: Additional Information ────────────────────────────── */}
            {formStep === 5 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-[16px] font-bold text-slate-800">5. Additional Information</h3>
                  <p className="text-[12px] text-slate-500 font-semibold mt-1">Optional fields for tracking and organization.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Field label="Purchase Order (PO) Number">
                    <input
                      type="text"
                      placeholder="Enter PO number"
                      value={poNumber}
                      onChange={(e) => setPoNumber(e.target.value)}
                      className={inputCls()}
                    />
                  </Field>

                  <Field label="Reference Source">
                    <EduSelect
                      value={referenceSource}
                      onChange={setReferenceSource}
                      placeholder="Select source"
                      options={REF_SOURCE_OPTS}
                      size="md"
                    />
                  </Field>

                  <Field label="Assigned To">
                    <EduSelect
                      value={assignedTo}
                      onChange={setAssignedTo}
                      placeholder="Select user"
                      options={ASSIGNED_TO_OPTS}
                      size="md"
                    />
                  </Field>

                  <Field label="Tags">
                    <EduSelect
                      value={tags}
                      onChange={setTags}
                      placeholder="Select tag"
                      options={TAGS_OPTS}
                      size="md"
                      icon={<Tag className="w-3.5 h-3.5" />}
                    />
                  </Field>
                </div>
              </div>
            )}

            {/* ── Step navigation footer ────────────────────────────────────── */}
            <div className="flex items-center justify-between mt-8 pt-5 border-t border-slate-100">
              <button
                type="button"
                onClick={handleBack}
                disabled={formStep === 1}
                className="h-9 px-4 flex items-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[12px] font-semibold rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold text-slate-400">
                  Step {formStep} of {STEPS.length}
                </span>
                {formStep < STEPS.length ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="h-9 px-5 flex items-center gap-1.5 bg-[#613AF5] hover:bg-[#4f2de8] text-white text-[12px] font-bold rounded-xl shadow-sm transition-colors"
                  >
                    Next
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSave}
                    className="h-9 px-5 flex items-center gap-1.5 bg-[#613AF5] hover:bg-[#4f2de8] text-white text-[12px] font-bold rounded-xl shadow-sm transition-colors"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save Subscription
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* ── Status / Summary card ─────────────────────────────────────────── */}
          <div className="w-full xl:w-64 xl:flex-shrink-0 bg-white border border-slate-200/60 rounded-2xl shadow-sm overflow-hidden">
            {/* Header */}
            <div className="px-4 py-3.5 border-b border-slate-100">
              <h3 className="text-[13px] font-bold text-slate-800">Subscription Status</h3>
              <p className="text-[10px] text-slate-400 font-semibold mt-0.5">Live preview of the new subscription</p>
            </div>

            <div className="px-4 py-4 space-y-3.5">
              {/* Status badge */}
              <div>
                <span className={`inline-flex items-center rounded-full text-[11px] font-bold px-2.5 py-0.5 border ${statusCls}`}>
                  ● {subscriptionStatus}
                </span>
              </div>

              {/* Preview fields */}
              {[
                { label: "Institute",         value: previewInstitute },
                { label: "Plan",              value: previewPlan },
                { label: "Billing Cycle",     value: previewBillingCycle },
                { label: "Start Date",        value: previewStartDate },
                { label: "Next Billing Date", value: previewNextBilling },
                { label: "Amount",            value: previewTotal },
              ].map(({ label, value }) => (
                <div key={label} className="flex flex-col gap-0.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{label}</span>
                  <span className={`text-[12px] font-semibold leading-tight break-words ${value === "—" ? "text-slate-400 italic" : "text-slate-800"}`}>
                    {value}
                  </span>
                </div>
              ))}

              {/* Auto Renew indicator */}
              <div className="pt-2 border-t border-slate-100">
                <div className="flex items-center gap-1.5">
                  <RefreshCw className={`w-3 h-3 ${autoRenew ? "text-emerald-500" : "text-slate-300"}`} />
                  <span className={`text-[11px] font-semibold ${autoRenew ? "text-emerald-600" : "text-slate-400"}`}>
                    Auto-renew {autoRenew ? "enabled" : "disabled"}
                  </span>
                </div>
              </div>
            </div>

            {/* Progress indicator */}
            <div className="px-4 pb-4">
              <div className="flex items-center gap-1 mb-1">
                {STEPS.map((s) => {
                  const done = completedSteps[s.num];
                  return (
                    <div key={s.num} className={`h-1 flex-1 rounded-full transition-colors ${
                      formStep === s.num
                        ? "bg-[#613AF5]"
                        : done
                        ? "bg-emerald-400"
                        : "bg-slate-100"
                    }`} />
                  );
                })}
              </div>
              <p className="text-[10px] font-semibold text-slate-400">Step {formStep} of {STEPS.length}</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
