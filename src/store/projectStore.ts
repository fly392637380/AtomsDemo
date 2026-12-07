// 项目数据层：一个项目 = 时序对话列表，每轮对话保存自己的 { answer, lastHTML }
// 当前生效的页面 = activeVersionId 指向的那一轮；未指定时取最后一个带 lastHTML 的轮次
// zustand + persist(localStorage)
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { v4 as uuidv4 } from "uuid";
import { renderTemplate, TEST_TEMPLATES } from "@/templates";
import { formatDateTime } from "@/utils/datetime";

export type ProjectStatus = "empty" | "generating" | "ready" | "failed";

export type ChatMessage = {
    id: string;
    role: "user" | "assistant";
    content: string;
    createdAt: number;
    status?: "pending" | "done" | "failed";
    /**
     * 仅 assistant：本轮产出（或修改后）的完整页面代码。
     * 每轮独立保存，用于历史版本恢复；为空表示该轮没有改代码。
     */
    lastHTML?: string;
};

export type Project = {
    id: string;
    name: string;
    createdAt: number;
    updatedAt: number;
    /** 预览地址栏展示用 */
    previewUrl: string;
    status: ProjectStatus;
    error?: string;
    messages: ChatMessage[];
    /** 当前生效的版本：指向某一轮带 lastHTML 的消息 id */
    activeVersionId: string | null;
    source?: "template" | "ai";
};

type ProjectsState = {
    projects: Project[];
    activeId: string | null;
    seeded: boolean;
    createProject: (name: string) => Project;
    selectProject: (id: string | null) => void;
    deleteProject: (id: string) => void;
    appendMessage: (projectId: string, message: Omit<ChatMessage, "id" | "createdAt">) => ChatMessage | null;
    updateMessage: (projectId: string, messageId: string, patch: Partial<ChatMessage>) => void;
    updateProject: (projectId: string, patch: Partial<Omit<Project, "id">>) => void;
    /** 回到某个历史版本（只切指针，不删消息） */
    restoreVersion: (projectId: string, messageId: string) => void;
    /** 截断到指定消息（含），用于从历史版本继续对话 */
    truncateAfter: (projectId: string, messageId: string) => void;
    seedProjects: () => void;
};

export const PROJECTS_STORAGE_KEY = "atoms-demo-projects";
const LEGACY_HISTORY_KEY = "atoms-demo-history";
/** v3：每轮对话保存 lastHTML，项目不再单独存整份代码 */
const STORAGE_VERSION = 3;

const newId = () => uuidv4();

// 首次进入的演示项目：三套内置模板
const createSeedProjects = (): Project[] => {
    const now = Date.now();
    const offsets = [10 * 60 * 1000, 60 * 60 * 1000, 26 * 60 * 60 * 1000];
    return TEST_TEMPLATES.map((template, index) => {
        const createdAt = now - offsets[index];
        const html = renderTemplate(template.html, {
            title: template.title,
            accent: template.accent,
            time: formatDateTime(createdAt),
        });
        const versionId = newId();
        return {
            id: newId(),
            name: template.title,
            createdAt,
            updatedAt: createdAt,
            previewUrl: template.previewUrl,
            status: "ready" as ProjectStatus,
            source: "template" as const,
            activeVersionId: versionId,
            messages: [
                { id: newId(), role: "user" as const, content: template.prompt, createdAt, status: "done" as const },
                {
                    id: versionId,
                    role: "assistant" as const,
                    content: "",
                    lastHTML: html,
                    status: "done" as const,
                    createdAt,
                },
            ],
        };
    });
};

type LegacyRecord = {
    id?: string;
    title?: string;
    prompt?: string;
    createdAt?: number;
    status?: string;
    previewUrl?: string;
    html?: string;
    error?: string;
    source?: "template" | "ai";
};

