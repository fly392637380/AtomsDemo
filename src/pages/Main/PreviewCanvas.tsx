import { DeviceMode } from "./types";
import PreviewIframe from "@/components/PreviewIframe";
import { ExternalLink, Lock, RotateCw } from "@/components/icons";

const DEVICE_WIDTH: Record<DeviceMode, string> = {
    desktop: "w-full",
    tablet: "w-768 max-w-full",
    mobile: "w-390 max-w-full",
};

type PreviewCanvasProps = {
    url: string;
    html: string;
    device: DeviceMode;
    /** 项目 id，用于给生成页面注入按项目隔离的存储桥 */
    storageKey?: string;
    onRefresh: () => void;
    onOpenExternal: () => void;
};

// iframe 容器：srcDoc 渲染持久化保存的 HTML + 设备宽度切换
const PreviewCanvas = ({ url, html, device, storageKey, onRefresh, onOpenExternal }: PreviewCanvasProps) => {
    return (
        <div className={`h-full mx-auto flex flex-col transition-[width] duration-300 ${DEVICE_WIDTH[device]}`}>
            <div className="flex-1 min-h-0 rounded-xl overflow-hidden border border-line bg-[#0a0a0c] shadow-[0_28px_70px_rgba(0,0,0,0.55)] flex flex-col">
                <div className="shrink-0 h-34 flex items-center gap-12 px-12 border-b border-line bg-[#101014]">
                    <div className="flex items-center gap-4 shrink-0">
                        <span className="w-6 h-6 rounded-full bg-[#2a2a30]" />
                        <span className="w-6 h-6 rounded-full bg-[#2a2a30]" />
                        <span className="w-6 h-6 rounded-full bg-[#2a2a30]" />
                    </div>
                    <div className="flex-1 min-w-0 flex items-center gap-6 h-22 px-9 rounded-md bg-[#08080a] border border-line/80">
                        <Lock size={10} className="text-emerald-400/70 shrink-0" />
                        <span className="flex-1 truncate text-[9.5px] text-muted/80 tracking-[0.02em]">{url}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={onRefresh}
                            className="grid place-items-center w-22 h-22 rounded-md text-muted hover:text-white hover:bg-white/5 transition-colors"
                            aria-label="刷新预览"
                        >
                            <RotateCw size={11} />
                        </button>
                        <button
                            type="button"
                            onClick={onOpenExternal}
                            className="grid place-items-center w-22 h-22 rounded-md text-muted hover:text-white hover:bg-white/5 transition-colors"
                            aria-label="新窗口打开预览"
                        >
                            <ExternalLink size={11} />
                        </button>
                    </div>
                </div>
                <PreviewIframe
                    html={html}
                    title={`${url} 应用预览`}
                    emptyTitle="该记录暂无 HTML 产物"
                    storageKey={storageKey}
                    className="w-full flex-1 min-h-0"
                />
            </div>
            <div className="shrink-0 h-22 flex items-center justify-center gap-6 text-[8.5px] tracking-[0.1em] uppercase text-muted/40">
                <span className="w-3 h-3 rounded-full bg-emerald-400/60" />
                Sandboxed Preview · {device === "desktop" ? "1440px" : device === "tablet" ? "768px" : "390px"}
            </div>
        </div>
    );
};

export default PreviewCanvas;
