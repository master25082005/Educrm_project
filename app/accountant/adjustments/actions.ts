"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getAccountantOrThrow } from "@/lib/auth/accountantAuth";
import type { DBUser, DBAdjustment, DBAdjustmentAttachment, DBInvoice } from "@/lib/types/database.types";
import type { SupabaseClient } from "@supabase/supabase-js";

export interface AdjustmentDTO {
  id: string;
  studentName: string;
  rollNo: string;
  department: string;
  date: string;
  time: string;
  type: "Credit" | "Debit";
  reasonCategory: string;
  reasonDetails: string;
  amount: number;
  affects: "Invoice" | "Receipt" | "Payment" | "None";
  affectsNo: string;
  status: "Draft" | "Pending" | "Approved" | "Rejected" | "Reversed";
  referenceNo?: string;
  tags?: string[];
  notes?: string;
  supportingDocuments?: string[];
  attachments?: {
    id: string;
    fileName: string;
    filePath: string;
    fileType: string | null;
    fileSize: number | null;
  }[];
  instituteId?: number | null;
  createdBy?: string | null;
  approvedBy?: string | null;
  approvedAt?: string | null;
  createdAt?: string;
}

export interface InvoiceWithCalculationDTO {
  invoiceNo: string;
  studentName: string;
  rollNo: string;
  department: string;
  amount: number;
  payments: number;
  previousAdjustments: number; // approvedCredits - approvedDebits
  approvedCredits: number;
  approvedDebits: number;
  currentBalance: number;
  status: string;
  dueDate: string;
}

export interface AttachmentInputDTO {
  fileName: string;
  filePath: string;
  fileType?: string | null;
  fileSize?: number | null;
}

export interface SaveAdjustmentInput {
  id?: string; // Optional if updating existing
  date: string;
  type: "Credit" | "Debit";
  amount: number;
  affects: "Invoice" | "Receipt" | "Payment" | "None";
  affectsNo: string; // Invoice number or reference code
  studentName: string;
  rollNo: string;
  department: string;
  reasonCategory: string;
  reasonDetails?: string;
  description?: string;
  referenceNo?: string;
  tags?: string[];
  notes?: string;
  supportingDocuments?: string[]; // Array of file names or paths
  attachments?: AttachmentInputDTO[];
  status: "Draft" | "Pending";
}


/**
 * Resolves the institution / tenant for the current authenticated user.
 */
async function resolveTenantInstitute(
  supabase: SupabaseClient,
  profile: DBUser
): Promise<{ id: number; name: string; email: string }> {
  const { data: institutes, error: instError } = await supabase
    .from("institutes")
    .select("*");

  if (instError || !institutes || institutes.length === 0) {
    return {
      id: 2,
      name: "Future Tech Academy",
      email: "contact@futuretech.edu"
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
    email: matchedInst.email || "contact@futuretech.edu"
  };
}


/**
 * Helper to log accounting events to system_logs.
 */
async function logAdjustmentAudit(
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
        module: "Adjustments",
        action: action,
        action_status: "Success",
        details: JSON.stringify(details),
        ip_address: "127.0.0.1",
        log_level: "Info"
      }
    ]);
  } catch (err) {
    console.warn("[Adjustments Audit Log Error]:", err);
  }
}

/**
 * Fetch all adjustments scoped to the current institution.
 */
