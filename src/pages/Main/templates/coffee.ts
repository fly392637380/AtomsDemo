// 手动编写的测试页面模板：{{TITLE}} / {{TIME}} / {{ACCENT}} / {{ACCENT_RGB}} 由 renderTemplate 替换
export const COFFEE_HTML = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>{{TITLE}}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #0b0a09;
    --ink: #f3ede2;
    --muted: #9b9387;
    --accent: {{ACCENT}};
    --accent-rgb: {{ACCENT_RGB}};
    --line: rgba(243, 237, 226, 0.1);
  }
  html, body { min-height: 100%; }
  body {
    background: var(--bg);
    color: var(--ink);
    font-family: "Inter", "PingFang SC", "Microsoft YaHei", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .page { position: relative; display: flex; flex-direction: column; min-height: 100vh; overflow: hidden; }
  .glow {
    position: absolute; top: -180px; right: -140px; width: 520px; height: 520px;
    background: radial-gradient(circle, rgba(var(--accent-rgb), 0.16), transparent 66%);
    pointer-events: none;
  }
  header {
    display: flex; align-items: center; justify-content: space-between; gap: 24px;
    padding: 24px 48px; border-bottom: 1px solid var(--line); position: relative; z-index: 2;
  }
  .brand { font-size: 13px; font-weight: 600; letter-spacing: 0.42em; }
  nav { display: flex; gap: 32px; font-size: 12px; color: var(--muted); }
  nav a { color: inherit; text-decoration: none; transition: color 0.2s; }
  nav a:hover { color: var(--ink); }
  .nav-cta {
    padding: 9px 18px; font-size: 12px; color: var(--ink); text-decoration: none;
    border: 1px solid var(--line); border-radius: 999px; transition: all 0.2s;
  }
  .nav-cta:hover { border-color: var(--accent); color: var(--accent); }
  main {
    position: relative; z-index: 1; display: grid; grid-template-columns: 1.05fr 0.95fr;
    gap: 32px; align-items: center; width: 100%; max-width: 1240px; margin: 0 auto;
    padding: 56px 48px 48px; flex: 1;
  }
  .eyebrow {
    display: flex; align-items: center; gap: 10px; margin-bottom: 26px;
    font-size: 10px; letter-spacing: 0.24em; text-transform: uppercase; color: var(--accent);
  }
  .eyebrow::before { content: ""; width: 28px; height: 1px; background: var(--accent); }
  h1 {
    font-family: "Songti SC", "Georgia", serif; font-weight: 500;
    font-size: clamp(40px, 5vw, 68px); line-height: 1.12; letter-spacing: -0.02em;
  }
  h1 em { font-style: normal; color: var(--accent); }
  .lede { max-width: 420px; margin-top: 22px; font-size: 14px; line-height: 1.9; color: var(--muted); }
  .actions { display: flex; align-items: center; gap: 12px; margin-top: 34px; }
  .btn {
    display: inline-flex; align-items: center; gap: 8px; padding: 13px 22px;
    font-size: 12.5px; text-decoration: none; border-radius: 999px; transition: all 0.25s;
  }
  .btn-primary { background: var(--accent); color: #1b150d; font-weight: 600; }
  .btn-primary:hover { filter: brightness(1.12); transform: translateY(-1px); }
  .btn-ghost { color: var(--ink); border: 1px solid var(--line); }
  .btn-ghost:hover { border-color: rgba(243, 237, 226, 0.32); }
  .meta { display: flex; gap: 40px; margin-top: 54px; padding-top: 24px; border-top: 1px solid var(--line); }
  .meta strong {
    display: block; font-family: "Songti SC", "Georgia", serif;
    font-size: 23px; font-weight: 500; letter-spacing: 0.01em;
  }
  .meta span { display: block; margin-top: 5px; font-size: 10.5px; letter-spacing: 0.06em; color: var(--muted); }
  .visual { position: relative; display: flex; align-items: center; justify-content: center; min-height: 520px; }
  .halo {
    position: absolute; width: 380px; height: 380px; border-radius: 50%;
    border: 1px solid rgba(var(--accent-rgb), 0.18);
  }
  .halo::before {
    content: ""; position: absolute; inset: 42px; border-radius: 50%;
    border: 1px dashed rgba(243, 237, 226, 0.1);
  }
  .halo::after {
    content: ""; position: absolute; inset: 96px; border-radius: 50%;
    background: radial-gradient(circle at 40% 36%, rgba(var(--accent-rgb), 0.22), rgba(var(--accent-rgb), 0.02) 70%);
    filter: blur(2px);
  }
  .cup-scene { position: relative; width: 280px; height: 280px; z-index: 1; }
  .steam { position: absolute; top: 8px; left: 0; right: 0; display: flex; justify-content: center; gap: 18px; }
  .steam i {
    display: block; width: 10px; height: 62px; border-left: 1.5px solid rgba(var(--accent-rgb), 0.55);
    border-radius: 50%; filter: blur(0.4px); animation: steam 4.5s ease-in-out infinite;
  }
  .steam i:nth-child(2) { height: 50px; animation-delay: 0.8s; opacity: 0.7; }
  .steam i:nth-child(3) { height: 66px; animation-delay: 1.6s; opacity: 0.45; }
  @keyframes steam {
    0%, 100% { transform: translateY(6px) scaleY(0.96); opacity: 0.35; }
    50% { transform: translateY(-6px) scaleY(1.04); opacity: 0.7; }
  }
  .cup {
    position: absolute; bottom: 34px; left: 50%; transform: translateX(-50%);
    width: 178px; height: 148px; border-radius: 8px 8px 84px 84px;
    background: linear-gradient(135deg, #f5eee3, #cbbfa9);
    box-shadow: inset -14px -12px 26px rgba(61, 45, 28, 0.28), 0 34px 64px rgba(0, 0, 0, 0.55);
  }
  .cup::after {
    content: ""; position: absolute; top: 30px; right: -40px; width: 54px; height: 58px;
    border: 12px solid #e3d8c6; border-left: none; border-radius: 0 40px 40px 0;
    box-shadow: 6px 8px 18px rgba(0, 0, 0, 0.18);
  }
  .coffee {
    position: absolute; top: 9px; left: 10px; right: 10px; height: 18px; border-radius: 50%;
    background: radial-gradient(ellipse at center, #4a2d1b 0%, #24140b 62%, #170d07 100%);
  }
  .saucer {
    position: absolute; bottom: 12px; left: 50%; transform: translateX(-50%);
    width: 276px; height: 38px; border-radius: 50%;
    background: linear-gradient(180deg, #2f271e, #16110c);
    box-shadow: 0 26px 46px rgba(0, 0, 0, 0.55);
  }
  .float-card {
    position: absolute; right: 0; bottom: 58px; width: 214px; z-index: 2;
    padding: 16px 18px; border-radius: 14px; border: 1px solid rgba(243, 237, 226, 0.12);
    background: rgba(20, 18, 15, 0.88); backdrop-filter: blur(12px);
    box-shadow: 0 22px 48px rgba(0, 0, 0, 0.45);
  }
  .float-top { display: flex; align-items: center; justify-content: space-between; font-size: 9.5px; letter-spacing: 0.16em; color: var(--muted); text-transform: uppercase; }
  .tag { padding: 2px 6px; border-radius: 999px; background: rgba(var(--accent-rgb), 0.14); color: var(--accent); font-size: 8.5px; letter-spacing: 0.12em; }
  .float-name { margin-top: 12px; font-family: "Songti SC", "Georgia", serif; font-size: 17px; }
  .float-notes { margin-top: 5px; font-size: 10.5px; letter-spacing: 0.04em; color: var(--muted); }
  .vertical-note {
    position: absolute; left: -26px; bottom: 96px; font-size: 9px; letter-spacing: 0.42em;
    color: rgba(243, 237, 226, 0.28); writing-mode: vertical-rl; transform: rotate(180deg);
  }
  .gen-badge {
    position: fixed; left: 14px; bottom: 14px; z-index: 9;
    padding: 6px 11px; border-radius: 999px; font-size: 9px; letter-spacing: 0.06em;
    color: rgba(243, 237, 226, 0.62); background: rgba(0, 0, 0, 0.5);
    border: 1px solid rgba(255, 255, 255, 0.1); backdrop-filter: blur(8px);
  }
  @media (max-width: 920px) {
    header { padding: 20px 24px; }
    nav { display: none; }
    main { grid-template-columns: 1fr; padding: 40px 24px; gap: 8px; }
    .lede { max-width: none; }
    .visual { min-height: 400px; margin-top: 16px; }
    .halo { width: 300px; height: 300px; }
    .float-card { right: 4px; bottom: 26px; width: 190px; }
    .vertical-note { display: none; }
    .meta { margin-top: 36px; gap: 26px; }
  }
</style>
</head>
<body>
  <div class="page">
    <div class="glow"></div>
    <header>
      <div class="brand">AURORA</div>
      <nav>
        <a href="#menu">咖啡菜单</a>
        <a href="#story">品牌故事</a>
        <a href="#visit">门店信息</a>
      </nav>
      <a class="nav-cta" href="#visit">预约座位</a>
    </header>
    <main>
      <section>
        <div class="eyebrow">Specialty Coffee · Shanghai</div>
        <h1>在城市的清晨，<br /><em>遇见一束光。</em></h1>
        <p class="lede">从一支单一产地豆子开始，我们把烘焙、手冲与空间都交还给时间。每天清晨七点，炉火准时亮起。</p>
        <div class="actions">
          <a class="btn btn-primary" href="#menu">查看菜单</a>
          <a class="btn btn-ghost" href="#visit">找到我们 →</a>
        </div>
        <div class="meta">
          <div><strong>12</strong><span>支单一产地豆</span></div>
          <div><strong>07:00</strong><span>每日现烘</span></div>
          <div><strong>4.9</strong><span>顾客评分</span></div>
        </div>
      </section>
      <section class="visual">
        <div class="halo"></div>
        <div class="cup-scene">
          <div class="steam"><i></i><i></i><i></i></div>
          <div class="saucer"></div>
          <div class="cup"><div class="coffee"></div></div>
        </div>
        <div class="float-card">
          <div class="float-top"><span>今日手冲</span><span class="tag">New</span></div>
          <div class="float-name">Ethiopia Yirgacheffe</div>
          <div class="float-notes">柑橘 · 白花 · 蜂蜜</div>
        </div>
        <div class="vertical-note">SINCE 2019 — AURORA COFFEE ROASTERS</div>
      </section>
    </main>
  </div>
  <div class="gen-badge">{{TITLE}} · {{TIME}}</div>
</body>
</html>`;
