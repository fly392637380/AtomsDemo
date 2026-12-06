import React from "react";

export type IconProps = {
    size?: number;
    className?: string;
    strokeWidth?: number;
};

const Svg = ({
    size = 16,
    className,
    strokeWidth = 1.7,
    children,
}: IconProps & { children: React.ReactNode }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
    >
        {children}
    </svg>
);

export const AtomsMark = ({ size = 24, className }: IconProps) => (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
        <circle cx="16" cy="16" r="2.6" fill="currentColor" />
        <ellipse cx="16" cy="16" rx="13" ry="5.4" stroke="currentColor" strokeWidth="1.3" transform="rotate(45 16 16)" />
        <ellipse
            cx="16"
            cy="16"
            rx="13"
            ry="5.4"
            stroke="currentColor"
            strokeWidth="1.3"
            opacity="0.5"
            transform="rotate(-45 16 16)"
        />
    </svg>
);

export const KeyRound = (p: IconProps) => (
    <Svg {...p}>
        <circle cx="8" cy="15" r="3.4" />
        <path d="m10.6 12.4 8.7-8.7M16.3 6.7l2.6 2.6M19.4 3.6l2.6 2.6" />
    </Svg>
);

export const Eye = (p: IconProps) => (
    <Svg {...p}>
        <path d="M2.2 12S5.8 5.8 12 5.8 21.8 12 21.8 12 18.2 18.2 12 18.2 2.2 12 2.2 12Z" />
        <circle cx="12" cy="12" r="2.7" />
    </Svg>
);

export const EyeOff = (p: IconProps) => (
    <Svg {...p}>
        <path d="M10.7 6.1A9.9 9.9 0 0 1 12 6c6.2 0 9.8 6 9.8 6a17 17 0 0 1-2.6 3.4M6.4 7.3A17.7 17.7 0 0 0 2.2 12S5.8 18 12 18a9.6 9.6 0 0 0 3.2-.5" />
        <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18" />
    </Svg>
);

export const ChevronDown = (p: IconProps) => (
    <Svg {...p}>
        <path d="m6 9 6 6 6-6" />
    </Svg>
);

export const CheckCircle2 = (p: IconProps) => (
    <Svg {...p}>
        <circle cx="12" cy="12" r="9" />
        <path d="m8.2 12.2 2.6 2.6 5-5.4" />
    </Svg>
);

export const Plus = (p: IconProps) => (
    <Svg {...p}>
        <path d="M12 5v14M5 12h14" />
    </Svg>
);

export const ArrowUp = (p: IconProps) => (
    <Svg {...p}>
        <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />
    </Svg>
);

export const ArrowUpRight = (p: IconProps) => (
    <Svg {...p}>
        <path d="M7 17 17 7M8 7h9v9" />
    </Svg>
);

export const Search = (p: IconProps) => (
    <Svg {...p}>
        <circle cx="10.8" cy="10.8" r="6.6" />
        <path d="m16 16 4.4 4.4" />
    </Svg>
);

export const History = (p: IconProps) => (
    <Svg {...p}>
        <path d="M3.2 12a8.8 8.8 0 1 0 2.6-6.3L3 8.5" />
        <path d="M3 3.6v4.9h4.9M12 7.6V12l3 1.8" />
    </Svg>
);

export const Sparkles = (p: IconProps) => (
    <Svg {...p}>
        <path d="M12 3.5l1.7 4.6 4.6 1.7-4.6 1.7L12 16.1l-1.7-4.6L5.7 9.8l4.6-1.7L12 3.5Z" />
        <path d="M18.8 15.2l.8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8.8-2.1Z" />
    </Svg>
);

export const Code2 = (p: IconProps) => (
    <Svg {...p}>
        <path d="m8.5 8-4 4 4 4M15.5 8l4 4-4 4" />
    </Svg>
);

export const LayoutTemplate = (p: IconProps) => (
    <Svg {...p}>
        <rect x="3.2" y="4.2" width="17.6" height="15.6" rx="2.2" />
        <path d="M3.2 8.8h17.6M8.6 8.8v11" />
    </Svg>
);

