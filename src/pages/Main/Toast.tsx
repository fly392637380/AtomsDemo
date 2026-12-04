type ToastProps = {
    text: string | null;
};

// 轻量提示，避免为骨架阶段引入额外依赖
const Toast = ({ text }: ToastProps) => {
    if (!text) return null;
    return (
        <div className="fixed left-1/2 bottom-34 -translate-x-1/2 z-50 pointer-events-none">
            <div className="flex items-center gap-8 h-34 px-16 rounded-full border border-line bg-[#16161b]/95 backdrop-blur shadow-[0_16px_40px_rgba(0,0,0,0.6)] animate-fade-up">
                <span className="w-4 h-4 rounded-full bg-accent" />
                <span className="text-[10.5px] text-white/90 whitespace-nowrap">{text}</span>
            </div>
        </div>
    );
};

export default Toast;
