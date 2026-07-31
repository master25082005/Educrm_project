"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import * as Icons from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import { supabase } from "@/lib/supabase";
import { ROUTES } from "@/constants/routes";


export default function NewSubscriptionPage() {
  const router = useRouter();

  // Institutes List State
  const [institutesList, setInstitutesList] = useState<any[]>([]);

  // Form Fields State
  const [institute, setInstitute] = useState("Select institute");
  const [plan, setPlan] = useState("Select plan");
  const [planVariant, setPlanVariant] = useState("Select variant");
  const [billingCycle, setBillingCycle] = useState("Select billing cycle");
  
  const [startDate, setStartDate] = useState("");
  const [nextBillingDate, setNextBillingDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [autoRenew, setAutoRenew] = useState(true);
  
  const [amount, setAmount] = useState("");
  const [discount, setDiscount] = useState("");
  const [tax, setTax] = useState("");
  const [totalAmount, setTotalAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("Select payment method");
  const [paymentReference, setPaymentReference] = useState("");
  const [notes, setNotes] = useState("");
  
  const [billingContactEmail, setBillingContactEmail] = useState("");
  const [sendInvoiceEmail, setSendInvoiceEmail] = useState(true);
  const [paymentReminder, setPaymentReminder] = useState("3 Days Before");
  const [subscriptionStatus, setSubscriptionStatus] = useState("Active");
  
  const [poNumber, setPoNumber] = useState("");
  const [referenceSource, setReferenceSource] = useState("Select reference source");
  const [assignedTo, setAssignedTo] = useState("Select user");
  const [tags, setTags] = useState("Select or add tags");

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Fetch Institutes list
  useEffect(() => {
    async function loadInstitutes() {
      try {
        const { data, error } = await supabase
          .from("institutes")
          .select("id, name, code")
          .order("name", { ascending: true });
        if (data) {
          setInstitutesList(data);
        }
      } catch (err) {
        console.error("Error loading institutes:", err);
      }
    }
    loadInstitutes();
  }, []);

  // Calculate Total Amount
  useEffect(() => {
    const amt = parseFloat(amount) || 0;
    const disc = parseFloat(discount) || 0;
    const tx = parseFloat(tax) || 0;
    
    const discounted = amt - (amt * (disc / 100));
    const total = discounted + (discounted * (tx / 100));
    
    setTotalAmount(parseFloat(total.toFixed(2)));
  }, [amount, discount, tax]);

  const validateForm = () => {
    const tempErrors: Record<string, string> = {};
    if (institute === "Select institute") tempErrors.institute = "Institute is required";
    if (plan === "Select plan") tempErrors.plan = "Plan is required";
    if (billingCycle === "Select billing cycle") tempErrors.billingCycle = "Billing cycle is required";
    if (!startDate) tempErrors.startDate = "Start date is required";
    if (!nextBillingDate) tempErrors.nextBillingDate = "Next billing date is required";
    if (!endDate) tempErrors.endDate = "End date is required";
    if (!amount || parseFloat(amount) <= 0) tempErrors.amount = "Valid amount is required";
    if (paymentMethod === "Select payment method") tempErrors.paymentMethod = "Payment method is required";

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) {
      alert("Please fix validation errors in the form.");
      return;
    }

    const selectedInstObj = institutesList.find(i => i.name === institute);
    if (!selectedInstObj) {
      alert("Invalid institute selected");
      return;
    }

    try {
      const { error } = await supabase
        .from("subscriptions")
        .insert({
          institute_id: selectedInstObj.id,
          institute_name: selectedInstObj.name,
          institute_code: selectedInstObj.code,
          plan_name: plan,
          billing_cycle: billingCycle,
          status: subscriptionStatus,
          start_date: new Date(startDate).toISOString(),
          next_billing_date: new Date(nextBillingDate).toISOString(),
          amount: parseFloat(amount),
          total_amount: totalAmount,
          payment_method: paymentMethod
        });

      if (error) {
        alert("Error saving subscription: " + error.message);
      } else {
        try {
          await supabase.from("system_logs").insert([{
            timestamp: new Date().toISOString(),
            user_name: "Super Admin",
            user_email: "admin@educrm.ai",
            module: "Subscriptions",
            action: "Created",
            action_status: "success",
            details: `Created new subscription: ${plan} (${selectedInstObj.name})`,
            ip_address: "127.0.0.1",
            log_level: "Info"
          }]);
        } catch (logErr) {
          console.warn("Could not write to system_logs:", logErr);
        }
        alert("Subscription created successfully!");
        router.push(ROUTES.SUBSCRIPTIONS);
      }
    } catch (err) {
      console.error("Save error:", err);
      alert("Unexpected error saving subscription");
    }
  };

  const handleCancel = () => {
    router.push(ROUTES.SUBSCRIPTIONS);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 select-none">
      {/* Page Header */}
      <PageHeader
        title="New Subscription"
        showBack
        breadcrumbs={[
          { label: "Subscription", href: ROUTES.SUBSCRIPTIONS },
          { label: "New Subscription" },
        ]}
        actions={
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleCancel}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all cursor-pointer"
            >
              <Icons.X className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-4.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white transition-all shadow-sm shadow-indigo-100 cursor-pointer"
            >
              <Icons.Save className="w-3.5 h-3.5" />
              <span>Save Subscription</span>
            </button>
          </div>
        }
      />

      {/* Form Area */}
      <form
        onSubmit={handleSave}
        className="flex-1 overflow-y-auto pr-2 space-y-3.5 text-xs font-medium pb-4 scrollbar-thin"
      >
        {/* 1. Institute & Plan Information */}
        <div className="bg-white border border-slate-100 rounded-xl p-3.5 shadow-[0_1.5px_6px_-2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center gap-2 mb-2.5">
            <div className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-[10px]">
              1
            </div>
            <h3 className="font-extrabold text-slate-800 text-sm">Institute & Plan Information</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-slate-500 font-bold mb-0.5">
                Institute <span className="text-rose-500">*</span>
              </label>
              <select
                value={institute}
                onChange={(e) => setInstitute(e.target.value)}
                className={`w-full py-1.5 px-2 border ${errors.institute ? "border-rose-400 focus:ring-rose-500" : "border-slate-200 focus:ring-indigo-500"} rounded-lg outline-none focus:ring-1 text-xs cursor-pointer`}
              >
                <option value="Select institute">Select institute</option>
                {institutesList.map((inst) => (
                  <option key={inst.id} value={inst.name}>
                    {inst.name}
                  </option>
                ))}
              </select>
              {errors.institute && <p className="text-[10px] text-rose-500 mt-1">{errors.institute}</p>}
            </div>

            <div>
              <label className="block text-slate-500 font-bold mb-0.5">
                Plan <span className="text-rose-500">*</span>
              </label>
              <select
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
                className={`w-full py-1.5 px-2 border ${errors.plan ? "border-rose-400 focus:ring-rose-500" : "border-slate-200 focus:ring-indigo-500"} rounded-lg outline-none focus:ring-1 text-xs cursor-pointer`}
              >
                <option>Select plan</option>
                <option>Professional</option>
                <option>Enterprise</option>
                <option>Basic</option>
                <option>Premium Annual</option>
                <option>Custom Enterprise</option>
              </select>
              {errors.plan && <p className="text-[10px] text-rose-500 mt-1">{errors.plan}</p>}
            </div>

            <div>
              <label className="block text-slate-500 font-bold mb-0.5">Plan Variant (Optional)</label>
              <select
                value={planVariant}
                onChange={(e) => setPlanVariant(e.target.value)}
                className="w-full py-1.5 px-2 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 text-xs cursor-pointer"
              >
                <option>Select variant</option>
                <option>Standard Pro</option>
                <option>Ultimate Ent</option>
                <option>Lite Basic</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-500 font-bold mb-0.5">
                Billing Cycle <span className="text-rose-500">*</span>
              </label>
              <select
                value={billingCycle}
                onChange={(e) => setBillingCycle(e.target.value)}
                className={`w-full py-1.5 px-2 border ${errors.billingCycle ? "border-rose-400 focus:ring-rose-500" : "border-slate-200 focus:ring-indigo-500"} rounded-lg outline-none focus:ring-1 text-xs cursor-pointer`}
              >
                <option>Select billing cycle</option>
                <option>Monthly</option>
                <option>Quarterly</option>
                <option>Annual</option>
                <option>Custom</option>
              </select>
              {errors.billingCycle && <p className="text-[10px] text-rose-500 mt-1">{errors.billingCycle}</p>}
            </div>
          </div>
        </div>

        {/* 2. Subscription Dates */}
        <div className="bg-white border border-slate-100 rounded-xl p-3.5 shadow-[0_1.5px_6px_-2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center gap-2 mb-2.5">
            <div className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-[10px]">
              2
            </div>
            <h3 className="font-extrabold text-slate-800 text-sm">Subscription Dates</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
            <div>
              <label className="block text-slate-500 font-bold mb-0.5">
                Start Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={`w-full py-1.5 px-2 border ${errors.startDate ? "border-rose-400 focus:ring-rose-500" : "border-slate-200 focus:ring-indigo-500"} rounded-lg outline-none focus:ring-1 text-xs cursor-pointer`}
              />
              {errors.startDate && <p className="text-[10px] text-rose-500 mt-1">{errors.startDate}</p>}
            </div>

            <div>
              <label className="block text-slate-500 font-bold mb-0.5">
                Next Billing Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={nextBillingDate}
                onChange={(e) => setNextBillingDate(e.target.value)}
                className={`w-full py-1.5 px-2 border ${errors.nextBillingDate ? "border-rose-400 focus:ring-rose-500" : "border-slate-200 focus:ring-indigo-500"} rounded-lg outline-none focus:ring-1 text-xs cursor-pointer`}
              />
              <p className="text-[9px] text-slate-400 font-medium leading-tight mt-1">
                Date on which the next invoice will be generated.
              </p>
              {errors.nextBillingDate && <p className="text-[10px] text-rose-500 mt-1">{errors.nextBillingDate}</p>}
            </div>

            <div>
              <label className="block text-slate-500 font-bold mb-0.5">
                End Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={`w-full py-1.5 px-2 border ${errors.endDate ? "border-rose-400 focus:ring-rose-500" : "border-slate-200 focus:ring-indigo-500"} rounded-lg outline-none focus:ring-1 text-xs cursor-pointer`}
              />
              <p className="text-[9px] text-slate-400 font-medium leading-tight mt-1">
                Subscription will expire on this date.
              </p>
              {errors.endDate && <p className="text-[10px] text-rose-500 mt-1">{errors.endDate}</p>}
            </div>

            {/* Auto Renew checkbox */}
            <div className="flex items-center gap-2 mt-2 md:mt-0">
              <input
                type="checkbox"
                id="autoRenew"
                checked={autoRenew}
                onChange={(e) => setAutoRenew(e.target.checked)}
                className="rounded border-slate-350 text-indigo-650 focus:ring-indigo-550 w-4 h-4 cursor-pointer"
              />
              <label htmlFor="autoRenew" className="text-slate-600 font-bold cursor-pointer">
                Auto Renew
              </label>
            </div>
          </div>
          <p className="text-[9px] text-slate-400 font-semibold mt-1">Auto renew this subscription at the end of the billing cycle</p>
        </div>

        {/* 3. Pricing & Payment */}
        <div className="bg-white border border-slate-100 rounded-xl p-3.5 shadow-[0_1.5px_6px_-2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center gap-2 mb-2.5">
            <div className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-[10px]">
              3
            </div>
            <h3 className="font-extrabold text-slate-800 text-sm">Pricing & Payment</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <div>
              <label className="block text-slate-500 font-bold mb-0.5">
                Amount (MRR) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">₹</span>
                <input
                  type="number"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={`w-full py-1.5 pl-6 pr-2 border ${errors.amount ? "border-rose-400 focus:ring-rose-500" : "border-slate-200 focus:ring-indigo-500"} rounded-lg outline-none focus:ring-1 text-xs`}
                />
              </div>
              <p className="text-[9px] text-slate-400 font-medium leading-tight mt-1">Monthly Recurring Revenue</p>
              {errors.amount && <p className="text-[10px] text-rose-500 mt-1">{errors.amount}</p>}
            </div>

            <div>
              <label className="block text-slate-500 font-bold mb-0.5">Discount (%)</label>
              <div className="relative">
                <input
                  type="number"
                  placeholder="Enter discount"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  className="w-full py-1.5 pl-2 pr-6 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                />
                <span className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none text-slate-400">%</span>
              </div>
              <p className="text-[9px] text-slate-400 font-medium leading-tight mt-1">Discount on the subscription</p>
            </div>

            <div>
              <label className="block text-slate-500 font-bold mb-0.5">Tax (%)</label>
              <div className="relative">
                <input
                  type="number"
                  placeholder="Enter tax"
                  value={tax}
                  onChange={(e) => setTax(e.target.value)}
                  className="w-full py-1.5 pl-2 pr-6 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                />
                <span className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none text-slate-400">%</span>
              </div>
              <p className="text-[9px] text-slate-400 font-medium leading-tight mt-1">Applicable tax percentage</p>
            </div>

            <div>
              <label className="block text-slate-500 font-bold mb-0.5">Total Amount</label>
              <div className="py-1 px-2 border border-slate-100 bg-slate-50 text-slate-700 font-bold rounded-lg h-[27px] flex items-center text-xs">
                ₹ {totalAmount.toLocaleString("en-IN")}
              </div>
            </div>

            <div>
              <label className="block text-slate-500 font-bold mb-0.5">
                Payment Method <span className="text-rose-500">*</span>
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className={`w-full py-1.5 px-2 border ${errors.paymentMethod ? "border-rose-400 focus:ring-rose-500" : "border-slate-200 focus:ring-indigo-500"} rounded-lg outline-none focus:ring-1 text-xs cursor-pointer`}
              >
                <option>Select payment method</option>
                <option>VISA •••• 4242</option>
                <option>Mastercard •••• 8888</option>
                <option>GPay •••• 1234</option>
                <option>Paytm •••• 7666</option>
              </select>
              {errors.paymentMethod && <p className="text-[10px] text-rose-500 mt-1">{errors.paymentMethod}</p>}
            </div>

            <div className="md:col-span-2">
              <label className="block text-slate-500 font-bold mb-0.5">Payment Reference (Optional)</label>
              <input
                type="text"
                placeholder="Enter transaction ID / reference number"
                value={paymentReference}
                onChange={(e) => setPaymentReference(e.target.value)}
                className="w-full py-1.5 px-2 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
              />
            </div>

            <div className="md:col-span-3">
              <div className="flex justify-between items-center mb-0.5">
                <label className="block text-slate-500 font-bold">Notes (Optional)</label>
                <span className="text-[10px] text-slate-400 font-bold">{notes.length}/300</span>
              </div>
              <textarea
                placeholder="Enter any additional notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value.slice(0, 300))}
                rows={2}
                className="w-full py-1.5 px-2 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 text-xs resize-none"
              ></textarea>
            </div>
          </div>
        </div>

        {/* 4. Billing & Notifications */}
        <div className="bg-white border border-slate-100 rounded-xl p-3.5 shadow-[0_1.5px_6px_-2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center gap-2 mb-2.5">
            <div className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-[10px]">
              4
            </div>
            <h3 className="font-extrabold text-slate-800 text-sm">Billing & Notifications</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
            <div>
              <label className="block text-slate-500 font-bold mb-0.5">Billing Contact Email (Optional)</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                  <Icons.Mail className="w-3.5 h-3.5" />
                </span>
                <input
                  type="email"
                  placeholder="Enter billing contact email"
                  value={billingContactEmail}
                  onChange={(e) => setBillingContactEmail(e.target.value)}
                  className="w-full py-1.5 pl-8 pr-2 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
                />
              </div>
              <p className="text-[9px] text-slate-400 font-medium leading-tight mt-1">Invoices and billing notifications will be sent to this email.</p>
            </div>

            {/* Send Invoice Email toggle */}
            <div className="flex items-center justify-between border border-slate-150 py-1.5 px-2.5 rounded-lg bg-slate-50/20">
              <span className="font-bold text-slate-655 leading-tight">Send Invoice Email</span>
              <button
                type="button"
                onClick={() => setSendInvoiceEmail(!sendInvoiceEmail)}
                className={`w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer outline-none ${sendInvoiceEmail ? "bg-indigo-600" : "bg-slate-200"}`}
              >
                <div className={`w-4.5 h-4.5 rounded-full bg-white transition-transform ${sendInvoiceEmail ? "translate-x-4.5" : "translate-x-0"}`}></div>
              </button>
            </div>

            <div>
              <label className="block text-slate-500 font-bold mb-0.5">Payment Reminder</label>
              <select
                value={paymentReminder}
                onChange={(e) => setPaymentReminder(e.target.value)}
                className="w-full py-1.5 px-2 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 text-xs cursor-pointer"
              >
                <option>3 Days Before</option>
                <option>5 Days Before</option>
                <option>7 Days Before</option>
              </select>
              <p className="text-[9px] text-slate-400 font-medium leading-tight mt-1">Send payment reminder before due date</p>
            </div>

            <div>
              <label className="block text-slate-500 font-bold mb-0.5">Subscription Status</label>
              <select
                value={subscriptionStatus}
                onChange={(e) => setSubscriptionStatus(e.target.value)}
                className="w-full py-1.5 px-2 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 text-xs cursor-pointer"
              >
                <option>Active</option>
                <option>Pending</option>
                <option>Expired</option>
              </select>
              <p className="text-[9px] text-slate-400 font-medium leading-tight mt-1">Active subscriptions are enabled immediately</p>
            </div>
          </div>
        </div>

        {/* 5. Additional Information */}
        <div className="bg-white border border-slate-100 rounded-xl p-3.5 shadow-[0_1.5px_6px_-2px_rgba(0,0,0,0.02)]">
          <div className="flex items-center gap-2 mb-2.5">
            <div className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-[10px]">
              5
            </div>
            <h3 className="font-extrabold text-slate-800 text-sm">Additional Information (Optional)</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-slate-500 font-bold mb-0.5">Purchase Order (PO) Number</label>
              <input
                type="text"
                placeholder="Enter PO number"
                value={poNumber}
                onChange={(e) => setPoNumber(e.target.value)}
                className="w-full py-1.5 px-2 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 text-xs"
              />
            </div>

            <div>
              <label className="block text-slate-500 font-bold mb-0.5">Reference Source</label>
              <select
                value={referenceSource}
                onChange={(e) => setReferenceSource(e.target.value)}
                className="w-full py-1.5 px-2 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 text-xs cursor-pointer"
              >
                <option>Select reference source</option>
                <option>Google Search</option>
                <option>Social Media</option>
                <option>Word of Mouth</option>
                <option>Direct Outreach</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-500 font-bold mb-0.5">Assigned To</label>
              <select
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="w-full py-1.5 px-2 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 text-xs cursor-pointer"
              >
                <option>Select user</option>
                <option>Super Admin</option>
                <option>Rajesh Patel</option>
                <option>Neha Sharma</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-500 font-bold mb-0.5">Tags</label>
              <select
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full py-1.5 px-2 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 text-xs cursor-pointer"
              >
                <option>Select or add tags</option>
                <option>Premium</option>
                <option>VIP Partner</option>
                <option>Corporate</option>
                <option>Edu Partner</option>
              </select>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
