import { useEffect, useMemo, useRef, useState } from "react";
import { ChatMessage, Project, getVersions } from "@/store/projectStore";
import { formatRelativeTime } from "@/utils/datetime";
import { ArrowUp, ChevronDown, Loader2, Plus, RotateCw, Sparkles } from "@/components/icons";

type ChatPanelProps = {
    projects: Project[];
    activeProject: Project | null;
    /** 当前生效的版本消息 id */
    activeVersionId: string | null;
    onSelectProject: (id: string) => void;
    onCreateProject: () => void;
    /** 点击历史版本，切换预览到该版本 */
    onRestoreVersion: (messageId: string) => void;
    onSend: (text: string) => void;
    sending: boolean;
};

type VersionInfo = { version: number; isActive: boolean };

// 版本徽标：显示 v1/v2 序号，非当前版本可点击恢复
const VersionChip = ({
    info,
    disabled,
    onRestore,
}: {
    info: VersionInfo;
    disabled: boolean;
    onRestore: () => void;
}) => {
    const base =
        "inline-flex items-center gap-5 rounded-full px-9 py-4 text-[9px] transition-colors border";
    if (info.isActive) {
        return (
            <span className={`${base} bg-accent/15 text-accent border-accent/30`}>
                <Sparkles size={9} />
                v{info.version} · 当前版本
            </span>
        );
    }
    return (
        <button
            type="button"
            onClick={onRestore}
            disabled={disabled}
            title={`恢复到 v${info.version}`}
            className={`${base} bg-elevated text-muted/80 border-line hover:text-accent hover:border-accent/40 disabled:opacity-40 disabled:cursor-not-allowed`}
        >
            <RotateCw size={9} />
            v{info.version} · 恢复此版本
        </button>
    );
};

const MessageBubble = ({
    message,
    versionInfo,
    restoreDisabled,
    onRestore,
}: {
    message: ChatMessage;
    versionInfo?: VersionInfo;
    restoreDisabled: boolean;
    onRestore: (messageId: string) => void;
}) => {
    const isUser = message.role === "user";
    const isPending = message.status === "pending";
    const isFailed = message.status === "failed";

    return (
        <div className={`flex gap-9 ${isUser ? "justify-end" : "justify-start"}`}>
            {!isUser && (
                <span className="mt-2 shrink-0 grid place-items-center w-24 h-24 rounded-full bg-accent/10 text-accent border border-accent/20">
                    {isPending ? <Loader2 size={11} className="animate-spin" /> : <Sparkles size={11} />}
                </span>
            )}
            <div className={`max-w-[84%] ${isUser ? "" : "flex flex-col items-start gap-5"}`}>
                {/* 有文案时才渲染气泡（纯代码轮次只显示版本徽标） */}
                {(isUser || message.content.trim().length > 0) && (
                    <div
                        className={`rounded-xl px-11 py-8 text-[11px] leading-[1.8] whitespace-pre-wrap break-words ${
                            isUser
                                ? "bg-white text-[#15130f]"
                                : isFailed
                                  ? "bg-red-400/[0.07] border border-red-400/25 text-red-200/90"
                                  : "bg-elevated border border-line text-white/85"
                        }`}
                    >
                        {message.content}
                    </div>
                )}
                {!isUser && versionInfo && (
                    <VersionChip
                        info={versionInfo}
                        disabled={restoreDisabled}
                        onRestore={() => onRestore(message.id)}
                    />
                )}
            </div>
        </div>
    );
};

