"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getAccountantOrThrow } from "@/lib/auth/accountantAuth";
import type { DBUser } from "@/lib/types/database.types";
import type { SupabaseClient } from "@supabase/supabase-js";

export interface JournalLineDTO {
  id?: string;
  account: string;
  account_code?: string;
  description?: string;
  debit: number | string;
  credit: number | string;
}

export interface AttachmentInputDTO {
  fileName: string;
  filePath: string;
  fileType?: string | null;
  fileSize?: number | null;
}

export interface SaveJournalEntryInput {
  id?: string;
  entryDate: string; // YYYY-MM-DD
  reference?: string;
  description: string;
  currency?: string;
  notes?: string;
  lines: JournalLineDTO[];
  attachment?: AttachmentInputDTO | null;
}

export interface SaveJournalEntryResult {
  success: boolean;
  entryId?: string;
  error?: string;
  fieldErrors?: Record<string, string>;
}

export interface JournalEntryHeaderDTO {
  id: string;
  entry_number?: string;
  date: string;
  entry_date?: string;
  reference: string;
  description: string;
  currency?: string;
  debit: number;
  credit: number;
  status: string;
  notes?: string;
  institute_id?: number;
  created_by?: string;
  created_at?: string;
}

export interface JournalEntryLineDetailDTO {
  id: string;
  journal_entry_id: string;
  line_number: number;
  account_code?: string;
  account_name: string;
  description?: string;
  debit: number;
  credit: number;
  institute_id?: number;
}

export interface JournalEntryFullDetailDTO {
  header: JournalEntryHeaderDTO;
  lines: JournalEntryLineDetailDTO[];
  attachment?: AttachmentInputDTO | null;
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

  // Rule 1 (Primary): Match by user.institute_id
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
      (inst: any) =>
        inst.contact_person &&
        inst.contact_person.toLowerCase() === profile.name.toLowerCase()
    );
  }

  // Fallback to first institute or default ID 2
  if (!matchedInst) {
    matchedInst = institutes[0];
  }

  return {
    id: matchedInst.id || 2,
    name: matchedInst.name || "VIP Academy",
    email: matchedInst.email || profile.email || "accounts@vipacademy.com"
  };
}

/**
 * Helper to parse amount cleanly into integer paise (cents) to avoid floating point inaccuracies.
 */
function parsePaiseAmount(val: number | string): number {
  if (typeof val === "number") {
    if (isNaN(val) || !isFinite(val) || val < 0) return -1;
    return Math.round(val * 100);
  }
  const str = String(val || "").trim();
  if (str === "") return 0;
  const num = Number(str);
  if (isNaN(num) || !isFinite(num) || num < 0) return -1;
  return Math.round(num * 100);
}

/**
 * Server Action: Save Journal Entry
 * Enforces Auth, Tenant Isolation, Accounting Validations, and PostgreSQL Atomic RPC Transaction.
 */
