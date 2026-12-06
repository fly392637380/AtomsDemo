import { useEffect, useRef, useState } from "react";
import { Modal } from "antd";

type NewProjectModalProps = {
    open: boolean;
    onCancel: () => void;
    onConfirm: (name: string) => void;
};

// 新建项目弹窗：只收集项目名，确认后由调用方创建
const NewProjectModal = ({ open, onCancel, onConfirm }: NewProjectModalProps) => {
    const [name, setName] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);

    // 每次打开重置输入并自动聚焦
    useEffect(() => {
        if (!open) return;
        setName("");
        const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
        return () => window.clearTimeout(timer);
    }, [open]);

    const submit = () => {
        const value = name.trim();
        if (!value) return;
        onConfirm(value);
    };

    return (
        <Modal
            open={open}
            title={null}
            footer={null}
            closable={false}
            centered
            width={380}
            onCancel={onCancel}
            styles={{
                content: { background: "#131317", border: "1px solid #1f1f24" },
                mask: { background: "rgba(0,0,0,0.6)" },
            }}
        >
            <div className="pt-4">
                <h3 className="text-[15px] font-semibold text-white">新建项目</h3>
                <p className="mt-6 text-[10.5px] leading-[1.8] text-muted/70">
                    给项目起一个名字，之后可以随时在左上角切换。
                </p>

                <input
                    ref={inputRef}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") submit();
                        if (e.key === "Escape") onCancel();
                    }}
                    maxLength={40}
                    placeholder="例如：旅行记账小工具"
                    aria-label="项目名称"
                    className="mt-16 w-full h-38 px-12 rounded-lg border border-line bg-[#0c0c0f] text-[11.5px] text-white outline-none placeholder:text-muted/55 focus:border-accent/55 transition-colors"
                />
                <div className="mt-6 flex justify-between text-[9px] text-muted/50">
                    <span>最多 40 个字符</span>
                    <span>{name.length} / 40</span>
                </div>

                <div className="mt-20 flex items-center justify-end gap-8">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="h-32 px-16 rounded-lg border border-line text-[10.5px] text-muted hover:text-white hover:border-white/25 transition-colors"
                    >
                        取消
                    </button>
                    <button
                        type="button"
                        onClick={submit}
                        disabled={!name.trim()}
                        className="h-32 px-18 rounded-lg bg-white text-black text-[10.5px] font-medium hover:bg-accent-soft disabled:bg-white/10 disabled:text-muted disabled:cursor-not-allowed transition-colors"
                    >
                        创建
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default NewProjectModal;
