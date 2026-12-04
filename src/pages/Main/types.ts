export type { HistoryItem, HistoryStatus } from "@/store/historyStore";

export type PreviewTab = "preview" | "code";

// 右侧面板的四种占位状态，由当前选中记录的状态推导
export type PreviewViewState = "empty" | "loading" | "ready" | "error";

export type DeviceMode = "desktop" | "tablet" | "mobile";
