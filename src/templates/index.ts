import { COFFEE_HTML } from "./coffee";
import { DASHBOARD_HTML } from "./dashboard";
import { PORTFOLIO_HTML } from "./portfolio";

export type TemplateId = "coffee" | "dashboard" | "portfolio";

export type TestTemplate = {
    id: TemplateId;
    label: string;
    /** 种子记录使用的默认标题 / 提示词 / 预览地址 */
    title: string;
    prompt: string;
    previewUrl: string;
    accent: string;
    html: string;
};

export type TemplateRenderInput = {
    title: string;
    accent: string;
    time: string;
};

export const TEST_TEMPLATES: TestTemplate[] = [
    {
        id: "coffee",
        label: "咖啡店官网",
        title: "Aurora 咖啡官网",
        prompt: "生成一个精品咖啡品牌官网，暗色系，包含菜单、品牌故事与门店预约",
        previewUrl: "aurora-coffee.demo",
        accent: "#d8b077",
        html: COFFEE_HTML,
    },
    {
        id: "dashboard",
        label: "SaaS 数据看板",
        title: "Pulse 经营数据看板",
        prompt: "做一个 SaaS 经营数据看板，包含核心指标、趋势图与订单表格",
        previewUrl: "pulse-dashboard.demo",
        accent: "#7fb3d9",
        html: DASHBOARD_HTML,
    },
    {
        id: "portfolio",
        label: "个人作品集",
        title: "Nova 设计师作品集",
        prompt: "生成一个极简风格的设计师作品集，包含项目列表与个人介绍",
        previewUrl: "nova-portfolio.demo",
        accent: "#b79be0",
        html: PORTFOLIO_HTML,
    },
];

// 新增记录时轮换使用的强调色，避免多次新增的页面完全一样
export const ACCENT_PALETTE = ["#d8b077", "#7fb3d9", "#b79be0", "#8fc9a8", "#e0928f"];

const escapeHtml = (value: string) =>
    value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const hexToRgb = (hex: string) => {
    const normalized = hex.replace("#", "");
    if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return "216, 176, 119";
    return [0, 2, 4].map((index) => parseInt(normalized.slice(index, index + 2), 16)).join(", ");
};

// 把记录标题 / 时间 / 强调色注入静态 HTML 模板
export const renderTemplate = (html: string, input: TemplateRenderInput) => {
    const accent = /^#[0-9a-fA-F]{6}$/.test(input.accent) ? input.accent : "#d8b077";
    return html
        .replace(/\{\{TITLE\}\}/g, escapeHtml(input.title))
        .replace(/\{\{TIME\}\}/g, escapeHtml(input.time))
        .replace(/\{\{ACCENT_RGB\}\}/g, hexToRgb(accent))
        .replace(/\{\{ACCENT\}\}/g, accent);
};

// 暂不接入 AI 时的降级策略：按提示词关键词选择一套写死的模板，未命中时按序号轮换
export const pickTemplate = (prompt: string, fallbackIndex = 0): TestTemplate => {
    if (/看板|数据|报表|dashboard|saas|指标/i.test(prompt)) {
        return TEST_TEMPLATES.find((item) => item.id === "dashboard") ?? TEST_TEMPLATES[0];
    }
    if (/作品集|个人主页|简历|设计师|portfolio/i.test(prompt)) {
        return TEST_TEMPLATES.find((item) => item.id === "portfolio") ?? TEST_TEMPLATES[0];
    }
    if (/咖啡|餐厅|品牌|官网|首页|landing/i.test(prompt)) {
        return TEST_TEMPLATES.find((item) => item.id === "coffee") ?? TEST_TEMPLATES[0];
    }
    return TEST_TEMPLATES[fallbackIndex % TEST_TEMPLATES.length];
};

// 判断记录是否是内置模板产物（用于持久化迁移刷新旧版本 HTML）
export const findBuiltInTemplate = (previewUrl: string, title: string) =>
    TEST_TEMPLATES.find((item) => item.previewUrl === previewUrl) ??
    TEST_TEMPLATES.find((item) => item.title === title) ??
    null;
