import { useEffect, useState } from "react";

const useGetDomSize = (domRef: React.RefObject<HTMLDivElement>) => {
    const [domSize, setDomSize] = useState({ width: 0, height: 0 });

    const getDomSize = () => {
        if (domRef.current) {
            const { offsetWidth, offsetHeight } = domRef.current;
            setDomSize({ width: offsetWidth, height: offsetHeight });
        }
    };

    useEffect(() => {
        getDomSize();
        // 使用 ResizeObserver 监听 DOM 大小变化
        const observer = new ResizeObserver(() => {
            getDomSize();
        });

        if (domRef.current) {
            observer.observe(domRef.current);
        }

        // 清理 ResizeObserver
        return () => {
            if (domRef.current) {
                observer.unobserve(domRef.current);
            }
            observer.disconnect();
        };
    }, [domRef]);

    return { domSize, getDomSize };
};

export default useGetDomSize;
