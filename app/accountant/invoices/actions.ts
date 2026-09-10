"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getAccountantOrThrow } from "@/lib/auth/accountantAuth";
import type { DBUser, DBInvoice } from "@/lib/types/database.types";
import type { SupabaseClient } from "@supabase/supabase-js";

export interface InvoiceItemDTO {
  particulars: string;
  description: string;
  quantity: number;
  rate: number;
  discount: number;
  amount: number;
}

export interface SaveInvoiceInput {
  invoiceNumber?: string;
  studentId?: string | number;
  studentName: string;
  admissionNo: string;
  course: string;
  batch: string;
  academicYear: string;
  invoiceDate: string;
  dueDate: string;
  referenceNo?: string;
  invoiceType: string;
  paymentTerms: string;
  items: Array<{
    particulars: string;
    description: string;
    quantity: number;
    rate: number;
    discount: number;
  }>;
  notes?: string;
  terms?: string;
  status: "Draft" | "Unpaid" | "Pending";
}

export interface InvoiceFormDataResult {
  success: boolean;
  institution?: {
    id: number | string;
    name: string;
    email: string;
    phone: string;
    address: string;
    logoPath?: string;
    gstin?: string;
  };
  students?: Array<{
    id: number | string;
    name: string;
    admissionNo: string;
    course: string;
    batch: string;
    email?: string;
    phone?: string;
  }>;
  courses?: string[];
  batches?: Array<{ id: string | number; title: string; course: string }>;
  nextInvoiceNo?: string;
  error?: string;
}

/**
 * Resolves the institution / tenant for the current authenticated user.
 */
async function resolveTenantInstitute(
  supabase: SupabaseClient,
  profile: DBUser
): Promise<{
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  logoPath?: string;
  gstin?: string;
}> {
  const { data: institutes, error: instError } = await supabase
    .from("institutes")
    .select("*");

  if (instError || !institutes || institutes.length === 0) {
    return {
      id: 2,
      name: "Future Tech Academy",
      email: "contact@futuretech.edu",
      phone: "+91 98765 43210",
      address: "123, Knowledge Park, Chennai - 600025, Tamil Nadu",
      logoPath: "",
      gstin: "33ABCDE1234F1Z5"
    };
  }

  let matchedInst = null;

  // Rule 1 (Primary): Match by canonical user.institute_id
  if ((profile as any).institute_id) {
    matchedInst = institutes.find(
      (inst: any) => Number(inst.id) === Number((profile as any).institute_id)
    );
  }

  // Rule A: Match by exact email
  if (!matchedInst && profile.email) {
    matchedInst = institutes.find(
      (inst: any) => inst.email && inst.email.toLowerCase() === profile.email.toLowerCase()
    );
  }

  // Rule B: Match by contact person name
  if (!matchedInst && profile.name) {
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
      (inst: any) => inst.name && profile.campus && inst.name.toLowerCase().includes(profile.campus.toLowerCase())
    );
  }

  // Rule E: Fallback to first active institute
  if (!matchedInst) {
    matchedInst = institutes[0];
  }

  return {
    id: matchedInst.id,
    name: matchedInst.name || "Future Tech Academy",
    email: matchedInst.email || "contact@futuretech.edu",
    phone: matchedInst.phone || "+91 98765 43210",
    address: matchedInst.address || "123, Knowledge Park, Chennai - 600025, Tamil Nadu",
    logoPath: (matchedInst as any).logo_path || "",
    gstin: (matchedInst as any).gstin || "33ABCDE1234F1Z5"
  };
}

/**
 * Helper to log invoice events to system_logs.
 */
async function logInvoiceAudit(
  supabase: SupabaseClient,
  user: DBUser,
  action: string,
  details: Record<string, any>
) {
  try {
    await supabase.from("system_logs").insert([
      {
        user_name: user.name || "Accountant",
        user_email: user.email || "accountant@educrm.ai",
        module: "Invoices",
        action: action,
        action_status: "success",
        details: JSON.stringify(details),
        ip_address: "127.0.0.1",
        log_level: "Info",
        timestamp: new Date().toISOString()
      }
    ]);
  } catch (err) {
    console.warn("[Invoice Audit Log Warning]:", err);
  }
}

