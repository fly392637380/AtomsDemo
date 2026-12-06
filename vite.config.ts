import react from "@vitejs/plugin-react-swc";
import { resolve } from "path";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [react()],
    // 配置路径别名
    resolve: {
        alias: {
            "@": resolve(__dirname, "src"),
        },
    },
    server: {
        port: 8080,
        host: "0.0.0.0",
        // 开发期把同源 /api 透明转发到 DeepSeek，避免浏览器 CORS
        // 生产环境由 nginx.conf 做同样的转发，前端代码无需区分环境
        proxy: {
            "/api": {
                target: "https://api.deepseek.com/anthropic",
                changeOrigin: true,
                secure: true,
                rewrite: (path) => path.replace(/^\/api/, ""),
            },
        },
    },
});
