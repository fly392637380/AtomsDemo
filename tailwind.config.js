export default {
    mode: "jit",
    content: ["index.html", "./src/**/*.{react,js,ts,jsx,tsx}"],
    darkMode: "media", // 'media' or 'class'
    theme: {
        spacing: Array.from({ length: 1000 }).reduce((map, _, index) => {
            map[index] = `${index}px`;
            return map;
        }, {}),
        extend: {
            colors: {
                base: "#08080a",
                panel: "#0c0c0f",
                elevated: "#121216",
                line: "#1f1f24",
                accent: {
                    DEFAULT: "#d8b077",
                    soft: "#e8cda4",
                    deep: "#b08a52",
                },
                muted: "#8a8a94",
            },
            fontFamily: {
                sans: [
                    "Inter",
                    "-apple-system",
                    "BlinkMacSystemFont",
                    "Segoe UI",
                    "PingFang SC",
                    "Hiragino Sans GB",
                    "Microsoft YaHei",
                    "sans-serif",
                ],
                serif: ["Georgia", "Songti SC", "STSong", "serif"],
                mono: ["JetBrains Mono", "SFMono-Regular", "Consolas", "Menlo", "monospace"],
            },
            keyframes: {
                fadeUp: {
                    "0%": { opacity: "0", transform: "translateY(5px)" },
                    "100%": { opacity: "1", transform: "translateY(0)" },
                },
                shimmer: {
                    "0%": { backgroundPosition: "200% 0" },
                    "100%": { backgroundPosition: "-200% 0" },
                },
            },
            animation: {
                "fade-up": "fadeUp 0.35s ease-out both",
                shimmer: "shimmer 2.4s linear infinite",
            },
        },
    },
    variants: {
        extend: {},
    },
    plugins: [],
};
