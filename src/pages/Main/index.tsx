import { useEffect, useState } from "react";
import PromptPanel from "./PromptPanel";
import PreviewPanel from "./PreviewPanel";
import { PreviewTab, PreviewViewState } from "./types";
import { useHistoryStore } from "@/store/historyStore";
import { createDemoRecord, createSeedRecords } from "./createDemoRecord";
import Toast from "./Toast";

const viewStateFromStatus = (status: string): PreviewViewState => {
    if (status === "generating") return "loading";
    if (status === "failed") return "error";
    return "ready";
};

const Main = () => {
    const records = useHistoryStore((s) => s.records);
    const selectedId = useHistoryStore((s) => s.selectedId);
    const seeded = useHistoryStore((s) => s.seeded);
    const addRecord = useHistoryStore((s) => s.addRecord);
    const selectRecord = useHistoryStore((s) => s.selectRecord);
    const seedRecords = useHistoryStore((s) => s.seedRecords);

    const [prompt, setPrompt] = useState("");
    const [tab, setTab] = useState<PreviewTab>("preview");
    const [toast, setToast] = useState<string | null>(null);

    // 首次进入写入演示数据；之后从 localStorage 恢复（持久化已由 persist 完成）
    useEffect(() => {
        if (!seeded) seedRecords(createSeedRecords());
    }, [seeded, seedRecords]);

    const activeItem = records.find((item) => item.id === selectedId) ?? null;

    // 切换选中记录时把提示词回填到输入框，方便基于它继续迭代
    useEffect(() => {
        if (activeItem) setPrompt(activeItem.prompt);
    }, [activeItem?.id]);

    const viewState: PreviewViewState = activeItem ? viewStateFromStatus(activeItem.status) : "empty";

    const showToast = (text: string) => {
        setToast(text);
        window.setTimeout(() => setToast(null), 2200);
    };

    const handleSubmit = () => {
        const value = prompt.trim();
        if (!value) {
            showToast("请先描述你想生成的应用");
            return;
        }
        // 第二步：仍然不接入 AI，按关键词套用写死的 HTML 模板并写入历史
        const record = addRecord(createDemoRecord({ prompt: value }));
        console.log("[Prompt] 新增历史记录:", record.id, record.title);
        setTab("preview");
        showToast("已生成测试页面并保存到历史");
    };

    const handleCreate = () => {
        console.log("[Prompt] 新建应用");
        setPrompt("");
        selectRecord(null);
        setTab("preview");
    };

    const handleUseExample = (value: string) => {
        console.log("[Prompt] 使用示例:", value);
        setPrompt(value);
    };

    const handleSelectHistory = (id: string) => {
        if (id === selectedId) return;
        console.log("[History] 切换当前预览:", id);
        selectRecord(id);
        setTab("preview");
    };

    const handleRetry = () => {
        console.log("[Preview] 重新生成:", activeItem?.id ?? "current");
        showToast("生成能力尚未接入，当前仅展示本地测试模板");
    };

    return (
        <div className="flex-1 min-h-0 flex w-full workspace-glow">
            <PromptPanel
                prompt={prompt}
                onPromptChange={setPrompt}
                onSubmit={handleSubmit}
                onCreate={handleCreate}
                onUseExample={handleUseExample}
                items={records}
                activeId={selectedId}
                onSelect={handleSelectHistory}
            />
            <PreviewPanel
                state={viewState}
                activeItem={activeItem}
                tab={tab}
                onTabChange={setTab}
                onUseExample={handleUseExample}
                onRetry={handleRetry}
                onToast={showToast}
            />
            <Toast text={toast} />
        </div>
    );
};

export default Main;