export async function getAdjustmentsAction(): Promise<{
  success: boolean;
  adjustments: AdjustmentDTO[];
  error?: string;
}> {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getAccountantOrThrow(supabase);
    const tenant = await resolveTenantInstitute(supabase, user);

    // Query adjustments
    let query = supabase
      .from("adjustments")
      .select("*")
      .order("created_at", { ascending: false });

    if (tenant?.id) {
      query = query.or(`institute_id.eq.${tenant.id},institute_id.is.null`);
    }

    const { data: rawAdjustments, error: adjError } = await query;
    if (adjError) throw adjError;

    // Query attachments
    const adjIds = (rawAdjustments || []).map((a: DBAdjustment) => a.id);
    let attachmentsMap = new Map<string, any[]>();

    if (adjIds.length > 0) {
      const { data: attachments } = await supabase
        .from("adjustment_attachments")
        .select("*")
        .in("adjustment_id", adjIds);

      (attachments || []).forEach((att: DBAdjustmentAttachment) => {
        if (!attachmentsMap.has(att.adjustment_id)) {
          attachmentsMap.set(att.adjustment_id, []);
        }
        attachmentsMap.get(att.adjustment_id)!.push({
          id: att.id,
          fileName: att.file_name,
          filePath: att.file_path,
          fileType: att.file_type,
          fileSize: att.file_size
        });
      });
    }

    const mapped: AdjustmentDTO[] = (rawAdjustments || []).map((row: any) => {
      const tagsList = row.tags
        ? row.tags.split(",").map((t: string) => t.trim()).filter(Boolean)
        : [];

      const attList = attachmentsMap.get(row.id) || [];
      const docList = attList.map((a) => a.fileName);


      // Normalize status casing
      let normalizedStatus: "Draft" | "Pending" | "Approved" | "Rejected" | "Reversed" = "Pending";
      const s = (row.status || "").toLowerCase();
      if (s === "draft") normalizedStatus = "Draft";
      else if (s === "approved") normalizedStatus = "Approved";
      else if (s === "rejected") normalizedStatus = "Rejected";
      else if (s === "reversed") normalizedStatus = "Reversed";
      else normalizedStatus = "Pending";

      return {
        id: row.id,
        studentName: row.student_name || "Unknown Student",
        rollNo: row.roll_no || "N/A",
        department: row.department || "General",
        date: row.date || new Date().toISOString().split("T")[0],
        time: row.time || "12:00 PM",
        type: (row.type?.toLowerCase() === "debit" ? "Debit" : "Credit") as "Credit" | "Debit",
        reasonCategory: row.reason_category || "Other",
        reasonDetails: row.reason_details || "",
        amount: Number(row.amount) || 0,
        affects: (row.affects || "Invoice") as any,
        affectsNo: row.affects_no || "-",
        status: normalizedStatus,
        referenceNo: row.reference_no || undefined,
        supportingDocuments: docList,
        attachments: attList,

        instituteId: row.institute_id,
        createdBy: row.created_by,
        approvedBy: row.approved_by,
        approvedAt: row.approved_at,
        createdAt: row.created_at
      };
    });

    return { success: true, adjustments: mapped };
  } catch (err: any) {
    console.error("[getAdjustmentsAction Error]:", err);
    return { success: false, adjustments: [], error: err.message || "Failed to load adjustments" };
  }
}

/**
 * Fetch all eligible invoices with canonical balance calculation.
 */
