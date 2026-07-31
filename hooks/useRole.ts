import { useUser } from "./useUser";
export function useRole() { const user = useUser(); return user?.user_metadata?.role ?? null; }
