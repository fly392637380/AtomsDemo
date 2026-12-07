import { useState } from "react";
import { Modal } from "antd";
import PreviewCanvas from "./PreviewCanvas";
import CodeView from "./CodeView";
import { CodeSkeleton, PreviewEmpty, PreviewError, PreviewLoading } from "./PreviewStates";
import { DeviceMode, PreviewTab } from "./types";
import { Project } from "@/store/projectStore";
import { formatRelativeTime } from "@/utils/datetime";
import { canExport, downloadHtml } from "@/utils/exportHtml";
import { Code2, Download, LayoutTemplate, Monitor, Smartphone, Tablet, Trash2 } from "@/components/icons";

type PreviewPanelProps = {
    project: Project | null;
    /** 当前生效版本的页面代码 */
    activeHtml: string;
    tab: PreviewTab;
    onTabChange: (tab: PreviewTab) => void;
    onRetry: () => void;
    onDelete: () => void;
    onToast: (text: string) => void;
};

const DEVICE_OPTIONS: { key: DeviceMode; icon: typeof Monitor; label: string }[] = [
    { key: "desktop", icon: Monitor, label: "桌面" },
    { key: "tablet", icon: Tablet, label: "平板" },
    { key: "mobile", icon: Smartphone, label: "手机" },
];

// 右侧：预览 / 代码双标签，内容来自当前生效版本（activeHtml）
const PreviewPanel = ({ project, activeHtml, tab, onTabChange, onRetry, onDelete, onToast }: PreviewPanelProps) => {
    const [device, setDevice] = useState<DeviceMode>("desktop");
    const [previewKey, setPreviewKey] = useState(0);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const isBusy = project?.status === "generating";
    const isReady = Boolean(activeHtml) && project?.status !== "failed";
    const isError = project?.status === "failed";
    const exportable = canExport(activeHtml);

    const handleExport = () => {
        if (!project || !exportable) {
            onToast("当前没有可导出的页面代码");
            return;
        }
        downloadHtml(activeHtml, project.name);
        console.log("[Export] 导出:", project.name, activeHtml.length);
        onToast("已导出 HTML 文件");
    };

    const handleConfirmDelete = () => {
        setDeleteOpen(false);
        onDelete();
    };
    const previewUrl = project?.previewUrl ?? "sandbox://atoms-demo";

    const handleCopy = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            onToast("代码已复制到剪贴板");
        } catch (error) {
            console.log("[CodeView] 复制失败:", error);
            onToast("复制失败，请手动选择代码");
        }
    };

    const renderEmpty = () => (
        <PreviewEmpty
            onUseExample={(prompt) => {
                console.log("[Preview] 使用示例:", prompt);
                onToast("请在左侧输入框描述需求后发送");
            }}
        />
    );

    const renderBody = () => {
        if (tab === "code") {
            if (isBusy) return <CodeSkeleton />;
            if (isReady) {
                return <CodeView html={activeHtml} title={project?.name ?? "App"} onCopy={handleCopy} />;
            }
            if (isError) {
                return (
                    <PreviewError description={project?.error ?? "处理中断，暂无可展示的文件。"} onRetry={onRetry} />
                );
            }
            return renderEmpty();
        }

        if (isBusy) return <PreviewLoading />;
        if (isReady) {
            return (
                <PreviewCanvas
                    key={`${project?.id ?? "preview"}-${previewKey}`}
                    url={previewUrl}
                    html={activeHtml}
                    device={device}
                    storageKey={project?.id}
                    onRefresh={() => {
                        console.log("[Preview] 刷新预览");
                        setPreviewKey((k) => k + 1);
                    }}
                    onOpenExternal={() => onToast("沙箱预览暂不支持新窗口打开")}
                />
            );
        }
        if (isError) {
            return (
                <PreviewError
                    description={project?.error ?? "处理失败，可在左侧重新描述需求。"}
                    onRetry={onRetry}
                />
            );
        }
        return renderEmpty();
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
                                {project?.name ?? "未选择项目"}
                            </span>
                        </div>
                        <div className="mt-3 flex items-center gap-6 text-[9.5px] text-muted/60">
                            <span className="truncate">{previewUrl}</span>
                            {project && (
                                <>
                                    <span className="w-2 h-2 rounded-full bg-line shrink-0" />
                                    <span className="shrink-0">{formatRelativeTime(project.updatedAt)}</span>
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
                        onClick={handleExport}
                        disabled={!exportable}
                        className="flex items-center gap-5 h-28 px-12 rounded-lg border border-line text-[10px] text-muted hover:text-white hover:border-white/25 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:text-muted disabled:hover:border-line transition-colors"
                    >
                        <Download size={11} />
                        <span className="hidden sm:inline">导出</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            if (!project) return;
                            setDeleteOpen(true);
                        }}
                        disabled={!project}
                        className="flex items-center gap-5 h-28 px-14 rounded-lg bg-red-500/90 text-white text-[10px] font-medium hover:bg-red-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                        <Trash2 size={11} />
                        删除
                    </button>
                </div>
            </div>

            <div className="flex-1 min-h-0 p-16 bg-base">{renderBody()}</div>

            <Modal
                open={deleteOpen}
                title={null}
                footer={null}
                closable={false}
                centered
                width={360}
                onCancel={() => setDeleteOpen(false)}
                styles={{
                    content: { background: "#131317", border: "1px solid #1f1f24" },
                    mask: { background: "rgba(0,0,0,0.6)" },
                }}
            >
                <div className="pt-4">
                    <h3 className="text-[15px] font-semibold text-white">删除项目</h3>
                    <p className="mt-8 text-[10.5px] leading-[1.9] text-muted/75">
                        确定删除「<span className="text-white/90">{project?.name}</span>」吗？
                        <br />
                        该项目的对话记录与生成的页面代码都会被移除，此操作不可撤销。
                    </p>
                    <div className="mt-20 flex items-center justify-end gap-8">
                        <button
                            type="button"
                            onClick={() => setDeleteOpen(false)}
                            className="h-32 px-16 rounded-lg border border-line text-[10.5px] text-muted hover:text-white hover:border-white/25 transition-colors"
                        >
                            取消
                        </button>
                        <button
                            type="button"
                            onClick={handleConfirmDelete}
                            className="h-32 px-18 rounded-lg bg-red-500 text-white text-[10.5px] font-medium hover:bg-red-400 transition-colors"
                        >
                            确认删除
                        </button>
                    </div>
                </div>
            </Modal>
        </section>
    );
};

export default PreviewPanel;
