export interface EnvConfigType {
    env: string;
    mainUrl: string;
}

export const configs: { [env: string]: EnvConfigType } = {
    test: {
        env: "test",
        mainUrl: "",
    },
    production: {
        env: "production",
        mainUrl: "",
    },
};

export const getEnvConfig = (env = "production"): EnvConfigType => {
    if (location.href.includes("localhost")) {
        return configs.test;
    }
    return configs[env];
};

// 生成接口配置：前端请求同源 /api，由 Vite（开发）或 Nginx（生产）透明转发到 DeepSeek
// 项目不内置、不托管任何 API Key，Key 由用户在页面顶部输入并随请求头透传
export interface AiConfigType {
    /** 同源转发路径，转发目标固定为 {baseUrl}/v1/messages */
    generatePath: string;
    apiVersion: string;
    model: string;
    maxTokens: number;
    /** 生成整页 HTML 通常需要数十秒 */
    timeoutMs: number;
}

export const aiConfig: AiConfigType = {
    generatePath: "/api/v1/messages",
    apiVersion: "2023-06-01",
    model: "deepseek-flash",
    maxTokens: 8192,
    timeoutMs: 180_000,
};
