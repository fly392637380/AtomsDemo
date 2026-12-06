import { useEffect, useRef, useState } from "react";
import ChatPanel from "./ChatPanel";
import NewProjectModal from "./NewProjectModal";
import PreviewPanel from "./PreviewPanel";
import { PreviewTab } from "./types";
import { useProjectStore } from "@/store/projectStore";
import { useSessionStore } from "@/store/sessionStore";
import { sendChat } from "@/api/aiReq";
import { ChatTurn } from "@/api/aiType";
import Toast from "./Toast";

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
    const apiKey = useSessionStore((s) => s.apiKey);

    const [tab, setTab] = useState<PreviewTab>("preview");
    const [toast, setToast] = useState<string | null>(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [sending, setSending] = useState(false);
    const sendingRef = useRef(false);
    const toastTimerRef = useRef<number | null>(null);

    const activeProject = projects.find((item) => item.id === activeId) ?? null;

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
                    status: item.lastHTML ? "ready" : "failed",
                    error: item.lastHTML ? undefined : "上次生成被中断（页面刷新或关闭），请重试",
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
     * 发送一轮对话：
     * 1. 先把用户消息写入对话列表
     * 2. 用「完整对话 + lastHTML」调用模型，强制返回 { answer, lastHTML }
     * 3. 按规范落地：answer 存在则记录；lastHTML 非 null 则更新项目代码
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

        const project = useProjectStore.getState().projects.find((item) => item.id === projectId);
        if (!project) return;

        sendingRef.current = true;
        setSending(true);

        // 用户消息先落库，保证上下文与界面一致
        appendMessage(projectId, { role: "user", content: text, status: "done" });
        const assistantPlaceholder = appendMessage(projectId, {
            role: "assistant",
            content: "",
            status: "pending",
        });
        updateProject(projectId, { status: "generating", error: undefined });

        // 供模型使用的完整对话：已有历史 + 本轮用户消息
        const history: ChatTurn[] = [
            ...project.messages.map((msg) => ({
                role: msg.role,
                // 只有页面更新（无文案）的助手消息用占位描述，避免把空内容发给模型
                content: msg.kind === "update" && !msg.content ? "（已更新页面代码）" : msg.content,
            })),
            { role: "user", content: text },
        ];

        try {
            console.log("[Chat] 请求模型，历史条数:", history.length);
            const result = await sendChat({
                apiKey: apiKey.trim(),
                history,
                lastHTML: project.lastHTML,
            });

            const hasAnswer = Boolean(result.answer);
            const hasHtml = result.lastHTML !== null;

            // 按规范落地到对话与项目
            if (hasAnswer && hasHtml) {
                // 有文案 + 有代码：文字回答 + 标记代码更新
                if (assistantPlaceholder) {
                    updateMessage(projectId, assistantPlaceholder.id, {
                        content: result.answer ?? "",
                        kind: "chat",
                        status: "done",
                    });
                }
                appendMessage(projectId, {
                    role: "assistant",
                    content: "",
                    kind: "update",
                    status: "done",
                });
            } else if (hasAnswer) {
                // 纯闲聊 / 问答
                if (assistantPlaceholder) {
                    updateMessage(projectId, assistantPlaceholder.id, {
                        content: result.answer ?? "",
                        kind: "chat",
                        status: "done",
                    });
                }
            } else {
                // 只有代码：助手侧记录标记为页面更新，不展示 html
                if (assistantPlaceholder) {
                    updateMessage(projectId, assistantPlaceholder.id, {
                        content: "",
                        kind: "update",
                        status: "done",
                    });
                }
            }

            updateProject(projectId, {
                ...(hasHtml ? { lastHTML: result.lastHTML ?? project.lastHTML } : {}),
                status: hasHtml ? "ready" : project.lastHTML ? "ready" : "empty",
                error: undefined,
                ...(hasHtml ? { previewUrl: `${Math.random().toString(36).slice(2, 6)}.demo` } : {}),
            });

            if (hasHtml) setTab("preview");
            showToast(hasHtml ? "页面代码已更新" : "已回复");
        } catch (error) {
            const message = error instanceof Error ? error.message : "处理失败，请稍后重试";
            console.error("[Chat] 失败:", message);
            if (assistantPlaceholder) {
                updateMessage(projectId, assistantPlaceholder.id, {
                    content: message,
                    status: "failed",
                });
            }
            updateProject(projectId, {
                status: project.lastHTML ? "ready" : "failed",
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
        deleteProject(activeProject.id);
        setTab("preview");
        showToast(`已删除项目「${name}」`);
    };

    return (
        <div className="flex-1 min-h-0 flex w-full workspace-glow">
            <ChatPanel
                projects={projects}
                activeProject={activeProject}
                onSelectProject={handleSelectProject}
                onCreateProject={() => setModalOpen(true)}
                onSend={handleSend}
                sending={sending}
            />
            <PreviewPanel
                project={activeProject}
                tab={tab}
                onTabChange={setTab}
                onRetry={handleRetry}
                onDelete={handleDeleteProject}
                onToast={showToast}
            />
            <NewProjectModal
                open={modalOpen}
                onCancel={() => setModalOpen(false)}
                onConfirm={handleCreateProject}
            />
            <Toast text={toast} />
        </div>
    );
};

export default Main;
