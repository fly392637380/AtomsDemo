// 历史记录核心数据层：zustand + persist(localStorage)
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { v4 as uuidv4 } from "uuid";

export type HistoryStatus = "ready" | "generating" | "failed";

export type HistoryItem = {
    id: string;
    title: string;
    prompt: string;
    /** 保存时间戳而不是相对时间文案，刷新后仍可正确格式化 */
    createdAt: number;
    status: HistoryStatus;
    /** 仅用于预览地址栏展示 */
    previewUrl: string;
    /** 生成产物：当前阶段为手动写死的完整 HTML */
    html: string;
};

export type NewHistoryInput = {
    title: string;
    prompt: string;
    previewUrl: string;
    html: string;
    status?: HistoryStatus;
    createdAt?: number;
};

type HistoryState = {
    records: HistoryItem[];
    selectedId: string | null;
    /** 首次进入时写入演示数据，清空后不再自动回填 */
    seeded: boolean;
    addRecord: (input: NewHistoryInput) => HistoryItem;
    selectRecord: (id: string | null) => void;
    seedRecords: (inputs: NewHistoryInput[]) => void;
};

export const HISTORY_STORAGE_KEY = "atoms-demo-history";

const toRecord = (input: NewHistoryInput): HistoryItem => ({
    id: uuidv4(),
    title: input.title,
    prompt: input.prompt,
    createdAt: input.createdAt ?? Date.now(),
    status: input.status ?? "ready",
    previewUrl: input.previewUrl,
    html: input.html,
});

export const useHistoryStore = create<HistoryState>()(
    persist(
        (set) => ({
            records: [],
            selectedId: null,
            seeded: false,
            addRecord: (input) => {
                const record = toRecord(input);
                set((state) => ({
                    records: [record, ...state.records],
                    selectedId: record.id,
                    seeded: true,
                }));
                return record;
            },
            selectRecord: (id) => set({ selectedId: id }),
            seedRecords: (inputs) =>
                set((state) => {
                    if (state.seeded) return state;
                    // 首屏不自动选中，保留空状态引导；点击历史项后再切换预览
                    return { records: inputs.map(toRecord), selectedId: null, seeded: true };
                }),
        }),
        {
            name: HISTORY_STORAGE_KEY,
            version: 1,
            partialize: (state) => ({
                records: state.records,
                selectedId: state.selectedId,
                seeded: state.seeded,
            }),
        },
    ),
);