// 左栏：项目下拉 + 聊天记录 + 底部输入框
const ChatPanel = ({
    projects,
    activeProject,
    activeVersionId,
    onSelectProject,
    onCreateProject,
    onRestoreVersion,
    onSend,
    sending,
}: ChatPanelProps) => {
    const [input, setInput] = useState("");
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const listRef = useRef<HTMLDivElement>(null);
    const canSend = input.trim().length > 0 && !sending && Boolean(activeProject);

    // messageId -> { version, isActive }，用于渲染版本徽标
    const versionMap = useMemo(() => {
        const map = new Map<string, VersionInfo>();
        getVersions(activeProject).forEach(({ message, version }) => {
            map.set(message.id, { version, isActive: message.id === activeVersionId });
        });
        return map;
    }, [activeProject, activeVersionId]);

    // 新消息后自动滚到底部
    useEffect(() => {
        const el = listRef.current;
        if (el) el.scrollTop = el.scrollHeight;
    }, [activeProject?.messages.length, activeProject?.id]);

    // 点击空白处关闭下拉
    useEffect(() => {
        if (!dropdownOpen) return;
        const close = () => setDropdownOpen(false);
        window.addEventListener("click", close);
        return () => window.removeEventListener("click", close);
    }, [dropdownOpen]);

    const handleSend = () => {
        const value = input.trim();
        if (!value || sending) return;
        console.log("[Chat] 发送:", value);
        setInput("");
        onSend(value);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
            e.preventDefault();
            handleSend();
        }
    };

    const messages = activeProject?.messages ?? [];

    return (
        <aside className="w-[32%] min-w-360 max-w-440 shrink-0 h-full flex flex-col border-r border-line bg-panel">
            {/* 项目选择 + 新建 */}
            <div className="shrink-0 px-16 pt-16 pb-12 border-b border-line">
                <div className="flex items-center gap-7">
                    <div className="relative flex-1 min-w-0">
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                setDropdownOpen((open) => !open);
                            }}
                            className="w-full flex items-center gap-7 h-40 px-11 rounded-lg border border-line bg-elevated/80 hover:border-white/25 transition-colors text-left"
                        >
                            <span className="flex-1 min-w-0">
                                <span className="block text-[11.5px] text-white truncate">
                                    {activeProject?.name ?? "选择项目"}
                                </span>
                                <span className="block mt-2 text-[8.5px] text-muted/60">
                                    {projects.length} 个项目
                                    {activeProject ? ` · 更新于 ${formatRelativeTime(activeProject.updatedAt)}` : ""}
                                </span>
                            </span>
                            <ChevronDown
                                size={13}
                                className={`shrink-0 text-muted transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
                            />
                        </button>

                        {dropdownOpen && (
                            <div className="absolute left-0 right-0 top-44 z-30 max-h-280 overflow-y-auto rounded-lg border border-line bg-[#131317] shadow-[0_20px_50px_rgba(0,0,0,0.6)] py-4">
                                {projects.length === 0 && (
                                    <p className="px-12 py-10 text-[10px] text-muted/70">还没有项目，点击右侧新建</p>
                                )}
                                {projects.map((project) => (
                                    <button
                                        key={project.id}
                                        type="button"
                                        onClick={() => {
                                            onSelectProject(project.id);
                                            setDropdownOpen(false);
                                        }}
                                        className={`w-full text-left px-12 py-7 transition-colors ${
                                            project.id === activeProject?.id
                                                ? "bg-accent/[0.08] text-white"
                                                : "text-white/80 hover:bg-white/[0.04]"
                                        }`}
                                    >
                                        <span className="flex items-center gap-6">
                                            <span className="flex-1 min-w-0 truncate text-[11px]">
                                                {project.name}
                                            </span>
                                            <span className="shrink-0 text-[8px] text-muted/50">
                                                {formatRelativeTime(project.updatedAt)}
                                            </span>
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={onCreateProject}
                        className="flex items-center gap-4 h-40 px-11 rounded-lg bg-white text-black text-[10.5px] font-medium hover:bg-accent-soft transition-colors shrink-0"
                    >
                        <Plus size={12} />
                        新建
                    </button>
                </div>
            </div>

            {/* 聊天记录 */}
            <div ref={listRef} className="flex-1 min-h-0 overflow-y-auto px-16 py-16">
                {!activeProject ? (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                        <span className="grid place-items-center w-44 h-44 rounded-xl border border-line bg-elevated">
                            <Sparkles size={18} className="text-accent" />
                        </span>
                        <p className="mt-14 text-[11.5px] text-white/85">还没有选择项目</p>
                        <p className="mt-6 text-[10px] leading-[1.8] text-muted/60">
                            点击上方「新建」创建一个项目，
                            <br />
                            然后描述你想要的页面。
                        </p>
                    </div>
                ) : messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center px-10">
                        <span className="grid place-items-center w-44 h-44 rounded-xl border border-line bg-elevated">
                            <Sparkles size={18} className="text-accent" />
                        </span>
                        <p className="mt-14 text-[11.5px] text-white/85">开始描述你的应用</p>
                        <p className="mt-6 text-[10px] leading-[1.8] text-muted/60">
                            例如：生成一个记账小工具，
                            <br />
                            支持添加支出和按月统计。
                        </p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-12">
                        {messages.map((message) => (
                            <MessageBubble
                                key={message.id}
                                message={message}
                                versionInfo={versionMap.get(message.id)}
                                restoreDisabled={sending}
                                onRestore={onRestoreVersion}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* 底部输入 */}
            <div className="shrink-0 px-16 pb-14 pt-8 border-t border-line bg-panel">
                <div className="rounded-xl border border-line bg-elevated/80 focus-within:border-accent/55 transition-colors">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={!activeProject}
                        maxLength={600}
                        placeholder={activeProject ? "描述需求，或直接问我问题…" : "请先新建或选择一个项目"}
                        className="w-full h-84 px-12 pt-10 pb-4 text-[11px] leading-[1.75] text-white bg-transparent outline-none resize-none placeholder:text-muted/60 disabled:cursor-not-allowed"
                    />
                    <div className="flex items-center justify-between px-10 pb-8">
                        <span className="text-[9px] text-muted/60">
                            {sending ? "正在处理…" : "Ctrl / ⌘ + Enter 发送"}
                        </span>
                        <button
                            type="button"
                            onClick={handleSend}
                            disabled={!canSend}
                            aria-label={sending ? "正在处理" : "发送"}
                            className="grid place-items-center w-26 h-26 rounded-full bg-white text-black transition-all hover:bg-accent-soft disabled:bg-white/10 disabled:text-muted disabled:cursor-not-allowed"
                        >
                            {sending ? (
                                <Loader2 size={12} className="animate-spin" />
                            ) : (
                                <ArrowUp size={13} strokeWidth={2} />
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default ChatPanel;
