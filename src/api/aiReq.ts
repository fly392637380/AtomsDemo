// 单次对话请求：把完整对话 + lastHTML 一起发给模型，强制返回 JSON { answer, lastHTML }
// 请求经同源 /api 转发（开发期 Vite proxy / 生产期 Nginx），API Key 由用户输入并随请求头透传
import axios from "axios";
import { aiConfig } from "@/utils/config";
import { AnthropicErrorResp, AnthropicMessageResp, ChatParams, ChatResult } from "./aiType";

export class AiRequestError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "AiRequestError";
    }
}

const MAX_PARSE_ATTEMPTS = 3;

const RETRY_HINT =
    "上一次你的输出格式不符合要求，请严格只输出 JSON，不要额外解释、markdown、代码块标记";

// 页面必须能独立运行在 srcdoc iframe 中，同时规避锚点/相对链接跳走的问题
const RUNTIME_RULES = `【运行环境：非常重要】
生成的页面会被放进一个 srcdoc iframe 中预览：
1. 它没有服务器，没有路由，只有当前这一个 HTML 文件。
2. 绝对禁止使用 href="#xxx" 这类锚点链接做页面内跳转 —— 在 srcdoc 环境下会导致整个页面跳转空白。
3. 需要页内跳转时，写 button/a 并绑定 JS 的 scrollIntoView，或直接切换显示的内容区块。
4. 禁止使用相对路径链接（如 href="/about"、href="page.html"）和表单默认提交。
5. 不发起任何网络请求（fetch / axios / XMLHttpRequest / WebSocket 一律禁止）。

【数据持久化】
1. 可以使用 localStorage 与 sessionStorage 保存用户数据，预览环境已按项目隔离并支持刷新后保留，请放心使用。
2. 读取时必须容错：用 try/catch 包裹，并给 JSON.parse 提供默认值，避免脏数据导致整页脚本崩溃。
3. 禁止使用 indexedDB、cookie、Service Worker —— 预览环境不支持，会导致报错或数据丢失。
4. 如果应用是数据类（待办、记账、笔记、收藏等），请务必做持久化，并在界面上如实说明数据存放位置。

【页面代码要求】
1. 必须是一个完整的 HTML 文档，以 <!doctype html> 开头、以 </html> 结尾。
2. 所有 CSS 写在 <style> 内、所有 JS 写在 <script> 内，全部内联。
3. 禁止引用任何外部资源：不允许外链 CSS/JS、CDN、字体文件、图片文件或接口请求。
4. 需要图片时用 CSS 渐变、内联 SVG 或 emoji；需要字体时用系统字体栈。
5. 页面必须完整可用：有真实内容与可交互逻辑，不能是空壳或占位符。
6. 使用响应式布局，1440px 桌面与 390px 移动端均正常显示；中文需求用中文文案。
7. 多页面需求：每个页面都要有真实内容，用 JS 切换显示并高亮当前导航项。`;

const buildSystemPrompt = () => `你是一名资深前端工程师兼 UI 设计师，通过多轮对话帮用户构建网页应用。

${RUNTIME_RULES}

【对话历史中的页面代码】
助手的历史消息里可能出现页面代码区块：
- 标注【当前页面代码】的是当前生效版本，请在此基础上按用户新要求修改；
- 标注【历史HTML】的只是更早版本，内容已被省略以节省上下文，不要据此还原代码；
- 如果历史里没有任何页面代码区块，说明这是首次生成。

【输出格式：必须严格遵守】
你必须只输出一个 JSON 对象，不允许输出任何其它文字，不允许使用 markdown 代码块标记。
JSON 结构固定为：
{ "answer": string | null, "lastHTML": string | null }

字段规则：
1. 纯闲聊、文字问答、咨询：只填充 answer 为你的回答文本，lastHTML 必须是 null。
2. 需要生成或修改页面：lastHTML 必须是本轮产出的完整页面代码字符串；如果有配套说明文字，可以同时填充 answer，否则 answer 为 null。
3. lastHTML 为字符串时，必须包含完整 HTML（转义为合法 JSON 字符串），不要只给片段或 diff。
4. 用户没有明确要求改动的部分，保持原有设计、文案与交互不变。
5. 只输出 JSON，不要在 JSON 前后添加任何解释。`;

// 把对话列表合并成合法的 Anthropic messages（相邻同角色合并，避免接口报错）
const buildMessages = (history: ChatParams["history"]) => {
    const merged: { role: "user" | "assistant"; content: string }[] = [];
    history.forEach((turn) => {
        const content = turn.content.trim();
        if (!content) return;
        const last = merged[merged.length - 1];
        if (last && last.role === turn.role) {
            last.content = `${last.content}\n\n${content}`;
        } else {
            merged.push({ role: turn.role, content });
        }
    });
    // 接口要求以 user 开头：若首条是 assistant，补一句占位
    if (merged.length === 0) merged.push({ role: "user", content: "你好" });
    if (merged[0].role === "assistant") merged.unshift({ role: "user", content: "继续" });
    return merged;
};