/**
 * Server Action: Fetches initial data needed for Add Invoice form.
 */
export async function getInvoiceFormDataAction(): Promise<InvoiceFormDataResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getAccountantOrThrow(supabase);
    const tenant = await resolveTenantInstitute(supabase, user);

    // 1. Fetch Students
    const { data: rawStudents, error: studentsErr } = await supabase
      .from("students")
      .select("id, name, username, course, batch, email, phone, status")
      .order("name", { ascending: true });

    if (studentsErr) {
      console.warn("[getInvoiceFormDataAction Students Warning]:", studentsErr.message);
    }

    const studentsList = (rawStudents || []).map((s: any) => ({
      id: s.id,
      name: s.name || "Unnamed Student",
      admissionNo: s.username || `ADM-${s.id}`,
      course: s.course || "General",
      batch: s.batch || "Morning A1",
      email: s.email || undefined,
      phone: s.phone || undefined
    }));

    // 2. Fetch Batches & Distinct Courses
    const { data: rawBatches } = await supabase
      .from("batches")
      .select("id, title, course")
      .order("title", { ascending: true });

    const batchesList = (rawBatches || []).map((b: any) => ({
      id: b.id,
      title: b.title,
      course: b.course || "General"
    }));

    const courseSet = new Set<string>();
    studentsList.forEach(s => { if (s.course) courseSet.add(s.course); });
    batchesList.forEach(b => { if (b.course) courseSet.add(b.course); });
    if (courseSet.size === 0) {
      courseSet.add("Python Full Stack");
      courseSet.add("Data Science");
      courseSet.add("UI/UX Design");
    }

    // 3. Generate Next Invoice Number Draft
    let nextInvoiceNo = "INV-2026-0001";
    try {
      const { data: generatedNo } = await supabase.rpc("generate_invoice_number");
      if (generatedNo) {
        nextInvoiceNo = generatedNo;
      }
    } catch {
      nextInvoiceNo = `INV-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`;
    }

    return {
      success: true,
      institution: tenant,
      students: studentsList,
      courses: Array.from(courseSet),
      batches: batchesList,
      nextInvoiceNo
    };
  } catch (err: any) {
    console.error("[getInvoiceFormDataAction Error]:", err);
    return {
      success: false,
      error: err.message || "Failed to load invoice form data."
    };
  }
}

/**
 * Server Action: Generates a concurrency-safe unique invoice number.
 */
export async function generateNextInvoiceNumberAction(): Promise<{
  success: boolean;
  invoiceNo?: string;
  error?: string;
}> {
  try {
    const supabase = await createSupabaseServerClient();
    await getAccountantOrThrow(supabase);

    const { data: num, error } = await supabase.rpc("generate_invoice_number");
    if (error || !num) {
      const fallback = `INV-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`;
      return { success: true, invoiceNo: fallback };
    }

    return { success: true, invoiceNo: num };
  } catch (err: any) {
    console.error("[generateNextInvoiceNumberAction Error]:", err);
    return { success: false, error: err.message || "Failed to generate invoice number." };
  }
}

/**
 * Server Action: Validates, recalculates monetary values, and saves the invoice to PostgreSQL.
 */
