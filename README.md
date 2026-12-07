# Coding Demo

AI 驱动的单页应用生成器：描述需求 → 大模型生成单文件 HTML → 沙箱 iframe 预览，历史记录本地持久化。

## 技术栈

React 18 + Vite 5 + TypeScript（strict）+ TailwindCSS + Zustand + Ant Design
生成侧：DeepSeek Anthropic 兼容 Messages API。

## API Key 说明

**项目不内置、不保存、不托管任何 API Key。** Key 由用户在页面顶部输入，仅存于浏览器内存（不写 localStorage），每次生成随请求头 `x-api-key` 透传给上游。

## 架构

```
浏览器 ──► 同源 /api/v1/messages ──► api.deepseek.com/anthropic/v1/messages
            开发：Vite server.proxy
            生产：Nginx 反向代理
```

前端只认同源路径 `/api`，不需要区分环境；转发层只做透传，消除浏览器 CORS 限制。

## 本地开发

```bash
pnpm install
pnpm dev            # http://localhost:8080，/api 已代理到 DeepSeek
```

打开页面，在顶部填入自己的 API Key 即可生成。

## 构建

```bash
pnpm build          # tsc + vite build → dist/
pnpm preview        # 本地预览构建产物（无 /api 代理，生成需用 pnpm dev 或 nginx）
```

## Docker 部署

纯静态托管，容器内只有 Nginx，不需要 Node 运行环境。

```bash
docker compose up -d --build    # 打开 http://localhost:8080
docker compose logs -f
docker compose down
```

不用 compose：

```bash
docker build -t coding-demo .
docker run -d -p 8080:80 --name coding-demo coding-demo
```

镜像为多阶段构建：Node 20 Alpine 构建前端 → Nginx stable-alpine 托管 `dist/` 并反向代理 `/api`。

## Nginx 配置要点（`nginx.conf`）

| 配置                | 说明                                                                                         |
| ------------------- | -------------------------------------------------------------------------------------------- |
| `location /assets/` | 带 hash 的产物长缓存（1 年 immutable）                                                       |
| `location /api/`    | `proxy_pass https://api.deepseek.com/anthropic/`，`x-api-key` / `anthropic-version` 原样透传 |
| `location /`        | SPA 路由回退到 `index.html`                                                                  |
| 超时                | `proxy_read_timeout 180s`，适配整页生成耗时                                                  |

Nginx 不读取也不注入任何 Key；`Origin` / `Referer` 会被改写以通过上游校验。

## 目录说明

```
src/
├── api/           Anthropic 接口封装（系统提示词、HTML 提取、错误分类）
├── components/    通用组件（TopBar、PreviewIframe、icons）
├── pages/Main/    工作台：左栏输入/历史、右栏预览/代码
├── store/         zustand（历史记录持久化、会话内 API Key）
├── templates/     内置演示模板（咖啡官网 / 数据看板 / 作品集）
└── utils/         配置、时间格式化、iframe 导航守卫
```

## 实现说明

- 模型请求关闭 thinking（`thinking: { type: "disabled" }`），否则 token 会被思考内容占满拿不到 HTML。
- 返回结果会剥离 markdown 围栏，只保留 `<!doctype html>` 到 `</html>`；不是 HTML 时直接报错并保留失败记录。
- iframe 使用 `allow-scripts allow-forms allow-modals allow-popups`，不开启 `allow-same-origin`。
- `src/utils/previewGuard.ts` 会向预览页注入导航守卫：`#锚点` 转为平滑滚动，相对路径链接与表单默认提交会被拦截，避免 srcdoc 下整个 iframe 跳走导致白屏。
