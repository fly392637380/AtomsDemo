import { useEffect, useMemo, useRef, useState } from "react";
import { LayoutTemplate, Loader2 } from "./icons";
import { injectNavigationGuard } from "@/utils/previewGuard";
import {
    STORAGE_BRIDGE_MESSAGE,
    clearAppStorageArea,
    injectStorageBridge,
    writeAppStorageEntry,
} from "@/utils/storageBridge";

/**
 * Demo 级沙箱策略：
 * - allow-scripts: 允许生成页面执行自身脚本
 * - allow-forms / allow-modals / allow-popups: 保留表单与弹窗等基础交互
 * - 刻意不开启 allow-same-origin: iframe 落到 opaque origin，内部脚本无法触碰父页面
 */
export const DEMO_IFRAME_SANDBOX = "allow-scripts allow-forms allow-modals allow-popups";

type PreviewIframeProps = {
    /** 完整 HTML 字符串，通过 srcDoc 注入 */
    html: string;
    /** iframe 可访问名称，同时用于加载态/空态的标题文案 */
    title?: string;
    /** 外层容器样式，尺寸由调用方决定 */
    className?: string;
    sandbox?: string;
    emptyTitle?: string;
    emptyDescription?: string;
    /**
     * 存储命名空间（传项目 id）。开启后向页面注入 localStorage/sessionStorage 垫片，
     * 数据按项目隔离并持久化到父页面，刷新后自动恢复。不传则不注入。
     */
    storageKey?: string;
};

// 通用 iframe 预览组件：负责 srcDoc 渲染、加载提示、空内容提示、导航兜底与存储桥
const PreviewIframe = ({
    html,
    title = "应用预览",
    className = "",
    sandbox = DEMO_IFRAME_SANDBOX,
    emptyTitle = "暂无预览内容",
    emptyDescription = "当前还没有可渲染的页面，生成完成后会自动显示在这里。",
    storageKey,
}: PreviewIframeProps) => {
    const isEmpty = useMemo(() => html.trim().length === 0, [html]);
    // 渲染前注入：存储桥要在页面脚本之前，导航守卫放在文档末尾
    const guardedHtml = useMemo(() => {
        const withStorage = storageKey ? injectStorageBridge(html, storageKey) : html;
        return injectNavigationGuard(withStorage);
    }, [html, storageKey]);
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const [loading, setLoading] = useState(!isEmpty);
    // 每次 html 变化都重建 iframe，确保加载态重新出现且不残留上一个文档
    const [renderKey, setRenderKey] = useState(0);

    // 接收生成页面的存储写入请求，落库到父页面
    useEffect(() => {
        if (!storageKey) return;

        const handleMessage = (event: MessageEvent) => {
            // opaque origin 下 event.origin 为 "null"，只能靠 source + projectId 双重校验
            if (event.source !== iframeRef.current?.contentWindow) return;
            const data = event.data as
                | {
                      type?: string;
                      projectId?: string;
                      area?: string;
                      action?: string;
                      key?: string | null;
                      value?: string | null;
                  }
                | undefined;
            if (!data || data.type !== STORAGE_BRIDGE_MESSAGE) return;
            if (data.projectId !== storageKey) return;
            if (data.area !== "local" && data.area !== "session") return;

            if (data.action === "set" && typeof data.key === "string" && typeof data.value === "string") {
                writeAppStorageEntry(storageKey, data.area, data.key, data.value);
            } else if (data.action === "remove" && typeof data.key === "string") {
                writeAppStorageEntry(storageKey, data.area, data.key, null);
            } else if (data.action === "clear") {
                clearAppStorageArea(storageKey, data.area);
            }
        };

        window.addEventListener("message", handleMessage);
        return () => window.removeEventListener("message", handleMessage);
    }, [storageKey]);

    useEffect(() => {
        if (isEmpty) {
            setLoading(false);
            return;
        }
        setLoading(true);
        setRenderKey((key) => key + 1);
    }, [html, isEmpty]);

    // 兜底：正常 srcdoc 是 opaque origin，父页面读不到 contentDocument（返回 null）。
    // 一旦能读到文档，说明 iframe 被导航到了同源页面（通常是工作台自身），需要恢复 srcDoc。
    const handleLoad = () => {
        setLoading(false);
        try {
            const doc = iframeRef.current?.contentDocument;
            if (doc) {
                console.warn("[preview] iframe 被导航离开 srcDoc，正在恢复预览");
                setLoading(true);
                setRenderKey((key) => key + 1);
            }
        } catch {
            // 跨源访问抛错属于正常情况（opaque origin）
        }
    };

    if (isEmpty) {
        return (
            <div className={`grid place-items-center bg-[#0a0a0c] ${className}`}>
                <div className="max-w-260 px-24 text-center">
                    <div className="mx-auto grid place-items-center w-44 h-44 rounded-xl border border-line bg-elevated">
                        <LayoutTemplate size={18} className="text-muted/70" />
                    </div>
                    <p className="mt-14 text-[12px] font-medium text-white/80">{emptyTitle}</p>
                    <p className="mt-6 text-[10px] leading-[1.8] text-muted/60">{emptyDescription}</p>
                </div>
            </div>
        );
    }

    return (
        <div className={`relative overflow-hidden bg-[#0a0a0c] ${className}`}>
            <iframe
                ref={iframeRef}
                key={renderKey}
                title={title}
                srcDoc={guardedHtml}
                sandbox={sandbox}
                loading="eager"
                referrerPolicy="no-referrer"
                onLoad={handleLoad}
                className="w-full h-full border-0 bg-white"
            />
            {loading && (
                <div className="absolute inset-0 grid place-items-center bg-[#0a0a0c]">
                    <div className="flex flex-col items-center gap-10">
                        <span className="grid place-items-center w-34 h-34 rounded-full border border-line bg-elevated text-accent">
                            <Loader2 size={14} className="animate-spin" />
                        </span>
                        <span className="text-[10px] tracking-[0.12em] uppercase text-muted/70">
                            正在加载预览…
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PreviewIframe;
