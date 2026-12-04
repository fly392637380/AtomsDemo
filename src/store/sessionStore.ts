import { create } from "zustand";

// 仅保存在当前会话内，不做持久化，避免 API Key 落盘
type SessionState = {
    apiKey: string;
    setApiKey: (key: string) => void;
};

export const useSessionStore = create<SessionState>((set) => ({
    apiKey: "",
    setApiKey: (apiKey) => set({ apiKey }),
}));
