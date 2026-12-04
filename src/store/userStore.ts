// userStore.ts
import { create } from "zustand";

type UserState = {
    username: string;
    setUsername: (name: string) => void;
    clearUsername: () => void;
};

export const useUserStore = create<UserState>((set) => ({
    username: "",
    setUsername: (name) => set({ username: name }),
    clearUsername: () => set({ username: "" }),
}));
