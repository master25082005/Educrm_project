"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import {
  Landmark,
  Building,
  HelpCircle,
  Save,
  AlertCircle,
  CheckCircle2,
  X,
  ArrowLeft,
  Calendar,
  Lock,
  ChevronDown
} from "lucide-react";
import {
  FinancePageHeader,
  FinanceActionButton
} from "@/components/finance/FinanceComponents";

// CN Helper
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

// Standard banks for select list
const SUPPORTED_BANKS = [
  "State Bank of India",
  "HDFC Bank",
  "ICICI Bank",
  "Axis Bank",
  "Punjab National Bank",
  "Bank of Baroda",
  "Canara Bank",
  "Union Bank of India",
  "Kotak Mahindra Bank",
  "IndusInd Bank",
  "Yes Bank",
  "Other"
];

// Predefined mock branches for IFSC simulated lookup
const MOCK_BRANCHES: Record<string, { branch: string; address: string; city: string; state: string; pincode: string }> = {
  "SBIN0001234": { branch: "Connaught Place", address: "12, Parliament Street, Connaught Place", city: "New Delhi", state: "Delhi", pincode: "110001" },
  "HDFC0004567": { branch: "Saket Metro", address: "A-10, Saket District Center, Saket", city: "New Delhi", state: "Delhi", pincode: "110017" },
  "ICIC0007890": { branch: "Rajouri Garden Central", address: "J-12, Rajouri Garden", city: "New Delhi", state: "Delhi", pincode: "110027" },
  "UTIB0001234": { branch: "Dwarka Sector 5", address: "Plot No 4, Sector 5, Dwarka", city: "New Delhi", state: "Delhi", pincode: "110075" }
};

