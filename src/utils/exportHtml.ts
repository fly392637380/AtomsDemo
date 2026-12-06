/**
 * 导出项目为可直接双击运行的单文件 HTML。
 *
 * 注意：预览用的 iframe 里注入了导航守卫脚本，那份脚本是预览环境专用的，
 * 导出时要剥离掉，保证产物干净、不夹带工作台逻辑。
 */

const GUARD_MARKER = "blocked in-page navigation";

// 移除预览时注入的导航守卫（<script> 内含 marker）
const stripPreviewGuard = (html: string): string => {
    if (!html.includes(GUARD_MARKER)) return html;
    return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (block) =>
        block.includes(GUARD_MARKER) ? "" : block,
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
    const content = stripPreviewGuard(html);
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
