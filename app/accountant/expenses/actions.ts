"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service-role";
import { getAccountantOrThrow } from "@/lib/auth/accountantAuth";
import type { DBUser } from "@/lib/types/database.types";
import type { SupabaseClient } from "@supabase/supabase-js";

export interface ExpenseDTO {
  id: string;
  expense: string;
  vendor: string;
  category: string;
  date: string;
  amount: number;
  status: "Approved" | "Pending" | "Rejected";
  payment_mode?: string;
  payment_account?: string;
  ref_invoice_no?: string;
  bill_invoice_date?: string;
  due_date?: string | null;
  department?: string;
  cost_center?: string;
  project?: string;
  tags?: string;
  notes?: string;
  institute_id?: number | string | null;
}

export interface SaveExpenseInput {
  id?: string;
  expenseName: string;
  vendor: string;
  category: string;
  date: string;
  amount: number;
  status?: "Approved" | "Pending" | "Rejected";
  paymentMode: string;
  paymentAccount: string;
  referenceNo?: string;
  billDate?: string;
  dueDate?: string;
  department?: string;
  costCenter?: string;
  project?: string;
  tags?: string;
  notes?: string;
}

/**
 * Resolves the tenant institute for the authenticated accountant user.
 */
async function resolveTenantInstitute(
  supabase: SupabaseClient,
  profile: DBUser
): Promise<{ id: number; name: string }> {
  try {
    const { data: institutes, error: instError } = await supabase
      .from("institutes")
      .select("*");

    if (instError || !institutes || institutes.length === 0) {
      return { id: 1, name: "Main Institute" };
    }

    let matchedInst = null;

    // Rule 1 (Primary): Match by user.institute_id
    if ((profile as any).institute_id) {
      matchedInst = institutes.find((inst: any) => Number(inst.id) === Number((profile as any).institute_id));
    }

    // Rule 2: Match by exact email
    if (!matchedInst && profile.email) {
      matchedInst = institutes.find(
        (inst: any) => inst.email && inst.email.toLowerCase() === profile.email.toLowerCase()
      );
    }

    // Rule 3: Match by contact person name
    if (!matchedInst && profile.name) {
      matchedInst = institutes.find(
        (inst: any) => inst.contact_person && inst.contact_person.toLowerCase() === profile.name.toLowerCase()
      );
    }

    if (matchedInst) {
      return { id: Number(matchedInst.id), name: matchedInst.institute_name || matchedInst.name || "Main Institute" };
    }

    return { id: Number(institutes[0].id), name: institutes[0].institute_name || institutes[0].name || "Main Institute" };
  } catch (e) {
    return { id: 1, name: "Main Institute" };
  }
}

/**
 * Server Action: Fetch expenses for authenticated accountant.
 */
export async function getExpensesAction(): Promise<{ success: boolean; data?: ExpenseDTO[]; error?: string }> {
  try {
    const authSupabase = await createSupabaseServerClient();
    const user = await getAccountantOrThrow(authSupabase);

    const adminSupabase = createSupabaseServiceRoleClient();
    const tenant = await resolveTenantInstitute(adminSupabase, user);

    const { data, error } = await adminSupabase
      .from("expenses")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      throw error;
    }

    const mapped: ExpenseDTO[] = (data || []).map((row: any) => ({
      id: row.id,
      expense: row.expense_name || "Expense Payment",
      vendor: row.vendor || "Vendor",
      category: row.category || "General",
      date: row.date || new Date(row.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      amount: Number(row.amount) || 0,
      status: (row.status as "Approved" | "Pending" | "Rejected") || "Pending",
      payment_mode: row.payment_mode,
      payment_account: row.payment_account,
      ref_invoice_no: row.ref_invoice_no,
      bill_invoice_date: row.bill_invoice_date,
      due_date: row.due_date,
      department: row.department,
      cost_center: row.cost_center,
      project: row.project,
      tags: row.tags,
      notes: row.notes,
      institute_id: row.institute_id
    }));

    return { success: true, data: mapped };
  } catch (err: any) {
    console.error("[getExpensesAction Error]:", err);
    return { success: false, error: err.message || "Failed to load expenses." };
  }
}

