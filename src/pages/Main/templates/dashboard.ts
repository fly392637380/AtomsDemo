// 手动编写的测试页面模板（经营数据看板）
export const DASHBOARD_HTML = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>{{TITLE}}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #0b0e14;
    --panel: #11151d;
    --line: rgba(255, 255, 255, 0.08);
    --text: #e8edf5;
    --muted: #8590a3;
    --accent: {{ACCENT}};
    --accent-rgb: {{ACCENT_RGB}};
  }
  html, body { min-height: 100%; }
  body {
    background: var(--bg); color: var(--text); min-height: 100vh;
    font-family: "Inter", "PingFang SC", "Microsoft YaHei", sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  .layout { display: grid; grid-template-columns: 208px 1fr; min-height: 100vh; }
  aside { padding: 24px 16px; border-right: 1px solid var(--line); display: flex; flex-direction: column; }
  .logo { font-size: 12px; font-weight: 700; letter-spacing: 0.28em; margin-bottom: 30px; padding-left: 12px; }
  .logo i { font-style: normal; color: var(--accent); }
  .menu { display: flex; flex-direction: column; gap: 4px; font-size: 11.5px; color: var(--muted); }
  .menu a { display: flex; align-items: center; gap: 9px; padding: 9px 12px; border-radius: 8px; text-decoration: none; color: inherit; }
  .menu a.active { background: rgba(var(--accent-rgb), 0.12); color: var(--text); }
  .menu a.active span.dot { background: var(--accent); }
  .menu span.dot { width: 5px; height: 5px; border-radius: 50%; background: rgba(255, 255, 255, 0.2); }
  .aside-foot { margin-top: auto; padding: 12px; border-top: 1px solid var(--line); font-size: 10px; color: var(--muted); }
  .content { padding: 26px 32px 34px; min-width: 0; }
  .topbar { display: flex; align-items: flex-end; justify-content: space-between; gap: 20px; margin-bottom: 24px; }
  .topbar h1 { font-size: 21px; font-weight: 600; letter-spacing: 0.01em; }
  .topbar p { margin-top: 6px; font-size: 11px; color: var(--muted); }
  .range { display: flex; gap: 4px; padding: 3px; border: 1px solid var(--line); border-radius: 8px; background: var(--panel); }
  .range span { padding: 6px 12px; border-radius: 6px; font-size: 10px; color: var(--muted); }
  .range span.on { background: rgba(var(--accent-rgb), 0.14); color: var(--text); }
  .metrics { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 16px; }
  .metric { padding: 16px 16px 14px; border: 1px solid var(--line); border-radius: 12px; background: var(--panel); }
  .metric label { font-size: 10px; color: var(--muted); letter-spacing: 0.04em; }
  .metric strong { display: block; margin-top: 9px; font-size: 22px; font-weight: 600; letter-spacing: -0.01em; }
  .metric small { display: inline-flex; align-items: center; gap: 4px; margin-top: 7px; font-size: 9.5px; color: #6fcf97; }
  .metric small.down { color: #eb8f8f; }
  .grid { display: grid; grid-template-columns: 1.6fr 1fr; gap: 12px; margin-bottom: 12px; }
  .card { border: 1px solid var(--line); border-radius: 12px; background: var(--panel); padding: 16px; }
  .card-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
  .card-head h2 { font-size: 12px; font-weight: 600; }
  .card-head span { font-size: 9.5px; color: var(--muted); }
  .bars { display: flex; align-items: flex-end; gap: 7px; height: 150px; padding-top: 6px; }
  .bar { flex: 1; border-radius: 4px 4px 0 0; background: linear-gradient(180deg, var(--accent), rgba(var(--accent-rgb), 0.1)); min-height: 6px; }
  .bar.muted { background: linear-gradient(180deg, rgba(255, 255, 255, 0.22), rgba(255, 255, 255, 0.03)); }
  .axis { display: flex; justify-content: space-between; margin-top: 9px; font-size: 8.5px; color: var(--muted); }
  .channels { display: flex; flex-direction: column; gap: 13px; margin-top: 4px; }
  .channel { font-size: 10px; color: var(--muted); }
  .channel-head { display: flex; justify-content: space-between; margin-bottom: 6px; }
  .channel-head b { color: var(--text); font-weight: 500; }
  .track { height: 6px; border-radius: 999px; background: rgba(255, 255, 255, 0.06); overflow: hidden; }
  .track i { display: block; height: 100%; border-radius: inherit; background: var(--accent); }
  .track i.dim { background: rgba(var(--accent-rgb), 0.45); }
  table { width: 100%; border-collapse: collapse; font-size: 10.5px; }
  th { text-align: left; font-weight: 500; color: var(--muted); font-size: 9.5px; letter-spacing: 0.05em; padding: 0 0 10px; border-bottom: 1px solid var(--line); }
  td { padding: 10px 0; border-bottom: 1px solid rgba(255, 255, 255, 0.04); color: #cbd4e1; }
  td:last-child, th:last-child { text-align: right; }
  .status { display: inline-flex; align-items: center; gap: 5px; font-size: 9px; }
  .status i { width: 5px; height: 5px; border-radius: 50%; background: #6fcf97; }
  .status.pending i { background: #e2b86f; }
  .status.refund i { background: #eb8f8f; }
  .gen-badge {
    position: fixed; left: 14px; bottom: 14px; z-index: 9;
    padding: 6px 11px; border-radius: 999px; font-size: 9px; letter-spacing: 0.06em;
    color: rgba(232, 237, 245, 0.6); background: rgba(0, 0, 0, 0.45);
    border: 1px solid rgba(255, 255, 255, 0.1); backdrop-filter: blur(8px);
  }
  @media (max-width: 900px) {
    .layout { grid-template-columns: 1fr; }
    aside { display: none; }
    .content { padding: 22px 16px 30px; }
    .metrics { grid-template-columns: repeat(2, 1fr); }
    .grid { grid-template-columns: 1fr; }
  }
</style>
</head>
<body>
  <div class="layout">
    <aside>
      <div class="logo">PULSE<i>.</i></div>
      <div class="menu">
        <a class="active" href="#"><span class="dot"></span>经营总览</a>
        <a href="#"><span class="dot"></span>订单管理</a>
        <a href="#"><span class="dot"></span>客户分析</a>
        <a href="#"><span class="dot"></span>商品中心</a>
        <a href="#"><span class="dot"></span>结算中心</a>
      </div>
      <div class="aside-foot">数据更新于 2 分钟前</div>
    </aside>
    <main class="content">
      <div class="topbar">
        <div>
          <h1>经营总览</h1>
          <p>2026 年 12 月 · 实时业务指标</p>
        </div>
        <div class="range"><span>7 天</span><span class="on">30 天</span><span>90 天</span></div>
      </div>

      <div class="metrics">
        <div class="metric"><label>成交总额</label><strong>¥ 482,930</strong><small>↑ 12.4% 环比</small></div>
        <div class="metric"><label>订单数</label><strong>8,642</strong><small>↑ 6.1% 环比</small></div>
        <div class="metric"><label>转化率</label><strong>4.28%</strong><small>↑ 0.8% 环比</small></div>
        <div class="metric"><label>退款率</label><strong>1.06%</strong><small class="down">↑ 0.2% 环比</small></div>
      </div>

      <div class="grid">
        <section class="card">
          <div class="card-head"><h2>近 30 天成交趋势</h2><span>单位：万元</span></div>
          <div class="bars">
            <div class="bar muted" style="height:34%"></div>
            <div class="bar muted" style="height:46%"></div>
            <div class="bar" style="height:38%"></div>
            <div class="bar" style="height:56%"></div>
            <div class="bar" style="height:49%"></div>
            <div class="bar" style="height:64%"></div>
            <div class="bar" style="height:58%"></div>
            <div class="bar" style="height:72%"></div>
            <div class="bar" style="height:66%"></div>
            <div class="bar" style="height:81%"></div>
            <div class="bar" style="height:74%"></div>
            <div class="bar" style="height:92%"></div>
          </div>
          <div class="axis"><span>11-06</span><span>11-13</span><span>11-20</span><span>11-27</span><span>12-04</span></div>
        </section>

        <section class="card">
          <div class="card-head"><h2>渠道占比</h2><span>按 GMV</span></div>
          <div class="channels">
            <div class="channel"><div class="channel-head"><span>自然搜索</span><b>42%</b></div><div class="track"><i style="width:42%"></i></div></div>
            <div class="channel"><div class="channel-head"><span>社交媒体</span><b>27%</b></div><div class="track"><i style="width:27%"></i></div></div>
            <div class="channel"><div class="channel-head"><span>邮件营销</span><b>18%</b></div><div class="track"><i class="dim" style="width:18%"></i></div></div>
            <div class="channel"><div class="channel-head"><span>直接访问</span><b>13%</b></div><div class="track"><i class="dim" style="width:13%"></i></div></div>
          </div>
        </section>
      </div>

      <section class="card">
        <div class="card-head"><h2>最近订单</h2><span>查看全部 →</span></div>
        <table>
          <thead><tr><th>订单号</th><th>客户</th><th>商品</th><th>状态</th><th>金额</th></tr></thead>
          <tbody>
            <tr><td>#PL-20841</td><td>林晓</td><td>Aurora 手冲套装</td><td><span class="status"><i></i>已完成</span></td><td>¥ 328</td></tr>
            <tr><td>#PL-20840</td><td>陈屿</td><td>单品豆订阅 · 12 期</td><td><span class="status"><i></i>已完成</span></td><td>¥ 1,280</td></tr>
            <tr><td>#PL-20839</td><td>周未</td><td>陶瓷滤杯</td><td><span class="status pending"><i></i>待发货</span></td><td>¥ 168</td></tr>
            <tr><td>#PL-20838</td><td>许一</td><td>冷萃礼盒</td><td><span class="status refund"><i></i>已退款</span></td><td>¥ 219</td></tr>
          </tbody>
        </table>
      </section>
    </main>
  </div>
  <div class="gen-badge">{{TITLE}} · {{TIME}}</div>
</body>
</html>`;
