# A14 · 三种渲染模式的部署与公网验证

2026-12-17　[实验报告](../../README.md) · [AI 使用声明](../../AI%20使用声明.md) · [A11 本地核对](A11-preflight.md) · [A12 补测](A12-performance-retest.md)

## 1. 操作分工与版本

本次为三个项目分别提供演示地址，保留九次初测和三次 Performance 补测。我选择用 GitHub Pages 发布两个静态页面，在腾讯云 CloudBase 控制台创建体验环境、上传 SSR 代码包、创建 HTTP 云函数并配置网关。我打开了 SSR 公网地址，截图中可见编号 01 至 10 的文章和双栏样式，服务端时间为 `13:29:55.767Z`。

Codex 根据[实验源码 9c4fa81](https://github.com/BuiltByChance/se3306-exp1/tree/9c4fa8132886048133f1cc469887073cdb56a9ca)构建并发布了 [Pages 版本 145fcaa](https://github.com/BuiltByChance/se3306-exp1/tree/145fcaaba6b64cab4e705d5ec1de08b1689dc815)，准备了 Express 代码包和启动脚本，指导控制台配置，并按我的要求整理报告、核对提交内容和同步 GitHub。以下请求、文件比较和浏览器复测均由 Codex 执行。时间均为当日 UTC。

## 2. 部署时检查了什么

### CSR 和 SSG · GitHub Pages

| 项目 | 发布操作 | 核对依据 |
| --- | --- | --- |
| [CSR](https://builtbychance.github.io/se3306-exp1/csr/) | 在 `lab1-csr/` 运行 `pnpm run build --base=./`，将 `dist/` 的内容放入 `gh-pages` 分支的 `csr/`。 | [A11](A11-preflight.md) 发现默认构建在子目录下会请求站点根目录的资源。改用相对路径后，JS 和 CSS 均从 `csr/assets/` 加载。两个路径各多一个点号，因此主文档由本地的 436 B 变为线上的 438 B。 |
| [SSG](https://builtbychance.github.io/se3306-exp1/ssg/) | 在独立副本的 `lab1-ssg/` 运行 `node build-ssg.js`，将生成的 HTML 和 CSS 放入同一发布分支的 `ssg/`。 | [随仓库保留的 HTML](../../lab1-ssg/dist/index.html) 构建于 `10:23:41.051Z`，线上文件构建于 `12:51:38.912Z`。两份 HTML 均为 2087 B，统一时间戳后逐字节相同。 |

发布前后分别检查了构建目录和线上文件。两个首页、两份样式表和 CSR 脚本共五个文件均与发布分支逐字节一致。更新 `main` 中的报告不会触发这两个站点的重新构建。

### SSR · CloudBase HTTP 云函数

本地 [server.js](../../lab1-ssr/server.js) 从 `process.env.PORT` 读取端口，默认使用 3000。控制台的 HTTP 云函数采用 Node.js 24.11，监听 9000。Codex 在 ZIP 根目录加入以下 `scf_bootstrap`，利用现有的端口配置启动 Express。

```bash
#!/bin/bash
export PORT=9000
exec node server.js
```

- **部署包**　`se3306-ssr-http.zip` 包含启动脚本、`server.js`、`package.json`、`public/style.css` 和生产依赖。打包时保留脚本的 LF 换行和执行权限，去掉含本机路径的命令行包装脚本。包内三份项目文件与仓库逐字节一致，控制台关闭自动安装依赖。Codex 在本地解压并启动，确认首页与样式表均返回 200。可对照[腾讯云 HTTP 云函数说明](https://docs.cloudbase.net/cloud-function/v2/http-function)。
- **网关**　将默认域名的 `/ssr` 关联到 HTTP 云函数 `se3306-ssr`。按[路径透传规则](https://docs.cloudbase.net/service/path-passthrough)去掉触发前缀后，Express 分别处理 `/` 和 `/style.css`。[演示网址](https://se3306-exp1-d8gp1wa6p7629c6fa-1563865588.ap-shanghai.app.tcloudbase.com/ssr/)保留最后的斜杠，使浏览器将 `./style.css` 解析为 [`/ssr/style.css`](https://se3306-exp1-d8gp1wa6p7629c6fa-1563865588.ap-shanghai.app.tcloudbase.com/ssr/style.css)。
- **访问范围**　本次匿名访问直接看到了实验页面。[默认域名](https://docs.cloudbase.net/service/alias)用于开发测试，首次访问可能显示提示页。体验环境的控制台到期日为 2027 年 6 月 17 日。

## 3. 线上验证结果

Codex 在未携带登录凭据或 Cookie 的情况下请求三个首页、三份 CSS 和 CSR 脚本，均收到 HTTP 200。通过网页源代码检索“晨光穿过玻璃窗”，再在独立 Chrome 会话中分别启用和禁用 JavaScript，统计页面中的 `article` 元素。

| 模式 | 初始 HTML 中的文章数 | 启用 JS | 禁用 JS | 浏览器刷新前后的页面时间 |
| --- | ---: | ---: | ---: | --- |
| CSR | 0 | 10 | 0 | 浏览器渲染时间从 `13:35:02.990Z` 变为 `13:35:03.188Z` |
| SSR | 10 | 10 | 10 | 服务端响应时间从 `13:35:33.230Z` 变为 `13:35:34.127Z` |
| SSG | 10 | 10 | 10 | 两次访问显示同一构建时间 `12:51:38.912Z` |

**SSR 原始响应**　README 引用的是部署后第一次核验时的两份 HTML，时间分别为 `13:31:22.629Z` 和 `13:31:27.086Z`。每份响应均为 2090 B，带有 `Cache-Control: no-store`。10 篇文章的标题与正文逐一匹配源码，去除时间戳差异后两份响应完全相同。上表记录的是稍后在 Chrome 中刷新页面的结果。时间戳的变化说明服务端重新取了时间。要确认每次请求都重新拼接了列表，还需要检查首页路由和 [A10 的调用计数](A10-performance.md)。

**样式与布局**　三个页面在 1260 CSS 像素宽时显示两栏，在 390 CSS 像素宽时显示一栏，均无横向溢出。SSR 返回的样式表与 [public/style.css](../../lab1-ssr/public/style.css) 逐字节一致。

## 4. 与本地性能记录的关系

公网验证没有测量 FCP 或 LCP。页面上的 UTC 时间表示浏览器渲染、服务端响应或静态构建的时刻，不能用两次请求的时间差推算加载耗时。

- [A2 九次初测](A2-performance.md)按 CSR、SSR、SSG 的顺序，FCP 和 LCP 的中位数均为 72、76、72 ms，极差均为 20、12、8 ms。
- [A12 三次补测](A12-performance-retest.md)每个页面各录制一次，每次保留 FCP、LCP 两张图。同次录制中的两项读数相同，依次为 63.02、62.31、65.78 ms。补测单独列出，不参与初测统计。
- 提交前对比部署文档更新前后的 README 任务四全文，核对各组读数、图片链接及 [A13](A13-screenshot-privacy.md) 处理后的 32 张实验截图。控制台截图、部署 ZIP、依赖目录和未脱敏原件均留在仓库外。
