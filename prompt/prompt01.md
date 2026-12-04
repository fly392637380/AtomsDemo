# 前置素材

- 读取Agent.md智能体规范，docs\spec.md技术规范
- docs\笔试题目.md，这是笔试题目要求
- docs\requirements.md，这是我定义的项目需求

# 执行第一步：请根据当前项目架构，初步完成大体布局，搭建页面骨架（布局，静态）

- 只做 UI 布局、loading 占位、空状态，**不接入 AI 接口、不写生成逻辑**。使用 Tailwind。
- 顶部状态栏，有输入ApiKey的位置，右侧象征性的test用户显示。
- 左侧：textarea、提交按钮、历史记录列表（静态假数据），按钮点击打印 console，不调用大模型
- 右侧：标签栏分两种状态：iframe容器预览页面，代码显示
