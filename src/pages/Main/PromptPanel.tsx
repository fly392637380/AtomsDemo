import { useMemo, useState } from "react";
import { HistoryItem, HistoryStatus } from "./types";
import { PROMPT_EXAMPLES } from "./promptExamples";
import { formatRelativeTime } from "./format";
import { ArrowUp, History, Plus, Search, Sparkles } from "@/components/icons";

type PromptPanelProps = {
    prompt: string;
    onPromptChange: (value: string) => void;
    onSubmit: () => void;
    onCreate: () => void;
    onUseExample: (prompt: string) => void;
    items: HistoryItem[];
    activeId: string | null;
    onSelect: (id: string) => void;
};

const STATUS_STYLE: Record<HistoryStatus, { dot: string; text: string; label: string }> = {
    ready: { dot: "bg-emerald-400", text: "text-emerald-400/80", label: "已就绪" },
    generating: { dot: "bg-accent animate-pulse", text: "text-accent/90", label: "生成中" },
    failed: { dot: "bg-red-400", text: "text-red-400/80", label: "失败" },
};

const PromptPanel = ({
    prompt,
    onPromptChange,
    onSubmit,
    onCreate,
    onUseExample,
    items,
    activeId,
    onSelect,
}: PromptPanelProps) => {
    const [keyword, setKeyword] = useState("");
    const canSubmit = prompt.trim().length > 0;

    const filteredItems = useMemo(() => {
        const key = keyword.trim().toLowerCase();
        if (!key) return items;
        return items.filter((item) => item.title.toLowerCase().includes(key) || item.prompt.toLowerCase().includes(key));
    }, [items, keyword]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
            e.preventDefault();
            onSubmit();
        }
    };

    return (
        <aside className="w-[29%] min-w-340 max-w-400 shrink-0 h-full flex flex-col border-r border-line bg-panel">
            <div className="shrink-0 px-20 pt-20 pb-14">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-7 text-[10px] tracking-[0.18em] uppercase text-accent/90">
                        <Sparkles size={13} />
                        New Application
                    </div>
                    <button
                        type="button"
                        onClick={onCreate}
                        className="flex items-center gap-4 h-26 px-9 rounded-full border border-line text-[10.5px] text-muted hover:text-white hover:border-white/25 transition-colors"
                    >
                        <Plus size={12} />
                        新建
                    </button>
                </div>
                <h1 className="mt-14 text-[19px] leading-snug font-semibold text-white tracking-[0.01em]">
                    描述你想生成的应用
                </h1>
                <p className="mt-7 text-[11px] leading-[1.75] text-muted">
                    用一句话说明用途、页面与风格，智能体会在隔离沙箱中生成可运行页面。
                </p>
            </div>

            <div className="shrink-0 px-20">
                <div className="rounded-xl border border-line bg-elevated/80 focus-within:border-accent/55 focus-within:bg-elevated transition-colors">
                    <textarea
                        value={prompt}
                        onChange={(e) => onPromptChange(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder={"例如：生成一个精品咖啡品牌官网，暗色高级感，包含菜单、品牌故事与门店预约…"}
                        className="w-full h-112 px-12 pt-11 pb-6 text-[11.5px] leading-[1.75] text-white bg-transparent outline-none resize-none placeholder:text-muted/65"
                    />
                    <div className="flex items-center justify-between px-10 pb-9">
                        <span className="text-[9.5px] text-muted/70">{prompt.length} / 600</span>
                        <div className="flex items-center gap-8">
                            <span className="hidden xl:inline text-[9px] text-muted/60 tracking-[0.04em]">
                                Ctrl / ⌘ + Enter
                            </span>
                            <button
                                type="button"
                                onClick={onSubmit}
                                disabled={!canSubmit}
                                aria-label="提交需求"
                                className="grid place-items-center w-28 h-28 rounded-full bg-white text-black transition-all hover:bg-accent-soft disabled:bg-white/10 disabled:text-muted disabled:cursor-not-allowed"
                            >
                                <ArrowUp size={14} strokeWidth={2} />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="mt-14">
                    <div className="text-[9.5px] tracking-[0.16em] uppercase text-muted/70">快速开始</div>
                    <div className="flex flex-wrap gap-6 mt-8">
                        {PROMPT_EXAMPLES.map((example) => (
                            <button
                                key={example.label}
                                type="button"
                                onClick={() => onUseExample(example.prompt)}
                                className="h-25 px-9 rounded-full border border-line text-[10px] text-muted hover:text-white hover:border-accent/45 hover:bg-accent/5 transition-colors"
                            >
                                {example.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-between px-20 mt-22 mb-10 shrink-0">
                <div className="flex items-center gap-6 text-[10.5px] text-white font-medium">
                    <History size={13} className="text-muted" />
                    历史记录
                    <span className="text-[9px] text-muted/60 font-normal">({items.length})</span>
                </div>
                <div className="flex items-center gap-5 w-118 h-26 px-8 rounded-md border border-line bg-elevated/60 focus-within:border-accent/40 transition-colors">
                    <Search size={12} className="text-muted/70 shrink-0" />
                    <input
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        placeholder="搜索"
                        className="w-full bg-transparent outline-none text-[10px] text-white placeholder:text-muted/60"
                    />
                </div>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto px-12 pb-12">
                {filteredItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-120 text-center">
                        <Search size={16} className="text-muted/50" />
                        <p className="mt-8 text-[10.5px] text-muted/70">没有匹配的历史记录</p>
                    </div>
                ) : (
                    <ul className="flex flex-col gap-4">
                        {filteredItems.map((item) => {
                            const status = STATUS_STYLE[item.status];
                            const isActive = item.id === activeId;
                            return (
                                <li key={item.id}>
                                    <button
                                        type="button"
                                        onClick={() => onSelect(item.id)}
                                        className={`w-full text-left rounded-lg border px-10 py-9 transition-colors ${
                                            isActive
                                                ? "border-accent/35 bg-accent/[0.06]"
                                                : "border-transparent hover:border-line hover:bg-elevated/60"
                                        }`}
                                    >
                                        <div className="flex items-center gap-6">
                                            <span className={`w-4 h-4 rounded-full shrink-0 ${status.dot}`} />
                                            <span
                                                className={`flex-1 min-w-0 truncate text-[11.5px] ${
                                                    isActive ? "text-white" : "text-white/85"
                                                }`}
                                            >
                                                {item.title}
                                            </span>
                                            <span className={`text-[8.5px] shrink-0 ${status.text}`}>
                                                {status.label}
                                            </span>
                                        </div>
                                        <p className="mt-5 ml-10 truncate text-[10px] text-muted/70">{item.prompt}</p>
                                        <p className="mt-4 ml-10 text-[8.5px] tracking-[0.04em] text-muted/45">
                                            {formatRelativeTime(item.createdAt)}
                                        </p>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>

            <div className="shrink-0 h-38 flex items-center justify-between px-20 border-t border-line text-[9px] text-muted/55">
                <span className="flex items-center gap-5">
                    <span className="w-4 h-4 rounded-full border border-emerald-400/60" />
                    沙箱环境已隔离
                </span>
                <span className="tracking-[0.08em]">v0.1.0</span>
            </div>
        </aside>
    );
};

export default PromptPanel;