export async function getInvoicesForAdjustmentsAction(): Promise<{
  success: boolean;
  invoices: InvoiceWithCalculationDTO[];
  error?: string;
}> {
  try {
    const supabase = await createSupabaseServerClient();
    await getAccountantOrThrow(supabase);

    // 1. Fetch invoices from public.invoices
    const { data: dbInvoices, error: invError } = await supabase
      .from("invoices")
      .select("*")
      .order("created_at", { ascending: false });

    if (invError) throw invError;

    // 2. Fetch all fee collections (payments) grouped by invoice
    const { data: feeCols } = await supabase
      .from("fee_collections")
      .select("invoice, amount, status");

    const paymentsByInvoice = new Map<string, number>();
    (feeCols || []).forEach((fc: any) => {
      if (fc.invoice && (fc.status === "Received" || fc.status === "Success" || !fc.status)) {
        const invId = fc.invoice.trim();
        const current = paymentsByInvoice.get(invId) || 0;
        paymentsByInvoice.set(invId, current + (Number(fc.amount) || 0));
      }
    });

    // 3. Fetch all approved adjustments grouped by affects_no
    const { data: approvedAdjs } = await supabase
      .from("adjustments")
      .select("affects_no, type, amount, status")
      .eq("affects", "Invoice");

    const approvedCreditsByInvoice = new Map<string, number>();
    const approvedDebitsByInvoice = new Map<string, number>();

    (approvedAdjs || []).forEach((adj: any) => {
      const isApproved = (adj.status || "").toLowerCase() === "approved";
      if (isApproved && adj.affects_no) {
        const invId = adj.affects_no.trim();
        const amt = Number(adj.amount) || 0;
        const isCredit = (adj.type || "").toLowerCase() === "credit";

        if (isCredit) {
          approvedCreditsByInvoice.set(invId, (approvedCreditsByInvoice.get(invId) || 0) + amt);
        } else {
          approvedDebitsByInvoice.set(invId, (approvedDebitsByInvoice.get(invId) || 0) + amt);
        }
      }
    });

    // 4. Map invoices with canonical balance calculation
    const mapped: InvoiceWithCalculationDTO[] = (dbInvoices || []).map((inv: any) => {
      const invId = inv.id.trim();
      const baseAmount = Number(inv.amount) || 0;
      
      // Total payments: max of invoice.paid column or sum of fee_collections
      const feeColPayments = paymentsByInvoice.get(invId) || 0;
      const invPaidCol = Number(inv.paid) || 0;
      const totalPayments = Math.max(invPaidCol, feeColPayments);

      const approvedCredits = approvedCreditsByInvoice.get(invId) || 0;
      const approvedDebits = approvedDebitsByInvoice.get(invId) || 0;
      
      // Previous net adjustments: approved credits reduce balance, debits increase balance
      const previousAdjustments = approvedCredits - approvedDebits;

      // Canonical formula: Base Amount - Payments - Approved Credits + Approved Debits
      const currentBalance = Math.max(0, baseAmount - totalPayments - previousAdjustments);

      const dept = inv.course ? `${inv.course}${inv.batch ? ` - ${inv.batch}` : ""}` : "General";

      return {
        invoiceNo: inv.id,
        studentName: inv.name || "Unknown",
        rollNo: inv.roll || "N/A",
        department: dept,
        amount: baseAmount,
        payments: totalPayments,
        previousAdjustments: previousAdjustments,
        approvedCredits: approvedCredits,
        approvedDebits: approvedDebits,
        currentBalance: currentBalance,
        status: inv.status || "Pending",
        dueDate: inv.due_date || inv.date || ""
      };
    });

    return { success: true, invoices: mapped };
  } catch (err: any) {
    console.error("[getInvoicesForAdjustmentsAction Error]:", err);
    return { success: false, invoices: [], error: err.message || "Failed to load invoices" };
  }
}

/**
 * Save an adjustment (Save as Draft or Submit for Approval).
 * Validates, generates unique adjustment number, and persists to Supabase.
 */
