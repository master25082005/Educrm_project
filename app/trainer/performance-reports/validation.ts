export function validateTrainerUserId(userId: string | null | undefined): boolean {
  return typeof userId === "string" && userId.trim().length > 0;
}
