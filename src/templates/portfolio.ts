// 手动编写的测试页面模板（设计师作品集）
// 内部导航统一走 preventDefault + scrollIntoView，防止 srcdoc 下 iframe 导航到父页面
export const PORTFOLIO_HTML = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>{{TITLE}}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --paper: #f4f1ea;
    --ink: #15130f;
    --muted: #6f6a5f;
    --line: rgba(21, 19, 15, 0.12);
    --accent: {{ACCENT}};
    --accent-rgb: {{ACCENT_RGB}};
  }
  html, body { min-height: 100%; }
  body {
    background: var(--paper); color: var(--ink); min-height: 100vh;
    font-family: "Inter", "PingFang SC", "Microsoft YaHei", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .page { max-width: 1120px; margin: 0 auto; padding: 0 44px; }
  header {
    display: flex; align-items: center; justify-content: space-between; gap: 24px;
    padding: 26px 0; border-bottom: 1px solid var(--line);
  }
  .brand { font-size: 12px; font-weight: 700; letter-spacing: 0.3em; }
  .brand i { font-style: normal; color: var(--accent); }
  nav { display: flex; gap: 26px; font-size: 11px; color: var(--muted); }
  nav a { text-decoration: none; color: inherit; cursor: pointer; }
  nav a:hover { color: var(--ink); }
  .mail { font-size: 11px; text-decoration: none; color: var(--ink); border-bottom: 1px solid var(--accent); padding-bottom: 2px; cursor: pointer; }
  main { padding: 62px 0 20px; }
  .hero { display: grid; grid-template-columns: 1.35fr 0.65fr; gap: 44px; align-items: end; }
  .kicker { font-size: 10px; letter-spacing: 0.22em; text-transform: uppercase; color: var(--accent); margin-bottom: 18px; }
  h1 {
    font-family: "Songti SC", "Georgia", serif; font-weight: 500;
    font-size: clamp(46px, 6vw, 82px); line-height: 1.03; letter-spacing: -0.025em;
  }
  h1 em { font-style: italic; color: var(--accent); }
  .intro { margin-top: 26px; max-width: 380px; font-size: 13px; line-height: 1.95; color: var(--muted); }
  .side-note { border-left: 2px solid var(--accent); padding-left: 18px; font-size: 11px; line-height: 1.9; color: var(--muted); }
  .side-note b { display: block; color: var(--ink); font-size: 12px; font-weight: 600; margin-bottom: 6px; }
  .side-note span { display: block; margin-top: 10px; }
  .section-head {
    display: flex; align-items: baseline; justify-content: space-between;
    margin: 62px 0 20px; padding-top: 22px; border-top: 1px solid var(--line);
    scroll-margin-top: 12px;
  }
  .section-head h2 { font-family: "Songti SC", "Georgia", serif; font-size: 22px; font-weight: 500; }
  .section-head span { font-size: 10px; letter-spacing: 0.12em; color: var(--muted); text-transform: uppercase; }
  .projects { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
  .project { text-decoration: none; color: inherit; display: block; cursor: pointer; }
  .cover {
    position: relative; aspect-ratio: 4 / 3; border-radius: 10px; overflow: hidden;
    display: grid; place-items: center; border: 1px solid var(--line);
    transition: transform 0.3s ease;
  }
  .project:hover .cover { transform: translateY(-3px); }
  .cover span {
    font-family: "Songti SC", "Georgia", serif; font-size: 27px; color: rgba(255, 255, 255, 0.92);
    letter-spacing: 0.06em;
  }
  .cover.a { background: linear-gradient(140deg, #2a2721, #4a4235); }
  .cover.b { background: linear-gradient(140deg, rgba(var(--accent-rgb), 0.95), rgba(var(--accent-rgb), 0.45)); }
  .cover.c { background: linear-gradient(140deg, #d8d2c4, #a49a86); }
  .cover.c span { color: rgba(21, 19, 15, 0.66); }
  .project h3 { margin-top: 13px; font-size: 13px; font-weight: 600; }
  .project p { margin-top: 5px; font-size: 10.5px; color: var(--muted); }
  .project .meta-line { display: flex; justify-content: space-between; margin-top: 10px; font-size: 9px; letter-spacing: 0.08em; color: var(--muted); text-transform: uppercase; }
  .skills { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
  .skills span { padding: 7px 14px; border: 1px solid var(--line); border-radius: 999px; font-size: 10.5px; color: var(--muted); }
  .about-grid { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 34px; }
  .about-grid p { font-size: 12.5px; line-height: 2; color: var(--muted); }
  .about-grid p + p { margin-top: 12px; }
  .fact-list { list-style: none; border-top: 1px solid var(--line); }
  .fact-list li {
    display: flex; justify-content: space-between; gap: 16px;
    padding: 12px 0; border-bottom: 1px solid var(--line); font-size: 11px;
  }
  .fact-list b { font-weight: 500; color: var(--ink); }
  .fact-list span { color: var(--muted); }
  footer {
    display: flex; align-items: center; justify-content: space-between; gap: 20px;
    margin-top: 58px; padding: 24px 0 34px; border-top: 1px solid var(--line);
    font-size: 10px; letter-spacing: 0.06em; color: var(--muted);
    scroll-margin-top: 12px;
  }
  footer a { color: var(--ink); text-decoration: none; border-bottom: 1px solid var(--accent); cursor: pointer; }
  .gen-badge {
    position: fixed; left: 14px; bottom: 14px; z-index: 9;
    padding: 6px 11px; border-radius: 999px; font-size: 9px; letter-spacing: 0.06em;
    color: rgba(21, 19, 15, 0.62); background: rgba(244, 241, 234, 0.8);
    border: 1px solid rgba(21, 19, 15, 0.12); backdrop-filter: blur(8px);
  }
  @media (max-width: 860px) {
    .page { padding: 0 22px; }
    nav { display: none; }
    .hero { grid-template-columns: 1fr; gap: 28px; }
    .side-note { max-width: 360px; }
    .projects { grid-template-columns: 1fr; }
    .about-grid { grid-template-columns: 1fr; gap: 20px; }
    main { padding-top: 42px; }
  }
</style>
</head>
<body>
  <div class="page">
    <header>
      <div class="brand">NOVA<i>®</i></div>
      <nav>
        <a href="#work" data-scroll="work">项目</a>
        <a href="#about" data-scroll="about">关于</a>
        <a href="#contact" data-scroll="contact">联系</a>
      </nav>
      <a class="mail" href="#contact" data-scroll="contact">hello@nova.design</a>
    </header>

    <main>
      <section class="hero">
        <div>
          <div class="kicker">Product Designer · Shanghai</div>
          <h1>设计与秩序<br />之间的<em>留白</em>。</h1>
          <p class="intro">
            我是一名专注数字产品的设计师，过去 6 年服务过消费品牌、SaaS 与内容平台。
            我相信好的界面来自克制的取舍，而不是堆叠。
          </p>
        </div>
        <aside class="side-note">
          <b>目前</b>
          独立设计顾问，接受 2026 年 Q1 的项目合作。
          <span>曾合作：Pulse Analytics、Aurora Coffee、MUJI China</span>
        </aside>
      </section>

      <div class="section-head" id="work">
        <h2>精选项目</h2>
        <span>Selected Work 2023 — 2026</span>
      </div>

      <section class="projects">
        <a class="project" href="#work" data-scroll="work">
          <div class="cover a"><span>Pulse</span></div>
          <h3>Pulse 数据分析平台</h3>
          <p>为 B 端团队重构信息架构与图表体系。</p>
          <div class="meta-line"><span>Product Design</span><span>2026</span></div>
        </a>
        <a class="project" href="#work" data-scroll="work">
          <div class="cover b"><span>Aurora</span></div>
          <h3>Aurora Coffee 品牌官网</h3>
          <p>从品牌基调到线上体验的完整设计。</p>
          <div class="meta-line"><span>Brand · Web</span><span>2025</span></div>
        </a>
        <a class="project" href="#work" data-scroll="work">
          <div class="cover c"><span>Field</span></div>
          <h3>Field Notes 内容社区</h3>
          <p>以阅读体验为核心的轻社区产品。</p>
          <div class="meta-line"><span>UI · Interaction</span><span>2024</span></div>
        </a>
      </section>

      <div class="section-head" id="about">
        <h2>关于</h2>
        <span>About</span>
      </div>
      <div class="about-grid">
        <div>
          <p>2019 年从平面设计转向产品设计，先后在电商与 SaaS 团队负责从 0 到 1 的界面搭建。擅长把复杂业务梳理成清晰的层级。</p>
          <p>目前以独立顾问身份工作，服务范围覆盖产品策略、设计系统与前端实现。</p>
        </div>
        <ul class="fact-list">
          <li><b>产品策略</b><span>6 年</span></li>
          <li><b>信息架构</b><span>12 个项目</span></li>
          <li><b>设计系统</b><span>4 套</span></li>
          <li><b>前端实现</b><span>React / Tailwind</span></li>
        </ul>
      </div>

      <div class="section-head">
        <h2>能力</h2>
        <span>Capabilities</span>
      </div>
      <div class="skills">
        <span>产品策略</span><span>信息架构</span><span>交互设计</span><span>设计系统</span>
        <span>品牌视觉</span><span>动效原型</span><span>前端实现</span>
      </div>
    </main>

    <footer id="contact">
      <span>© 2026 NOVA STUDIO</span>
      <span>Let's build something quiet and useful.</span>
      <a href="#contact" data-scroll="contact">预约沟通 →</a>
    </footer>
  </div>

  <script>
    (function () {
      // srcdoc 文档的 base URL 继承父页面，必须阻止默认锚点跳转
      document.querySelectorAll('[data-scroll]').forEach(function (el) {
        el.addEventListener('click', function (e) {
          e.preventDefault();
          var target = document.getElementById(el.getAttribute('data-scroll'));
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
      document.querySelectorAll('a[href^="#"]').forEach(function (a) {
        if (a.hasAttribute('data-scroll')) return;
        a.addEventListener('click', function (e) { e.preventDefault(); });
      });
    })();
  </script>
  <div class="gen-badge">{{TITLE}} · {{TIME}}</div>
</body>
</html>`;
