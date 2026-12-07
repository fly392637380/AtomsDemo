import { useEffect, useRef, useState } from "react";
import ChatPanel from "./ChatPanel";
import NewProjectModal from "./NewProjectModal";
import PreviewPanel from "./PreviewPanel";
import { PreviewTab } from "./types";
import { Project, getActiveHtml, getActiveVersion, useProjectStore } from "@/store/projectStore";
import { useSessionStore } from "@/store/sessionStore";
import { sendChat } from "@/api/aiReq";
import { ChatTurn } from "@/api/aiType";
import { clearAppStorage } from "@/utils/storageBridge";
import Toast from "./Toast";

/** 历史版本在发给模型时替换成的占位符，用于压缩超长上下文 */
const HISTORY_HTML_PLACEHOLDER = "历史HTML";

/**
 * 把项目的消息列表压缩成发给模型的对话。
 * 规则：只有当前版本的代码保留全文，其余带代码的轮次替换为占位符；
 * 没有代码的轮次保持原样。
 */
const buildHistory = (project: Project, extraUserText?: string): ChatTurn[] => {
    const activeId = getActiveVersion(project)?.id ?? null;

    const turns: ChatTurn[] = project.messages.map((msg) => {
        if (msg.role === "user") {
            return { role: "user" as const, content: msg.content };
        }
        const parts: string[] = [];
        if (msg.content.trim()) parts.push(msg.content.trim());

        if (msg.lastHTML) {
            const code = msg.id === activeId ? msg.lastHTML : HISTORY_HTML_PLACEHOLDER;
            parts.push(`【${msg.id === activeId ? "当前页面代码" : "历史版本"}】\n${code}`);
        }
        return { role: "assistant" as const, content: parts.join("\n\n") || "（本轮未产出内容）" };
    });

    if (extraUserText !== undefined) turns.push({ role: "user", content: extraUserText });
    return turns;
};

