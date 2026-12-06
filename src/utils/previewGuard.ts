/**
 * srcDoc 预览的导航保护。
 *
 * 背景：srcDoc 文档的 base URL 继承父页面，所以 <a href="#menu"> 不是页内锚点，
 * 而是让 iframe 导航到工作台 URL（整个应用被塞进 iframe 里），表现为白屏。
 * 模型生成的内容不可控，因此在渲染前统一注入拦截，做确定性兜底。
 */

const NAVIGATION_GUARD = `<script>
(function () {
  function isExternal(href) {
    var lower = href.toLowerCase();
    return (
      lower.indexOf('http://') === 0 ||
      lower.indexOf('https://') === 0 ||
      lower.indexOf('//') === 0 ||
      lower.indexOf('mailto:') === 0 ||
      lower.indexOf('tel:') === 0 ||
      lower.indexOf('sms:') === 0
    );
  }

  document.addEventListener('click', function (event) {
    var anchor = event.target && event.target.closest ? event.target.closest('a') : null;
    if (!anchor) return;
    var raw = anchor.getAttribute('href');
    if (raw === null) return;
    var href = raw.trim();

    // 页内锚点：改为平滑滚动，保留导航体验
    if (href.charAt(0) === '#') {
      event.preventDefault();
      var id = href.slice(1);
      if (!id || id === 'top') { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      var target = document.getElementById(id) || document.getElementsByName(id)[0];
      if (target && target.scrollIntoView) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    // 外链与 mailto/tel 放行
    if (isExternal(href) || anchor.getAttribute('target') === '_blank') return;

    // 相对路径 / 空链接 / 同文档导航都会让 iframe 离开 srcDoc，直接拦截
    event.preventDefault();
    console.warn('[preview] blocked in-page navigation:', href);
  }, true);

  // 没有 action 或使用相对 action 的表单，默认提交同样会导航离开 srcDoc
  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (!form || form.dataset === undefined) return;
    var action = (form.getAttribute('action') || '').trim();
    if (action && isExternal(action)) return;
    event.preventDefault();
    console.warn('[preview] blocked form navigation:', action || '(no action)');
  }, true);
})();
</script>`;

const GUARD_MARKER = "blocked in-page navigation";

// 把保护脚本插到文档末尾（</body> 之前），没有 body 标签时直接追加
export const injectNavigationGuard = (html: string): string => {
    if (!html.trim()) return html;
    if (html.includes(GUARD_MARKER)) return html; // 已注入过
    const bodyCloseIndex = html.toLowerCase().lastIndexOf("</body>");
    if (bodyCloseIndex === -1) return `${html}\n${NAVIGATION_GUARD}`;
    return `${html.slice(0, bodyCloseIndex)}${NAVIGATION_GUARD}${html.slice(bodyCloseIndex)}`;
};
