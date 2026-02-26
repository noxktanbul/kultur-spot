import { create } from "zustand";

interface UserState {
    pseudo: string | null;
    isAuthenticated: boolean;
    isAdmin: boolean;
    setPseudo: (pseudo: string) => void;
    setAuthenticated: (value: boolean) => void;
    setAdmin: (value: boolean) => void;
    logout: () => void;
}

export const useUserStore = create<UserState>((set) => ({
    pseudo: typeof window !== "undefined" ? localStorage.getItem("pseudo") : null,
    isAuthenticated:
        typeof window !== "undefined"
            ? localStorage.getItem("isAuthenticated") === "true"
            : false,
    isAdmin:
        typeof window !== "undefined"
            ? localStorage.getItem("isAdmin") === "true"
            : false,

    setPseudo: (pseudo: string) => {
        localStorage.setItem("pseudo", pseudo);
        set({ pseudo });
    },

    setAuthenticated: (value: boolean) => {
        localStorage.setItem("isAuthenticated", String(value));
        set({ isAuthenticated: value });
    },

    setAdmin: (value: boolean) => {
        localStorage.setItem("isAdmin", String(value));
        set({ isAdmin: value });
    },

    logout: () => {
        localStorage.removeItem("pseudo");
        localStorage.removeItem("isAuthenticated");
        localStorage.removeItem("isAdmin");
        set({ pseudo: null, isAuthenticated: false, isAdmin: false });
    },
}));
