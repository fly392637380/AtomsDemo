const pad = (value: number) => String(value).padStart(2, "0");

// 列表与头部展示用的相对时间（基于持久化保存的时间戳）
export const formatRelativeTime = (timestamp: number): string => {
    const diff = Date.now() - timestamp;
    if (diff < 60_000) return "刚刚";
    if (diff < 3_600_000) return `${Math.floor(diff / 60_000)} 分钟前`;
    if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)} 小时前`;

    const date = new Date(timestamp);
    if (diff < 172_800_000) return `昨天 ${pad(date.getHours())}:${pad(date.getMinutes())}`;
    return `${pad(date.getMonth() + 1)} 月 ${pad(date.getDate())} 日`;
};

// 写入测试模板的绝对时间，避免记录里出现“刚刚”这类相对描述
export const formatDateTime = (timestamp: number): string => {
    const date = new Date(timestamp);
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(
        date.getMinutes(),
    )}`;
};
