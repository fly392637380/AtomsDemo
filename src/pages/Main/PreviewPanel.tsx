import { useState } from "react";
import PreviewCanvas from "./PreviewCanvas";
import CodeView from "./CodeView";
import { CodeSkeleton, PreviewEmpty, PreviewError, PreviewLoading } from "./PreviewStates";
import { DeviceMode, HistoryItem, PreviewTab, PreviewViewState } from "./types";
import { formatRelativeTime } from "./format";
import { Code2, Download, LayoutTemplate, Monitor, Smartphone, Tablet } from "@/components/icons";

type PreviewPanelProps = {
    state: PreviewViewState;
    activeItem: HistoryItem | null;
    tab: PreviewTab;
    onTabChange: (tab: PreviewTab) => void;
    onUseExample: (prompt: string) => void;
    onRetry: () => void;
    onToast: (text: string) => void;
};

const DEVICE_OPTIONS: { key: DeviceMode; icon: typeof Monitor; label: string }[] = [
    { key: "desktop", icon: Monitor, label: "桌面" },
    { key: "tablet", icon: Tablet, label: "平板" },
    { key: "mobile", icon: Smartphone, label: "手机" },
];

const PreviewPanel = ({ state, activeItem, tab, onTabChange, onUseExample, onRetry, onToast }: PreviewPanelProps) => {
    const [device, setDevice] = useState<DeviceMode>("desktop");
    const [previewKey, setPreviewKey] = useState(0);
    const isReady = state === "ready";
    const isBusy = state === "loading";
    const previewUrl = activeItem?.previewUrl ?? "sandbox://atoms-demo";

    const handleCopy = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            onToast("代码已复制到剪贴板");
        } catch (error) {
            console.log("[CodeView] 复制失败:", error);
            onToast("复制失败，请手动选择代码");
        }
    };

    const renderBody = () => {
        if (tab === "code") {
            if (isBusy) return <CodeSkeleton />;
            if (isReady) return <CodeView html={activeItem?.html ?? ""} title={activeItem?.title ?? "App"} onCopy={handleCopy} />;
            if (state === "error") {
                return <PreviewError description="代码生成中断，暂无可展示的文件。" onRetry={onRetry} />;
            }
            return <PreviewEmpty onUseExample={onUseExample} />;
        }

        if (isBusy) return <PreviewLoading />;
        if (isReady) {
            return (
                <PreviewCanvas
                    key={`${activeItem?.id ?? "preview"}-${previewKey}`}
                    url={previewUrl}
                    html={activeItem?.html ?? ""}
                    device={device}
                    onRefresh={() => {
                        console.log("[Preview] 刷新预览");
                        setPreviewKey((k) => k + 1);
                    }}
                    onOpenExternal={() => onToast("沙箱预览暂不支持新窗口打开")}
                />
            );
        }
        if (state === "error") {
            return (
                <PreviewError
                    description="沙箱在构建过程中退出，可能是生成内容不完整或超时。可重新生成或切换到代码查看已产出部分。"
                    onRetry={onRetry}
                />
            );
        }
        return <PreviewEmpty onUseExample={onUseExample} />;
    };

    return (
        <section className="flex-1 min-w-0 h-full flex flex-col bg-base">
            <div className="shrink-0 h-56 flex items-center justify-between gap-16 px-20 border-b border-line">
                <div className="flex items-center gap-14 min-w-0">
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-elevated border border-line shrink-0">
                        <button
                            type="button"
                            onClick={() => onTabChange("preview")}
                            className={`flex items-center gap-6 h-28 px-11 rounded-md text-[10.5px] transition-colors ${
                                tab === "preview" ? "bg-white/[0.07] text-white" : "text-muted hover:text-white/85"
                            }`}
                        >
                            <LayoutTemplate size={12} className={tab === "preview" ? "text-accent" : undefined} />
                            预览
                        </button>
                        <button
                            type="button"
                            onClick={() => onTabChange("code")}
                            className={`flex items-center gap-6 h-28 px-11 rounded-md text-[10.5px] transition-colors ${
                                tab === "code" ? "bg-white/[0.07] text-white" : "text-muted hover:text-white/85"
                            }`}
                        >
                            <Code2 size={12} className={tab === "code" ? "text-accent" : undefined} />
                            代码
                        </button>
                    </div>

                    <div className="w-px h-22 bg-line shrink-0" />

                    <div className="min-w-0">
                        <div className="flex items-center gap-6 text-[9px] tracking-[0.14em] uppercase text-muted/55">
                            <span>Workspace</span>
                            <span className="w-2 h-2 rounded-full bg-line" />
                            <span className="truncate normal-case tracking-[0.02em] text-[9.5px]">
                                {activeItem ? activeItem.title : "未命名应用"}
                            </span>
                        </div>
                        <div className="mt-3 flex items-center gap-6 text-[9.5px] text-muted/60">
                            <span className="truncate">{previewUrl}</span>
                            {activeItem && (
                                <>
                                    <span className="w-2 h-2 rounded-full bg-line shrink-0" />
                                    <span className="shrink-0">{formatRelativeTime(activeItem.createdAt)}</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-8 shrink-0">
                    <div className="hidden xl:flex items-center gap-2 p-3 rounded-lg border border-line bg-elevated/60">
                        {DEVICE_OPTIONS.map(({ key, icon: Icon, label }) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => {
                                    setDevice(key);
                                    console.log("[Preview] 切换设备:", label);
                                }}
                                disabled={tab === "code"}
                                className={`grid place-items-center w-26 h-26 rounded-md transition-colors disabled:opacity-30 ${
                                    device === key && tab === "preview"
                                        ? "bg-white/[0.08] text-white"
                                        : "text-muted hover:text-white/85"
                                }`}
                                aria-label={`${label}视图`}
                            >
                                <Icon size={12} />
                            </button>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={() => onToast("发布功能将在接入生成流程后开放")}
                        className="flex items-center gap-5 h-28 px-12 rounded-lg border border-line text-[10px] text-muted hover:text-white hover:border-white/25 transition-colors"
                    >
                        <Download size={11} />
                        <span className="hidden sm:inline">导出</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => onToast("发布功能将在接入生成流程后开放")}
                        className="h-28 px-14 rounded-lg bg-white text-black text-[10px] font-medium hover:bg-accent-soft transition-colors"
                    >
                        发布
                    </button>
                </div>
            </div>

            <div className="flex-1 min-h-0 p-16 bg-base">{renderBody()}</div>
        </section>
    );
};

export default PreviewPanel;