/**
 * Server Action: Create or Update an expense record.
 */
export async function saveExpenseAction(input: SaveExpenseInput): Promise<{ success: boolean; expense?: ExpenseDTO; error?: string }> {
  try {
    const authSupabase = await createSupabaseServerClient();
    const user = await getAccountantOrThrow(authSupabase);

    const adminSupabase = createSupabaseServiceRoleClient();
    const tenant = await resolveTenantInstitute(adminSupabase, user);

    // Validations
    if (!input.category || !input.category.trim()) {
      return { success: false, error: "Category is required." };
    }
    if (!input.vendor || !input.vendor.trim()) {
      return { success: false, error: "Vendor is required." };
    }
    if (typeof input.amount !== "number" || input.amount <= 0) {
      return { success: false, error: "Expense amount must be greater than zero." };
    }
    if (!input.paymentMode || !input.paymentMode.trim()) {
      return { success: false, error: "Payment mode is required." };
    }

    let expenseId = input.id?.trim();
    if (!expenseId) {
      // Generate unique sequential ID
      const { count } = await adminSupabase.from("expenses").select("id", { count: "exact", head: true });
      const nextNum = (count || 0) + 505;
      expenseId = `EXP2500${nextNum}`;
    }

    const dateObj = input.date ? new Date(input.date) : new Date();
    const formattedDate = isNaN(dateObj.getTime())
      ? input.date
      : dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

    const dbRecord = {
      id: expenseId,
      expense_name: input.expenseName || `${input.category} Payment`,
      vendor: input.vendor.trim(),
      category: input.category.trim(),
      date: formattedDate,
      amount: input.amount,
      status: input.status || "Pending",
      payment_mode: input.paymentMode,
      payment_account: input.paymentAccount || "HDFC Bank - 50200012345678",
      ref_invoice_no: input.referenceNo?.trim() || null,
      bill_invoice_date: input.billDate || null,
      due_date: input.dueDate || null,
      department: input.department || "Administration",
      cost_center: input.costCenter || "Head Office",
      project: input.project || "",
      tags: input.tags || "",
      notes: input.notes || "",
      institute_id: tenant.id
    };

    const { data, error } = await adminSupabase
      .from("expenses")
      .upsert(dbRecord, { onConflict: "id" })
      .select()
      .single();

    if (error) {
      console.error("[saveExpenseAction DB Error]:", error);
      throw error;
    }

    const savedDTO: ExpenseDTO = {
      id: data.id,
      expense: data.expense_name,
      vendor: data.vendor,
      category: data.category,
      date: data.date,
      amount: Number(data.amount),
      status: data.status,
      payment_mode: data.payment_mode,
      payment_account: data.payment_account,
      ref_invoice_no: data.ref_invoice_no,
      bill_invoice_date: data.bill_invoice_date,
      due_date: data.due_date,
      department: data.department,
      cost_center: data.cost_center,
      project: data.project,
      tags: data.tags,
      notes: data.notes,
      institute_id: data.institute_id
    };

    return { success: true, expense: savedDTO };
  } catch (err: any) {
    console.error("[saveExpenseAction Error]:", err);
    return { success: false, error: err.message || "Failed to save expense." };
  }
}

/**
 * Server Action: Delete an expense record.
 */
export async function deleteExpenseAction(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const authSupabase = await createSupabaseServerClient();
    await getAccountantOrThrow(authSupabase);

    const adminSupabase = createSupabaseServiceRoleClient();
    const { error } = await adminSupabase
      .from("expenses")
      .delete()
      .eq("id", id);

    if (error) {
      throw error;
    }

    return { success: true };
  } catch (err: any) {
    console.error("[deleteExpenseAction Error]:", err);
    return { success: false, error: err.message || "Failed to delete expense." };
  }
}
