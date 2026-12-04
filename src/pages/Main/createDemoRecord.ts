import { NewHistoryInput } from "@/store/historyStore";
import { formatDateTime } from "./format";
import { ACCENT_PALETTE, pickTemplate, renderTemplate, TEST_TEMPLATES } from "./templates";

// 从提示词截取一个短标题，避免列表里出现超长文案
const titleFromPrompt = (prompt: string) => {
    const normalized = prompt.replace(/\s+/g, " ").trim();
    if (!normalized) return "未命名应用";
    return normalized.length > 18 ? `${normalized.slice(0, 18)}…` : normalized;
};

type CreateDemoRecordOptions = {
    prompt: string;
    createdAt?: number;
    /** 覆盖默认标题（种子记录使用模板标题） */
    title?: string;
    /** 覆盖强调色，不传则使用轮换调色板 */
    accent?: string;
    /** 覆盖预览地址，不传则按模板 id + 短码生成 */
    previewUrl?: string;
};

let fallbackCursor = 0;

// 暂不接入 AI：根据提示词选一套写死的 HTML 模板，渲染成一条可持久化的记录
export const createDemoRecord = ({
    prompt,
    createdAt,
    title,
    accent,
    previewUrl,
}: CreateDemoRecordOptions): NewHistoryInput => {
    const now = createdAt ?? Date.now();
    const template = pickTemplate(prompt, fallbackCursor++);
    const finalTitle = title ?? titleFromPrompt(prompt);
    const finalAccent = accent ?? ACCENT_PALETTE[fallbackCursor % ACCENT_PALETTE.length];

    return {
        title: finalTitle,
        prompt,
        previewUrl: previewUrl ?? `${template.id}-${now.toString(36).slice(-4)}.demo`,
        html: renderTemplate(template.html, { title: finalTitle, accent: finalAccent, time: formatDateTime(now) }),
        status: "ready",
        createdAt: now,
    };
};

// 首次进入时的演示数据：三套模板各一条，时间依次拉开
export const createSeedRecords = (): NewHistoryInput[] => {
    const now = Date.now();
    const offsets = [10 * 60 * 1000, 60 * 60 * 1000, 26 * 60 * 60 * 1000];
    return TEST_TEMPLATES.map((template, index) =>
        createDemoRecord({
            prompt: template.prompt,
            createdAt: now - offsets[index],
            title: template.title,
            accent: template.accent,
            previewUrl: template.previewUrl,
        }),
    );
};