export async function saveAdjustmentAction(input: SaveAdjustmentInput): Promise<{
  success: boolean;
  adjustment?: AdjustmentDTO;
  error?: string;
}> {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getAccountantOrThrow(supabase);
    const tenant = await resolveTenantInstitute(supabase, user);

    // 1. Validate mandatory fields
    if (!input.amount || Number(input.amount) <= 0 || isNaN(Number(input.amount))) {
      return { success: false, error: "Adjustment amount must be a positive number greater than 0." };
    }

    if (!input.reasonCategory || !input.reasonCategory.trim()) {
      return { success: false, error: "Adjustment reason is required." };
    }

    const desc = (input.description || input.reasonDetails || "").trim();
    if (!desc) {
      return { success: false, error: "Description is required." };
    }

    if (!input.date) {
      return { success: false, error: "Adjustment date is required." };
    }

    const typeNormalized: "Credit" | "Debit" =
      input.type === "Debit" ? "Debit" : "Credit";

    const statusNormalized: "Draft" | "Pending" =
      input.status === "Draft" ? "Draft" : "Pending";

    // 2. Validate Invoice relationship if affects === "Invoice"
    if (input.affects === "Invoice") {
      if (!input.affectsNo || !input.affectsNo.trim()) {
        return { success: false, error: "Please select an invoice for this adjustment." };
      }

      const { data: invRecord, error: invCheckErr } = await supabase
        .from("invoices")
        .select("*")
        .eq("id", input.affectsNo.trim())
        .maybeSingle();

      if (invCheckErr) {
        console.warn("[Invoice Validation Warning]:", invCheckErr.message);
      }

      // If invoice found, derive student info if missing
      if (invRecord) {
        if (!input.studentName || input.studentName === "Walk-in Student") {
          input.studentName = invRecord.name || input.studentName;
        }
        if (!input.rollNo || input.rollNo === "GEN2025001") {
          input.rollNo = invRecord.roll || input.rollNo;
        }
        if (!input.department || input.department === "General Administration") {
          input.department = invRecord.course || input.department;
        }
      }
    }

    // 3. Format Time & Date
    const now = new Date();
    const timeString = now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });

    const tagsString = (input.tags || []).join(",");
    const supportingDocsString = (input.supportingDocuments || []).join(",");

    let adjustmentId = input.id;
    let isNew = false;

    if (!adjustmentId) {
      // Concurrency-safe adjustment number from PostgreSQL sequence
      isNew = true;
      const { data: seqNum, error: seqErr } = await supabase.rpc("generate_adjustment_number");
      if (seqErr || !seqNum) {
        // Fallback robust ID generation
        adjustmentId = `ADJ${now.getFullYear().toString().slice(-2)}${Date.now().toString().slice(-5)}`;
      } else {
        adjustmentId = seqNum;
      }
    } else {
      // If editing existing, verify it is in Draft or Pending status
      const { data: existingAdj } = await supabase
        .from("adjustments")
        .select("status, institute_id")
        .eq("id", adjustmentId)
        .maybeSingle();

      if (existingAdj) {
        const s = (existingAdj.status || "").toLowerCase();
        if (s === "approved" || s === "reversed") {
          return {
            success: false,
            error: `Adjustment ${adjustmentId} is ${existingAdj.status} and cannot be modified directly. Use reversal instead.`
          };
        }
      }
    }

    const finalAdjustmentId: string = adjustmentId || `ADJ${Date.now().toString().slice(-7)}`;

    // 4. Build DB Record matching public.adjustments columns
    const dbRecord = {
      id: finalAdjustmentId,
      student_name: input.studentName || "Student",
      roll_no: input.rollNo || "N/A",
      department: input.department || "General",
      date: input.date,
      time: timeString,
      type: typeNormalized,
      reason_category: input.reasonCategory,
      reason_details: desc,
      amount: Number(input.amount),
      affects: input.affects || "Invoice",
      affects_no: input.affects === "Invoice" ? input.affectsNo.trim() : input.affectsNo || "-",
      status: statusNormalized,
      reference_no: input.referenceNo || null,
      tags: tagsString || null,
      notes: input.notes || null,
      institute_id: tenant.id,
      created_by: user.id,
      updated_at: now.toISOString()
    };

    if (isNew) {
      const { error: insertErr } = await supabase
        .from("adjustments")
        .insert([dbRecord]);

      if (insertErr) throw insertErr;
    } else {
      const { error: updateErr } = await supabase
        .from("adjustments")
        .update(dbRecord)
        .eq("id", finalAdjustmentId);

      if (updateErr) throw updateErr;
    }

    // 5. Persist attachment metadata into public.adjustment_attachments (if any provided)
    const attachmentsToSave: AttachmentInputDTO[] = [];

    if (input.attachments && input.attachments.length > 0) {
      attachmentsToSave.push(...input.attachments);
    } else if (input.supportingDocuments && input.supportingDocuments.length > 0) {
      input.supportingDocuments.forEach((docName) => {
        attachmentsToSave.push({
          fileName: docName,
          filePath: `adjustments/${finalAdjustmentId}/${docName}`
        });
      });
    }

    if (attachmentsToSave.length > 0) {
      if (!isNew) {
        await supabase
          .from("adjustment_attachments")
          .delete()
          .eq("adjustment_id", finalAdjustmentId);
      }

      const attRows = attachmentsToSave.map((att) => ({
        adjustment_id: finalAdjustmentId,
        file_name: att.fileName,
        file_path: att.filePath,
        file_type: att.fileType || null,
        file_size: att.fileSize || null,
        uploaded_by: user.id
      }));

      const { error: attInsertErr } = await supabase
        .from("adjustment_attachments")
        .insert(attRows);

      if (attInsertErr) {
        console.warn("[Adjustment Attachment Insert Warning]:", attInsertErr.message);
      }
    }

    // 6. Audit Log Entry
    await logAdjustmentAudit(
      supabase,
      user,
      isNew ? (statusNormalized === "Draft" ? "Saved as Draft" : "Submitted for Approval") : "Updated Adjustment",
      {
        adjustmentId: finalAdjustmentId,
        type: typeNormalized,
        amount: input.amount,
        status: statusNormalized,
        invoiceNo: input.affectsNo,
        studentName: input.studentName,
        attachmentsCount: attachmentsToSave.length,
        tenantId: tenant.id
      }
    );

    // 7. Return mapped DTO
    const resultDTO: AdjustmentDTO = {
      id: finalAdjustmentId,
      studentName: dbRecord.student_name,
      rollNo: dbRecord.roll_no,
      department: dbRecord.department,
      date: dbRecord.date,
      time: dbRecord.time,
      type: typeNormalized,
      reasonCategory: dbRecord.reason_category,
      reasonDetails: dbRecord.reason_details,
      amount: dbRecord.amount,
      affects: dbRecord.affects as any,
      affectsNo: dbRecord.affects_no,
      status: statusNormalized,
      referenceNo: dbRecord.reference_no || undefined,
      tags: input.tags || [],
      notes: dbRecord.notes || undefined,
      supportingDocuments: attachmentsToSave.map((a) => a.fileName),
      attachments: attachmentsToSave.map((a) => ({
        id: a.fileName,
        fileName: a.fileName,
        filePath: a.filePath,
        fileType: a.fileType || null,
        fileSize: a.fileSize || null
      })),
      instituteId: tenant.id,
      createdBy: user.id,
      createdAt: now.toISOString()
    };

    return { success: true, adjustment: resultDTO };
  } catch (err: any) {
    console.error("[saveAdjustmentAction Error]:", err);
    return { success: false, error: err.message || "Failed to save adjustment." };
  }
}


