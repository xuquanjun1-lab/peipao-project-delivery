# 项目源码交付与网页发布

仓库：https://github.com/xuquanjun1-lab/peipao-project-delivery

网页入口：https://xuquanjun1-lab.github.io/peipao-project-delivery/

当前状态：根目录为「六一的学习花园」，提供每日与周末规划、卡点记录、学习反馈与备份恢复。原有 `liuyi/` 学习工作台继续保留。

## 六一的学习花园

- 访问：https://xuquanjun1-lab.github.io/peipao-project-delivery/
- 本地启动：安装 Node.js 20+，运行 `npm start`，打开 http://127.0.0.1:4173 。无第三方依赖。
- 测试：`npm test`。
- 部署：纯静态 HTML/CSS/JavaScript，根目录直接发布，不需要构建、后端或数据库。
- 使用与能力边界：见 [使用说明](使用说明.md)。数据保存在当前浏览器，不自动云同步；本地入口与线上入口的数据需要手动导出、导入转移。请勿上传学习备份到公开仓库。

## 给项目提供方

请将完整项目交付到本仓库。推荐流程：

1. 使用你自己的 GitHub 账号 Fork 此仓库。
2. 把项目源码、必要资源、依赖锁定文件与运行说明上传到 Fork；不要只上传 ZIP 压缩包。
3. 向本仓库的 main 分支发起 Pull Request，在说明中写清启动命令、构建命令、构建输出目录，以及是否需要后端或数据库。
4. 当前 index.html 是交付入口页；静态项目请用正式入口页替换它，并确保相对路径正确。

无需索取仓库所有者的账号、密码或令牌。公开仓库中的内容可被任何人查看，请勿提交 .env、密钥、真实用户数据或数据库备份。

## 发布约定

GitHub Pages 已配置为从 main 分支的根目录发布。合并后会触发发布。

- 普通 HTML/CSS/JavaScript 静态项目：将可运行文件放在根目录，入口为 index.html。
- React/Vue/Vite 等需要构建的项目：提交完整源码和构建说明，由维护者确认后配置构建发布；仅上传源码不会自动完成构建。部署路径需适配 /peipao-project-delivery/。
- 需要服务器、数据库或服务端密钥的项目：GitHub Pages 只能托管静态前端，需另行部署后端或选择适合的托管平台。

## 验收

正式发布前检查：首页可打开，样式与资源正常，核心交互可用，手机布局正常，未公开密钥或个人资料。
