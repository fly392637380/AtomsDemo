export default {
    mode: "jit",
    content: ["index.html", "./src/**/*.{react,js,ts,jsx,tsx}"],
    darkMode: "media", // 'media' or 'class'
    theme: {
        spacing: Array.from({ length: 1000 }).reduce((map, _, index) => {
            map[index] = `${index}px`;
            return map;
        }, {}),
        extend: {},
    },
    variants: {
        extend: {},
    },
    plugins: [],
};
