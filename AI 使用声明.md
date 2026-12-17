# 实验一 · AI 使用声明

2026-12-17，我在 Windows 上使用 Codex 辅助完成 CSR、SSR、SSG 实验。Codex 生成了[代码及文档初稿](docs/ai/A1-original.md)，协助排查 Chrome 控制台报错、[整理测量结果](docs/ai/A2-performance.md)、润色 [README](README.md) 和记录审核过程。我提供初测截图、问答和体会草稿，并对下表中的处理方式作出判断。任务四的三个场景及理由由 Codex 提出，经我审核后采纳。Codex 执行代码修改、自动化复测和[提交前本地核对](docs/ai/A11-preflight.md)。

任务四的补测由我在 Chrome 中分别录制三个页面，并确认测试设置。Codex 协助定位 FCP 和 LCP、核对读数、保存六张截图，并在报告中将三次补测与原九次测量分开列出。[A12 补测记录](docs/ai/A12-performance-retest.md)

我指定遮挡整行浏览器标签栏、保留地址栏和原件。Codex 用本地脚本遮挡标签栏及终端中的个人路径，逐像素核对其余区域，并检查 README 图片链接。[A13 脱敏记录](docs/ai/A13-screenshot-privacy.md)

我选择用 GitHub Pages 发布 CSR 和 SSG，并在腾讯云控制台创建 SSR 云函数、配置 HTTP 网关、打开页面核对显示效果。Codex 构建并发布两个静态页面，准备 Express 部署包，指导云函数配置，复核公网响应并整理文档。线上验证单独记录，未计入任务四的本地测量。[A14 部署与验证记录](docs/ai/A14-deployment.md)

| 审核项 | 我的判断与修改理由 | 实现与证据 |
| --- | --- | --- |
| CSR 文本显示 | 标题和正文应原样显示，避免把文字解析成标签。 | [main.js](lab1-csr/src/main.js) 用 DOM 节点写入文字。[A3 对照](docs/ai/A3-csr-dom.md) |
| SSR 文本显示 | 只转义标题和正文，保留模板中的编号和段落。 | [server.js](lab1-ssr/server.js) 对两个文本字段各转义一次。[A4 对照](docs/ai/A4-ssr-escape.md) |
| SSG 文本显示 | 修改脚本后要重新构建，刷新只会读取已有文件。 | [build-ssg.js](lab1-ssg/build-ssg.js) 在构建时转义并写入[静态页](lab1-ssg/dist/index.html)。[A5 对照](docs/ai/A5-ssg-escape.md) |
| CSR 异常数据 | 保留有用内容，缺项补“无标题”或“暂无正文”，整条无效就跳过，避免影响其他文章。 | [main.js](lab1-csr/src/main.js) 校验列表和字段，过滤后编号。[A6 复测](docs/ai/A6-csr-data.md) |
| SSR 异常数据 | 沿用 CSR 规则，避免一条异常记录导致整页请求失败。 | [server.js](lab1-ssr/server.js) 先校验再转义。[A7 复测](docs/ai/A7-ssr-data.md) |
| SSG 异常数据 | 构建时同样保留可用内容，核对新文件，避免把旧页当成新结果。 | [build-ssg.js](lab1-ssg/build-ssg.js) 在写入前校验并转义。[A8 复测](docs/ai/A8-ssg-data.md) |
| 三种模式的可访问性与样式 | 正文应跟随读者的字号设置，保留编号并与标题分开。 | 正文改用 `1rem`，编号后加入文本空格。已复测标题名称、对比度和窄屏排版。[A9 记录](docs/ai/A9-accessibility.md) |
| 三种模式的性能 | SSR 启动时校验、转义固定文章，每次请求仍拼列表、取时间。 | CSR 只挂载一次，SSG 访问时不重建。仅调整 SSR，复测 100 次请求。[A10 记录](docs/ai/A10-performance.md) |

[查看 A1–A5 的分工、审核意见、五项检查与复测记录](docs/ai/A1-A5-review.md)