export const Monitor = (p: IconProps) => (
    <Svg {...p}>
        <rect x="2.6" y="4" width="18.8" height="12.6" rx="2" />
        <path d="M9 20.4h6M12 16.6v3.8" />
    </Svg>
);

export const Tablet = (p: IconProps) => (
    <Svg {...p}>
        <rect x="5" y="2.8" width="14" height="18.4" rx="2.2" />
        <path d="M11 18.2h2" />
    </Svg>
);

export const Smartphone = (p: IconProps) => (
    <Svg {...p}>
        <rect x="7" y="2.6" width="10" height="18.8" rx="2.2" />
        <path d="M10.8 18.4h2.4" />
    </Svg>
);

export const RotateCw = (p: IconProps) => (
    <Svg {...p}>
        <path d="M20.4 11.2a8.4 8.4 0 1 1-2.5-5.7L20.4 8" />
        <path d="M20.4 3.8v4.4H16" />
    </Svg>
);

export const ExternalLink = (p: IconProps) => (
    <Svg {...p}>
        <path d="M14 4h6v6M20 4l-8.6 8.6" />
        <path d="M18.5 14v4.5a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2V7.5a2 2 0 0 1 2-2H10" />
    </Svg>
);

export const Copy = (p: IconProps) => (
    <Svg {...p}>
        <rect x="8.6" y="8.6" width="11.8" height="11.8" rx="2" />
        <path d="M5.6 15.4H4.6a1.8 1.8 0 0 1-1.8-1.8V4.4a1.8 1.8 0 0 1 1.8-1.8h9.2a1.8 1.8 0 0 1 1.8 1.8v1" />
    </Svg>
);

export const AlertTriangle = (p: IconProps) => (
    <Svg {...p}>
        <path d="M10.3 4.1 2.9 16.9a1.9 1.9 0 0 0 1.7 2.9h14.8a1.9 1.9 0 0 0 1.7-2.9L13.7 4.1a1.9 1.9 0 0 0-3.4 0Z" />
        <path d="M12 9v4M12 16.6h.01" />
    </Svg>
);

export const Loader2 = (p: IconProps) => (
    <Svg {...p}>
        <path d="M21 12a9 9 0 1 1-6.2-8.6" />
    </Svg>
);

export const Lock = (p: IconProps) => (
    <Svg {...p}>
        <rect x="4.4" y="10.2" width="15.2" height="10.6" rx="2.2" />
        <path d="M8 10.2V7.4a4 4 0 0 1 8 0v2.8" />
    </Svg>
);

export const FileCode2 = (p: IconProps) => (
    <Svg {...p}>
        <path d="M14.2 2.8H6.6a2 2 0 0 0-2 2v14.4a2 2 0 0 0 2 2h10.8a2 2 0 0 0 2-2V8.2l-5.2-5.4Z" />
        <path d="M14 2.8v5.4h5.4M9.6 13.4l-1.8 1.8 1.8 1.8M14.4 13.4l1.8 1.8-1.8 1.8" />
    </Svg>
);

export const Wand2 = (p: IconProps) => (
    <Svg {...p}>
        <path d="m3 21 9.5-9.5M14.5 3.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1ZM19.5 12l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6.6-1.4Z" />
        <path d="m13.2 5.8-3 3" opacity="0.4" />
    </Svg>
);

export const Download = (p: IconProps) => (
    <Svg {...p}>
        <path d="M12 3.6v11.6M7.2 10.8 12 15.4l4.8-4.6" />
        <path d="M4 18.4h16" />
    </Svg>
);

export const Trash2 = (p: IconProps) => (
    <Svg {...p}>
        <path d="M4 6.6h16M9.4 6.6V4.4a1.2 1.2 0 0 1 1.2-1.2h2.8a1.2 1.2 0 0 1 1.2 1.2v2.2" />
        <path d="M6.4 6.6v12.4a1.8 1.8 0 0 0 1.8 1.8h7.6a1.8 1.8 0 0 0 1.8-1.8V6.6" />
        <path d="M10.4 10.6v6M13.6 10.6v6" />
    </Svg>
);
