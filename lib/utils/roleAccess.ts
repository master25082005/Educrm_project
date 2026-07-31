/**
 * Role-Based Access Control configuration for messaging.
 * Enforces who can message whom within the ERP system.
 */
export const ALLOWED_TARGET_ROLES: Record<string, string[]> = {
  // Students can message faculty, trainers, admission managers, admins, and support staff
  student: [
    "faculty",
    "trainer",
    "admission manager",
    "counsellor (lead)",
    "counsellor",
    "admin",
    "super_admin",
    "institution_admin",
    "support",
    "staff"
  ],
  college_student: [
    "faculty",
    "trainer",
    "admission manager",
    "counsellor (lead)",
    "counsellor",
    "admin",
    "super_admin",
    "institution_admin",
    "support",
    "staff"
  ],
  academy_student: [
    "faculty",
    "trainer",
    "admission manager",
    "counsellor (lead)",
    "counsellor",
    "admin",
    "super_admin",
    "institution_admin",
    "support",
    "staff"
  ],

  // Faculty can message students, other faculty, and admins
  faculty: [
    "student",
    "college_student",
    "academy_student",
    "faculty",
    "trainer",
    "admin",
    "super_admin",
    "institution_admin"
  ],
  trainer: [
    "student",
    "college_student",
    "academy_student",
    "faculty",
    "trainer",
    "admin",
    "super_admin",
    "institution_admin"
  ],

  // Admission Managers/Counsellors can message students, faculty, and admins
  "admission manager": [
    "student",
    "college_student",
    "academy_student",
    "faculty",
    "trainer",
    "admin",
    "super_admin",
    "institution_admin"
  ],
  counsellor: [
    "student",
    "college_student",
    "academy_student",
    "faculty",
    "trainer",
    "admin",
    "super_admin",
    "institution_admin"
  ],
  "counsellor (lead)": [
    "student",
    "college_student",
    "academy_student",
    "faculty",
    "trainer",
    "admin",
    "super_admin",
    "institution_admin"
  ]
};

/**
 * Checks if a sender is allowed to message a receiver based on their roles.
 */
export function canMessageUser(senderRole: string, receiverRole: string): boolean {
  const senderKey = senderRole.toLowerCase().trim();
  const receiverVal = receiverRole.toLowerCase().trim();

  // Admins, Super Admins and Institution Owners can message everyone
  if (
    senderKey.includes("admin") ||
    senderKey.includes("owner") ||
    senderKey.includes("super")
  ) {
    return true;
  }

  const allowedRoles = ALLOWED_TARGET_ROLES[senderKey];
  if (!allowedRoles) {
    // Default fallback: allow messaging support and admins
    return (
      receiverVal.includes("admin") ||
      receiverVal.includes("support") ||
      receiverVal.includes("manager")
    );
  }

  return allowedRoles.some((role) => receiverVal.includes(role) || role.includes(receiverVal));
}

/**
 * Checks if a receiver is allowed for the sender to initiate a conversation.
 */
export function filterAllowedContacts(senderRole: string, contacts: any[]): any[] {
  return contacts.filter((contact) => canMessageUser(senderRole, contact.role || ""));
}
