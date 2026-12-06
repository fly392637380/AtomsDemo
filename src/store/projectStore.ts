// 项目数据层：一个项目 = 时序对话列表 + lastHTML（当前生效页面代码）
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
    /** chat = 文字回答；update = 页面代码更新（不展示 html，只显示"更新代码"） */
    kind?: "chat" | "update";
    status?: "pending" | "done" | "failed";
};

export type Project = {
    id: string;
    name: string;
    createdAt: number;
    updatedAt: number;
    /** 预览地址栏展示用 */
    previewUrl: string;
    /** 当前生效的页面代码 */
    lastHTML: string;
    status: ProjectStatus;
    error?: string;
    messages: ChatMessage[];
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
    seedProjects: () => void;
};

export const PROJECTS_STORAGE_KEY = "atoms-demo-projects";
const LEGACY_HISTORY_KEY = "atoms-demo-history";
const STORAGE_VERSION = 2;

const newId = () => uuidv4();

// 首次进入的演示项目：三套内置模板
const createSeedProjects = (): Project[] => {
    const now = Date.now();
    const offsets = [10 * 60 * 1000, 60 * 60 * 1000, 26 * 60 * 60 * 1000];
    return TEST_TEMPLATES.map((template, index) => {
        const createdAt = now - offsets[index];
        const lastHTML = renderTemplate(template.html, {
            title: template.title,
            accent: template.accent,
            time: formatDateTime(createdAt),
        });
        return {
            id: newId(),
            name: template.title,
            createdAt,
            updatedAt: createdAt,
            previewUrl: template.previewUrl,
            lastHTML,
            status: "ready" as ProjectStatus,
            source: "template" as const,
            messages: [
                { id: newId(), role: "user" as const, content: template.prompt, createdAt, status: "done" as const },
                {
                    id: newId(),
                    role: "assistant" as const,
                    content: "更新代码",
                    kind: "update" as const,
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
            const lastHTML = record.html ?? "";
            const messages: ChatMessage[] = [
                { id: newId(), role: "user", content: record.prompt ?? "", createdAt, status: "done" },
            ];
            if (lastHTML) {
                messages.push({
                    id: newId(),
                    role: "assistant",
                    content: "更新代码",
                    kind: "update",
                    status: "done",
                    createdAt,
                });
            }
            return {
                id: record.id ?? newId(),
                name,
                createdAt,
                updatedAt: createdAt,
                previewUrl: record.previewUrl ?? "sandbox://migrated",
                lastHTML,
                status: lastHTML ? "ready" : record.status === "failed" ? "failed" : "empty",
                error: record.error,
                messages,
                source: record.source,
            };
        });
    } catch (error) {
        console.warn("[projects] 旧数据迁移失败:", error);
        return [];
    }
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
                    lastHTML: "",
                    status: "empty",
                    messages: [],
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
                const state = persisted as { projects?: Array<Project & { html?: string }> } | undefined;
                if (!state?.projects) return persisted as ProjectsState;
                // v1 用 html 字段，v2 改为 lastHTML；消息 kind 也从 generate 改为 update
                if (version < 2) {
                    return {
                        ...state,
                        projects: state.projects.map((project) => ({
                            ...project,
                            lastHTML: project.lastHTML ?? project.html ?? "",
                            messages: (project.messages ?? []).map((msg) => ({
                                ...msg,
                                kind: msg.kind === ("generate" as string) ? "update" : msg.kind,
                                content: msg.content === "更新代码" ? msg.content : msg.content,
                            })),
                        })),
                    } as ProjectsState;
                }
                return state as ProjectsState;
            },
        },
    ),
);
