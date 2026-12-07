/** 用户在页面顶部输入的 Key，随请求头透传；前端/转发层都不保存 */
export type ChatTurn = {
    role: "user" | "assistant";
    content: string;
};

export type ChatParams = {
    apiKey: string;
    /**
     * 完整对话历史（含本轮最新的用户消息）。
     * 助手轮次里已按规则压缩：仅当前版本保留完整代码，历史版本替换为旧版本占位。
     */
    history: ChatTurn[];
};

/** 模型被强制要求的 JSON 结构 */
export type ChatResult = {
    answer: string | null;
    lastHTML: string | null;
};

export type AnthropicTextBlock = {
    type: "text";
    text: string;
};

export type AnthropicContentBlock = AnthropicTextBlock | { type: string; [key: string]: unknown };

export type AnthropicMessageResp = {
    id: string;
    type: "message";
    role: "assistant";
    model: string;
    content: AnthropicContentBlock[];
    stop_reason: string | null;
    usage?: {
        input_tokens: number;
        output_tokens: number;
    };
};

export type AnthropicErrorResp = {
    type: "error";
    error: {
        type: string;
        message: string;
    };
};