export default function AddBankAccountPage() {
  const router = useRouter();

  // --- Auth & Tenant Context ---
  const [tenantInfo, setTenantInfo] = useState<{
    id: string | number;
    name: string;
    email: string;
  } | null>(null);
  const [loadingTenant, setLoadingTenant] = useState(true);

  // --- Step Navigation State ---
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);

  // --- Controlled Form State ---
  const [bankName, setBankName] = useState("");
  const [accountName, setAccountName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [confirmAccountNumber, setConfirmAccountNumber] = useState("");
  const [accountType, setAccountType] = useState("");
  const [branchName, setBranchName] = useState("");
  const [ifscCode, setIfscCode] = useState("");
  const [branchAddress, setBranchAddress] = useState("");
  const [accountHolderName, setAccountHolderName] = useState("");
  const [accountHolderType, setAccountHolderType] = useState("");
  const [openingBalance, setOpeningBalance] = useState("0.00");
  const [balanceType, setBalanceType] = useState("");
  const [openingBalanceDate, setOpeningBalanceDate] = useState("");
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");
  const [isDefault, setIsDefault] = useState(false);
  const [reconciliationEnabled, setReconciliationEnabled] = useState(true);
  const [notes, setNotes] = useState("");

  // --- UI Feedback & Validation States ---
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ifscHelperMsg, setIfscHelperMsg] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showIfscModal, setShowIfscModal] = useState(false);

  // --- Dirty / Unsaved Changes Tracking ---
  const isDirty = useMemo(() => {
    return (
      bankName !== "" ||
      accountName !== "" ||
      accountNumber !== "" ||
      confirmAccountNumber !== "" ||
      accountType !== "" ||
      branchName !== "" ||
      ifscCode !== "" ||
      branchAddress !== "" ||
      (accountHolderName !== "" && accountHolderName !== tenantInfo?.name) ||
      accountHolderType !== "" ||
      openingBalance !== "0.00" ||
      balanceType !== "" ||
      openingBalanceDate !== "" ||
      status !== "Active" ||
      isDefault !== false ||
      reconciliationEnabled !== true ||
      notes !== ""
    );
  }, [
    bankName,
    accountName,
    accountNumber,
    confirmAccountNumber,
    accountType,
    branchName,
    ifscCode,
    branchAddress,
    accountHolderName,
    accountHolderType,
    openingBalance,
    balanceType,
    openingBalanceDate,
    status,
    isDefault,
    reconciliationEnabled,
    notes,
    tenantInfo
  ]);

  // Resolve tenant info on mount
  useEffect(() => {
    const fetchTenant = async () => {
      try {
        const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
        if (authError || !authUser) {
          setLoadingTenant(false);
          return;
        }

        const { data: profile, error: profileError } = await supabase
          .from("users")
          .select("*")
          .eq("id", authUser.id)
          .maybeSingle();

        if (profileError || !profile) {
          setLoadingTenant(false);
          return;
        }

        const { data: institutes, error: instError } = await supabase
          .from("institutes")
          .select("*");

        if (instError || !institutes || institutes.length === 0) {
          const fallback = {
            id: 2, // Default standard institute id if matching fails
            name: "Marzelet Institute of Technology",
            email: "accounts@marzelet.edu.in"
          };
          setTenantInfo(fallback);
          setAccountHolderName(fallback.name);
          setLoadingTenant(false);
          return;
        }

        let matchedInst = null;

        // Scoping pattern matching refunds module rules
        // Rule A: Match by exact email
        matchedInst = institutes.find(
          (inst: any) => inst.email && inst.email.toLowerCase() === profile.email.toLowerCase()
        );

        // Rule B: Match by contact person name
        if (!matchedInst) {
          matchedInst = institutes.find(
            (inst: any) => inst.contact_person && inst.contact_person.toLowerCase() === profile.name.toLowerCase()
          );
        }

        // Rule C: Match by email domain (non-generic)
        if (!matchedInst && profile.email) {
          const userDomain = profile.email.split("@")[1]?.toLowerCase();
          const genericDomains = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "educrm.ai"];
          if (userDomain && !genericDomains.includes(userDomain)) {
            matchedInst = institutes.find((inst: any) => {
              if (!inst.email) return false;
              const instDomain = inst.email.split("@")[1]?.toLowerCase();
              return instDomain === userDomain;
            });
          }
        }

        // Rule D: Match by campus name
        if (!matchedInst && profile.campus) {
          matchedInst = institutes.find(
            (inst: any) => inst.name && inst.name.toLowerCase().includes(profile.campus.toLowerCase())
          );
        }

        // Rule E: Fallback to first active institute
        if (!matchedInst) {
          matchedInst = institutes[0];
        }

        if (matchedInst) {
          const resolved = {
            id: matchedInst.id,
            name: matchedInst.name || "Marzelet Institute of Technology",
            email: matchedInst.email || "accounts@marzelet.edu.in"
          };
          setTenantInfo(resolved);
          setAccountHolderName(resolved.name);
        }
      } catch (err) {
        console.warn("Exception during tenant resolution:", err);
      } finally {
        setLoadingTenant(false);
      }
    };

    fetchTenant();
  }, []);

  // Block defaults for Inactive accounts
  useEffect(() => {
    if (status === "Inactive" && isDefault) {
      setIsDefault(false);
    }
  }, [status, isDefault]);

  // Toast Trigger
  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  // Mask Bank Account Number utility
  const maskAccountNumber = (num: string) => {
    if (!num) return "-";
    const clean = num.replace(/\s+/g, "");
    if (clean.length <= 4) return clean;
    const last4 = clean.slice(-4);
    const maskedLength = clean.length - 4;
    let maskedStr = "";
    for (let i = 0; i < maskedLength; i++) {
      if (i > 0 && i % 4 === 0) maskedStr += " ";
      maskedStr += "X";
    }
    return maskedStr + " " + last4;
  };

  // IFSC code input sanitizer and lookup trigger
  const handleIfscChange = (val: string) => {
    const upper = val.toUpperCase().slice(0, 11);
    setIfscCode(upper);
    
    // Clear errors or highlights
    if (errors.ifscCode) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy.ifscCode;
        return copy;
      });
    }

    // Auto-lookup for mock IFSC codes
    if (upper.length === 11) {
      if (MOCK_BRANCHES[upper]) {
        const info = MOCK_BRANCHES[upper];
        setBranchName(info.branch);
        setBranchAddress(`${info.address}, ${info.city}, ${info.state} - ${info.pincode}`);
        setIfscHelperMsg(`✓ Auto-filled: ${info.branch} Branch`);
      } else {
        setIfscHelperMsg("Optional lookup: Custom IFSC code entered manually.");
      }
    } else {
      setIfscHelperMsg(null);
    }
  };

  // Click handler for "Find IFSC Code" helper
  const handleFindIfscHelp = () => {
    setShowIfscModal(true);
  };

  // Form Cancellation Action
  const handleCancel = () => {
    if (isDirty) {
      const confirmLeave = window.confirm("You have unsaved changes. Are you sure you want to discard them and leave?");
      if (!confirmLeave) return;
    }
    router.push("/accountant/bank-accounts");
  };

  // Step 1 Validation & Transition
  const handleNextStep = (e: React.MouseEvent) => {
    e.preventDefault();
    setErrors({});
    const newErrors: Record<string, string> = {};

    // 1. Required fields validations
    if (!bankName) newErrors.bankName = "Bank Name is required.";
    if (!accountName) newErrors.accountName = "Account Name is required.";
    if (!accountNumber) newErrors.accountNumber = "Account Number is required.";
    if (!confirmAccountNumber) newErrors.confirmAccountNumber = "Please confirm the account number.";
    if (!accountType) newErrors.accountType = "Account Type is required.";
    if (!branchName) newErrors.branchName = "Branch Name is required.";
    if (!ifscCode) newErrors.ifscCode = "IFSC Code is required.";
    if (!accountHolderName) newErrors.accountHolderName = "Account Holder Name is required.";
    if (!accountHolderType) newErrors.accountHolderType = "Account Holder Type is required.";
    if (!openingBalance) newErrors.openingBalance = "Opening Balance is required.";
    if (!balanceType) newErrors.balanceType = "Balance Type is required.";
    if (!openingBalanceDate) newErrors.openingBalanceDate = "Opening Balance Date is required.";

    // 2. Specific field validations
    if (accountNumber && confirmAccountNumber && accountNumber !== confirmAccountNumber) {
      newErrors.confirmAccountNumber = "Account numbers do not match.";
    }

    const cleanAccountNumber = accountNumber.replace(/\s+/g, "");
    if (cleanAccountNumber && !/^\d{9,18}$/.test(cleanAccountNumber)) {
      newErrors.accountNumber = "Account number should contain 9 to 18 digits.";
    }

    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    if (ifscCode && !ifscRegex.test(ifscCode)) {
      newErrors.ifscCode = "IFSC format is invalid (e.g. SBIN0001234).";
    }

    const balanceNum = parseFloat(openingBalance);
    if (isNaN(balanceNum) || balanceNum < 0) {
      newErrors.openingBalance = "Opening balance must be a valid positive number.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Scroll to the first error input
      const firstError = Object.keys(newErrors)[0];
      const el = document.getElementsByName(firstError)[0];
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    // Validation passed, navigate to Step 2
    setCurrentStep(2);
  };

  // Save/Submit Form Action (Step 2)
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    // Final Validation check
    setErrors({});
    const newErrors: Record<string, string> = {};

    if (!bankName || !accountName || !accountNumber || !confirmAccountNumber || !accountType || !branchName || !ifscCode || !accountHolderName || !accountHolderType || !openingBalance || !balanceType || !openingBalanceDate) {
      alert("Please fill in all required fields.");
      setCurrentStep(1);
      return;
    }

    if (accountNumber !== confirmAccountNumber) {
      alert("Account numbers do not match.");
      setCurrentStep(1);
      return;
    }

    setSaving(true);

    try {
      const activeInstituteId = tenantInfo?.id || 2;
      const cleanAccountNumber = accountNumber.replace(/\s+/g, "");

      // 1. Security checks: Check duplicate account numbers within the SAME institute
      const { data: duplicateAccs, error: dupError } = await supabase
        .from("bank_accounts")
        .select("id")
        .eq("account_no", cleanAccountNumber)
        .eq("institute_id", activeInstituteId);

      if (dupError) {
        console.error("Duplicate verification failed:", dupError.message);
      } else if (duplicateAccs && duplicateAccs.length > 0) {
        alert("This bank account number is already registered for this institution.");
        setErrors({ accountNumber: "This bank account number is already registered for this institution." });
        setCurrentStep(1);
        setSaving(false);
        return;
      }

      // Calculate initial balances based on debit/credit rules
      const balanceNum = parseFloat(openingBalance) || 0;
      const clearedValue = balanceNum * (balanceType === "Credit" ? -1 : 1);
      const computedStatus = clearedValue < 0 ? "Overdrawn" : (status === "Inactive" ? "Inactive" : "Active");

      // 2. Default Account atomic toggle logic: if new account is marked as default, unset others first
      if (isDefault) {
        const { error: unsetErr } = await supabase
          .from("bank_accounts")
          .update({ is_default: false })
          .eq("institute_id", activeInstituteId);
        
        if (unsetErr) {
          console.warn("Could not unset previous default flags:", unsetErr.message);
        }
      }

      // Generate a clean account ID
      const newAccountId = `ACC-${Date.now()}`;

      // 3. Database persistence
      const payload = {
        id: newAccountId,
        bank_name: bankName,
        account_no: cleanAccountNumber,
        account_type: accountType === "Other" ? "Savings" : accountType,
        ifsc: ifscCode,
        branch: branchName,
        address: branchAddress || null,
        city: branchAddress ? "New Delhi" : null,
        state: branchAddress ? "Delhi" : null,
        country: "India",
        account_holder_name: accountHolderName,
        nickname: accountName,
        is_default: isDefault,
        balance: clearedValue,
        cleared_balance: clearedValue,
        in_transit_balance: 0,
        status: computedStatus,
        last_reconciled_date: new Date().toISOString().split("T")[0],
        last_reconciled_by: "Amit Kumar",
        institute_id: activeInstituteId,
        account_holder_type: accountHolderType,
        opening_balance: balanceNum,
        balance_type: balanceType,
        opening_balance_date: openingBalanceDate,
        reconciliation_enabled: reconciliationEnabled,
        notes: notes || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { error: insertErr } = await supabase
        .from("bank_accounts")
        .insert([payload]);

      if (insertErr) {
        console.error("Insertion failed:", insertErr.message);
        alert(`Failed to add bank account: ${insertErr.message}`);
        setSaving(false);
        return;
      }

      // Navigate back and show success toast trigger
      if (typeof window !== "undefined") {
        localStorage.setItem("toast_success_message", "Bank account added successfully.");
      }
      router.push("/accountant/bank-accounts");
    } catch (err) {
      console.error("Save execution error:", err);
      alert("An unexpected error occurred while saving the bank account.");
      setSaving(false);
    }
  };

  if (loadingTenant) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50/50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin" />
          <p className="text-xs font-semibold text-slate-500">Resolving institute credentials...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans text-left pb-12">
      {/* Breadcrumbs & Header Panel */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 tracking-wide uppercase">
          <span className="hover:text-slate-600 transition cursor-pointer" onClick={handleCancel}>Bank Accounts</span>
          <span>&gt;</span>
          <span className="text-indigo-650">Add Bank Account</span>
        </div>
        <FinancePageHeader title="Add Bank Account" />
      </div>

      {/* Back Button */}
      <div className="flex">
        <button
          onClick={handleCancel}
          className="flex items-center gap-2 px-4 py-2 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-[12px] font-bold text-indigo-600 rounded-xl transition duration-155 shadow-sm bg-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-indigo-600" />
          <span>Back to Bank Accounts</span>
        </button>
      </div>

      {/* Stepper Component */}
      <div className="bg-white border border-slate-100 rounded-2xl p-4.5 shadow-xs flex items-center justify-center max-w-3xl mx-auto">
        <div className="flex items-center gap-4 md:gap-8 w-full justify-between max-w-xl">
          
          {/* Step 1 Indicator */}
          <div className="flex items-center gap-2.5">
            <div
              className={cn(
                "w-7.5 h-7.5 rounded-full flex items-center justify-center text-[12px] font-extrabold transition-all duration-300",
                currentStep === 1
                  ? "bg-indigo-600 text-white ring-4 ring-indigo-50"
                  : "bg-emerald-100 text-emerald-700"
              )}
            >
              {currentStep > 1 ? "✓" : "1"}
            </div>
            <div className="text-left">
              <span
                className={cn(
                  "text-[12px] font-bold block leading-none",
                  currentStep === 1 ? "text-indigo-900" : "text-slate-500"
                )}
              >
                Bank Account Details
              </span>
              <span className="text-[10px] text-slate-400 font-bold mt-0.5 block">
                Fill the bank account information
              </span>
            </div>
          </div>

          {/* Connector Line */}
          <div className="flex-1 h-0.5 bg-slate-150 mx-4 relative rounded-full">
            <div
              className={cn(
                "absolute left-0 top-0 h-full bg-indigo-600 transition-all duration-500 rounded-full",
                currentStep === 2 ? "w-full" : "w-0"
              )}
            />
          </div>

          {/* Step 2 Indicator */}
          <div className="flex items-center gap-2.5">
            <div
              className={cn(
                "w-7.5 h-7.5 rounded-full flex items-center justify-center text-[12px] font-extrabold transition-all duration-300",
                currentStep === 2
                  ? "bg-indigo-600 text-white ring-4 ring-indigo-50"
                  : "bg-slate-100 text-slate-400"
              )}
            >
              2
            </div>
            <div className="text-left">
              <span
                className={cn(
                  "text-[12px] font-bold block leading-none",
                  currentStep === 2 ? "text-indigo-900" : "text-slate-400"
                )}
              >
                Preview & Confirm
              </span>
              <span className="text-[10px] text-slate-400 font-bold mt-0.5 block">
                Review and confirm the details
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Main Layout Container */}
      <div className="max-w-3xl mx-auto w-full">
        {currentStep === 1 ? (
          
          /* ================================================= */
          /* STEP 1: FORM DISPLAY ONLY                         */
          /* ================================================= */
          <div className="space-y-6">
            
            {/* 1. Bank Information Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-5">
              <h3 className="text-[13px] font-extrabold text-slate-800 flex items-center gap-2 pb-2 border-b border-slate-50">
                <Landmark className="w-4.5 h-4.5 text-indigo-600" />
                <span>1. Bank Information</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Bank Name Select */}
                <div className="space-y-1">
                  <label className="block text-[11.5px] font-bold text-slate-500 uppercase tracking-wider">Bank Name <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <select
                      name="bankName"
                      value={bankName}
                      onChange={(e) => setBankName(e.target.value)}
                      className={cn(
                        "w-full bg-white border px-3.5 py-2.5 rounded-xl text-slate-800 text-[12px] font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 appearance-none cursor-pointer",
                        errors.bankName ? "border-rose-300 focus:ring-rose-500" : "border-slate-200"
                      )}
                    >
                      <option value="">Select Bank</option>
                      {SUPPORTED_BANKS.map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3.5 pointer-events-none" />
                  </div>
                  {errors.bankName && <p className="text-[11px] text-rose-500 font-bold flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" /> {errors.bankName}</p>}
                </div>

                {/* Account Name Input */}
                <div className="space-y-1">
                  <label className="block text-[11.5px] font-bold text-slate-500 uppercase tracking-wider">Account Name <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    name="accountName"
                    placeholder="e.g. Main Current Account"
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    className={cn(
                      "w-full bg-white border px-3.5 py-2.5 rounded-xl text-slate-800 text-[12px] font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500",
                      errors.accountName ? "border-rose-300 focus:ring-rose-500" : "border-slate-200"
                    )}
                  />
                  {errors.accountName && <p className="text-[11px] text-rose-500 font-bold flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" /> {errors.accountName}</p>}
                </div>

                {/* Account Number Input */}
                <div className="space-y-1">
                  <label className="block text-[11.5px] font-bold text-slate-500 uppercase tracking-wider">Account Number <span className="text-rose-500">*</span></label>
                  <input
                    type="password"
                    name="accountNumber"
                    placeholder="Enter account number"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    className={cn(
                      "w-full bg-white border px-3.5 py-2.5 rounded-xl text-slate-800 text-[12px] font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono",
                      errors.accountNumber ? "border-rose-300 focus:ring-rose-500" : "border-slate-200"
                    )}
                  />
                  {errors.accountNumber && <p className="text-[11px] text-rose-500 font-bold flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" /> {errors.accountNumber}</p>}
                </div>

                {/* Confirm Account Number Input */}
                <div className="space-y-1">
                  <label className="block text-[11.5px] font-bold text-slate-500 uppercase tracking-wider">Confirm Account Number <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    name="confirmAccountNumber"
                    placeholder="Re-enter account number"
                    value={confirmAccountNumber}
                    onChange={(e) => setConfirmAccountNumber(e.target.value)}
                    className={cn(
                      "w-full bg-white border px-3.5 py-2.5 rounded-xl text-slate-800 text-[12px] font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono",
                      errors.confirmAccountNumber ? "border-rose-300 focus:ring-rose-500" : "border-slate-200"
                    )}
                  />
                  {errors.confirmAccountNumber && <p className="text-[11px] text-rose-500 font-bold flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" /> {errors.confirmAccountNumber}</p>}
                </div>

                {/* Account Type Select */}
                <div className="space-y-1">
                  <label className="block text-[11.5px] font-bold text-slate-500 uppercase tracking-wider">Account Type <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <select
                      name="accountType"
                      value={accountType}
                      onChange={(e) => setAccountType(e.target.value)}
                      className={cn(
                        "w-full bg-white border px-3.5 py-2.5 rounded-xl text-slate-800 text-[12px] font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 appearance-none cursor-pointer",
                        errors.accountType ? "border-rose-300 focus:ring-rose-500" : "border-slate-200"
                      )}
                    >
                      <option value="">Select Account Type</option>
                      <option value="Current Account">Current Account</option>
                      <option value="Savings Account">Savings Account</option>
                      <option value="Cash Credit">Cash Credit</option>
                      <option value="Overdraft">Overdraft</option>
                      <option value="Other">Other</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3.5 pointer-events-none" />
                  </div>
                  {errors.accountType && <p className="text-[11px] text-rose-500 font-bold flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" /> {errors.accountType}</p>}
                </div>

              </div>
            </div>

            {/* 2. Branch Details Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                <h3 className="text-[13px] font-extrabold text-slate-800 flex items-center gap-2">
                  <Building className="w-4.5 h-4.5 text-indigo-650" />
                  <span>2. Branch Details</span>
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Branch Name Input */}
                <div className="space-y-1">
                  <label className="block text-[11.5px] font-bold text-slate-500 uppercase tracking-wider">Branch Name <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    name="branchName"
                    placeholder="Enter branch name"
                    value={branchName}
                    onChange={(e) => setBranchName(e.target.value)}
                    className={cn(
                      "w-full bg-white border px-3.5 py-2.5 rounded-xl text-slate-800 text-[12px] font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500",
                      errors.branchName ? "border-rose-300 focus:ring-rose-500" : "border-slate-200"
                    )}
                  />
                  {errors.branchName && <p className="text-[11px] text-rose-500 font-bold flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" /> {errors.branchName}</p>}
                </div>

                {/* IFSC Code Input with Action Lookup */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center mb-0.5">
                    <label className="block text-[11.5px] font-bold text-slate-500 uppercase tracking-wider">IFSC Code <span className="text-rose-500">*</span></label>
                    <button
                      type="button"
                      onClick={handleFindIfscHelp}
                      className="text-[11px] font-extrabold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer"
                    >
                      Find IFSC Code
                    </button>
                  </div>
                  <input
                    type="text"
                    name="ifscCode"
                    placeholder="Enter IFSC code"
                    value={ifscCode}
                    onChange={(e) => handleIfscChange(e.target.value)}
                    className={cn(
                      "w-full bg-white border px-3.5 py-2.5 rounded-xl text-slate-800 text-[12px] font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono",
                      errors.ifscCode ? "border-rose-300 focus:ring-rose-500" : "border-slate-200"
                    )}
                  />
                  {ifscHelperMsg && <p className="text-[11px] text-slate-400 font-bold mt-1">{ifscHelperMsg}</p>}
                  {errors.ifscCode && <p className="text-[11px] text-rose-500 font-bold flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" /> {errors.ifscCode}</p>}
                </div>

              </div>

              {/* Branch Address */}
              <div className="space-y-1">
                <label className="block text-[11.5px] font-bold text-slate-500 uppercase tracking-wider">Branch Address (Optional)</label>
                <textarea
                  name="branchAddress"
                  placeholder="Enter branch address"
                  value={branchAddress}
                  onChange={(e) => setBranchAddress(e.target.value)}
                  rows={2}
                  className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl text-slate-800 text-[12px] font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* 3. Account Holder Details Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-5">
              <h3 className="text-[13px] font-extrabold text-slate-800 flex items-center gap-2 pb-2 border-b border-slate-50">
                <Building className="w-4.5 h-4.5 text-indigo-650" />
                <span>3. Account Holder Details</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Account Holder Name */}
                <div className="space-y-1">
                  <label className="block text-[11.5px] font-bold text-slate-500 uppercase tracking-wider">Account Holder Name <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    name="accountHolderName"
                    placeholder="Enter account holder name"
                    value={accountHolderName}
                    onChange={(e) => setAccountHolderName(e.target.value)}
                    className={cn(
                      "w-full bg-white border px-3.5 py-2.5 rounded-xl text-slate-800 text-[12px] font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500",
                      errors.accountHolderName ? "border-rose-300 focus:ring-rose-500" : "border-slate-200"
                    )}
                  />
                  {errors.accountHolderName && <p className="text-[11px] text-rose-500 font-bold flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" /> {errors.accountHolderName}</p>}
                </div>

                {/* Account Holder Type */}
                <div className="space-y-1">
                  <label className="block text-[11.5px] font-bold text-slate-500 uppercase tracking-wider">Account Holder Type <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <select
                      name="accountHolderType"
                      value={accountHolderType}
                      onChange={(e) => setAccountHolderType(e.target.value)}
                      className={cn(
                        "w-full bg-white border px-3.5 py-2.5 rounded-xl text-slate-800 text-[12px] font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 appearance-none cursor-pointer",
                        errors.accountHolderType ? "border-rose-300 focus:ring-rose-500" : "border-slate-200"
                      )}
                    >
                      <option value="">Select Type</option>
                      <option value="Institution">Institution</option>
                      <option value="Organization">Organization</option>
                      <option value="Other">Other</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3.5 pointer-events-none" />
                  </div>
                  {errors.accountHolderType && <p className="text-[11px] text-rose-500 font-bold flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" /> {errors.accountHolderType}</p>}
                </div>

              </div>
            </div>

            {/* 4. Opening Balance Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-5">
              <h3 className="text-[13px] font-extrabold text-slate-800 flex items-center gap-2 pb-2 border-b border-slate-50">
                <Landmark className="w-4.5 h-4.5 text-indigo-650" />
                <span>4. Opening Balance</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Opening Balance */}
                <div className="space-y-1">
                  <label className="block text-[11.5px] font-bold text-slate-500 uppercase tracking-wider">Opening Balance <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-3.5 text-slate-400 font-bold text-[12px]">₹</span>
                    <input
                      type="number"
                      step="0.01"
                      name="openingBalance"
                      placeholder="0.00"
                      value={openingBalance}
                      onChange={(e) => setOpeningBalance(e.target.value)}
                      className={cn(
                        "w-full bg-white border pl-7 pr-3.5 py-2.5 rounded-xl text-slate-800 text-[12px] font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono",
                        errors.openingBalance ? "border-rose-300 focus:ring-rose-500" : "border-slate-200"
                      )}
                    />
                  </div>
                  {errors.openingBalance && <p className="text-[11px] text-rose-500 font-bold flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" /> {errors.openingBalance}</p>}
                </div>

                {/* Balance Type Select */}
                <div className="space-y-1">
                  <label className="block text-[11.5px] font-bold text-slate-500 uppercase tracking-wider">Balance Type <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <select
                      name="balanceType"
                      value={balanceType}
                      onChange={(e) => setBalanceType(e.target.value)}
                      className={cn(
                        "w-full bg-white border px-3.5 py-2.5 rounded-xl text-slate-800 text-[12px] font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 appearance-none cursor-pointer",
                        errors.balanceType ? "border-rose-300 focus:ring-rose-500" : "border-slate-200"
                      )}
                    >
                      <option value="">Select Balance Type</option>
                      <option value="Debit">Debit</option>
                      <option value="Credit">Credit</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3.5 pointer-events-none" />
                  </div>
                  {errors.balanceType && <p className="text-[11px] text-rose-500 font-bold flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" /> {errors.balanceType}</p>}
                </div>

                {/* Opening Balance Date */}
                <div className="space-y-1">
                  <label className="block text-[11.5px] font-bold text-slate-500 uppercase tracking-wider">Opening Balance Date <span className="text-rose-500">*</span></label>
                  <div className="relative">
                    <input
                      type="date"
                      name="openingBalanceDate"
                      value={openingBalanceDate}
                      onChange={(e) => setOpeningBalanceDate(e.target.value)}
                      className={cn(
                        "w-full bg-white border pl-3.5 pr-10 py-2.5 rounded-xl text-slate-800 text-[12px] font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer",
                        errors.openingBalanceDate ? "border-rose-300 focus:ring-rose-500" : "border-slate-200"
                      )}
                    />
                  </div>
                  {errors.openingBalanceDate && <p className="text-[11px] text-rose-500 font-bold flex items-center gap-1 mt-1"><AlertCircle className="w-3 h-3" /> {errors.openingBalanceDate}</p>}
                </div>

              </div>
            </div>

            {/* 5. Account Settings Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-6">
              <h3 className="text-[13px] font-extrabold text-slate-800 flex items-center gap-2 pb-2 border-b border-slate-50">
                <Building className="w-4.5 h-4.5 text-indigo-650" />
                <span>5. Account Settings</span>
              </h3>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-1">
                
                {/* Account Status Switch */}
                <div className="space-y-1.5 flex flex-col items-start">
                  <label className="block text-[11.5px] font-bold text-slate-500 uppercase tracking-wider">Account Status *</label>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setStatus((prev) => (prev === "Active" ? "Inactive" : "Active"))}
                      className="focus:outline-none cursor-pointer"
                    >
                      <div
                        className={cn(
                          "w-12 h-6.5 rounded-full p-1 transition-colors duration-250",
                          status === "Active" ? "bg-emerald-500" : "bg-slate-200"
                        )}
                      >
                        <div
                          className={cn(
                            "bg-white w-4.5 h-4.5 rounded-full shadow-md transition-transform duration-250",
                            status === "Active" ? "translate-x-5.5" : "translate-x-0"
                          )}
                        />
                      </div>
                    </button>
                    <span className="text-[12px] font-extrabold text-slate-700">{status}</span>
                  </div>
                </div>

                {/* Set as Default Checkbox */}
                <div className="flex items-start gap-3 flex-1 max-w-sm">
                  <input
                    type="checkbox"
                    id="isDefault"
                    checked={isDefault}
                    disabled={status === "Inactive"}
                    onChange={(e) => setIsDefault(e.target.checked)}
                    className="w-4.5 h-4.5 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 mt-0.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                  <div className="text-left">
                    <label htmlFor="isDefault" className="block text-[12px] font-extrabold text-slate-700 cursor-pointer select-none">
                      Set as Default Account
                    </label>
                    <span className="text-[10px] text-slate-400 font-bold block mt-0.5">
                      Make this my default bank account for payments.
                    </span>
                  </div>
                </div>

                {/* Enable Bank Reconciliation Checkbox */}
                <div className="flex items-start gap-3 flex-1 max-w-sm">
                  <input
                    type="checkbox"
                    id="reconciliationEnabled"
                    checked={reconciliationEnabled}
                    onChange={(e) => setReconciliationEnabled(e.target.checked)}
                    className="w-4.5 h-4.5 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 mt-0.5 cursor-pointer"
                  />
                  <div className="text-left">
                    <label htmlFor="reconciliationEnabled" className="block text-[12px] font-extrabold text-slate-700 cursor-pointer select-none">
                      Enable Bank Reconciliation
                    </label>
                    <span className="text-[10px] text-slate-400 font-bold block mt-0.5">
                      Enable reconciliation audits for this bank account.
                    </span>
                  </div>
                </div>

              </div>
            </div>

            {/* 6. Notes Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs space-y-4">
              <h3 className="text-[13px] font-extrabold text-slate-800 flex items-center gap-2 pb-2 border-b border-slate-50">
                <Building className="w-4.5 h-4.5 text-indigo-650" />
                <span>6. Notes (Optional)</span>
              </h3>
              
              <div className="space-y-1">
                <label className="block text-[11.5px] font-bold text-slate-500 uppercase tracking-wider">Notes / Description</label>
                <textarea
                  name="notes"
                  placeholder="Enter any additional notes about this bank account..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full bg-white border border-slate-200 px-3.5 py-2.5 rounded-xl text-slate-800 text-[12px] font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* STEP 1 BOTTOM ACTIONS */}
            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-2.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-650 font-bold rounded-xl transition duration-155 shadow-xs text-[12px] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleNextStep}
                className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition duration-155 shadow-md shadow-indigo-200 text-[12px] cursor-pointer"
              >
                <span>Next →</span>
              </button>
            </div>

          </div>
        ) : (
          
          /* ================================================= */
          /* STEP 2: PREVIEW & CONFIRM ONLY                   */
          /* ================================================= */
          <form onSubmit={handleSave} className="space-y-6">
            
            {/* Structured Read-only Preview Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-8 shadow-sm space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-[15px] font-black text-slate-800 tracking-wide uppercase">
                  Review Your Bank Account Details
                </h2>
                <p className="text-[11px] text-slate-400 font-bold mt-1">
                  Please double-check all details below before saving.
                </p>
              </div>

              <div className="divide-y divide-slate-50 text-[12px] font-semibold text-slate-700">
                
                {/* Section 1: Bank Information */}
                <div className="py-4 space-y-3">
                  <span className="text-[11.5px] font-extrabold text-indigo-650 uppercase tracking-wider block">Bank Information</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-slate-400 font-normal block">Bank Name</span>
                      <span className="text-slate-850 block mt-0.5">{bankName}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-normal block">Account Name</span>
                      <span className="text-slate-850 block mt-0.5">{accountName}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-normal block">Account Number</span>
                      <span className="text-slate-850 font-mono tracking-wider block mt-0.5">{maskAccountNumber(accountNumber)}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-normal block">Account Type</span>
                      <span className="text-slate-850 block mt-0.5">{accountType}</span>
                    </div>
                  </div>
                </div>

                {/* Section 2: Branch Details */}
                <div className="py-4 space-y-3">
                  <span className="text-[11.5px] font-extrabold text-indigo-655 uppercase tracking-wider block">Branch Details</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-slate-400 font-normal block">Branch Name</span>
                      <span className="text-slate-850 block mt-0.5">{branchName}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-normal block">IFSC Code</span>
                      <span className="text-slate-850 font-mono block mt-0.5">{ifscCode}</span>
                    </div>
                    {branchAddress && (
                      <div className="md:col-span-2">
                        <span className="text-slate-400 font-normal block">Branch Address</span>
                        <span className="text-slate-850 block mt-0.5 leading-relaxed">{branchAddress}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Section 3: Account Holder */}
                <div className="py-4 space-y-3">
                  <span className="text-[11.5px] font-extrabold text-indigo-655 uppercase tracking-wider block">Account Holder</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <span className="text-slate-400 font-normal block">Account Holder Name</span>
                      <span className="text-slate-850 block mt-0.5">{accountHolderName}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-normal block">Account Holder Type</span>
                      <span className="text-slate-850 block mt-0.5">{accountHolderType}</span>
                    </div>
                  </div>
                </div>

                {/* Section 4: Opening Balance */}
                <div className="py-4 space-y-3">
                  <span className="text-[11.5px] font-extrabold text-indigo-655 uppercase tracking-wider block">Opening Balance</span>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <span className="text-slate-400 font-normal block">Opening Balance</span>
                      <span className="text-slate-850 font-extrabold block mt-0.5">
                        ₹{(parseFloat(openingBalance) || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-normal block">Balance Type</span>
                      <span className={cn(
                        "px-2 py-0.5 rounded text-[11px] border font-bold inline-block mt-0.5",
                        balanceType === "Debit" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"
                      )}>
                        {balanceType}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-normal block">Opening Balance Date</span>
                      <span className="text-slate-850 block mt-0.5">
                        {openingBalanceDate ? new Date(openingBalanceDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "-"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Section 5: Account Settings */}
                <div className="py-4 space-y-3">
                  <span className="text-[11.5px] font-extrabold text-indigo-655 uppercase tracking-wider block">Account Settings</span>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <span className="text-slate-400 font-normal block">Status</span>
                      <span className={cn(
                        "px-2.5 py-0.5 rounded text-[11px] border font-bold uppercase inline-block mt-0.5",
                        status === "Active" ? "bg-green-50 text-green-700 border-green-200" : "bg-slate-50 text-slate-400 border-slate-200"
                      )}>
                        {status}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-normal block">Default Account</span>
                      <span className={cn(
                        "px-2 py-0.5 rounded text-[11px] border font-bold inline-block mt-0.5",
                        isDefault ? "bg-indigo-50 text-indigo-700 border-indigo-200" : "bg-slate-50 text-slate-400 border-slate-200"
                      )}>
                        {isDefault ? "Yes" : "No"}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-normal block">Bank Reconciliation</span>
                      <span className={cn(
                        "px-2 py-0.5 rounded text-[11px] border font-bold inline-block mt-0.5",
                        reconciliationEnabled ? "bg-green-50 text-green-700 border-green-200" : "bg-slate-50 text-slate-400 border-slate-200"
                      )}>
                        {reconciliationEnabled ? "Enabled" : "Disabled"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Section 6: Notes */}
                <div className="py-4">
                  <span className="text-slate-400 font-normal block">Notes / Description</span>
                  <span className="text-slate-850 block mt-1 leading-relaxed whitespace-pre-line font-medium text-[11.5px]">
                    {notes || "No notes provided."}
                  </span>
                </div>

              </div>
            </div>

            {/* STEP 2 BOTTOM ACTIONS */}
            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={handleCancel}
                className="px-6 py-2.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-650 font-bold rounded-xl transition duration-155 shadow-xs text-[12px] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="flex items-center gap-1.5 px-6 py-2.5 border border-slate-200 bg-white hover:bg-slate-50 text-indigo-600 font-bold rounded-xl transition duration-155 shadow-xs text-[12px] cursor-pointer"
              >
                <span>← Back</span>
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-xl transition duration-155 shadow-md shadow-indigo-200 text-[12px] cursor-pointer disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4.5 h-4.5" />
                    <span>Save Bank Account</span>
                  </>
                )}
              </button>
            </div>

          </form>
        )}
      </div>

      {/* Optional IFSC Code Information Help Modal */}
      {showIfscModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full shadow-2xl flex flex-col overflow-hidden text-[12px] font-semibold text-slate-700">
            
            {/* Modal Header */}
            <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-indigo-650" />
                <h3 className="text-[14px] font-black text-slate-800">Find IFSC Code Helper</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIfscModal(false)}
                className="p-1 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <p className="text-slate-500 font-medium leading-relaxed">
                This utility is not connected to a live banking registry API. Please enter your branch's official 11-character IFSC code manually.
              </p>
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                <span className="font-bold text-slate-800 block text-[11px] uppercase tracking-wider">Test IFSC codes (will auto-fill branch details):</span>
                <ul className="space-y-1.5 font-mono text-[11px] text-indigo-650">
                  <li>• SBI: <span className="font-bold text-slate-700 select-all">SBIN0001234</span></li>
                  <li>• HDFC: <span className="font-bold text-slate-700 select-all">HDFC0004567</span></li>
                  <li>• ICICI: <span className="font-bold text-slate-700 select-all">ICIC0007890</span></li>
                  <li>• AXIS: <span className="font-bold text-slate-700 select-all">UTIB0001234</span></li>
                </ul>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-end bg-slate-50">
              <button
                type="button"
                onClick={() => setShowIfscModal(false)}
                className="px-5 py-2 bg-indigo-650 text-white rounded-xl font-bold hover:bg-indigo-700 transition cursor-pointer"
              >
                Got It
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Success Toast banner */}
      {toastMsg && (
        <div className="fixed top-20 right-6 bg-slate-900/90 text-white backdrop-blur-md px-4 py-3 rounded-2xl flex items-center gap-2.5 shadow-2xl border border-slate-700/50 z-50 animate-bounce animate-duration-1000">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="text-[12px] font-bold tracking-wide">{toastMsg}</span>
        </div>
      )}

    </div>
  );
}
