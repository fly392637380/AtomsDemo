# 执行第四步：实现生成代码功能，接收 prompt，调用deepseek-flash大模型，返回生成的完整 HTML。

- ApiKey 写在前端页面的顶部栏。
- 封装接口，接入deepseek-flash官方大模型。
- 接收 prompt，调用大模型，返回生成的完整 HTML。
- 系统提示词：做好一定的提示词约束，要求模型只返回完整单文件 HTML，不要额外解释文字。
- 增加异常捕获：网络报错、返回内容不是 html 时的提示。

验收：输入提示词，能拿到返回的 html，错误有提示。
可用于测试的ApiKey：sk-5b56a99c21b7488d8435003afb14f8a1
BaseURL：https://api.deepseek.com/anthropic
API格式：Anthropic Messages(/v1/messages)
