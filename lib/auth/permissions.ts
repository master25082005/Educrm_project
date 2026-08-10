import type { DBUser } from "../types/database.types";
import { isTrainer } from "./trainerAuth";

export function canManageStudents(user: DBUser): boolean {
  // Trainers, branch managers, and admins can manage students
  const normRole = (user.role || "").toLowerCase().replace(/[\s_\-]/g, "");
  return isTrainer(user) || 
         normRole.includes("branchmanager") || 
         normRole.includes("admin") || 
         normRole.includes("owner");
}

export function canManageAssignments(user: DBUser): boolean {
  return isTrainer(user);
}

export function canManageMaterials(user: DBUser): boolean {
  return isTrainer(user);
}

export function canManageAnnouncements(user: DBUser): boolean {
  const normRole = (user.role || "").toLowerCase().replace(/[\s_\-]/g, "");
  return isTrainer(user) || 
         normRole.includes("admin") || 
         normRole.includes("owner");
}

export function canMarkAttendance(user: DBUser): boolean {
  return isTrainer(user);
}