// 把旧版"历史记录"迁移成项目，避免已生成页面丢失
const readLegacyProjects = (): Project[] => {
    try {
        const raw = localStorage.getItem(LEGACY_HISTORY_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as { state?: { records?: LegacyRecord[] } };
        const records = parsed.state?.records;
        if (!Array.isArray(records) || records.length === 0) return [];

        return records.map((record) => {
            const createdAt = record.createdAt ?? Date.now();
            const name = record.title || "未命名项目";
            const html = record.html ?? "";
            const versionId = newId();
            const messages: ChatMessage[] = [
                { id: newId(), role: "user", content: record.prompt ?? "", createdAt, status: "done" },
            ];
            if (html) {
                messages.push({ id: versionId, role: "assistant", content: "", lastHTML: html, status: "done", createdAt });
            }
            return {
                id: record.id ?? newId(),
                name,
                createdAt,
                updatedAt: createdAt,
                previewUrl: record.previewUrl ?? "sandbox://migrated",
                status: html ? "ready" : record.status === "failed" ? "failed" : "empty",
                error: record.error,
                messages,
                activeVersionId: html ? versionId : null,
                source: record.source,
            };
        });
    } catch (error) {
        console.warn("[projects] 旧数据迁移失败:", error);
        return [];
    }
};

/** 取当前生效的版本消息：优先 activeVersionId，否则退到最后一个带 HTML 的轮次 */
export const getActiveVersion = (project: Project | null | undefined): ChatMessage | null => {
    if (!project) return null;
    const pinned = project.messages.find((msg) => msg.id === project.activeVersionId && Boolean(msg.lastHTML));
    if (pinned) return pinned;
    return [...project.messages].reverse().find((msg) => Boolean(msg.lastHTML)) ?? null;
};

/** 当前生效的页面代码 */
export const getActiveHtml = (project: Project | null | undefined): string =>
    getActiveVersion(project)?.lastHTML ?? "";

/** 所有可恢复的版本（带 HTML 的轮次），index 从 1 开始，用于展示 v1 / v2 */
export const getVersions = (project: Project | null | undefined): Array<{ message: ChatMessage; version: number }> => {
    if (!project) return [];
    let cursor = 0;
    return project.messages
        .filter((msg) => Boolean(msg.lastHTML))
        .map((message) => {
            cursor += 1;
            return { message, version: cursor };
        });
};

// 是否正在查看历史版本（后面还有更新的消息）
export const isViewingHistory = (project: Project | null | undefined): boolean => {
    if (!project) return false;
    const active = getActiveVersion(project);
    if (!active) return false;
    return project.messages[project.messages.length - 1]?.id !== active.id;
};

export const useProjectStore = create<ProjectsState>()(
    persist(
        (set, get) => ({
            projects: [],
            activeId: null,
            seeded: false,
            createProject: (name) => {
                const now = Date.now();
                const project: Project = {
                    id: newId(),
                    name: name.trim() || "未命名项目",
                    createdAt: now,
                    updatedAt: now,
                    previewUrl: "sandbox://new-project",
                    status: "empty",
                    messages: [],
                    activeVersionId: null,
                    source: "ai",
                };
                set((state) => ({ projects: [project, ...state.projects], activeId: project.id, seeded: true }));
                return project;
            },
            selectProject: (id) => set({ activeId: id }),
            deleteProject: (id) =>
                set((state) => {
                    const projects = state.projects.filter((item) => item.id !== id);
                    // 删除的是当前项目时，顺延选中下一个，没有则置空
                    const activeId = state.activeId === id ? (projects[0]?.id ?? null) : state.activeId;
                    return { projects, activeId };
                }),
            appendMessage: (projectId, message) => {
                const target = get().projects.find((item) => item.id === projectId);
                if (!target) return null;
                const record: ChatMessage = { ...message, id: newId(), createdAt: Date.now() };
                set((state) => ({
                    projects: state.projects.map((item) =>
                        item.id === projectId
                            ? { ...item, messages: [...item.messages, record], updatedAt: Date.now() }
                            : item,
                    ),
                }));
                return record;
            },
            updateMessage: (projectId, messageId, patch) =>
                set((state) => ({
                    projects: state.projects.map((item) =>
                        item.id === projectId
                            ? {
                                  ...item,
                                  messages: item.messages.map((msg) =>
                                      msg.id === messageId ? { ...msg, ...patch } : msg,
                                  ),
                              }
                            : item,
                    ),
                })),
            updateProject: (projectId, patch) =>
                set((state) => ({
                    projects: state.projects.map((item) =>
                        item.id === projectId ? { ...item, ...patch, updatedAt: Date.now() } : item,
                    ),
                })),
            restoreVersion: (projectId, messageId) =>
                set((state) => ({
                    projects: state.projects.map((item) => {
                        if (item.id !== projectId) return item;
                        const target = item.messages.find((msg) => msg.id === messageId);
                        if (!target?.lastHTML) return item;
                        return {
                            ...item,
                            activeVersionId: messageId,
                            status: "ready",
                            error: undefined,
                            updatedAt: Date.now(),
                        };
                    }),
                })),
            truncateAfter: (projectId, messageId) =>
                set((state) => ({
                    projects: state.projects.map((item) => {
                        if (item.id !== projectId) return item;
                        const index = item.messages.findIndex((msg) => msg.id === messageId);
                        if (index === -1) return item;
                        return { ...item, messages: item.messages.slice(0, index + 1), updatedAt: Date.now() };
                    }),
                })),
            seedProjects: () =>
                set((state) => {
                    if (state.seeded) return state;
                    // 优先接管旧版历史记录，没有才写入演示模板
                    const legacy = readLegacyProjects();
                    const projects = legacy.length > 0 ? legacy : createSeedProjects();
                    return { projects, activeId: projects[0]?.id ?? null, seeded: true };
                }),
        }),
        {
            name: PROJECTS_STORAGE_KEY,
            version: STORAGE_VERSION,
            partialize: (state) => ({
                projects: state.projects,
                activeId: state.activeId,
                seeded: state.seeded,
            }),
            migrate: (persisted, version) => {
                type PersistedProject = Project & {
                    html?: string;
                    lastHTML?: string;
                    messages?: Array<ChatMessage & { kind?: string }>;
                };
                const state = persisted as { projects?: PersistedProject[] } | undefined;
                if (!state?.projects) return persisted as ProjectsState;
                if (version >= STORAGE_VERSION) return state as ProjectsState;

                // v2 → v3：把项目级 lastHTML 下沉到对应轮次，并标记为当前版本
                return {
                    ...state,
                    projects: state.projects.map((project) => {
                        // 旧版消息上的 kind 字段已废弃，克隆后删掉
                        const legacyMessages = (project.messages ?? []) as Array<ChatMessage & { kind?: string }>;
                        const messages: ChatMessage[] = legacyMessages.map((msg) => {
                            const clone = { ...msg };
                            delete clone.kind;
                            return clone;
                        });
                        const legacyHtml = project.lastHTML ?? project.html ?? "";

                        if (!legacyHtml) {
                            return { ...project, messages, activeVersionId: project.activeVersionId ?? null };
                        }

                        // 找最后一条助手消息承接旧代码；没有就补一条
                        let versionId: string | null = null;
                        for (let i = messages.length - 1; i >= 0; i -= 1) {
                            if (messages[i].role === "assistant" && !messages[i].lastHTML) {
                                messages[i] = { ...messages[i], lastHTML: legacyHtml };
                                versionId = messages[i].id;
                                break;
                            }
                        }
                        if (!versionId) {
                            versionId = newId();
                            messages.push({
                                id: versionId,
                                role: "assistant",
                                content: "",
                                lastHTML: legacyHtml,
                                status: "done",
                                createdAt: project.updatedAt ?? Date.now(),
                            });
                        }

                        // 项目级字段不再使用，克隆后删除
                        const rest = { ...project };
                        delete rest.lastHTML;
                        delete rest.html;
                        return {
                            ...rest,
                            messages,
                            activeVersionId: project.activeVersionId ?? versionId,
                        };
                    }),
                } as ProjectsState;
            },
        },
    ),
);
