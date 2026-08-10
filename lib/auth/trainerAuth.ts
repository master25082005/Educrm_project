import type { SupabaseClient } from "@supabase/supabase-js";
import { getCurrentUser } from "./serverAuth";
import type { DBUser } from "../types/database.types";

export function isTrainer(user: DBUser): boolean {
  const normRole = (user.role || "").toLowerCase().replace(/[\s_\-]/g, "");
  return normRole.includes("trainer") || normRole.includes("instructor");
}

export async function getTrainerOrThrow(supabase: SupabaseClient): Promise<DBUser> {
  const user = await getCurrentUser(supabase);
  if (!user) {
    throw new Error("Unauthorized: User session not found.");
  }

  if (user.status !== "Active") {
    throw new Error(`Unauthorized: Account status is "${user.status}". Only Active accounts may access the Trainer portal.`);
  }

  if (!isTrainer(user)) {
    throw new Error(`Unauthorized: User role "${user.role}" does not have trainer clearance.`);
  }

  return user;
}