const Main = () => {
    const projects = useProjectStore((s) => s.projects);
    const activeId = useProjectStore((s) => s.activeId);
    const seeded = useProjectStore((s) => s.seeded);
    const seedProjects = useProjectStore((s) => s.seedProjects);
    const createProject = useProjectStore((s) => s.createProject);
    const selectProject = useProjectStore((s) => s.selectProject);
    const deleteProject = useProjectStore((s) => s.deleteProject);
    const appendMessage = useProjectStore((s) => s.appendMessage);
    const updateMessage = useProjectStore((s) => s.updateMessage);
    const updateProject = useProjectStore((s) => s.updateProject);
    const restoreVersion = useProjectStore((s) => s.restoreVersion);
    const truncateAfter = useProjectStore((s) => s.truncateAfter);
    const apiKey = useSessionStore((s) => s.apiKey);

    const [tab, setTab] = useState<PreviewTab>("preview");
    const [toast, setToast] = useState<string | null>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [sending, setSending] = useState(false);
    const sendingRef = useRef(false);
    const toastTimerRef = useRef<number | null>(null);

    const activeProject = projects.find((item) => item.id === activeId) ?? null;
    const activeHtml = getActiveHtml(activeProject);
    const activeVersion = getActiveVersion(activeProject);

    // 首次进入：接管旧版历史记录或写入演示项目
    useEffect(() => {
        if (!seeded) seedProjects();
    }, [seeded, seedProjects]);

    // 刷新/关闭会中断请求，把遗留的生成中状态收尾，避免永久卡住
    useEffect(() => {
        const { projects: current, updateProject: patch } = useProjectStore.getState();
        current
            .filter((item) => item.status === "generating")
            .forEach((item) =>
                patch(item.id, {
                    status: getActiveVersion(item) ? "ready" : "failed",
                    error: getActiveVersion(item) ? undefined : "上次生成被中断（页面刷新或关闭），请重试",
                }),
            );
    }, []);

    const showToast = (text: string) => {
        if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
        setToast(text);
        toastTimerRef.current = window.setTimeout(() => {
            setToast(null);
            toastTimerRef.current = null;
        }, 2600);
    };

    useEffect(
        () => () => {
            if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
        },
        [],
    );

    /**
     * 发送一轮对话。
     * 若当前正在查看历史版本，会先截断该版本之后的对话（分支），再从该版本继续。
     */
    const runChat = async (projectId: string, text: string) => {
        if (sendingRef.current) {
            showToast("正在处理中，请稍候");
            return;
        }
        if (!apiKey.trim()) {
            showToast("请先在顶部输入 DeepSeek API Key");
            return;
        }

        const snapshot = useProjectStore.getState().projects.find((item) => item.id === projectId);
        if (!snapshot) return;

        sendingRef.current = true;
        setSending(true);

        // 查看历史版本时，从该版本分叉：丢弃之后的轮次
        const viewingVersion = getActiveVersion(snapshot);
        const isBranching = Boolean(
            viewingVersion && snapshot.messages[snapshot.messages.length - 1]?.id !== viewingVersion.id,
        );
        if (isBranching && viewingVersion) {
            console.log("[Chat] 从历史版本继续，截断后续对话:", viewingVersion.id);
            truncateAfter(projectId, viewingVersion.id);
        }

        // 用截断后的状态构建上下文，并压缩非当前版本的代码
        const baseProject = useProjectStore.getState().projects.find((item) => item.id === projectId);
        if (!baseProject) return;
        const history = buildHistory(baseProject, text);

        appendMessage(projectId, { role: "user", content: text, status: "done" });
        const assistantPlaceholder = appendMessage(projectId, { role: "assistant", content: "", status: "pending" });
        updateProject(projectId, { status: "generating", error: undefined });
        if (isBranching) setTab("preview");

        try {
            console.log(`[Chat] 请求模型：${history.length} 条上下文，分支=${isBranching}`);
            const result = await sendChat({ apiKey: apiKey.trim(), history });

            const hasAnswer = Boolean(result.answer);
            const hasHtml = result.lastHTML !== null;

            // 每个助手轮次保存自己的 { answer, lastHTML }
            if (assistantPlaceholder) {
                updateMessage(projectId, assistantPlaceholder.id, {
                    content: result.answer ?? "",
                    status: "done",
                    ...(hasHtml ? { lastHTML: result.lastHTML ?? undefined } : {}),
                });
            }

            updateProject(projectId, {
                // 产出新版本时，把指针移到这一轮
                ...(hasHtml && assistantPlaceholder ? { activeVersionId: assistantPlaceholder.id } : {}),
                status: hasHtml ? "ready" : activeHtml ? "ready" : "empty",
                error: undefined,
                ...(hasHtml ? { previewUrl: `${Math.random().toString(36).slice(2, 6)}.demo` } : {}),
            });

            if (hasHtml) setTab("preview");
            showToast(
                hasHtml
                    ? isBranching
                        ? "已从历史版本生成新版本"
                        : "页面代码已更新"
                    : hasAnswer
                      ? "已回复"
                      : "处理完成",
            );
        } catch (error) {
            const message = error instanceof Error ? error.message : "处理失败，请稍后重试";
            console.error("[Chat] 失败:", message);
            if (assistantPlaceholder) {
                updateMessage(projectId, assistantPlaceholder.id, { content: message, status: "failed" });
            }
            updateProject(projectId, {
                status: getActiveVersion(baseProject) ? "ready" : "failed",
                error: message,
            });
            showToast(message);
        } finally {
            sendingRef.current = false;
            setSending(false);
        }
    };

    const handleSend = (text: string) => {
        if (!activeProject) {
            showToast("请先新建或选择一个项目");
            return;
        }
        void runChat(activeProject.id, text);
    };

    // 点击某一轮的历史版本，切换预览到该版本
    const handleRestoreVersion = (messageId: string) => {
        if (!activeProject) return;
        if (activeProject.activeVersionId === messageId) return;
        console.log("[Version] 恢复历史版本:", messageId);
        restoreVersion(activeProject.id, messageId);
        setTab("preview");
        showToast("已切换到该历史版本");
    };

    const handleCreateProject = (name: string) => {
        const project = createProject(name);
        console.log("[Project] 新建:", project.id, project.name);
        setModalOpen(false);
        setTab("preview");
        showToast(`已创建项目「${project.name}」`);
    };

    const handleSelectProject = (id: string) => {
        if (id === activeId) return;
        console.log("[Project] 切换:", id);
        selectProject(id);
        setTab("preview");
    };

    // 失败后重试：重发最后一条用户消息
    const handleRetry = () => {
        if (!activeProject) return;
        const lastUser = [...activeProject.messages].reverse().find((msg) => msg.role === "user");
        if (!lastUser) {
            showToast("请在左侧输入框重新描述需求");
            return;
        }
        void runChat(activeProject.id, lastUser.content);
    };

    // 删除当前项目（弹窗确认已在 PreviewPanel 内完成）
    const handleDeleteProject = () => {
        if (!activeProject) return;
        console.log("[Project] 删除:", activeProject.id, activeProject.name);
        const name = activeProject.name;
        // 一并清掉该生成页面的应用数据，避免 localStorage 里留下孤儿键
        clearAppStorage(activeProject.id);
        deleteProject(activeProject.id);
        setTab("preview");
        showToast(`已删除项目「${name}」`);
    };

    return (
        <div className="flex-1 min-h-0 flex w-full workspace-glow">
            <ChatPanel
                projects={projects}
                activeProject={activeProject}
                activeVersionId={activeVersion?.id ?? null}
                onSelectProject={handleSelectProject}
                onCreateProject={() => setModalOpen(true)}
                onRestoreVersion={handleRestoreVersion}
                onSend={handleSend}
                sending={sending}
            />
            <PreviewPanel
                project={activeProject}
                activeHtml={activeHtml}
                tab={tab}
                onTabChange={setTab}
                onRetry={handleRetry}
                onDelete={handleDeleteProject}
                onToast={showToast}
            />
            <NewProjectModal open={modalOpen} onCancel={() => setModalOpen(false)} onConfirm={handleCreateProject} />
            <Toast text={toast} />
        </div>
    );
};

export default Main;
