# 开发历史版本恢复功能

1. 去掉之前单独存一个lastHTML功能，现在每轮对话都存{answer:string,lastHTML:string}，以便于做历史版本恢复
2. 用户可以点击某轮对话，回到该历史版本
3. 也是为了防止超长上下文，把对话列表提交LLM时候，只保留最后一个有lastHTML对话轮的lastHTML，其他对话轮的lastHTML如果是空则保持，如果存在lastHTML则内容替换成"历史HTML"
