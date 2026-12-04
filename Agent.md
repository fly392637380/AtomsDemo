## 技术栈

React 18 + Vite 5 + TypeScript（strict）= 样式 TailwindCSS（优先）/ scss + 状态 zustand + 弹窗 antd（仅 Modal/Message）。
命令：`pnpm dev` / `pnpm build`（tsc + vite）。

## Agent 工作说明

本文件是默认加载的项目级 AI 编程代理约束。执行任务前先读取 `docs/requirements.md` 与 `docs/spec.md`。

## 通用约束

- 安装依赖，不管现有还是需要新依赖，请统一使用 pnpm
- 组件分公用组件和业务组件，src/components 下放的是通用的无业务相关的组件，如果是业务自己特殊组件，请就近原则放到业务目录下
- 样式代码请用 tailwindCss，如果有比较麻烦才用css文件，如果有一些统一的样式代码，比如多处用到的样式，请统一放到全局的样式src/index.scss.文件中
- 不重复造轮子：先查现有组件/工具/配置再动手。
- 单个文件代码行尽量不要超过 500 行，如果超过了，看看能不能合理拆分。超过 1000 行代码基本可以认为是垃圾代码，需要进行重构
- 一个方法也尽量不要超过 200 行，超过请考虑能不能拆分
- 严格定义 typescript 类型，如后端接口业务的返回结构是固定的，请尽量定义，除非是返回结构确实不可控才用 any
- 图片未提供时先写好路径（`public/assets/**`），由用户后续补。
