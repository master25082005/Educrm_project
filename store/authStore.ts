import { create } from "zustand";
interface AuthStore { user: any; setUser: (u: any) => void; }
export const useAuthStore = create<AuthStore>((set) => ({ user: null, setUser: (user) => set({ user }) }));