const requestOnce = async (
    apiKey: string,
    history: ChatParams["history"],
    withRetryHint: boolean,
): Promise<string> => {
    const messages = buildMessages(history);
    if (withRetryHint) {
        const last = messages[messages.length - 1];
        last.content = `${last.content}\n\n${RETRY_HINT}`;
    }

    const res = await axios.post<AnthropicMessageResp>(
        aiConfig.generatePath,
        {
            model: aiConfig.model,
            max_tokens: aiConfig.maxTokens,
            temperature: 0.7,
            // 关闭思考，否则 token 会被思考内容占满
            thinking: { type: "disabled" },
            system: buildSystemPrompt(),
            messages,
        },
        {
            headers: {
                "x-api-key": apiKey,
                "anthropic-version": aiConfig.apiVersion,
                "Content-Type": "application/json",
            },
            timeout: aiConfig.timeoutMs,
        },
    );

    const blocks = res.data?.content;
    if (!Array.isArray(blocks)) throw new AiRequestError("模型返回结构异常，请稍后重试");
    return blocks
        .filter((block) => block.type === "text")
        .map((block) => (block as { text: string }).text ?? "")
        .join("")
        .trim();
};

// 去掉可能的 markdown 围栏，尽量拿到 JSON 主体
const stripFence = (raw: string) => {
    const text = raw.trim();
    const fenceMatch = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
    return fenceMatch ? fenceMatch[1].trim() : text;
};

/** 解析 { answer, lastHTML }；结构不合法时返回 null 触发重试 */
export const parseChatResult = (raw: string): ChatResult | null => {
    const body = stripFence(raw);
    let parsed: unknown;
    try {
        parsed = JSON.parse(body);
    } catch {
        // 模型偶尔会夹带前后文字，尝试截取第一个 { 到最后一个 }
        const start = body.indexOf("{");
        const end = body.lastIndexOf("}");
        if (start === -1 || end <= start) return null;
        try {
            parsed = JSON.parse(body.slice(start, end + 1));
        } catch {
            return null;
        }
    }

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const record = parsed as Record<string, unknown>;
    if (!("answer" in record) && !("lastHTML" in record)) return null;

    const answer = record.answer;
    const lastHTML = record.lastHTML;
    if (answer !== null && answer !== undefined && typeof answer !== "string") return null;
    if (lastHTML !== null && lastHTML !== undefined && typeof lastHTML !== "string") return null;

    const answerText = typeof answer === "string" && answer.trim() ? answer.trim() : null;
    let html: string | null = null;
    if (typeof lastHTML === "string" && lastHTML.trim()) {
        // 兜底：模型可能仍给 HTML 套了代码围栏
        let candidate = lastHTML.trim();
        const fence = candidate.match(/^```(?:html)?\s*([\s\S]*?)\s*```$/i);
        if (fence) candidate = fence[1].trim();
        // 至少要有 HTML 标签，否则视为格式异常
        if (!/<[a-zA-Z!/]/.test(candidate)) return null;
        html = candidate;
    }

    // 两个字段都为空，说明模型偷懒了，按格式异常处理
    if (!answerText && !html) return null;

    return { answer: answerText, lastHTML: html };
};

export const sendChat = async ({ apiKey, history }: ChatParams): Promise<ChatResult> => {
    let attempts = 0;
    try {
        while (attempts < MAX_PARSE_ATTEMPTS) {
            const raw = await requestOnce(apiKey, history, attempts > 0);
            const parsed = parseChatResult(raw);
            if (parsed) {
                console.log(`[AI] 对话成功（第 ${attempts + 1} 次请求）`);
                return parsed;
            }
            attempts += 1;
            console.warn(`[AI] JSON 解析失败，已重试 ${attempts} 次`);
        }
        throw new AiRequestError("模型返回格式异常，请重新描述你的需求");
    } catch (error) {
        if (error instanceof AiRequestError) throw error;

        if (axios.isAxiosError(error)) {
            if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
                throw new AiRequestError("请求超时，请稍后重试或缩短需求描述");
            }
            if (!error.response) {
                throw new AiRequestError("网络异常，无法连接模型服务，请检查网络后重试");
            }
            const status = error.response.status;
            const parsed = error.response.data as AnthropicErrorResp | undefined;
            const apiMessage = parsed?.error?.message ?? null;
            if (status === 401 || status === 403) {
                throw new AiRequestError("API Key 无效或已失效，请检查顶部输入框");
            }
            if (status === 429) {
                throw new AiRequestError("请求过于频繁，请稍后重试");
            }
            if (status >= 500) {
                throw new AiRequestError("模型服务暂时不可用，请稍后重试");
            }
            throw new AiRequestError(apiMessage ?? `模型服务返回错误（HTTP ${status}）`);
        }

        console.error("[AI] 未知错误:", error);
        throw new AiRequestError("处理失败，请稍后重试");
    }
};