/**
 * Transition status of an adjustment (Approve, Reject, Reverse).
 */
export async function updateAdjustmentStatusAction(
  id: string,
  newStatus: "Approved" | "Pending" | "Rejected" | "Reversed",
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getAccountantOrThrow(supabase);
    const tenant = await resolveTenantInstitute(supabase, user);

    const { data: existing, error: fetchErr } = await supabase
      .from("adjustments")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr || !existing) {
      return { success: false, error: `Adjustment ${id} not found.` };
    }

    const currentStatus = (existing.status || "").toLowerCase();
    const targetStatus = newStatus.toLowerCase();

    // Validate workflow transitions
    if (targetStatus === "approved" || targetStatus === "rejected") {
      if (currentStatus !== "pending" && currentStatus !== "draft") {
        return {
          success: false,
          error: `Cannot ${newStatus} an adjustment that is currently ${existing.status}.`
        };
      }
    } else if (targetStatus === "reversed") {
      if (currentStatus !== "approved") {
        return {
          success: false,
          error: `Only Approved adjustments can be reversed. Current status: ${existing.status}.`
        };
      }
    }

    const now = new Date();
    const updatePayload: Record<string, any> = {
      status: newStatus,
      updated_at: now.toISOString()
    };

    if (newStatus === "Approved") {
      updatePayload.approved_by = user.id;
      updatePayload.approved_at = now.toISOString();
    }

    if (reason && reason.trim()) {
      updatePayload.notes = existing.notes
        ? `${existing.notes}\n[${newStatus} Note]: ${reason.trim()}`
        : `[${newStatus} Note]: ${reason.trim()}`;
    }

    const { error: updateErr } = await supabase
      .from("adjustments")
      .update(updatePayload)
      .eq("id", id);

    if (updateErr) throw updateErr;

    // Audit log
    await logAdjustmentAudit(
      supabase,
      user,
      `${newStatus} Adjustment`,
      {
        adjustmentId: id,
        previousStatus: existing.status,
        newStatus: newStatus,
        reason: reason || null,
        amount: existing.amount,
        type: existing.type,
        affectsNo: existing.affects_no,
        tenantId: tenant.id
      }
    );

    return { success: true };
  } catch (err: any) {
    console.error("[updateAdjustmentStatusAction Error]:", err);
    return { success: false, error: err.message || `Failed to update status to ${newStatus}.` };
  }
}

