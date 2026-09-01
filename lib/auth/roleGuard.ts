export function getRoleDashboard(role: string): string {
  const norm = (role || "").toLowerCase().replace(/[\s_\-]/g, "");
  if (norm.includes("institutionowner") || norm.includes("instituteowner") || norm.includes("owner")) return "/institution-owner/dashboard";
  if (norm.includes("institutionadmin") || norm.includes("instituteadmin")) return "/institution-admin/dashboard";
  if (norm.includes("admissionmanager")) return "/admission-manager/dashboard";
  if (norm.includes("trainer")) return "/trainer/dashboard";
  if (norm.includes("branchmanager")) return "/branch-manager/dashboard";
  if (norm.includes("accountant") || norm.includes("finance")) return "/accountant/dashboard";
  if (norm.includes("telecaller")) return "/telecaller/dashboard";
  if (norm.includes("student") || norm.includes("academystudent") || norm.includes("collegestudent")) return "/student/dashboard";
  if (norm.includes("superadmin")) return "/super-admin/dashboard";
  return "/";
}

export function isRoleAllowedForPath(role: string, pathname: string): boolean {
  const cleanPath = (pathname || "").toLowerCase();
  const normRole = (role || "").toLowerCase().replace(/[\s_\-]/g, "");

  // Super Admin can access everything
  if (normRole.includes("superadmin")) return true;

  if (cleanPath.startsWith("/institution-owner")) {
    return normRole.includes("institutionowner") || normRole.includes("instituteowner") || normRole.includes("owner");
  }
  if (cleanPath.startsWith("/institution-admin")) {
    return normRole.includes("institutionadmin") || normRole.includes("instituteadmin") || normRole.includes("institutionowner") || normRole.includes("instituteowner") || normRole.includes("owner");
  }
  if (cleanPath.startsWith("/trainer")) {
    return normRole.includes("trainer") || normRole.includes("branchmanager") || normRole.includes("institutionadmin") || normRole.includes("instituteadmin");
  }
  if (cleanPath.startsWith("/admission-manager")) {
    return normRole.includes("admissionmanager") || normRole.includes("branchmanager") || normRole.includes("institutionadmin") || normRole.includes("instituteadmin");
  }
  if (cleanPath.startsWith("/branch-manager")) {
    const removedBranchManagerPaths = [
      "/branch-manager/leads",
      "/branch-manager/follow-ups",
      "/branch-manager/counsellors",
      "/branch-manager/documents",
      "/branch-manager/branch-reports",
      "/branch-manager/counsellor-reports",
      "/branch-manager/lead-reports",
      "/branch-manager/branch-settings",
      "/branch-manager/users",
      "/branch-manager/users-permissions",
      "/branch-manager/admission-settings"
    ];
    if (normRole.includes("branchmanager") && !normRole.includes("superadmin") && !normRole.includes("institutionadmin") && !normRole.includes("instituteadmin")) {
      if (removedBranchManagerPaths.some(p => cleanPath.startsWith(p))) {
        return false;
      }
    }
    return normRole.includes("branchmanager") || normRole.includes("institutionadmin") || normRole.includes("instituteadmin");
  }
  if (cleanPath.startsWith("/accountant")) {
    return normRole.includes("accountant") || normRole.includes("finance") || normRole.includes("branchmanager") || normRole.includes("institutionadmin") || normRole.includes("instituteadmin");
  }
  if (cleanPath.startsWith("/telecaller")) {
    return normRole.includes("telecaller") || normRole.includes("branchmanager") || normRole.includes("admissionmanager") || normRole.includes("institutionadmin") || normRole.includes("instituteadmin");
  }
  if (cleanPath.startsWith("/student")) {
    return normRole.includes("student") || normRole.includes("branchmanager") || normRole.includes("admissionmanager") || normRole.includes("trainer") || normRole.includes("institutionadmin") || normRole.includes("instituteadmin");
  }

  return true;
}