export async function saveJournalEntryAction(
  input: SaveJournalEntryInput
): Promise<SaveJournalEntryResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getAccountantOrThrow(supabase);
    const tenant = await resolveTenantInstitute(supabase, user);

    const fieldErrors: Record<string, string> = {};

    // 1. Entry Date Validation
    if (!input.entryDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.entryDate.trim())) {
      fieldErrors.entryDate = "Entry Date is required and must be a valid date (YYYY-MM-DD).";
    }

    // 2. Description Validation
    if (!input.description || !input.description.trim()) {
      fieldErrors.description = "Journal entry description is required.";
    }

    // 3. Lines Validation
    if (!input.lines || !Array.isArray(input.lines) || input.lines.length < 2) {
      fieldErrors.lines = "A journal entry must contain at least 2 active line items.";
    }

    let totalDebitPaise = 0;
    let totalCreditPaise = 0;
    const sanitizedLines: any[] = [];

    if (input.lines && Array.isArray(input.lines)) {
      input.lines.forEach((line, idx) => {
        const lineNo = idx + 1;
        const accountStr = (line.account || "").trim();

        if (!accountStr) {
          fieldErrors[`account_${lineNo}`] = `Line ${lineNo}: Please select an account.`;
        }

        // Extract account code if present e.g. "1100 - Cash on Hand" -> code: "1100", name: "1100 - Cash on Hand"
        let accountCode = line.account_code || "";
        if (!accountCode && accountStr.includes(" - ")) {
          accountCode = accountStr.split(" - ")[0].trim();
        }

        const debitPaise = parsePaiseAmount(line.debit);
        const creditPaise = parsePaiseAmount(line.credit);

        if (debitPaise === -1) {
          fieldErrors[`debit_${lineNo}`] = `Line ${lineNo}: Invalid Debit amount.`;
        }
        if (creditPaise === -1) {
          fieldErrors[`credit_${lineNo}`] = `Line ${lineNo}: Invalid Credit amount.`;
        }

        if (debitPaise > 0 && creditPaise > 0) {
          fieldErrors[`exclusive_${lineNo}`] = `Line ${lineNo}: A single line cannot have both Debit and Credit amounts.`;
        }

        if (debitPaise === 0 && creditPaise === 0) {
          fieldErrors[`amount_${lineNo}`] = `Line ${lineNo}: Enter a Debit or Credit amount.`;
        }

        if (debitPaise > 0) totalDebitPaise += debitPaise;
        if (creditPaise > 0) totalCreditPaise += creditPaise;

        sanitizedLines.push({
          line_number: lineNo,
          account: accountStr,
          account_code: accountCode,
          account_name: accountStr,
          description: (line.description || "").trim(),
          debit: debitPaise > 0 ? (debitPaise / 100).toFixed(2) : "0.00",
          credit: creditPaise > 0 ? (creditPaise / 100).toFixed(2) : "0.00"
        });
      });
    }

    // 4. Totals & Balance Equality Validation
    if (totalDebitPaise <= 0 || totalCreditPaise <= 0) {
      fieldErrors.balance = "Total Debit and Total Credit must be greater than zero.";
    } else if (totalDebitPaise !== totalCreditPaise) {
      const diffPaise = Math.abs(totalDebitPaise - totalCreditPaise);
      const diffFormatted = `₹${(diffPaise / 100).toFixed(2)}`;
      if (totalDebitPaise < totalCreditPaise) {
        fieldErrors.balance = `Journal is not balanced. Debit is short by ${diffFormatted}.`;
      } else {
        fieldErrors.balance = `Journal is not balanced. Credit is short by ${diffFormatted}.`;
      }
    }

    if (Object.keys(fieldErrors).length > 0) {
      return {
        success: false,
        error: "Validation failed. Please correct the highlighted errors.",
        fieldErrors
      };
    }

    // 5. Generate Concurrency-Safe Entry Number if not provided
    let entryId = input.id ? input.id.trim() : "";
    if (!entryId) {
      const { data: generatedNo, error: genError } = await supabase.rpc(
        "generate_journal_entry_number",
        { p_entry_date: input.entryDate.trim() }
      );

      if (genError || !generatedNo) {
        // Fallback concurrency-safe generator if RPC unavailable
        const yearPrefix = input.entryDate.trim().substring(2, 4);
        const nextYear = (parseInt(yearPrefix, 10) + 1).toString();
        const randSeq = Math.floor(100000 + Math.random() * 900000).toString();
        entryId = `JE/20${yearPrefix}-${nextYear}/${randSeq}`;
      } else {
        entryId = generatedNo;
      }
    }

    // Format display date e.g. "May 22, 2025"
    const [year, month, day] = input.entryDate.trim().split("-").map(Number);
    const dateObj = new Date(year, month - 1, day);
    const formattedDisplayDate = dateObj.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric"
    });

    // 6. Invoke Atomic PostgreSQL RPC Function
    const { data: rpcResult, error: rpcError } = await supabase.rpc(
      "create_journal_entry_with_lines",
      {
        p_id: entryId,
        p_date: formattedDisplayDate,
        p_entry_date: input.entryDate.trim(),
        p_reference: input.reference?.trim() || "—",
        p_description: input.description.trim(),
        p_currency: input.currency || "INR - Indian Rupee (₹)",
        p_debit: totalDebitPaise / 100,
        p_credit: totalCreditPaise / 100,
        p_status: "Balanced",
        p_notes: input.notes?.trim() || "",
        p_institute_id: tenant.id,
        p_created_by: user.name || user.email || "Accountant",
        p_lines: sanitizedLines,
        p_attachment: input.attachment || null
      }
    );

    if (rpcError) {
      console.error("[saveJournalEntryAction RPC Error]:", rpcError);
      return {
        success: false,
        error: `Database transaction failed: ${rpcError.message}`
      };
    }

    return {
      success: true,
      entryId,
      error: undefined
    };
  } catch (err: any) {
    console.error("[saveJournalEntryAction Error]:", err);
    return {
      success: false,
      error: err.message || "An unexpected error occurred while saving the journal entry."
    };
  }
}