/**
 * Delete a draft adjustment.
 */
export async function deleteAdjustmentAction(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getAccountantOrThrow(supabase);

    const { data: existing, error: fetchErr } = await supabase
      .from("adjustments")
      .select("id, status, amount, type, affects_no")
      .eq("id", id)
      .maybeSingle();

    if (fetchErr || !existing) {
      return { success: false, error: `Adjustment ${id} not found.` };
    }

    const s = (existing.status || "").toLowerCase();
    if (s !== "draft") {
      return {
        success: false,
        error: `Only Draft adjustments can be deleted. Current status: ${existing.status}.`
      };
    }

    const { error: delErr } = await supabase
      .from("adjustments")
      .delete()
      .eq("id", id);

    if (delErr) throw delErr;

    await logAdjustmentAudit(supabase, user, "Deleted Draft Adjustment", {
      adjustmentId: id,
      amount: existing.amount,
      type: existing.type,
      affectsNo: existing.affects_no
    });

    return { success: true };
  } catch (err: any) {
    console.error("[deleteAdjustmentAction Error]:", err);
    return { success: false, error: err.message || "Failed to delete adjustment." };
  }
}

/**
 * Server action to validate and upload supporting document to Supabase Storage bucket.
 */
export async function uploadAdjustmentAttachmentAction(formData: FormData): Promise<{
  success: boolean;
  fileName?: string;
  filePath?: string;
  fileType?: string;
  fileSize?: number;
  publicUrl?: string;
  error?: string;
}> {
  try {
    const supabase = await createSupabaseServerClient();
    await getAccountantOrThrow(supabase);

    const file = formData.get("file") as File | null;
    if (!file) {
      return { success: false, error: "No file provided in form data." };
    }

    // 1. File Size Validation (Max 10MB)
    const MAX_SIZE = 10 * 1024 * 1024; // 10MB
    if (file.size > MAX_SIZE) {
      return { success: false, error: `File size exceeds the 10MB limit (${(file.size / (1024 * 1024)).toFixed(1)}MB).` };
    }

    // 2. MIME Type Validation (JPG, PNG, PDF)
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "application/pdf"];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      return { success: false, error: "Invalid file format. Only JPG, PNG, and PDF files are allowed." };
    }

    // 3. Upload to financial-documents bucket
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storagePath = `adjustments/${Date.now()}_${sanitizedName}`;
    const fileBuffer = Buffer.from(await file.arrayBuffer());

    const { data: uploadData, error: uploadErr } = await supabase.storage
      .from("financial-documents")
      .upload(storagePath, fileBuffer, {
        contentType: file.type,
        upsert: true
      });

    if (uploadErr) {
      console.error("[Storage Upload Error]:", uploadErr.message);
      return { success: false, error: `Storage upload failed: ${uploadErr.message}` };
    }

    const { data: publicUrlData } = supabase.storage
      .from("financial-documents")
      .getPublicUrl(storagePath);

    return {
      success: true,
      fileName: file.name,
      filePath: storagePath,
      fileType: file.type,
      fileSize: file.size,
      publicUrl: publicUrlData?.publicUrl || storagePath
    };
  } catch (err: any) {
    console.error("[uploadAdjustmentAttachmentAction Error]:", err);
    return { success: false, error: err.message || "Failed to upload file." };
  }
}
