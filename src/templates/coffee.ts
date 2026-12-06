// 手动编写的测试页面模板：{{TITLE}} / {{TIME}} / {{ACCENT}} / {{ACCENT_RGB}} 由 renderTemplate 替换
// 注意：srcdoc 文档的 base URL 继承父页面，链接不能依赖 #锚点 跳转，否则 iframe 会导航离开当前页面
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
    overflow-x: hidden;
  }
  .page { position: relative; display: flex; flex-direction: column; min-height: 100vh; }
  .glow {
    position: absolute; top: -180px; right: -140px; width: 520px; height: 520px;
    background: radial-gradient(circle, rgba(var(--accent-rgb), 0.16), transparent 66%);
    pointer-events: none;
  }
  header {
    position: sticky; top: 0; z-index: 20;
    display: flex; align-items: center; justify-content: space-between; gap: 24px;
    padding: 20px 48px; border-bottom: 1px solid var(--line);
    background: rgba(11, 10, 9, 0.86); backdrop-filter: blur(14px);
  }
  .brand { font-size: 13px; font-weight: 600; letter-spacing: 0.42em; }
  nav { display: flex; gap: 32px; font-size: 12px; color: var(--muted); }
  nav a { color: inherit; text-decoration: none; transition: color 0.2s; cursor: pointer; }
  nav a:hover, nav a.on { color: var(--ink); }
  .nav-cta {
    padding: 9px 18px; font-size: 12px; color: var(--ink); text-decoration: none;
    border: 1px solid var(--line); border-radius: 999px; transition: all 0.2s; cursor: pointer;
  }
  .nav-cta:hover { border-color: var(--accent); color: var(--accent); }
  .hero {
    position: relative; z-index: 1; display: grid; grid-template-columns: 1.05fr 0.95fr;
    gap: 32px; align-items: center; width: 100%; max-width: 1240px; margin: 0 auto;
    padding: 56px 48px 72px;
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
    border: none; cursor: pointer; font-family: inherit;
  }
  .btn-primary { background: var(--accent); color: #1b150d; font-weight: 600; }
  .btn-primary:hover { filter: brightness(1.12); transform: translateY(-1px); }
  .btn-ghost { color: var(--ink); border: 1px solid var(--line); background: transparent; }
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

  /* ---------- 内容区块 ---------- */
  .content-section {
    width: 100%; max-width: 1240px; margin: 0 auto; padding: 64px 48px 72px;
    scroll-margin-top: 84px; border-top: 1px solid var(--line);
  }
  .section-heading {
    display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; margin-bottom: 34px;
  }
  .section-heading h2 {
    font-family: "Songti SC", "Georgia", serif; font-size: 30px; font-weight: 500; letter-spacing: -0.01em;
  }
  .section-heading span {
    font-size: 10px; letter-spacing: 0.22em; text-transform: uppercase; color: var(--muted);
  }
  .menu-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
  .menu-item {
    display: flex; flex-direction: column; gap: 10px; padding: 20px;
    border: 1px solid var(--line); border-radius: 12px; background: rgba(255, 255, 255, 0.015);
    transition: border-color 0.2s, transform 0.2s;
  }
  .menu-item:hover { border-color: rgba(var(--accent-rgb), 0.4); transform: translateY(-2px); }
  .menu-item-top { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
  .menu-item h3 { font-size: 14px; font-weight: 600; letter-spacing: 0.01em; }
  .menu-item b { font-family: "Songti SC", "Georgia", serif; font-size: 15px; font-weight: 500; color: var(--accent); }
  .menu-item p { font-size: 11px; line-height: 1.7; color: var(--muted); }
  .menu-item .badge {
    align-self: flex-start; margin-top: 2px; padding: 3px 8px; border-radius: 999px;
    background: rgba(var(--accent-rgb), 0.1); color: var(--accent); font-size: 8.5px; letter-spacing: 0.08em;
  }
  .story-grid { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 40px; align-items: start; }
  .story-text p { font-size: 13px; line-height: 2; color: var(--muted); max-width: 560px; }
  .story-text p + p { margin-top: 16px; }
  .story-points { list-style: none; margin-top: 30px; border-top: 1px solid var(--line); }
  .story-points li {
    display: flex; gap: 16px; padding: 14px 0; border-bottom: 1px solid var(--line);
    font-size: 12px; color: var(--ink);
  }
  .story-points b { color: var(--accent); font-weight: 500; letter-spacing: 0.06em; }
  .story-card {
    padding: 26px 24px; border-radius: 14px; border: 1px solid var(--line);
    background: linear-gradient(160deg, rgba(var(--accent-rgb), 0.1), rgba(255, 255, 255, 0.01));
  }
  .story-card blockquote {
    font-family: "Songti SC", "Georgia", serif; font-size: 17px; line-height: 1.9; color: var(--ink);
  }
  .story-card cite { display: block; margin-top: 18px; font-size: 10px; letter-spacing: 0.14em; color: var(--muted); font-style: normal; }
  .visit-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
  .visit-card { padding: 22px; border: 1px solid var(--line); border-radius: 12px; }
  .visit-card h3 { font-size: 13px; font-weight: 600; margin-bottom: 12px; }
  .visit-card p { font-size: 11.5px; line-height: 1.9; color: var(--muted); }
  .visit-card.accent { background: rgba(var(--accent-rgb), 0.07); border-color: rgba(var(--accent-rgb), 0.3); }
  .visit-card .btn { margin-top: 16px; padding: 10px 16px; font-size: 11px; }
  footer {
    max-width: 1240px; width: 100%; margin: 0 auto; padding: 26px 48px 34px;
    border-top: 1px solid var(--line); display: flex; align-items: center; justify-content: space-between;
    gap: 20px; font-size: 9.5px; letter-spacing: 0.1em; color: rgba(243, 237, 226, 0.35);
  }
  .gen-badge {
    position: fixed; left: 14px; bottom: 14px; z-index: 9;
    padding: 6px 11px; border-radius: 999px; font-size: 9px; letter-spacing: 0.06em;
    color: rgba(243, 237, 226, 0.62); background: rgba(0, 0, 0, 0.5);
    border: 1px solid rgba(255, 255, 255, 0.1); backdrop-filter: blur(8px);
  }
  @media (max-width: 920px) {
    header { padding: 16px 24px; }
    nav { display: none; }
    .hero { grid-template-columns: 1fr; padding: 40px 24px 48px; gap: 8px; }
    .lede { max-width: none; }
    .visual { min-height: 400px; margin-top: 16px; }
    .halo { width: 300px; height: 300px; }
    .float-card { right: 4px; bottom: 26px; width: 190px; }
    .vertical-note { display: none; }
    .meta { margin-top: 36px; gap: 26px; }
    .content-section { padding: 44px 24px 52px; }
    .section-heading h2 { font-size: 24px; }
    .menu-grid, .visit-grid { grid-template-columns: 1fr; }
    .story-grid { grid-template-columns: 1fr; gap: 24px; }
    footer { padding: 22px 24px 30px; flex-direction: column; align-items: flex-start; }
  }
</style>
</head>
<body>
  <div class="page">
    <div class="glow"></div>
    <header>
      <div class="brand">AURORA</div>
      <nav>
        <a href="#menu" data-scroll="menu">咖啡菜单</a>
        <a href="#story" data-scroll="story">品牌故事</a>
        <a href="#visit" data-scroll="visit">门店信息</a>
      </nav>
      <a class="nav-cta" href="#visit" data-scroll="visit">预约座位</a>
    </header>

    <section class="hero">
      <div>
        <div class="eyebrow">Specialty Coffee · Shanghai</div>
        <h1>在城市的清晨，<br /><em>遇见一束光。</em></h1>
        <p class="lede">从一支单一产地豆子开始，我们把烘焙、手冲与空间都交还给时间。每天清晨七点，炉火准时亮起。</p>
        <div class="actions">
          <button class="btn btn-primary" data-scroll="menu">查看菜单</button>
          <button class="btn btn-ghost" data-scroll="visit">找到我们 →</button>
        </div>
        <div class="meta">
          <div><strong>12</strong><span>支单一产地豆</span></div>
          <div><strong>07:00</strong><span>每日现烘</span></div>
          <div><strong>4.9</strong><span>顾客评分</span></div>
        </div>
      </div>
      <div class="visual">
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
      </div>
    </section>

    <section class="content-section" id="menu">
      <div class="section-heading">
        <h2>本季咖啡菜单</h2>
        <span>Seasonal Menu</span>
      </div>
      <div class="menu-grid">
        <article class="menu-item">
          <div class="menu-item-top"><h3>Ethiopia Yirgacheffe</h3><b>¥42</b></div>
          <p>柑橘、白花与蜂蜜，明亮干净的酸质，手冲出品。</p>
          <span class="badge">今日推荐</span>
        </article>
        <article class="menu-item">
          <div class="menu-item-top"><h3>Colombia Huila</h3><b>¥38</b></div>
          <p>黑巧、焦糖与坚果，口感圆润，适合拿铁或美式。</p>
        </article>
        <article class="menu-item">
          <div class="menu-item-top"><h3>Aurora Blend</h3><b>¥36</b></div>
          <p>莓果与可可交织的拼配豆，回甘持久，每日现烘。</p>
        </article>
        <article class="menu-item">
          <div class="menu-item-top"><h3>Cold Brew 冷萃</h3><b>¥32</b></div>
          <p>16 小时低温慢萃，入口顺滑，尾韵带一点酒香。</p>
          <span class="badge">夏季限定</span>
        </article>
        <article class="menu-item">
          <div class="menu-item-top"><h3>Flat White</h3><b>¥30</b></div>
          <p>双份浓缩与绵密奶泡，风味集中，温度刚好。</p>
        </article>
        <article class="menu-item">
          <div class="menu-item-top"><h3>手冲体验套餐</h3><b>¥88</b></div>
          <p>三支单一产地豆对比品鉴，含咖啡师讲解。</p>
        </article>
      </div>
    </section>

    <section class="content-section" id="story">
      <div class="section-heading">
        <h2>品牌故事</h2>
        <span>Our Story</span>
      </div>
      <div class="story-grid">
        <div class="story-text">
          <p>2019 年冬天，我们在巨鹿路的一间老房子里支起第一台烘焙机。没有菜单，只做当日现烘的一支豆子。</p>
          <p>六年过去，炉火没有变过：小批量、当日烘、只卖新鲜的咖啡。我们相信风味来自克制，而不是堆叠。</p>
          <ul class="story-points">
            <li><b>01</b>与云南、埃塞俄比亚的 6 个庄园直接合作，逐年锁定批次</li>
            <li><b>02</b>每周三清晨烘焙，48 小时内售完，不做长期库存</li>
            <li><b>03</b>吧台不设收银排队，坐下点单，慢慢喝完再走</li>
          </ul>
        </div>
        <aside class="story-card">
          <blockquote>“一杯好咖啡不需要解释，它会在第一口就告诉你答案。”</blockquote>
          <cite>—— 主理人 · 林一</cite>
        </aside>
      </div>
    </section>

    <section class="content-section" id="visit">
      <div class="section-heading">
        <h2>门店信息</h2>
        <span>Visit Us</span>
      </div>
      <div class="visit-grid">
        <div class="visit-card">
          <h3>静安旗舰店</h3>
          <p>上海市静安区巨鹿路 88 号<br />地铁 2 / 7 号线静安寺站步行 6 分钟</p>
        </div>
        <div class="visit-card">
          <h3>营业时间</h3>
          <p>周一至周五 07:00 — 19:00<br />周末 09:00 — 20:00<br />周三烘焙日正常营业</p>
        </div>
        <div class="visit-card accent">
          <h3>预约座位</h3>
          <p>吧台 8 席，靠窗 4 席。整点前后 30 分钟可预约，每次限 2 小时。</p>
          <button class="btn btn-primary" data-scroll="visit">电话预约 021-6288 0199</button>
        </div>
      </div>
    </section>

    <footer>
      <span>SINCE 2019 — AURORA COFFEE ROASTERS</span>
      <span>{{TITLE}} · {{TIME}}</span>
    </footer>
  </div>

  <script>
    (function () {
      // srcdoc 文档的 base URL 继承父页面，必须阻止默认锚点跳转，改为页内滚动
      var scrollers = document.querySelectorAll('[data-scroll]');
      scrollers.forEach(function (el) {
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
      // 滚动时高亮对应的导航项
      var navLinks = document.querySelectorAll('nav a[data-scroll]');
      var sections = Array.prototype.map.call(navLinks, function (a) {
        return document.getElementById(a.getAttribute('data-scroll'));
      });
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (a) {
            a.classList.toggle('on', a.getAttribute('data-scroll') === entry.target.id);
          });
        });
      }, { rootMargin: '-45% 0px -45% 0px' });
      sections.forEach(function (section) { if (section) observer.observe(section); });
    })();
  </script>
</body>
</html>`;
