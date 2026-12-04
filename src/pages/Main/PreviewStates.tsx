import { PROMPT_EXAMPLES } from "./promptExamples";
import { AlertTriangle, Loader2, Sparkles, Wand2 } from "@/components/icons";

const shimmer =
    "bg-[linear-gradient(90deg,#17171b_25%,#222228_37%,#17171b_63%)] bg-[length:400%_100%] animate-shimmer";

export const PreviewLoading = () => {
    return (
        <div className="h-full mx-auto w-full rounded-xl overflow-hidden border border-line bg-[#0a0a0c] flex flex-col">
            <div className="shrink-0 h-34 flex items-center gap-12 px-12 border-b border-line bg-[#101014]">
                <div className="flex items-center gap-4">
                    <span className="w-6 h-6 rounded-full bg-[#2a2a30]" />
                    <span className="w-6 h-6 rounded-full bg-[#2a2a30]" />
                    <span className="w-6 h-6 rounded-full bg-[#2a2a30]" />
                </div>
                <div className={`h-22 flex-1 rounded-md ${shimmer}`} />
            </div>
            <div className="flex-1 min-h-0 relative p-24 overflow-hidden">
                <div className={`h-14 w-[34%] rounded-md ${shimmer}`} />
                <div className="mt-14 grid grid-cols-[1.05fr_0.95fr] gap-24">
                    <div>
                        <div className={`h-38 w-[80%] rounded-lg ${shimmer}`} />
                        <div className={`mt-12 h-38 w-[64%] rounded-lg ${shimmer}`} />
                        <div className={`mt-20 h-10 w-[90%] rounded ${shimmer}`} />
                        <div className={`mt-8 h-10 w-[72%] rounded ${shimmer}`} />
                        <div className={`mt-24 h-30 w-110 rounded-full ${shimmer}`} />
                    </div>
                    <div className={`h-240 rounded-2xl border border-line/60 ${shimmer}`} />
                </div>
                <div className="absolute inset-x-0 bottom-0 h-120 bg-gradient-to-t from-[#08080a] via-[#08080a]/85 to-transparent pointer-events-none" />
                <div className="absolute left-24 right-24 bottom-18 flex items-center gap-12 rounded-xl border border-line bg-[#0d0d11]/95 backdrop-blur px-16 py-12">
                    <span className="grid place-items-center w-30 h-30 rounded-full bg-accent/10 text-accent shrink-0">
                        <Loader2 size={14} className="animate-spin" />
                    </span>
                    <div className="flex-1 min-w-0">
                        <div className="text-[11px] text-white">正在生成页面结构…</div>
                        <div className="mt-3 text-[9.5px] text-muted/70">
                            理解需求 → 规划布局 → 生成组件代码 → 注入沙箱预览
                        </div>
                    </div>
                    <span className="shrink-0 text-[9px] tracking-[0.12em] uppercase text-accent/80">Generating</span>
                </div>
            </div>
        </div>
    );
};

export const CodeSkeleton = () => {
    const widths = [42, 68, 24, 56, 78, 34, 62, 48, 70, 28, 58, 44, 66, 30];
    return (
        <div className="h-full rounded-xl border border-line bg-[#0a0a0d] p-18 flex flex-col gap-9">
            {widths.map((width, index) => (
                <div key={index} className="flex items-center gap-12">
                    <span className="w-16 text-right text-[9px] text-muted/20 select-none">{index + 1}</span>
                    <span className={`h-8 rounded ${shimmer}`} style={{ width: `${width}%` }} />
                </div>
            ))}
            <div className="mt-auto flex items-center gap-8 text-[10px] text-accent/80">
                <Loader2 size={12} className="animate-spin" />
                正在写代码…
            </div>
        </div>
    );
};

type PreviewEmptyProps = {
    onUseExample: (prompt: string) => void;
};

export const PreviewEmpty = ({ onUseExample }: PreviewEmptyProps) => {
    return (
        <div className="h-full flex items-center justify-center overflow-y-auto py-24">
            <div className="w-full max-w-[520px] px-24 text-center animate-fade-up">
                <div className="mx-auto grid place-items-center w-52 h-52 rounded-2xl border border-line bg-elevated">
                    <Wand2 size={22} className="text-accent" />
                </div>
                <h2 className="mt-18 text-[16px] font-semibold text-white tracking-[0.01em]">
                    开始构建你的第一个应用
                </h2>
                <p className="mt-7 text-[10.5px] leading-[1.8] text-muted/80">
                    在左侧描述你的想法，智能体会生成可运行页面；也可以先选择一条历史记录查看效果。
                </p>
                <div className="mt-20 grid grid-cols-3 gap-8 text-left">
                    {PROMPT_EXAMPLES.map((example) => (
                        <button
                            key={example.label}
                            type="button"
                            onClick={() => onUseExample(example.prompt)}
                            className="group rounded-lg border border-line bg-panel px-11 py-10 hover:border-accent/40 hover:bg-accent/[0.04] transition-colors"
                        >
                            <span className="flex items-center justify-between text-[9px] tracking-[0.08em] uppercase text-muted/60">
                                <span className="truncate">{example.label}</span>
                                <Sparkles size={10} className="text-accent/50 group-hover:text-accent shrink-0" />
                            </span>
                            <span className="mt-7 block text-[10px] leading-[1.65] text-white/80 line-clamp-2">
                                {example.prompt}
                            </span>
                        </button>
                    ))}
                </div>
                <div className="mt-18 inline-flex items-center gap-6 text-[9px] text-muted/50">
                    <span className="w-16 h-px bg-line" />
                    或从左侧历史记录中选择
                    <span className="w-16 h-px bg-line" />
                </div>
            </div>
        </div>
    );
};

type PreviewErrorProps = {
    title?: string;
    description: string;
    onRetry: () => void;
};

export const PreviewError = ({ title = "生成失败", description, onRetry }: PreviewErrorProps) => {
    return (
        <div className="h-full flex items-center justify-center">
            <div className="max-w-[380px] px-24 text-center">
                <div className="mx-auto grid place-items-center w-48 h-48 rounded-full border border-red-400/20 bg-red-400/[0.06]">
                    <AlertTriangle size={20} className="text-red-400/80" />
                </div>
                <h3 className="mt-16 text-[14px] font-semibold text-white">{title}</h3>
                <p className="mt-7 text-[10.5px] leading-[1.8] text-muted/75">{description}</p>
                <div className="mt-16 flex items-center justify-center gap-8">
                    <button
                        type="button"
                        onClick={onRetry}
                        className="h-30 px-16 rounded-full bg-white text-black text-[10.5px] font-medium hover:bg-accent-soft transition-colors"
                    >
                        重新生成
                    </button>
                    <button
                        type="button"
                        onClick={onRetry}
                        className="h-30 px-16 rounded-full border border-line text-[10.5px] text-muted hover:text-white hover:border-white/25 transition-colors"
                    >
                        查看日志
                    </button>
                </div>
            </div>
        </div>
    );
};
