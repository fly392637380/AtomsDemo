import { useState } from "react";
import { useSessionStore } from "@/store/sessionStore";
import { CodingMark, ChevronDown, CheckCircle2, Eye, EyeOff, KeyRound } from "./icons";

// 顶部状态栏：品牌标识 + API Key 输入 + 象征性的 test 用户
const TopBar = () => {
    const apiKey = useSessionStore((s) => s.apiKey);
    const setApiKey = useSessionStore((s) => s.setApiKey);
    const clearApiKey = useSessionStore((s) => s.clearApiKey);
    const [visible, setVisible] = useState(false);

    const handleKeyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setApiKey(e.target.value);
    };

    return (
        <header className="shrink-0 h-56 flex items-center justify-between gap-16 px-20 border-b border-line bg-base/95 backdrop-blur z-20">
            <div className="flex items-center gap-10 min-w-0">
                <div className="flex items-center gap-9">
                    <span className="grid place-items-center w-30 h-30 rounded-lg bg-white text-black">
                        <CodingMark size={19} />
                    </span>
                    <span className="text-[13.5px] font-semibold tracking-[0.02em] text-white whitespace-nowrap">Coding Demo</span>
                    <span className="hidden sm:inline-flex items-center h-19 px-7 rounded-full border border-line text-[9.5px] tracking-[0.14em] uppercase text-muted">
                        Beta
                    </span>
                </div>
                <div className="hidden lg:flex items-center gap-6 pl-16 ml-4 border-l border-line text-[11px] text-muted">
                    <span className="w-5 h-5 rounded-full bg-emerald-400/80 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
                    Sandbox 运行中
                </div>
            </div>

            <div className="flex items-center gap-12">
                <div>deepseek APIKey：</div>
                <label className="hidden md:flex items-center gap-7 h-32 pl-10 pr-6 rounded-lg bg-elevated border border-line focus-within:border-accent/60 transition-colors">
                    <KeyRound size={20} className="text-muted shrink-0" />
                    <input
                        type={visible ? "text" : "password"}
                        value={apiKey}
                        onChange={handleKeyChange}
                        placeholder="输入 API Key"
                        autoComplete="off"
                        spellCheck={false}
                        className="w-300 bg-transparent outline-none text-[11.5px] text-white placeholder:text-muted/70 tracking-[0.02em]"
                    />
                    <button
                        type="button"
                        onClick={() => setVisible((v) => !v)}
                        className="text-muted hover:text-white transition-colors"
                        aria-label={visible ? "隐藏 API Key" : "显示 API Key"}
                    >
                        {visible ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                    {apiKey && (
                        <>
                            <CheckCircle2 size={13} className="text-emerald-400/80" />
                            <button
                                type="button"
                                onClick={clearApiKey}
                                className="text-[9.5px] text-muted/80 hover:text-red-300 transition-colors whitespace-nowrap"
                                aria-label="清除 API Key"
                            >
                                清除
                            </button>
                        </>
                    )}
                </label>

                <div className="hidden sm:flex items-center gap-6 text-[10px] text-muted/80">
                    <span className="w-4 h-4 rounded-full border border-muted/40" />
                    Key 已保存在本地
                </div>

                <div className="w-px h-22 bg-line hidden sm:block" />

                <button
                    type="button"
                    onClick={() => console.log("[TopBar] 用户菜单（占位）")}
                    className="flex items-center gap-8 rounded-full pl-4 pr-8 py-4 hover:bg-elevated transition-colors"
                >
                    <span className="grid place-items-center w-27 h-27 rounded-full bg-gradient-to-br from-accent-soft to-accent-deep text-[11px] font-semibold text-[#241a0d]">
                        T
                    </span>
                    <span className="hidden sm:flex flex-col items-start leading-tight">
                        <span className="text-[11.5px] text-white font-medium">test</span>
                        <span className="text-[9.5px] text-muted">Test User</span>
                    </span>
                    <ChevronDown size={13} className="text-muted ml-2" />
                </button>
            </div>
        </header>
    );
};

export default TopBar;
