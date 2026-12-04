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
    // 配置跨域
    server: {
        port: 8080,
        host: "0.0.0.0",
    },
});
