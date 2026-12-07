/**
 * 导出项目为可直接双击运行的单文件 HTML。
 *
 * 注意：预览用的 iframe 里注入过两段工作台脚本——导航守卫与存储桥。
 * 它们只在预览环境有意义，导出时必须剥离，否则产物会夹带工作台逻辑：
 * - 导航守卫会把锚点点击改写成 scrollIntoView
 * - 存储桥会把数据写到 postMessage，脱离工作台后就无人接收
 * 剥离后，导出文件使用浏览器原生 localStorage，双击打开即可正常持久化。
 */

import { STORAGE_BRIDGE_MARKER } from "./storageBridge";

const GUARD_MARKER = "blocked in-page navigation";

// 移除预览时注入的工作台脚本（<script> 内含对应 marker）
const stripInjectedScripts = (html: string): string => {
    if (!html.includes(GUARD_MARKER) && !html.includes(STORAGE_BRIDGE_MARKER)) return html;
    return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (block) =>
        block.includes(GUARD_MARKER) || block.includes(STORAGE_BRIDGE_MARKER) ? "" : block,
    );
};

// 文件名里去掉 Windows / macOS 不允许的字符（含控制字符）
const sanitizeFileName = (name: string): string => {
    const cleaned = name
        .split("")
        // 逐个字符过滤：非法符号与控制字符
        .filter((char) => !'<>:"/\\|?*'.includes(char) && char.charCodeAt(0) >= 32)
        .join("")
        .replace(/\s+/g, " ")
        .trim();
    return (cleaned || "page").slice(0, 60);
};

export const buildExportFileName = (projectName: string): string => `${sanitizeFileName(projectName)}.html`;

/**
 * 下载 HTML 文件。
 * 使用 Blob + a[download]，纯前端完成，不依赖任何服务端。
 */
export const downloadHtml = (html: string, projectName: string): void => {
    const content = stripInjectedScripts(html);
    // 补 UTF-8 BOM，避免个别浏览器/编辑器按本地编码打开中文乱码
    const blob = new Blob(["\uFEFF", content], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = buildExportFileName(projectName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // 交给浏览器完成下载后再释放
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/** 导出前校验：没有代码时不下载 */
export const canExport = (html: string | undefined | null): boolean =>
    Boolean(html && html.trim().length > 0);