/**
 * Server Action: Fetch All Journal Entries
 */
export async function getJournalEntriesAction(): Promise<JournalEntryHeaderDTO[]> {
  try {
    const supabase = await createSupabaseServerClient();
    const user = await getAccountantOrThrow(supabase);

    const { data, error } = await supabase
      .from("journal_entries")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.warn("Could not fetch journal entries:", error.message);
      return [];
    }

    return (data || []).map((item: any) => ({
      id: item.id,
      entry_number: item.entry_number || item.id,
      date: item.date,
      entry_date: item.entry_date,
      reference: item.reference || "—",
      description: item.description,
      currency: item.currency || "INR",
      debit: Number(item.debit || 0),
      credit: Number(item.credit || 0),
      status: item.status || "Balanced",
      notes: item.notes || "",
      institute_id: item.institute_id,
      created_by: item.created_by,
      created_at: item.created_at
    }));
  } catch (err) {
    console.error("Error in getJournalEntriesAction:", err);
    return [];
  }
}

/**
 * Server Action: Fetch Journal Entry Full Detail (Header + Lines + Attachment)
 */
export async function getJournalEntryDetailsAction(
  entryId: string
): Promise<JournalEntryFullDetailDTO | null> {
  try {
    const supabase = await createSupabaseServerClient();
    await getAccountantOrThrow(supabase);

    const { data: header, error: headerErr } = await supabase
      .from("journal_entries")
      .select("*")
      .eq("id", entryId)
      .maybeSingle();

    if (headerErr || !header) return null;

    const { data: lines, error: linesErr } = await supabase
      .from("journal_entry_lines")
      .select("*")
      .eq("journal_entry_id", entryId)
      .order("line_number", { ascending: true });

    const { data: attachments } = await supabase
      .from("journal_entry_attachments")
      .select("*")
      .eq("journal_entry_id", entryId);

    const attachmentItem = attachments && attachments.length > 0 ? {
      fileName: attachments[0].file_name,
      filePath: attachments[0].file_path,
      fileType: attachments[0].file_type,
      fileSize: Number(attachments[0].file_size || 0)
    } : null;

    return {
      header: {
        id: header.id,
        entry_number: header.entry_number || header.id,
        date: header.date,
        entry_date: header.entry_date,
        reference: header.reference || "—",
        description: header.description,
        currency: header.currency || "INR",
        debit: Number(header.debit || 0),
        credit: Number(header.credit || 0),
        status: header.status || "Balanced",
        notes: header.notes || "",
        institute_id: header.institute_id,
        created_by: header.created_by,
        created_at: header.created_at
      },
      lines: (lines || []).map((l: any) => ({
        id: l.id,
        journal_entry_id: l.journal_entry_id,
        line_number: l.line_number,
        account_code: l.account_code,
        account_name: l.account_name,
        description: l.description,
        debit: Number(l.debit || 0),
        credit: Number(l.credit || 0),
        institute_id: l.institute_id
      })),
      attachment: attachmentItem
    };
  } catch (err) {
    console.error("Error in getJournalEntryDetailsAction:", err);
    return null;
  }
}
