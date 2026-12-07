import { create } from "zustand";
import { persist } from "zustand/middleware";

// API Key 持久化到 localStorage，下次进入自动回填
// 说明：这是用户自己提供的 Key，仅用于本 Demo；如需避免落盘可在页面顶部点击"清除"
type SessionState = {
    apiKey: string;
    setApiKey: (key: string) => void;
    clearApiKey: () => void;
};

export const SESSION_STORAGE_KEY = "coding-demo-settings";

export const useSessionStore = create<SessionState>()(
    persist(
        (set) => ({
            apiKey: "",
            setApiKey: (apiKey) => set({ apiKey }),
            clearApiKey: () => set({ apiKey: "" }),
        }),
        {
            name: SESSION_STORAGE_KEY,
            // 只持久化 Key，其余会话状态不落盘
            partialize: (state) => ({ apiKey: state.apiKey }),
        },
    ),
);
