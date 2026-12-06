1. akikey由用户在页面输入，随请求一起交给前端服务，服务**不保存、不内置、不托管任何 apiKey**，只做转发，消除 CORS。
2. 本地开发：Vite `server.proxy` 转发，方便调试。
3. 上线：只用 Nginx 反向代理，**不需要 Node 服务**，nginx文件也在本项目写好。
4. 去掉当前的server目录的代理服务，简化代码，修改docker相关文件简化docker部署。
