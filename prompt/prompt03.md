# 执行第三步：封装 iframe 预览组件（重点），封装 `PreviewIframe` 组件，接收 html 字符串，使用 `srcdoc` 渲染。

- 接收 html 作为 prop
- 增加加载提示、html 为空时的空提示
- 基础安全：iframe 增加 sandbox 属性，先按 Demo 级别配置
- 暂时不需要 postMessage 复杂通信
  用之前写好的历史数据测试渲染效果。

验收：传入 html 字符串，iframe 正常渲染页面。
