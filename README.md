# SE3306 实验一 · CSR、SSR 与 SSG 渲染对比

## 1. 实验环境与访问地址

### 在线演示

| 打开页面 | 部署方式 | 公网验证结果（2026-12-17，UTC） |
| --- | --- | --- |
| [CSR · 客户端渲染](https://builtbychance.github.io/se3306-exp1/csr/) | Vite 用 `--base=./` 构建，发布到 GitHub Pages 的 `csr/` 目录。 | 初始 HTML 的 `#app` 为空。浏览器执行脚本后显示 10 篇文章，禁用 JavaScript 后为 0 篇。 |
| [SSR · 服务端渲染](https://se3306-exp1-d8gp1wa6p7629c6fa-1563865588.ap-shanghai.app.tcloudbase.com/ssr/) | 腾讯云 CloudBase 的 HTTP 网关将 `/ssr` 下的请求转给 HTTP 云函数，Express 按请求生成 HTML。 | 禁用 JavaScript 仍可阅读 10 篇文章。两次 HTML 响应中的时间从 `13:31:22.629Z` 变为 `13:31:27.086Z`。 |
| [SSG · 静态站点生成](https://builtbychance.github.io/se3306-exp1/ssg/) | 运行 `node build-ssg.js`，把 `dist/` 的内容发布到 GitHub Pages 的 `ssg/` 目录。 | 初始 HTML 含 10 篇文章，禁用 JavaScript 仍可阅读。两次访问的构建时间均为 `12:51:38.912Z`。 |

三个页面均可匿名访问，首页、样式表和 CSR 脚本均返回 HTTP 200。打开页面后按 `Ctrl+U` 搜索“晨光穿过玻璃窗”，可以在 SSR 和 SSG 的初始 HTML 中找到这句话，CSR 的正文则在脚本运行后出现。

> 访问 SSR 请保留地址末尾的 `/`，以便浏览器正确加载 `./style.css`。CloudBase 默认域名首次访问时可能显示提示页，体验环境当前到期日为 2027 年 6 月 17 日。

本次公网核对只检查资源和渲染结果。任务四的九次初测和三次 Performance 补测均在本机完成，分别保留原始读数。部署步骤、线上与本地的文件差异见 [A14 部署与验证记录](docs/ai/A14-deployment.md)。

### 本地实验环境

| 项目 | 本次实验环境 |
| --- | --- |
| 实验日期 | 2026 年 12 月 17 日（北京时间，UTC+8）。页面时间戳采用 UTC，末尾的 `Z` 表示零时区。 |
| 操作系统与编辑器 | Windows 10 专业版 64 位（内部版本 19045）、Visual Studio Code 1.150.0、PowerShell |
| 浏览器与测量工具 | Google Chrome 159.0.8154.107 桌面版，使用 DevTools 的 Network、Performance 和 Console |
| 运行环境与包管理器 | Node.js v26.15.0、fnm 1.39.0、pnpm 10.34.10 |
| 项目依赖与预览工具 | CSR 使用 Vite 6.4.6，SSR 使用 Express 4.22.3，SSG 使用 Node.js 内置模块构建、serve 14.2.8 预览 |

### 本地运行

每个服务使用单独的 PowerShell 终端。在本机用 fnm 初始化终端并选择 Node.js 26，然后进入下表对应的项目目录。

```powershell
fnm env --shell powershell | Out-String | Invoke-Expression
fnm use 26
```

首次运行 CSR 和 SSR 前，分别在各自目录执行 `npx.cmd --yes pnpm@10.34.10 install --frozen-lockfile` 安装依赖。SSG 构建脚本只使用 Node.js 内置模块。

| 用途 | 项目目录 | 启动或构建命令（按顺序执行） | 本地访问地址 |
| --- | --- | --- | --- |
| CSR 开发自检 | `lab1-csr/` | `npx.cmd --yes pnpm@10.34.10 run dev --host 127.0.0.1 --strictPort` | [开发页](http://127.0.0.1:5173/) · `5173` |
| CSR 生产构建预览 | `lab1-csr/` | `npx.cmd --yes pnpm@10.34.10 run build`<br>`npx.cmd --yes pnpm@10.34.10 run preview --host 127.0.0.1 --strictPort` | [预览页](http://127.0.0.1:4173/) · `4173` |
| SSR 首页 | `lab1-ssr/` | `node server.js` | [服务端渲染页](http://127.0.0.1:3000/) · `3000` |
| SSG 构建与预览 | `lab1-ssg/` | `node build-ssg.js`<br>`npx.cmd --yes serve@14.2.8 dist -l tcp://127.0.0.1:8080 --no-clipboard` | [静态页](http://127.0.0.1:8080/) · `8080` |

**代码仓库**　[实验代码、报告与截图](https://github.com/BuiltByChance/se3306-exp1)保存在 `main` 分支。[静态发布分支](https://github.com/BuiltByChance/se3306-exp1/tree/gh-pages)单独存放 CSR 和 SSG 的发布文件。

**复现提示**　修改 `server.js` 后需重启 Node 进程。修改 `build-ssg.js` 后需重新构建。CSR 本地预览按站点根目录构建，主文档为 436 B。发布到子目录时，在 `lab1-csr/` 执行 `npx.cmd --yes pnpm@10.34.10 run build --base=./`。JS 和 CSS 路径都从 `/assets/` 变为 `./assets/`，线上主文档因此多了 2 B，共 438 B。

[AI 使用与审查记录](./AI%20使用声明.md)

> **截图说明**　浏览器截图已遮挡整行标签栏，地址栏完整保留。SSG 构建图仅遮挡终端中的三处本机路径前缀。原件单独保存在项目外，详见[脱敏核对记录](docs/ai/A13-screenshot-privacy.md)。

## 2. 实现与自检

三个版本使用相同的 10 篇文章和相同的样式源文件。自检时用首篇正文中的“晨光穿过玻璃窗”作为检索词，对照浏览器显示的页面与收到的 HTML。

### 任务一 · Vite 与 CSR

#### 1. 开发页能否显示 10 篇文章？

执行 `pnpm run dev` 启动 Vite 开发服务器后，打开 `http://127.0.0.1:5173/`。页面从 01《图书馆的清晨》排到 10《最后一页》，共 10 篇，每篇都显示了标题和正文。

![CSR 开发页显示编号 01 至 10 的文章](docs/screenshots/csr-page.png)

#### 2. 初始 HTML 里能否搜到正文？

按 Ctrl+U 查看网页源代码，搜索“晨光穿过玻璃窗”，结果为 `0/0`。截图第 13 行是空的 `<div id="app"></div>`，第 14 行引用了入口脚本。[初稿](docs/ai/A1-original.md)通过 `app.innerHTML` 写入列表。[现行 main.js](lab1-csr/src/main.js) 用 `createArticleList(posts)` 检查数据、生成文章节点，再用 `app.replaceChildren()` 将页头和列表放入容器。两个版本都在浏览器执行脚本后才显示正文，初始 HTML 中没有这段文字。

**异常数据复测**　有标题或正文的文章会保留，缺失的字段显示“无标题”或“暂无正文”。两项均无效的记录会被跳过，后续文章按显示顺序编号。参见 [A6 复测记录](docs/ai/A6-csr-data.md) 和[可编辑样例](docs/ai/A6-compare.html)。

![初始 HTML 中的空容器和正文查找结果 0/0](docs/screenshots/csr-source.png)

#### 3. 刷新时浏览器请求了哪些资源？

Network 面板筛选 JS 后显示 `3 / 5`，共记录了 5 条请求，图中可见 `client`、`main.js` 和 `env.mjs`。选中的请求为 `GET /src/main.js?t=1797491021624`，状态为 `304 Not Modified`。

这次开发自检未勾选 Disable cache，浏览器在请求头中带上了 `If-None-Match`。服务器确认脚本未变化，浏览器可以复用已缓存的脚本。任务四单独使用 4173 端口的生产构建预览，并禁用了缓存。

![Network 筛选 JS 后显示 main.js 的 GET 请求和 304 状态码](docs/screenshots/csr-network.png)

### 任务二 · Express 与 SSR

#### 1. 首页能否显示 10 篇文章？

执行 `node server.js` 启动 Express，打开 `http://127.0.0.1:3000/`。页面显示编号 01 至 10 的全部文章，服务端响应时间为 `2026-12-17T07:18:01.322Z`。

![SSR 页面显示 10 篇文章及服务端响应时间](docs/screenshots/ssr-page.png)

#### 2. 服务端返回的 HTML 是否包含正文？

按 Ctrl+U 查看源代码，能在第 20 行的 `<p>` 中找到“晨光穿过玻璃窗”。第 14 行的 `<time>` 显示 `2026-12-17T07:18:58.255Z`。查看源代码可能另发请求，所以核对同一次加载的时间时，使用下方 Network 中对应的 Response。

![SSR 初始 HTML 中的时间戳和首篇文章正文](docs/screenshots/ssr-source.png)

#### 3. 每次请求都会重新生成文章列表吗？

在 Network 中筛选 Doc，勾选 Keep log 和 Disable cache，网络设为 No throttling。两次刷新后分别查看首页请求，Response 第 20 行都能找到“晨光穿过玻璃窗，落在摊开的书页上”。每次页面显示的时间都与该次响应中的 `datetime` 一致。

| 首页请求 | 页面显示时间（UTC） | Response 第 14 行的 datetime（UTC） |
| --- | --- | --- |
| 第一次 | `2026-12-17T07:25:36.834Z` | `2026-12-17T07:25:36.834Z` |
| 第二次 | `2026-12-17T07:28:21.168Z` | `2026-12-17T07:28:21.168Z` |

两次生成时间相隔 2 分 44.334 秒。这个间隔不能用来计算单次加载耗时。

![第一次首页请求，页面与响应均显示 07:25:36.834Z](docs/screenshots/ssr-first.png)

![第二次首页请求，保留两条记录并选中 07:28:21.168Z 的响应](docs/screenshots/ssr-second.png)

**代码依据**　[server.js](lab1-ssr/server.js) 在启动时调用 `preparePosts(posts)`，一次性校验、编号和转义固定文章。每次请求首页，`app.get("/")` 的回调都会重新取时间，调用 `renderArticleList(preparedPosts)` 拼接列表，再用 `res.send(html)` 返回完整页面。[A10 实测](docs/ai/A10-performance.md)中，100 次请求生成了 100 次列表。

**审核后复测**　[A4](docs/ai/A4-ssr-escape.md) 验证了标题和正文里的 `<b>测试</b>` 能原样显示。[A7](docs/ai/A7-ssr-data.md) 在转义前增加数据检查，保留可用字段并跳过完全无效的记录。16 组输入均返回 HTTP 200，显示结果与 CSR 一致。A7 阶段原有 10 篇文章的响应体为 2080 B。[A9](docs/ai/A9-accessibility.md) 在每个编号后增加一个空格后，响应体为 2090 B。

**对照实验**　原实验中，我将 `const stamp = new Date().toISOString()` 移到路由回调外，重启服务后连续刷新，页面时间保持不变。此时同一进程中的请求共用模块加载时取得的时间，回调里的 `posts.map()` 依旧每次执行。时间戳只能说明取时间的代码何时执行，判断列表是否重新生成还要看 `map()` 的位置。

**恢复后复测**　将 `stamp` 移回路由后，Codex 辅助请求首页两次，响应时间戳分别为 `2026-12-17T07:47:30.993Z` 和 `2026-12-17T07:47:31.362Z`，两份响应均包含 10 篇文章。

### 任务三 · Node 构建脚本与 SSG

#### 1. 构建是否生成了包含正文的文件？

在 `lab1-ssg/` 目录执行 `node build-ssg.js`，终端显示已生成 `dist/index.html` 和 `dist/style.css`。第一次构建后，直接用 VS Code 打开 [dist/index.html](lab1-ssg/dist/index.html)，第 14 行是构建时间，第 20 行可以搜到“晨光穿过玻璃窗”。无需启动预览服务就能在文件中读到正文。

![SSG 构建结果与文件内容](docs/screenshots/ssg-file.png)

#### 2. 本地能否预览构建结果？

用 `serve` 将 `dist/` 作为静态站点目录，打开 `http://127.0.0.1:8080/`。页面显示 01 至 10 共 10 篇文章，构建时间为 `2026-12-17T07:43:47.373Z`，与首次构建的终端输出和 HTML 文件一致。

![SSG 本地首次预览，静态构建时间为 07:43:47.373Z](docs/screenshots/ssg-page.png)

#### 3. 刷新和重新构建分别改变了什么？

在 Network 中勾选 Keep log 和 Disable cache，先仅刷新页面，再执行一次 `node build-ssg.js` 并刷新。对照两次 Doc 请求的 Response，第 20 行都有首篇正文，只有重新构建后第 14 行的时间才发生变化。

| 操作 | 页面显示的构建时间（UTC） | 核对结果 |
| --- | --- | --- |
| 首次构建并预览 | `2026-12-17T07:43:47.373Z` | 与首次生成的文件一致 |
| 仅刷新页面 | `2026-12-17T07:43:47.373Z` | 禁用缓存后，响应中仍是首次构建时间 |
| 重新构建后再刷新 | `2026-12-17T07:51:41.090Z` | 页面和响应都显示新的构建时间 |

![仅刷新页面后，SSG 页面与响应仍显示 07:43:47.373Z](docs/screenshots/ssg-refresh.png)

![重新构建后再刷新，SSG 页面与响应均显示 07:51:41.090Z](docs/screenshots/ssg-rebuild.png)

**代码依据**　运行 [build-ssg.js](lab1-ssg/build-ssg.js) 时，脚本通过 `new Date()` 取得构建时间，调用 `renderArticleList(posts)` 检查文章并生成列表，再用 `fs.writeFileSync()` 写入 `dist/index.html` 并复制样式表。刷新时，`serve` 直接返回磁盘上的文件。

**审核后复测**　上表和截图保留了原实验的构建时间。[A5](docs/ai/A5-ssg-escape.md) 加入文本转义后，重新构建时间为 `09:48:40.938Z`。[A8](docs/ai/A8-ssg-data.md) 增加数据检查后，使用原有 10 篇文章再次构建，时间为 `10:12:28.029Z`，普通刷新后保持不变。统一时间戳后，A8 的 HTML 与原实验逐字一致。[A9](docs/ai/A9-accessibility.md) 为 10 个编号各加一个空格，随项目保留的 [静态页](lab1-ssg/dist/index.html) 构建于 `10:23:41.051Z`，共 2087 B。再次运行构建脚本会产生新的时间戳。

### 本地复核

Codex 在独立副本中启动 CSR 开发和生产预览、SSR、SSG，四个首页均返回 HTTP 200。CSR 开发入口脚本首次请求返回 200，带上匹配的 `If-None-Match` 后返回 304。SSR 两次请求的时间戳不同。SSG 普通刷新时与构建文件一致，重新构建后时间才改变。

两种 CSR 首页的初始 HTML 中，`#app` 都是空的。SSR、SSG 的初始 HTML 已包含 10 篇文章。Chrome 启用 JavaScript 时，四个页面最终显示的 10 篇文章标题和正文一致。禁用 JavaScript 后，两种 CSR 页面都没有文章，SSR 和 SSG 仍能各显示 10 篇。此次复核未计入任务四的绘制时间。

## 3. 任务四 · 首屏性能与渲染方式对比

初测以各模式三次加载的中位数作比较。代码审核后，另用 Chrome Performance 面板为每种模式补测一次。两组数据分开记录，补测不计入原中位数和极差。

### 第一组 · 初测（每种模式 3 次，共 9 次）

- **本地测量页面**　CSR 使用 Vite 生产构建预览 `http://127.0.0.1:4173/`，SSR 使用 Express 服务 `http://127.0.0.1:3000/`，SSG 使用静态文件预览 `http://127.0.0.1:8080/`。
- **测量工具**　首次 CSR 加载保留了 [Chrome DevTools Performance 录制截图](docs/screenshots/csr-perf-1.png)。九次读数均采用 [Console 查询](docs/ai/A2-performance.md)返回的毫秒数。FCP 取 `first-contentful-paint` 的 `startTime`，LCP 取查询时 `PerformanceObserver` 已收到的最后一条候选记录的 `startTime`。若之后出现更大的内容，该值仍可能变化。
- **测试设置**　九次测量均使用 Chrome 桌面模式，保持 DevTools 打开并勾选 Network 的 `Disable cache`，网络和 CPU 均不限速。
- **首屏 HTML 大小**　在 Chrome DevTools 的 Console 读取 `performance.getEntriesByType("navigation")[0].decodedBodySize`，单位为字节（B）。只计主文档解压后的响应体，不计响应头和单独加载的 JS、CSS 等资源。
- **测量次数与取值方法**　每种模式分别记录三次页面加载的 FCP 和 LCP，按指标各取中位数填入对比表。CSR 首次查询的报错及处理见第 6 节。

#### 三种渲染模式对比（初测）

| 模式 | 首屏 HTML（B） | FCP 中位数（ms） | LCP 中位数（ms） | SEO 可见性（初始 HTML 含正文？） | 适用场景与理由 |
| --- | ---: | ---: | ---: | --- | --- |
| CSR | 436 | 72 | 72 | 不含 | 个人选课面板。学生频繁筛选课程、调整课表，浏览器可以保留选择并局部更新列表。 |
| SSR | 2080 | 76 | 76 | 含 | 校园活动报名页。服务器可在访问时查询剩余名额，将活动介绍和当时的名额一起写入首屏。 |
| SSG | 2077 | 72 | 72 | 含 | 课程实验手册。内容按版本发布，修订时重新构建，多次访问可复用同一份 HTML。 |

#### FCP 与 LCP 原始记录

每格依次记录 FCP 和 LCP，单位均为毫秒。点击读数可查看该次 Console 截图。

| 模式 | 第一次 | 第二次 | 第三次 | 极差（最大值减最小值） |
| --- | ---: | ---: | ---: | ---: |
| CSR | [92 / 92](docs/screenshots/csr-lcp-1.png) | [72 / 72](docs/screenshots/csr-perf-2.png) | [72 / 72](docs/screenshots/csr-perf-3.png) | 20 / 20 |
| SSR | [76 / 76](docs/screenshots/ssr-perf-1.png) | [76 / 76](docs/screenshots/ssr-perf-2.png) | [64 / 64](docs/screenshots/ssr-perf-3.png) | 12 / 12 |
| SSG | [72 / 72](docs/screenshots/ssg-perf-1.png) | [76 / 76](docs/screenshots/ssg-perf-2.png) | [68 / 68](docs/screenshots/ssg-perf-3.png) | 8 / 8 |

#### 数据核对与测量局限

- **CSR 和 SSG 的中位数相同，正文来源不同。** 两者的 FCP 和 LCP 中位数都是 72 ms。SSG 的初始 HTML 已包含首篇正文，CSR 则把文章放在单独加载的脚本里，由 [main.js](lab1-csr/src/main.js) 写入 `#app`。初测时的 JS 文件有 2139 B，未计入 436 B 的主文档大小。仅凭 HTML 大小无法比较整页的下载量。
- **SSR 与 SSG 的 HTML 相差 3 B。** 将 SSR 响应和 SSG 构建文件中的模式名、时间标签与时间戳统一后，剩余文本一致。“服务端响应”比“静态构建”多一个汉字，按 UTF-8 编码正好多 3 B。两者生成列表的时机要看 [首页路由](lab1-ssr/server.js) 和 [构建脚本](lab1-ssg/build-ssg.js) 中调用 `renderArticleList` 的位置。
- **4 ms 的差距有多大？** SSR 的两项中位数比另外两组高 4 ms，但第三次 SSR 的 64 ms 也是九次中最低的读数。三组各自的极差为 20、12、8 ms，都大于 4 ms。三个版本使用相同的 10 篇短文和相同的样式源文件，但本地服务和打包方式不同。每组只有三次，现有数据不足以判断哪种模式在公网环境下更快。

#### 首屏 HTML 与正文检索

初测时，CSR 构建预览页的 Console 返回 436。查看网页源代码，第 8 行引用了 `/assets/index-baSbAtBX.js`，第 12 行是空的 `<div id="app"></div>`。搜索“晨光穿过玻璃窗”显示 0/0。

![CSR 生产构建预览页的 HTML 响应体为 436 B](docs/screenshots/csr-size.png)

![CSR 生产版本的初始 HTML 为空容器，正文搜索结果为 0/0](docs/screenshots/csr-build-source.png)

初测时，SSR 和 SSG 的首页响应体分别为 2080 B 和 2077 B。两份 HTML 的第 20 行都包含“晨光穿过玻璃窗”，原始响应截图见任务二和任务三。表中 SEO 一栏只记录初始 HTML 是否含正文。

![SSR 首页在 3000 端口测得 2080 B](docs/screenshots/ssr-size.png)

![SSG 首页在 8080 端口测得 2077 B](docs/screenshots/ssg-size.png)

#### CSR 测量截图

CSR 第一次录制的三张截图均显示页面时间 `2026-12-17T08:11:18.068Z`。在未刷新页面的情况下，Codex 协助在 Console 中输入查询代码，读取 FCP 和 `PerformanceObserver` 缓冲记录中最后一条 LCP 的 `startTime`。两项均为 92 ms。换算后，LCP 为 0.092 s，与 Performance 面板保留两位小数显示的 0.09 s 一致。

![CSR 第一次录制，Performance 面板显示 LCP 为 0.09 s](docs/screenshots/csr-perf-1.png)

![同一次 CSR 页面加载，Console 最后一条查询返回 FCP 为 92 ms](docs/screenshots/csr-fcp-1.png)

![同一次 CSR 页面加载，Console 表格显示 FCP 与 LCP 均为 92 ms](docs/screenshots/csr-lcp-1.png)

CSR 第二次加载的页面时间为 `2026-12-17T08:36:58.732Z`。在同一预览地址运行相同的查询，FCP 和 LCP 均为 72 ms，比第一次各少 20 ms。

![CSR 第二次加载，4173 端口的 Console 表格显示 FCP 与 LCP 均为 72 ms](docs/screenshots/csr-perf-2.png)

CSR 第三次加载的页面时间为 `2026-12-17T08:39:52.840Z`。FCP 和 LCP 均为 72 ms，与第二次相同。两项指标各自的三次读数从小到大均为 72、72、92 ms，因此中位数均为 72 ms。

![CSR 第三次加载，页面时间为 08:39:52.840Z，Console 显示 FCP 和 LCP 均为 72 ms](docs/screenshots/csr-perf-3.png)

#### SSR 测量截图

SSR 第一次测量时，`http://127.0.0.1:3000/` 页面显示的服务端响应时间为 `2026-12-17T08:42:00.951Z`。Console 中的 FCP 和 LCP 均为 76 ms。

![SSR 第一次测量，3000 端口的 Console 表格显示 FCP 和 LCP 均为 76 ms](docs/screenshots/ssr-perf-1.png)

SSR 第二次测量时，页面显示的服务端响应时间为 `2026-12-17T08:43:49.601Z`。FCP 和 LCP 仍为 76 ms。

![SSR 第二次测量，服务端响应时间为 08:43:49.601Z，FCP 和 LCP 均为 76 ms](docs/screenshots/ssr-perf-2.png)

SSR 第三次测量时，页面显示的服务端响应时间为 `2026-12-17T08:44:13.744Z`。FCP 和 LCP 均为 64 ms。两项指标的三次读数分别排序后都是 64、76、76 ms，中位数均为 76 ms。

![SSR 第三次测量，服务端响应时间为 08:44:13.744Z，FCP 和 LCP 均为 64 ms](docs/screenshots/ssr-perf-3.png)

#### SSG 测量截图

三张截图中，`http://127.0.0.1:8080/` 的静态构建时间均为 `2026-12-17T07:51:41.090Z`，与任务三重新构建后的文件一致。该时间记录文件何时生成。每次加载的绘制时间由浏览器单独测量，按截图顺序，两项指标均为 72、76、68 ms。排序后为 68、72、76 ms，中位数为 72 ms。

![SSG 第一次测量，FCP 和 LCP 均为 72 ms](docs/screenshots/ssg-perf-1.png)

![SSG 第二次测量，FCP 和 LCP 均为 76 ms](docs/screenshots/ssg-perf-2.png)

![SSG 第三次测量，FCP 和 LCP 均为 68 ms](docs/screenshots/ssg-perf-3.png)

### 第二组 · 代码审核后的 Performance 补测（每种模式 1 次）

2026 年 12 月 17 日，我在 Chrome 桌面模式下为三个页面各录制一次加载。三次均勾选 `Disable cache`，网络和 CPU 均不限速。Codex 在我录好的时间线上放大首屏区域，分别选中 FCP 和 LCP 标记，核对读数并保存截图。每行的两张图来自同一次加载。

| 模式 | 本机端口 | 现版 HTML（B） | FCP（ms） | LCP（ms） | CLS | LCP 元素 |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| CSR | 4173 | 436 | 63.02 | 63.02 | 0 | `h1` 文章列表 |
| SSR | 3000 | 2090 | 62.31 | 62.31 | 0 | `h1` 文章列表 |
| SSG | 8080 | 2087 | 65.78 | 65.78 | 0 | `h1` 文章列表 |

**读图方法**　点击下表中的截图可查看全尺寸图片。时间取自标记的悬浮提示，`Summary` 用于核对事件名称和时间。例如，SSG 的 LCP 提示为 65.78 ms，摘要显示 65.8 ms，左上角的 `Insights` 显示 0.07 s。三处显示精度不同。

| 模式 | 首次内容绘制（FCP） | 最大内容绘制（LCP） |
| --- | --- | --- |
| **CSR** | [![CSR 补测，FCP 63.02 ms](docs/screenshots/csr-performance-retest-1-fcp.png)](docs/screenshots/csr-performance-retest-1-fcp.png) | [![CSR 补测，LCP 63.02 ms](docs/screenshots/csr-performance-retest-1-lcp.png)](docs/screenshots/csr-performance-retest-1-lcp.png) |
| **SSR** | [![SSR 补测，FCP 62.31 ms](docs/screenshots/ssr-performance-retest-1-fcp.png)](docs/screenshots/ssr-performance-retest-1-fcp.png) | [![SSR 补测，LCP 62.31 ms](docs/screenshots/ssr-performance-retest-1-lcp.png)](docs/screenshots/ssr-performance-retest-1-lcp.png) |
| **SSG** | [![SSG 补测，FCP 65.78 ms](docs/screenshots/ssg-performance-retest-1-fcp.png)](docs/screenshots/ssg-performance-retest-1-fcp.png) | [![SSG 补测，LCP 65.78 ms](docs/screenshots/ssg-performance-retest-1-lcp.png)](docs/screenshots/ssg-performance-retest-1-lcp.png) |

**页面版本**　现版 HTML 大小来自[构建与响应核对](docs/ai/A11-preflight.md)。[A9](docs/ai/A9-accessibility.md) 在每篇文章的编号后加了一个空格，SSR 和 SSG 的主文档因此各增加 10 B。CSR 在浏览器中插入空格，主文档仍为 436 B。单独加载的生产 JS 从初稿的 2139 B 增至 [A3](docs/ai/A3-csr-dom.md) 的 2480 B、[A6](docs/ai/A6-csr-data.md) 的 2940 B 和 A9 的 2944 B。

**结果范围**　这三次录制中，页面标题“文章列表”都在首次内容绘制时出现，且被 Chrome 标为最大内容元素，因此同一页面的 FCP 和 LCP 读数相同。每种模式只有一次补测，无法据此判断代码修改带来了多少性能变化。截图来源和逐项核对见 [A12 补测记录](docs/ai/A12-performance-retest.md)。

## 4. 必答题

### 1）为什么 SPA 时代容易遇到 SEO 问题？

采用客户端渲染（CSR）的 SPA 要等浏览器执行 JavaScript 才能显示正文。部分爬虫不执行脚本或延迟执行，可能漏掉正文，影响收录。

实验中，CSR 页面显示了 10 篇文章，但按 `Ctrl + U` 查看源码，搜索“晨光穿过玻璃窗”的结果为 [`0/0`](docs/screenshots/csr-source.png)。[SSR](docs/screenshots/ssr-source.png) 和 [SSG](docs/screenshots/ssg-file.png) 的初始 HTML 已包含正文，爬虫可直接读取。

### 2）SSG 与 SSR 的本质区别是什么？

**SSR 在请求时生成 HTML，SSG 在构建时生成 HTML。**

实验中，刷新 SSR 页面后，时间戳从 [`07:25:36.834Z`](docs/screenshots/ssr-first.png) 变为 [`07:28:21.168Z`](docs/screenshots/ssr-second.png)。SSG 页面的时间戳在普通刷新后仍为 [`07:43:47.373Z`](docs/screenshots/ssg-refresh.png)，重新构建后才变为 [`07:51:41.090Z`](docs/screenshots/ssg-rebuild.png)。

SSR 在 `app.get()` 回调中生成列表，适合个性化页面。SSG 的构建脚本将列表写入静态文件，访问时直接返回，适合博客和文档。

### 3）结合讲次 02 的渲染模式演进和实验观察，用约 200 字总结。

早期服务端拼接网页，页面切换常需整页刷新。AJAX 和 SPA 支持局部更新，组件化简化了开发，但纯 CSR 的首屏仍依赖脚本。同构 SSR 先返回正文，客户端通过水合接管交互。SSG 便于缓存，ISR 可按需更新静态页。

本地实验中，CSR 的 HTML 仅 436 B，不含正文。SSR 和 SSG 的 HTML 均超过 2000 B，含有正文。三者的 FCP 中位数依次为 72、76、72 ms。可见，预渲染未必让首次内容绘制更快。我会结合更新频率、个性化和首屏需求，按区域选型。

### 4）前三个实验任务分别启用了什么服务器？三种方式的运行机制是怎样的？

#### （1）CSR 客户端渲染

| 项目 | 内容 |
| --- | --- |
| 使用的服务器 | Vite 开发服务器 |
| 启动命令 | `pnpm run dev` |
| 访问端口 | `5173` |
| 主要文件 | [`index.html`](lab1-csr/index.html)、[`src/main.js`](lab1-csr/src/main.js) |
| 渲染位置 | 浏览器端 |

运行 `pnpm run dev` 后，Vite 启动开发服务器。当浏览器发送请求时，服务器返回包含 `<div id="app"></div>` 的 HTML 骨架。浏览器随后下载并执行 `src/main.js`，由 `createArticleList()` 检查文章数据，再逐条调用 `createArticle()` 创建 10 个文章节点，将标题和正文按普通文本写入，再用 `replaceChildren()` 把页头和列表放入页面。整个文章列表的渲染过程主要在浏览器端完成。

#### （2）SSR 服务端渲染

| 项目 | 内容 |
| --- | --- |
| 使用的服务器 | Node.js + Express |
| 启动命令 | `node server.js` |
| 访问端口 | `3000` |
| 主要文件 | [`server.js`](lab1-ssr/server.js) |
| 渲染位置 | 服务端 |

运行 `node server.js` 时，服务端先处理固定文章，随后由 Express 监听请求。每当浏览器请求首页，`app.get()` 的路由回调都会生成当前时间戳，调用 `renderArticleList(preparedPosts)` 拼接文章列表，再用 `res.send()` 返回包含正文的完整 HTML。浏览器解析后即可显示页面。

#### （3）SSG 静态站点生成

| 项目 | 内容 |
| --- | --- |
| 使用的服务器 | `serve` 静态文件服务器 |
| 构建命令 | `node build-ssg.js` |
| 访问端口 | `8080` |
| 主要文件 | [`build-ssg.js`](lab1-ssg/build-ssg.js)、[`dist/index.html`](lab1-ssg/dist/index.html) |
| HTML 生成阶段 | 项目构建阶段 |

首先运行 `node build-ssg.js`，由 Node.js 执行构建脚本，生成时间戳和文章列表，并使用 `fs.writeFileSync()` 将完整 HTML 写入 `dist/index.html`。随后启动 `serve` 静态文件服务器。当浏览器发送请求时，服务器直接返回已经生成的 HTML 文件，无需再次执行页面渲染逻辑，因此普通刷新不会改变构建时间。

#### 三种方式的运行机制对比

**三种方式的核心区别在于文章列表的生成位置和生成时机。**

| 对比项目 | CSR | SSR | SSG |
| --- | --- | --- | --- |
| HTML 正文生成位置 | 浏览器端 | 服务端 | 构建环境 |
| 正文生成时机 | 浏览器执行 JS 时 | 用户请求时 | 项目构建时 |
| 初始 HTML 是否包含正文 | 否 | 是 | 是 |
| 刷新时是否重新生成列表 | 是 | 是 | 否 |
| 访问时服务端是否执行页面渲染 | 否 | 是 | 否 |

另外，任务四使用的 `4173` 端口对应 Vite 的生产构建预览服务。SSG 中的 `node build-ssg.js` 负责生成静态文件，`serve` 负责响应浏览器请求，两者承担不同的职责。

### 5）实时更新的股票行情页面，CSR、SSR、SSG 和 ISR 中哪种最合适？为什么？

我会选择 **CSR 配合 WebSocket**。股价随时变化，用户可能一边看走势图，一边筛选或切换股票。服务器通过 WebSocket 持续推送报价，浏览器收到新数据后，只更新对应的股价、涨跌幅和走势图，无需刷新整页。

SSG 的静态文件记录的是构建时的行情，ISR 重新生成页面也有延迟，都难以跟上连续报价。如果还要兼顾首屏加载和搜索收录，可以用 SSR 提供初始行情，再由客户端接收推送并持续更新。

### 6）为什么交互式 SSR 页面需要水合（Hydration）？没有水合会怎样？

服务器返回 `<button>点赞 0</button>` 后，浏览器能显示按钮，但这段 HTML 没有定义点击后如何修改计数。水合时，客户端框架会复用已有 DOM，根据初始数据建立组件状态，并绑定事件处理逻辑。这样，点击按钮就能触发计数更新。

如果没有水合，也没有其他脚本处理点击，点赞数就会停在 0，但正文仍能阅读，普通链接也能跳转。本次 Express 页面只展示 10 篇文章，没有需要接管的交互组件，因此无需水合。

## 5. 选答题

### 7）什么条件下 SSG 最合适？更新频繁时如何补救？

SSG 适合内容更新频率低、不同用户看到的内容基本相同的页面，例如个人博客和技术文档。这些页面可以在构建时生成一次，供不同用户直接访问。

在本次实验中，[普通刷新](docs/screenshots/ssg-refresh.png)后，页面上的构建时间仍为 `07:43:47.373Z`，直到[重新构建并刷新](docs/screenshots/ssg-rebuild.png)后才变为 `07:51:41.090Z`。查看[构建脚本](lab1-ssg/build-ssg.js)可以看到，脚本把时间戳和文章列表一起写入了 `dist/index.html`。普通刷新只会重新请求这份文件。

如果内容更新频繁，可以在发布内容时自动触发构建和部署，也可以使用增量静态再生成（ISR），按需重新生成受影响的页面。如果只有部分数据需要实时更新，可以保留静态正文，由浏览器通过 CSR 获取并更新这部分数据。

## 6. 调试记录与实验体会

- **查询 FCP 时的报错**　使用 `getEntriesByType("first-contentful-paint")` 后，读取第一项的 `startTime` 报错。该记录的类型是 `paint`，名称是 `first-contentful-paint`。改用 `performance.getEntriesByName("first-contentful-paint")[0].startTime` 后，同一页面返回 92 ms，见任务四的 Console 截图。
- **实验体会**　三个页面看起来几乎一样，但我只在 SSR 和 SSG 的网页源码里搜到了“晨光穿过玻璃窗”。最让我印象深刻的是 SSR 的时间戳实验。我把生成时间戳的代码移到路由回调外，重启服务后再刷新页面，时间就不再变化了。对照当时的代码后我发现，服务只在启动时取了一次时间，路由里的 `posts.map()` 仍会在每次请求首页时重新生成文章列表。

  本地测试中，三种模式的 FCP 中位数最多只差 4 ms，而 SSG 三次测量的最高值和最低值就相差 8 ms。仅凭这组数据，我无法判断哪种模式在其他环境下更快。今后选型时，我会综合考虑内容更新频率、个性化需求和首屏显示速度。
