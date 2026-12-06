// 手动编写的测试页面模板（经营数据看板）
// 侧边栏切换的是真实内容面板，而不是依赖 #锚点 跳转（srcdoc 下锚点会导航离开页面）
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
  aside {
    padding: 24px 16px; border-right: 1px solid var(--line); display: flex; flex-direction: column;
    position: sticky; top: 0; height: 100vh;
  }
  .logo { font-size: 12px; font-weight: 700; letter-spacing: 0.28em; margin-bottom: 30px; padding-left: 12px; }
  .logo i { font-style: normal; color: var(--accent); }
  .menu { display: flex; flex-direction: column; gap: 4px; font-size: 11.5px; color: var(--muted); }
  .menu a {
    display: flex; align-items: center; gap: 9px; padding: 9px 12px; border-radius: 8px;
    text-decoration: none; color: inherit; cursor: pointer; transition: background 0.15s, color 0.15s;
  }
  .menu a:hover { color: var(--text); background: rgba(255, 255, 255, 0.03); }
  .menu a.active { background: rgba(var(--accent-rgb), 0.12); color: var(--text); }
  .menu a.active span.dot { background: var(--accent); }
  .menu span.dot { width: 5px; height: 5px; border-radius: 50%; background: rgba(255, 255, 255, 0.2); }
  .aside-foot { margin-top: auto; padding: 12px; border-top: 1px solid var(--line); font-size: 10px; color: var(--muted); }
  .content { padding: 26px 32px 34px; min-width: 0; }
  .page-panel.page-hidden { display: none; }
  .topbar { display: flex; align-items: flex-end; justify-content: space-between; gap: 20px; margin-bottom: 24px; }
  .topbar h1 { font-size: 21px; font-weight: 600; letter-spacing: 0.01em; }
  .topbar p { margin-top: 6px; font-size: 11px; color: var(--muted); }
  .range { display: flex; gap: 4px; padding: 3px; border: 1px solid var(--line); border-radius: 8px; background: var(--panel); }
  .range span { padding: 6px 12px; border-radius: 6px; font-size: 10px; color: var(--muted); cursor: pointer; }
  .range span.on { background: rgba(var(--accent-rgb), 0.14); color: var(--text); }
  .metrics { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 16px; }
  .metrics.three { grid-template-columns: repeat(3, 1fr); }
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
  th {
    text-align: left; font-weight: 500; color: var(--muted); font-size: 9.5px;
    letter-spacing: 0.05em; padding: 0 0 10px; border-bottom: 1px solid var(--line);
  }
  td { padding: 10px 0; border-bottom: 1px solid rgba(255, 255, 255, 0.04); color: #cbd4e1; }
  td:last-child, th:last-child { text-align: right; }
  .status { display: inline-flex; align-items: center; gap: 5px; font-size: 9px; }
  .status i { width: 5px; height: 5px; border-radius: 50%; background: #6fcf97; }
  .status.pending i { background: #e2b86f; }
  .status.refund i { background: #eb8f8f; }
  /* 订单筛选 */
  .filters { display: flex; gap: 8px; margin-bottom: 14px; flex-wrap: wrap; }
  .chip {
    padding: 7px 14px; border-radius: 999px; border: 1px solid var(--line);
    font-size: 10px; color: var(--muted); cursor: pointer; transition: all 0.15s;
  }
  .chip:hover { color: var(--text); }
  .chip.on { background: rgba(var(--accent-rgb), 0.14); color: var(--text); border-color: rgba(var(--accent-rgb), 0.4); }
  /* 客户列表 */
  .customer-list { display: flex; flex-direction: column; }
  .customer-row {
    display: grid; grid-template-columns: 32px 1fr auto auto; align-items: center; gap: 12px;
    padding: 11px 0; border-bottom: 1px solid rgba(255, 255, 255, 0.04); font-size: 11px;
  }
  .customer-row:last-child { border-bottom: none; }
  .avatar {
    width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center;
    background: rgba(var(--accent-rgb), 0.16); color: var(--accent); font-size: 10px; font-weight: 600;
  }
  .customer-row b { font-weight: 500; }
  .customer-row span { color: var(--muted); font-size: 10px; }
  /* 商品卡片 */
  .product-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
  .product {
    border: 1px solid var(--line); border-radius: 12px; padding: 16px; background: var(--panel);
    display: flex; flex-direction: column; gap: 10px;
  }
  .product .thumb {
    height: 84px; border-radius: 8px; display: grid; place-items: center; font-size: 26px;
    background: linear-gradient(150deg, rgba(var(--accent-rgb), 0.18), rgba(255, 255, 255, 0.02));
  }
  .product h3 { font-size: 11.5px; font-weight: 600; }
  .product .price { font-size: 14px; font-weight: 600; }
  .product .sub { display: flex; justify-content: space-between; font-size: 9.5px; color: var(--muted); }
  .stock { color: #6fcf97; }
  .stock.low { color: #e2b86f; }
  .gen-badge {
    position: fixed; left: 14px; bottom: 14px; z-index: 9;
    padding: 6px 11px; border-radius: 999px; font-size: 9px; letter-spacing: 0.06em;
    color: rgba(232, 237, 245, 0.6); background: rgba(0, 0, 0, 0.45);
    border: 1px solid rgba(255, 255, 255, 0.1); backdrop-filter: blur(8px);
  }
  @media (max-width: 980px) {
    .layout { grid-template-columns: 1fr; }
    aside {
      position: static; height: auto; flex-direction: row; align-items: center; gap: 12px;
      overflow-x: auto; border-right: none; border-bottom: 1px solid var(--line); padding: 14px 16px;
    }
    .logo { margin-bottom: 0; }
    .menu { flex-direction: row; }
    .aside-foot { display: none; }
    .content { padding: 22px 16px 30px; }
    .metrics, .metrics.three { grid-template-columns: repeat(2, 1fr); }
    .grid { grid-template-columns: 1fr; }
    .product-grid { grid-template-columns: repeat(2, 1fr); }
  }
</style>
</head>
<body>
  <div class="layout">
    <aside>
      <div class="logo">PULSE<i>.</i></div>
      <nav class="menu">
        <a href="#" class="active" data-page="overview"><span class="dot"></span>经营总览</a>
        <a href="#" data-page="orders"><span class="dot"></span>订单管理</a>
        <a href="#" data-page="customers"><span class="dot"></span>客户分析</a>
        <a href="#" data-page="products"><span class="dot"></span>商品中心</a>
        <a href="#" data-page="settlement"><span class="dot"></span>结算中心</a>
      </nav>
      <div class="aside-foot">数据更新于 2 分钟前</div>
    </aside>

    <main class="content">
      <!-- 经营总览 -->
      <section class="page-panel" data-page-content="overview">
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
      </section>

      <!-- 订单管理 -->
      <section class="page-panel page-hidden" data-page-content="orders">
        <div class="topbar">
          <div>
            <h1>订单管理</h1>
            <p>共 8,642 笔订单 · 本月新增 1,208 笔</p>
          </div>
          <div class="range"><span class="on">全部渠道</span><span>小程序</span><span>门店</span></div>
        </div>

        <div class="metrics">
          <div class="metric"><label>待发货</label><strong>126</strong><small>需在今日 18:00 前处理</small></div>
          <div class="metric"><label>已完成</label><strong>8,204</strong><small>↑ 5.8% 环比</small></div>
          <div class="metric"><label>退款处理中</label><strong>18</strong><small class="down">需人工复核</small></div>
          <div class="metric"><label>客单价</label><strong>¥ 55.9</strong><small>↑ 2.1% 环比</small></div>
        </div>

        <section class="card">
          <div class="card-head"><h2>订单列表</h2><span>按创建时间倒序</span></div>
          <div class="filters">
            <span class="chip on" data-filter="all">全部</span>
            <span class="chip" data-filter="pending">待发货</span>
            <span class="chip" data-filter="done">已完成</span>
            <span class="chip" data-filter="refund">已退款</span>
          </div>
          <table>
            <thead><tr><th>订单号</th><th>客户</th><th>商品</th><th>下单时间</th><th>状态</th><th>金额</th></tr></thead>
            <tbody>
              <tr data-order-status="pending"><td>#PL-20839</td><td>周未</td><td>陶瓷滤杯</td><td>12-04 21:18</td><td><span class="status pending"><i></i>待发货</span></td><td>¥ 168</td></tr>
              <tr data-order-status="pending"><td>#PL-20837</td><td>苏晚</td><td>Aurora Blend 250g</td><td>12-04 20:52</td><td><span class="status pending"><i></i>待发货</span></td><td>¥ 128</td></tr>
              <tr data-order-status="done"><td>#PL-20841</td><td>林晓</td><td>Aurora 手冲套装</td><td>12-04 19:40</td><td><span class="status"><i></i>已完成</span></td><td>¥ 328</td></tr>
              <tr data-order-status="done"><td>#PL-20840</td><td>陈屿</td><td>单品豆订阅 · 12 期</td><td>12-04 18:11</td><td><span class="status"><i></i>已完成</span></td><td>¥ 1,280</td></tr>
              <tr data-order-status="refund"><td>#PL-20838</td><td>许一</td><td>冷萃礼盒</td><td>12-04 16:03</td><td><span class="status refund"><i></i>已退款</span></td><td>¥ 219</td></tr>
              <tr data-order-status="done"><td>#PL-20836</td><td>顾言</td><td>手冲体验套餐 ×2</td><td>12-04 14:27</td><td><span class="status"><i></i>已完成</span></td><td>¥ 176</td></tr>
              <tr data-order-status="pending"><td>#PL-20835</td><td>沈柚</td><td>Columbia Huila 250g</td><td>12-04 11:09</td><td><span class="status pending"><i></i>待发货</span></td><td>¥ 138</td></tr>
              <tr data-order-status="done"><td>#PL-20834</td><td>江照</td><td>Cold Brew 冷萃 ×3</td><td>12-04 09:45</td><td><span class="status"><i></i>已完成</span></td><td>¥ 96</td></tr>
            </tbody>
          </table>
        </section>
      </section>

      <!-- 客户分析 -->
      <section class="page-panel page-hidden" data-page-content="customers">
        <div class="topbar">
          <div>
            <h1>客户分析</h1>
            <p>累计客户 12,486 · 本月新增 862</p>
          </div>
          <div class="range"><span>新客</span><span class="on">全部</span><span>复购</span></div>
        </div>

        <div class="metrics three">
          <div class="metric"><label>复购率</label><strong>38.6%</strong><small>↑ 3.2% 环比</small></div>
          <div class="metric"><label>客单价</label><strong>¥ 55.9</strong><small>↑ 2.1% 环比</small></div>
          <div class="metric"><label>30 天留存</label><strong>62.4%</strong><small>↑ 1.4% 环比</small></div>
        </div>

        <div class="grid">
          <section class="card">
            <div class="card-head"><h2>高价值客户</h2><span>按近 90 天消费</span></div>
            <div class="customer-list">
              <div class="customer-row"><span class="avatar">林</span><b>林晓</b><span>24 单 · 复购 6 次</span><span>¥ 8,420</span></div>
              <div class="customer-row"><span class="avatar">陈</span><b>陈屿</b><span>18 单 · 订阅会员</span><span>¥ 7,180</span></div>
              <div class="customer-row"><span class="avatar">周</span><b>周未</b><span>15 单 · 复购 4 次</span><span>¥ 5,260</span></div>
              <div class="customer-row"><span class="avatar">苏</span><b>苏晚</b><span>12 单 · 新客转复购</span><span>¥ 3,940</span></div>
              <div class="customer-row"><span class="avatar">顾</span><b>顾言</b><span>9 单 · 体验课常客</span><span>¥ 2,610</span></div>
            </div>
          </section>

          <section class="card">
            <div class="card-head"><h2>客户来源</h2><span>按首单渠道</span></div>
            <div class="channels">
              <div class="channel"><div class="channel-head"><span>朋友推荐</span><b>36%</b></div><div class="track"><i style="width:36%"></i></div></div>
              <div class="channel"><div class="channel-head"><span>小红书</span><b>29%</b></div><div class="track"><i style="width:29%"></i></div></div>
              <div class="channel"><div class="channel-head"><span>门店到店</span><b>21%</b></div><div class="track"><i class="dim" style="width:21%"></i></div></div>
              <div class="channel"><div class="channel-head"><span>其他</span><b>14%</b></div><div class="track"><i class="dim" style="width:14%"></i></div></div>
            </div>
          </section>
        </div>
      </section>

      <!-- 商品中心 -->
      <section class="page-panel page-hidden" data-page-content="products">
        <div class="topbar">
          <div>
            <h1>商品中心</h1>
            <p>在售 12 款 · 3 款库存偏低</p>
          </div>
          <div class="range"><span class="on">全部</span><span>咖啡豆</span><span>器具</span></div>
        </div>

        <div class="product-grid">
          <article class="product">
            <div class="thumb">☕</div>
            <h3>Ethiopia Yirgacheffe</h3>
            <div class="price">¥ 128</div>
            <div class="sub"><span>250g / 浅烘</span><span class="stock">库存 42</span></div>
          </article>
          <article class="product">
            <div class="thumb">🫘</div>
            <h3>Colombia Huila</h3>
            <div class="price">¥ 138</div>
            <div class="sub"><span>250g / 中烘</span><span class="stock low">库存 8</span></div>
          </article>
          <article class="product">
            <div class="thumb">🥤</div>
            <h3>Aurora Blend</h3>
            <div class="price">¥ 128</div>
            <div class="sub"><span>250g / 拼配</span><span class="stock">库存 26</span></div>
          </article>
          <article class="product">
            <div class="thumb">🫖</div>
            <h3>陶瓷滤杯</h3>
            <div class="price">¥ 168</div>
            <div class="sub"><span>V60 02 / 白釉</span><span class="stock low">库存 6</span></div>
          </article>
          <article class="product">
            <div class="thumb">🎁</div>
            <h3>冷萃礼盒</h3>
            <div class="price">¥ 219</div>
            <div class="sub"><span>4 瓶装 / 含冰袋</span><span class="stock">库存 18</span></div>
          </article>
          <article class="product">
            <div class="thumb">⚖️</div>
            <h3>手冲电子秤</h3>
            <div class="price">¥ 299</div>
            <div class="sub"><span>0.1g 精度 / 计时</span><span class="stock low">库存 4</span></div>
          </article>
          <article class="product">
            <div class="thumb">💧</div>
            <h3>手冲壶</h3>
            <div class="price">¥ 358</div>
            <div class="sub"><span>600ml / 细口</span><span class="stock">库存 15</span></div>
          </article>
          <article class="product">
            <div class="thumb">🧋</div>
            <h3>手冲体验套餐</h3>
            <div class="price">¥ 88</div>
            <div class="sub"><span>三豆对比 / 含讲解</span><span class="stock">库存 99</span></div>
          </article>
        </div>
      </section>

      <!-- 结算中心 -->
      <section class="page-panel page-hidden" data-page-content="settlement">
        <div class="topbar">
          <div>
            <h1>结算中心</h1>
            <p>本期可结算 ¥ 126,480 · 下次打款 12 月 10 日</p>
          </div>
          <div class="range"><span class="on">本期</span><span>上期</span></div>
        </div>

        <div class="metrics three">
          <div class="metric"><label>可结算金额</label><strong>¥ 126,480</strong><small>已扣除平台服务费 2.4%</small></div>
          <div class="metric"><label>待结算金额</label><strong>¥ 38,210</strong><small>预计 12-10 到账</small></div>
          <div class="metric"><label>已结算金额</label><strong>¥ 318,240</strong><small>近 90 天累计</small></div>
        </div>

        <section class="card">
          <div class="card-head"><h2>打款记录</h2><span>最近 4 笔</span></div>
          <table>
            <thead><tr><th>打款单号</th><th>结算周期</th><th>打款时间</th><th>状态</th><th>金额</th></tr></thead>
            <tbody>
              <tr><td>#ST-1027</td><td>11-16 ~ 11-30</td><td>12-03 10:00</td><td><span class="status"><i></i>已到账</span></td><td>¥ 96,320</td></tr>
              <tr><td>#ST-1026</td><td>11-01 ~ 11-15</td><td>11-18 10:00</td><td><span class="status"><i></i>已到账</span></td><td>¥ 88,410</td></tr>
              <tr><td>#ST-1025</td><td>10-16 ~ 10-31</td><td>11-03 10:00</td><td><span class="status"><i></i>已到账</span></td><td>¥ 74,960</td></tr>
              <tr><td>#ST-1024</td><td>10-01 ~ 10-15</td><td>10-18 10:00</td><td><span class="status pending"><i></i>处理中</span></td><td>¥ 58,550</td></tr>
            </tbody>
          </table>
        </section>
      </section>
    </main>
  </div>

  <script>
    (function () {
      var links = document.querySelectorAll('[data-page]');
      var panels = document.querySelectorAll('[data-page-content]');

      function activate(name) {
        links.forEach(function (link) {
          link.classList.toggle('active', link.getAttribute('data-page') === name);
        });
        panels.forEach(function (panel) {
          panel.classList.toggle('page-hidden', panel.getAttribute('data-page-content') !== name);
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      links.forEach(function (link) {
        link.addEventListener('click', function (e) {
          e.preventDefault();
          activate(link.getAttribute('data-page'));
        });
      });

      // 阻止其余锚点跳转，避免 srcdoc 下 iframe 导航到父页面
      document.querySelectorAll('a[href^="#"]').forEach(function (a) {
        if (a.hasAttribute('data-page')) return;
        a.addEventListener('click', function (e) { e.preventDefault(); });
      });

      // 订单状态筛选
      var chips = document.querySelectorAll('[data-filter]');
      chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
          chips.forEach(function (c) { c.classList.toggle('on', c === chip); });
          var filter = chip.getAttribute('data-filter');
          document.querySelectorAll('[data-order-status]').forEach(function (row) {
            var match = filter === 'all' || row.getAttribute('data-order-status') === filter;
            row.style.display = match ? '' : 'none';
          });
        });
      });
    })();
  </script>
  <div class="gen-badge">{{TITLE}} · {{TIME}}</div>
</body>
</html>`;