export async function saveInvoiceAction(input: SaveInvoiceInput): Promise<{
  success: boolean;
  invoice?: DBInvoice;
  error?: string;
}> {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getAccountantOrThrow(supabase);
    const tenant = await resolveTenantInstitute(supabase, user);

    // 1. Validate Core Inputs
    if (!input.studentName || !input.studentName.trim()) {
      return { success: false, error: "Student name is required." };
    }

    if (!input.admissionNo || !input.admissionNo.trim()) {
      return { success: false, error: "Admission / Roll Number is required." };
    }

    if (!input.course || !input.course.trim()) {
      return { success: false, error: "Course is required." };
    }

    if (!input.batch || !input.batch.trim()) {
      return { success: false, error: "Batch is required." };
    }

    if (!input.invoiceDate || !input.invoiceDate.trim()) {
      return { success: false, error: "Invoice date is required." };
    }

    if (!input.items || input.items.length === 0) {
      return { success: false, error: "At least one invoice item is required." };
    }

    // 2. Concurrency-Safe Recalculations & Line Items Validation
    let subtotalCents = 0;
    let discountCents = 0;

    const validatedItems: InvoiceItemDTO[] = [];

    for (const item of input.items) {
      const particulars = (item.particulars || "Fee Item").trim();
      const description = (item.description || particulars).trim();

      const rawQty = Math.max(1, Math.floor(Number(item.quantity) || 1));
      const rawRate = Math.max(0, Number(item.rate) || 0);
      const rawDiscount = Math.max(0, Number(item.discount) || 0);

      const itemGross = Math.round(rawQty * rawRate * 100);
      const itemDisc = Math.min(itemGross, Math.round(rawDiscount * 100));
      const itemNetCents = Math.max(0, itemGross - itemDisc);

      subtotalCents += itemGross;
      discountCents += itemDisc;

      validatedItems.push({
        particulars,
        description,
        quantity: rawQty,
        rate: rawRate,
        discount: itemDisc / 100,
        amount: itemNetCents / 100
      });
    }

    const calculatedSubtotal = subtotalCents / 100;
    const calculatedDiscount = discountCents / 100;
    const calculatedTax = 0; // Taxable educational services default 0%
    const calculatedTotal = (subtotalCents - discountCents) / 100;

    if (calculatedTotal <= 0 && input.status !== "Draft") {
      return { success: false, error: "Total invoice amount must be greater than zero." };
    }

    // 3. Invoice Number Resolution
    let finalInvoiceNumber = input.invoiceNumber?.trim();
    if (!finalInvoiceNumber) {
      const { data: generatedNo } = await supabase.rpc("generate_invoice_number");
      finalInvoiceNumber = generatedNo || `INV-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`;
    }

    // 4. Check for existing invoice ID collision if new
    const { data: existing } = await supabase
      .from("invoices")
      .select("id")
      .eq("id", finalInvoiceNumber)
      .maybeSingle();

    if (existing) {
      // Regenerate if duplicate found
      const { data: freshNo } = await supabase.rpc("generate_invoice_number");
      finalInvoiceNumber = freshNo || `INV-${new Date().getFullYear()}-${Date.now().toString().slice(-4)}`;
    }

    const now = new Date().toISOString();
    const statusNormalized = input.status === "Draft" ? "Draft" : "Unpaid";

    // 5. Build Immutable DB Record
    const dbRecord: Partial<DBInvoice> = {
      id: finalInvoiceNumber,
      name: input.studentName.trim(),
      roll: input.admissionNo.trim(),
      course: input.course.trim(),
      batch: input.batch.trim(),
      date: input.invoiceDate,
      due_date: input.dueDate || input.invoiceDate,
      amount: calculatedTotal,
      paid: 0,
      status: statusNormalized,
      academic_year: input.academicYear || "2025 - 2026",
      invoice_type: input.invoiceType || "Fee Invoice",
      payment_terms: input.paymentTerms || "Due on Receipt",
      reference_no: input.referenceNo?.trim() || null,
      subtotal: calculatedSubtotal,
      discount: calculatedDiscount,
      tax: calculatedTax,
      notes: input.notes?.trim() || null,
      terms: input.terms?.trim() || null,
      items: validatedItems,
      institute_id: tenant.id,
      created_by: user.id,
      created_at: now,
      updated_at: now
    };

    const { data: inserted, error: insertErr } = await supabase
      .from("invoices")
      .insert([dbRecord])
      .select()
      .single();

    if (insertErr) {
      console.error("[saveInvoiceAction Insert Error]:", insertErr);
      throw insertErr;
    }

    // 6. Audit Log Entry
    await logInvoiceAudit(
      supabase,
      user,
      input.status === "Draft" ? "Saved Invoice Draft" : "Created New Invoice",
      {
        invoiceNumber: finalInvoiceNumber,
        studentName: input.studentName,
        admissionNo: input.admissionNo,
        amount: calculatedTotal,
        status: statusNormalized,
        itemCount: validatedItems.length,
        tenantId: tenant.id
      }
    );

    return {
      success: true,
      invoice: (inserted as DBInvoice) || (dbRecord as DBInvoice)
    };
  } catch (err: any) {
    console.error("[saveInvoiceAction Error]:", err);
    return {
      success: false,
      error: err.message || "Failed to save invoice."
    };
  }
}
