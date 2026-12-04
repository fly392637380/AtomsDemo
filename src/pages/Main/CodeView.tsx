import { useMemo, useState } from "react";
import { Copy, FileCode2 } from "@/components/icons";

type CodeFile = { path: string; lang: string; content: string };

type CodeViewProps = {
    html: string;
    title: string;
    onCopy: (code: string) => void;
};

const TOKEN_RE =
    /(<!--[\s\S]*?-->|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|<\/?[A-Za-z][\w-]*|\b(?:html|head|body|style|script|div|section|header|footer|main|nav|h1|h2|p|a|span|strong|em|i|b)\b)/g;

const tokenClass = (token: string) => {
    if (token.startsWith("<!--")) return "text-[#5c6370]";
    if (token.startsWith("<")) return "text-[#7fb3d9]";
    if (/^["']/.test(token)) return "text-[#a8c7a1]";
    return "text-[#c4a7e7]";
};

const renderLine = (line: string) => {
    if (!line) return <span> </span>;
    const nodes: React.ReactNode[] = [];
    let lastIndex = 0;
    let key = 0;
    for (const match of line.matchAll(TOKEN_RE)) {
        const index = match.index ?? 0;
        if (index > lastIndex) nodes.push(<span key={key++}>{line.slice(lastIndex, index)}</span>);
        nodes.push(
            <span key={key++} className={tokenClass(match[0])}>
                {match[0]}
            </span>,
        );
        lastIndex = index + match[0].length;
    }
    if (lastIndex < line.length) nodes.push(<span key={key++}>{line.slice(lastIndex)}</span>);
    return nodes;
};

// 代码标签页：直接展示当前选中记录持久化的 HTML 产物
const CodeView = ({ html, title, onCopy }: CodeViewProps) => {
    const files = useMemo<CodeFile[]>(
        () => [
            { path: "index.html", lang: "HTML", content: html },
            {
                path: "README.md",
                lang: "MD",
                content: `# ${title}\n\n由 Atoms Demo 生成（当前为写死的测试模板，尚未接入 AI）。\n\n- 产物：单文件 HTML + 内联 CSS\n- 预览：srcDoc 沙箱渲染\n- 存储：localStorage 持久化\n`,
            },
        ],
        [html, title],
    );
    const [selectedPath, setSelectedPath] = useState(files[0].path);
    const selected = files.find((file) => file.path === selectedPath) ?? files[0];
    const lines = selected.content.replace(/\n$/, "").split("\n");

    return (
        <div className="h-full flex min-h-0 rounded-xl overflow-hidden border border-line bg-[#0a0a0d]">
            <div className="hidden lg:flex w-180 shrink-0 border-r border-line bg-panel/70 flex-col">
                <div className="h-32 shrink-0 flex items-center px-12 border-b border-line text-[8.5px] tracking-[0.16em] uppercase text-muted/60">
                    Files
                </div>
                <div className="flex-1 overflow-y-auto py-8 px-6">
                    <div className="mb-4 px-7 text-[8.5px] text-muted/40 tracking-[0.1em] uppercase">Generated</div>
                    {files.map((file) => {
                        const active = file.path === selectedPath;
                        return (
                            <button
                                key={file.path}
                                type="button"
                                onClick={() => {
                                    setSelectedPath(file.path);
                                    console.log("[CodeView] 选择文件:", file.path);
                                }}
                                className={`w-full text-left flex items-center gap-6 h-24 px-7 rounded-md transition-colors ${
                                    active
                                        ? "bg-accent/[0.08] text-white"
                                        : "text-muted/70 hover:bg-white/[0.03] hover:text-white/85"
                                }`}
                            >
                                <FileCode2
                                    size={11}
                                    className={active ? "text-accent shrink-0" : "text-muted/50 shrink-0"}
                                />
                                <span className="truncate text-[9.5px]">{file.path}</span>
                            </button>
                        );
                    })}
                </div>
                <div className="shrink-0 px-12 py-10 border-t border-line text-[8.5px] text-muted/40 leading-relaxed">
                    <p className="truncate">{selected.path}</p>
                    <p className="mt-2">只读 · 沙箱快照</p>
                </div>
            </div>

            <div className="flex-1 min-w-0 flex flex-col">
                <div className="h-34 shrink-0 flex items-center justify-between gap-10 px-12 border-b border-line bg-[#0d0d11]">
                    <div className="flex items-center gap-7 min-w-0">
                        <FileCode2 size={12} className="text-accent/80 shrink-0" />
                        <select
                            value={selectedPath}
                            onChange={(e) => {
                                setSelectedPath(e.target.value);
                                console.log("[CodeView] 选择文件:", e.target.value);
                            }}
                            aria-label="选择文件"
                            className="lg:hidden h-22 max-w-150 rounded border border-line bg-elevated px-6 text-[9.5px] text-white outline-none"
                        >
                            {files.map((file) => (
                                <option key={file.path} value={file.path}>
                                    {file.path}
                                </option>
                            ))}
                        </select>
                        <span className="hidden lg:block truncate text-[10px] text-white/85">{selected.path}</span>
                        <span className="shrink-0 px-5 h-16 inline-flex items-center rounded border border-line text-[8px] text-muted/60">
                            {selected.lang}
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={() => onCopy(selected.content)}
                        className="flex items-center gap-5 h-22 px-8 rounded-md border border-line text-[9px] text-muted hover:text-white hover:border-white/25 transition-colors shrink-0"
                    >
                        <Copy size={10} />
                        复制代码
                    </button>
                </div>
                <div className="flex-1 min-h-0 overflow-auto py-12 font-mono text-[10.5px] leading-[1.85] text-[#c9d1d9]">
                    {lines.map((line, index) => (
                        <div key={index} className="flex px-4 hover:bg-white/[0.025]">
                            <span className="w-36 shrink-0 pr-14 text-right text-muted/25 select-none">{index + 1}</span>
                            <span className="whitespace-pre pr-24">{renderLine(line)}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default CodeView;
