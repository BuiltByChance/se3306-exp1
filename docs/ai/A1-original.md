# A1 · 实验一教学初稿原文

这是本次 Codex 对话生成的练习代码和两份空白模板。请保留原文，另在实际项目文件中完成审核和修改，并在根目录的 AI 使用声明中写明依据和复测结果。依赖锁文件由 pnpm 生成。最初提问为“教我一步步做完这个实验”，同时提供了指导书、AI 规范和提交截图。

## `.gitignore`

````
node_modules/
/lab1-csr/dist/
.vite/
.pnpm-store/
.env
.env.*
*.log
.DS_Store
Thumbs.db
````

## `README.md`

````md
# SE3306 实验一 · CSR、SSR 与 SSG 渲染对比

> 用自己的操作、截图与判断替换所有「待填」。在源码模式下查看图片示例，按实际文件名插图。提交前删掉本提示和未用的示例。

## 1. 实验环境与访问地址

- **实验日期、操作系统与 Chrome 版本**　待填
- **Node.js、pnpm、Vite 与 Express 的实际版本**　待填
- **Gitee 公开仓库地址**　待填
- [AI 使用与审查记录](./AI使用声明.md)

| 模式 | 项目目录 | 本地启动或构建、预览命令 | 部署后的完整网址 |
| --- | --- | --- | --- |
| CSR | `lab1-csr/` | 待填 | 待填 |
| SSR | `lab1-ssr/` | 待填 | 待填 |
| SSG | `lab1-ssg/` | 待填 | 待填 |

## 2. 实现与自检

### 任务一 · Vite 与 CSR

1. 用 `pnpm run dev` 启动后，访问了哪个地址？看到了多少篇文章？　待填
2. 按 Ctrl+U 查看网页源代码，`#app` 里有什么？搜索了哪段正文？结果如何？　待填
3. 打开 Network 后刷新，`main.js` 的请求路径和状态码是什么？还有哪些首屏请求？　待填

<!-- 将下列 Markdown 图片移到注释外，替换为真实路径。同一张图能证明多项时，可合并并写明观察点。
![CSR 开发页与文章数](docs/screenshots/csr-page.png)
![CSR 初始 HTML 的容器和正文搜索结果](docs/screenshots/csr-source.png)
![CSR 开发页的 Network 请求](docs/screenshots/csr-network.png)
-->

### 任务二 · Express 与 SSR

1. 本地访问了哪个地址？看到了多少篇文章？　待填
2. 在网页源代码中检索了哪段正文？结果如何？　待填
3. 两次独立请求的时间戳或其他标记分别是什么？生成标记和拼装 HTML 的代码在哪？两次响应能证明什么？　待填

<!--
![SSR 页面与文章数](docs/screenshots/ssr-page.png)
![SSR 第一次响应的正文和标记](docs/screenshots/ssr-first.png)
![SSR 第二次响应的正文和标记](docs/screenshots/ssr-second.png)
-->

### 任务三 · Node 构建脚本与 SSG

1. 运行构建命令后，在哪里找到 `dist/index.html`？能在文件里搜到哪段正文？　待填
2. 静态预览服务的地址是什么？看到了多少篇文章？网页源代码检索结果如何？　待填
3. 首次构建、仅刷新、重新构建后再刷新，这三次的内容或标记有何异同？写文件的代码如何解释这个现象？　待填

<!--
![SSG 构建结果与文件内容](docs/screenshots/ssg-file.png)
![SSG 本地首次预览](docs/screenshots/ssg-page.png)
![SSG 仅刷新时的标记](docs/screenshots/ssg-refresh.png)
![SSG 再次构建后刷新时的标记](docs/screenshots/ssg-rebuild.png)
-->

## 3. 任务四 · 同环境实测

- **三个实际测量网址与版本（本地或线上、开发或构建产物）**　待填
- **测量工具、设备模式、缓存、网络与 CPU 限制**　待填
- **首屏 HTML 字节数的读取位置与口径**　待填
- **测量次数、取值方法及异常情况**　待填

### 原始记录

按实际次数增删列。每格按「FCP / LCP」记录，两项都换算为毫秒。

| 模式 | 第一次（ms） | 第二次（ms） | 第三次（ms） |
| --- | --- | --- | --- |
| CSR | 待填 | 待填 | 待填 |
| SSR | 待填 | 待填 | 待填 |
| SSG | 待填 | 待填 | 待填 |

<!-- 按照实际测量轮次添加截图，让读者能核对数值。正文搜索证据可引用任务一至三的截图，若测试版本不同请重新截图。
![CSR 的 HTML 大小](docs/screenshots/csr-size.png)
![CSR 的 FCP 和 LCP](docs/screenshots/csr-perf-1.png)
![SSR 的 HTML 大小](docs/screenshots/ssr-size.png)
![SSR 的 FCP 和 LCP](docs/screenshots/ssr-perf-1.png)
![SSG 的 HTML 大小](docs/screenshots/ssg-size.png)
![SSG 的 FCP 和 LCP](docs/screenshots/ssg-perf-1.png)
-->

### 对比表

| 模式 | 首屏 HTML（B） | FCP（ms） | LCP（ms） | 源码含正文？（SEO） | 一个典型场景及选择理由 |
| --- | ---: | ---: | ---: | --- | --- |
| CSR | 待填 | 待填 | 待填 | 待填 | 待填 |
| SSR | 待填 | 待填 | 待填 | 待填 | 待填 |
| SSG | 待填 | 待填 | 待填 | 待填 | 待填 |

哪组数据最值得解释？有什么证据和测量局限？　待填

## 4. 必答题

### 1）为什么 SPA 时代容易遇到 SEO 问题？

待填

### 2）SSG 与 SSR 的本质区别是什么？

待填

### 3）结合讲次 02 的渲染模式演进和实验观察，用约 200 字总结。

待填

### 4）三个任务分别启用了什么服务器？每种方式如何从请求走到页面显示？

待填

### 5）实时更新的股票行情页，CSR、SSR、SSG 和 ISR 中哪种最合适？为什么？

待填

### 6）为什么交互式 SSR 页面需要水合（Hydration）？没有水合会怎样？

待填

## 5. 选答题（三选一，保留所选题目）

- 7）什么条件下 SSG 最合适？更新频繁时如何补救？可讨论 ISR。
- 8）结合讲次 02 第 9、10 页，为什么虚拟 DOM 在 2015 年是重要创新，而 Svelte 和 Solid 采用不同的更新机制？技术权衡如何变化？
- 9）若 AI 工具默认把营销页做成 Next.js SSR 应用，结合本次实测，分析这种选择的合理性与代价。

**所选题号及回答**　待填

## 6. 调试记录与实验体会

- **调试记录（如有）**　实际遇到什么问题？如何复现、定位、修复和复测？　待填
- **实验体会**　哪个观察改变了自己的理解？结合截图或实测数据，今后会如何选择渲染方式？　待填
````

## `AI使用声明.md`

````md
# 实验一 · AI 使用与审查记录

> 请如实填写。保留使用过的代码和文本初稿，包括采用的模板。每次修改都写明理由和验证方法。公开前检查截图和文件，遮盖账号隐私、密钥与令牌，并注明脱敏位置。提交前删除填写提示。

## 1. 使用范围

按实际使用情况增删行。若某项仅用于理解概念或排错，说明它对实现的影响。

| 编号 | 日期、使用环境、AI 工具与已知模型 | 提示词摘要 | 涉及的文件或段落 | 如何使用 |
| --- | --- | --- | --- | --- |
| A1 | 待填 | 待填 | 待填 | 待填 |

哪些部分由自己独立完成？哪些直接参考了实验指导书或其他资料？

待填

## 2. 原始输出

将 AI 最初输出的代码、文本或截图保存在 `docs/ai/`，按上方编号逐项链接。记录为保护隐私做过的脱敏。

| 编号 | 原始文件或截图的相对链接 | 内容与脱敏说明 |
| --- | --- | --- |
| A1 | 待填 | 待填 |

<!-- 示例链接，按真实文件名填写到表格中
[A1 原始输出](docs/ai/A1-original.md)
-->

## 3. 人工审核与修改

一项修改写一行。对未采纳的建议也可写下依据。说明原理时指出触发问题的具体条件和影响。

| 编号及文件位置 | 审核人和日期 | 初稿做法与发现的问题 | 实际修改或取舍 | 原理与理由 | 验证操作、结果和证据 |
| --- | --- | --- | --- | --- | --- |
| A1 · 待填 | 待填 | 待填 | 待填 | 待填 | 待填 |

### 五项检查

写明实际检查过的文件、方法及发现。某项不适用时解释原因。

| 检查点 | 可用来核对的问题 | 实际检查与处理结果 |
| --- | --- | --- |
| 类型安全 | 文章字段类型符合预期吗？如果找不到页面容器会怎样？ | 待填 |
| 性能 | 哪里在重复生成列表或更新 DOM？这些工作有必要吗？ | 待填 |
| 可访问性 | 标题层级、文章标签和文字对比度如何？交互控件能用键盘操作吗？ | 待填 |
| 样式质量 | 窄屏或长标题下能正常阅读吗？样式是否便于维护？ | 待填 |
| 安全 | 文章内容来自哪里？插入 HTML 时如何处理不可信内容？文件中是否有密钥或过时依赖？ | 待填 |

## 4. 最终版本与复测

按编号链接人工审核重构后的文件。若做了优化，写出修改前后的测试方法与完整复测结果。

| 编号 | 最终文件相对链接或提交记录 | 与原始输出的主要差异 | 复测步骤与结果、截图或记录链接 |
| --- | --- | --- | --- |
| A1 | 待填 | 待填 | 待填 |

哪些概念或方案经过了独立核实？列出参考资料、验证过程以及最终采用或放弃方案的理由。

待填
````

## `lab1-csr/package.json`

````json
{
  "name": "lab1-csr",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "packageManager": "pnpm@10.34.10",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "devDependencies": {
    "vite": "6.4.6"
  }
}
````

## `lab1-csr/index.html`

````html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>CSR · 文章列表</title>
    <link rel="icon" href="data:,">
    <link rel="stylesheet" href="./style.css">
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
````

## `lab1-csr/src/main.js`

````js
// 三个版本使用同一组本地固定文本。替换为外部输入前须处理 HTML 特殊字符。
const posts = [
  { title: "图书馆的清晨", body: "晨光穿过玻璃窗，落在摊开的书页上。" },
  { title: "雨后的操场", body: "跑道上还留着水洼，倒映着一小块蓝天。" },
  { title: "午间电台", body: "午休铃响过，广播站开始播放同学们的点歌。" },
  { title: "银杏大道", body: "路过的同学拾起一片金黄的叶子，把它夹进书里。" },
  { title: "旧书摊", body: "一本二手诗集的扉页上，留着十年前的日期。" },
  { title: "湖边的长椅", body: "风一停，水面上的教学楼就清晰起来。" },
  { title: "实验楼的傍晚", body: "走廊渐渐安静下来，机房里还有清脆的键盘声。" },
  { title: "球场亮灯了", body: "夜色落下时，白色的边线在灯下格外分明。" },
  { title: "晚归的校车", body: "末班校车拐进站台，车窗透出暖黄色的光。" },
  { title: "最后一页", body: "合上笔记本之前，我给明天留下了一个问题。" }
];

// 浏览器加载模块后才生成列表，Ctrl+U 看到的是生成前的 HTML。
const app = document.getElementById("app");
if (!app) throw new Error("index.html 缺少 #app 容器");
const stamp = new Date().toISOString();
app.innerHTML = `
  <header>
    <p class="label">SE3306　/　实验一　·　CSR</p>
    <h1>文章列表</h1>
    <p class="stamp">浏览器渲染（UTC）<time datetime="${stamp}">${stamp}</time></p>
  </header>
  <main>
    ${posts.map((post, index) => `
      <article>
        <h2><span>${String(index + 1).padStart(2, "0")}</span>${post.title}</h2>
        <p>${post.body}</p>
      </article>`).join("")}
  </main>`;
````

## `lab1-csr/style.css`

````css
* { box-sizing: border-box; }
body {
  margin: 0 auto;
  max-width: 1050px;
  padding: 32px 5vw 56px;
  font: 16px/1.65 system-ui, "Microsoft YaHei", sans-serif;
  background: #f8f7f2;
  color: #19342f;
}
header { padding-bottom: 24px; border-bottom: 2px solid #225b50; }
p, h1, h2 { margin: 0; }
.label, h2 span { color: #246b5a; font-weight: 700; letter-spacing: .09em; }
.label { font-size: .86rem; }
h1 { margin: 10px 0; font: bold clamp(2rem, 5vw, 3rem)/1.3 "Songti SC", SimSun, serif; }
.stamp { color: #51635f; font-size: .88rem; }
time { font-family: Consolas, monospace; overflow-wrap: anywhere; }
main { display: grid; grid-template-columns: 1fr 1fr; gap: 0 5%; }
article { padding: 19px 0; border-bottom: 1px solid #cdd5cd; overflow-wrap: anywhere; }
h2 { font-size: 1.12rem; margin-bottom: 5px; }
h2 span { font: 600 .9rem/1 Consolas, monospace; margin-right: 12px; }
article p { color: #44544e; }
@media (max-width: 680px) {
  main { grid-template-columns: 1fr; }
  body { padding-top: 22px; }
  time { display: block; }
}
````

## `lab1-ssr/package.json`

````json
{
  "name": "lab1-ssr",
  "private": true,
  "version": "1.0.0",
  "type": "commonjs",
  "main": "server.js",
  "packageManager": "pnpm@10.34.10",
  "scripts": {
    "start": "node server.js"
  },
  "dependencies": {
    "express": "4.22.3"
  }
}
````

## `lab1-ssr/server.js`

````js
const express = require("express");
const path = require("node:path");
const app = express();
const port = Number(process.env.PORT || 3000);

// 三个版本使用同一组本地固定文本。替换为外部输入前须处理 HTML 特殊字符。
const posts = [
  { title: "图书馆的清晨", body: "晨光穿过玻璃窗，落在摊开的书页上。" },
  { title: "雨后的操场", body: "跑道上还留着水洼，倒映着一小块蓝天。" },
  { title: "午间电台", body: "午休铃响过，广播站开始播放同学们的点歌。" },
  { title: "银杏大道", body: "路过的同学拾起一片金黄的叶子，把它夹进书里。" },
  { title: "旧书摊", body: "一本二手诗集的扉页上，留着十年前的日期。" },
  { title: "湖边的长椅", body: "风一停，水面上的教学楼就清晰起来。" },
  { title: "实验楼的傍晚", body: "走廊渐渐安静下来，机房里还有清脆的键盘声。" },
  { title: "球场亮灯了", body: "夜色落下时，白色的边线在灯下格外分明。" },
  { title: "晚归的校车", body: "末班校车拐进站台，车窗透出暖黄色的光。" },
  { title: "最后一页", body: "合上笔记本之前，我给明天留下了一个问题。" }
];

// Express 只公开 public 中的样式文件。首页由下面的路由处理。
app.use(express.static(path.join(__dirname, "public")));
app.get("/", (req, res) => {
  // 时间和列表都在这次请求的回调里生成。
  const stamp = new Date().toISOString();
  const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>SSR · 文章列表</title>
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="./style.css">
</head>
<body>
  <header>
    <p class="label">SE3306　/　实验一　·　SSR</p>
    <h1>文章列表</h1>
    <p class="stamp">服务端响应（UTC）<time datetime="${stamp}">${stamp}</time></p>
  </header>
  <main>
    ${posts.map((post, index) => `
      <article>
        <h2><span>${String(index + 1).padStart(2, "0")}</span>${post.title}</h2>
        <p>${post.body}</p>
      </article>`).join("")}
  </main>
</body>
</html>`;
  res.set("Cache-Control", "no-store");
  res.send(html);
});

app.listen(port, "0.0.0.0", () => {
  console.log(`SSR 已启动，访问 http://localhost:${port}/`);
});
````

## `lab1-ssr/public/style.css`

````css
* { box-sizing: border-box; }
body {
  margin: 0 auto;
  max-width: 1050px;
  padding: 32px 5vw 56px;
  font: 16px/1.65 system-ui, "Microsoft YaHei", sans-serif;
  background: #f8f7f2;
  color: #19342f;
}
header { padding-bottom: 24px; border-bottom: 2px solid #225b50; }
p, h1, h2 { margin: 0; }
.label, h2 span { color: #246b5a; font-weight: 700; letter-spacing: .09em; }
.label { font-size: .86rem; }
h1 { margin: 10px 0; font: bold clamp(2rem, 5vw, 3rem)/1.3 "Songti SC", SimSun, serif; }
.stamp { color: #51635f; font-size: .88rem; }
time { font-family: Consolas, monospace; overflow-wrap: anywhere; }
main { display: grid; grid-template-columns: 1fr 1fr; gap: 0 5%; }
article { padding: 19px 0; border-bottom: 1px solid #cdd5cd; overflow-wrap: anywhere; }
h2 { font-size: 1.12rem; margin-bottom: 5px; }
h2 span { font: 600 .9rem/1 Consolas, monospace; margin-right: 12px; }
article p { color: #44544e; }
@media (max-width: 680px) {
  main { grid-template-columns: 1fr; }
  body { padding-top: 22px; }
  time { display: block; }
}
````

## `lab1-ssr/Dockerfile`

````
FROM node:24-alpine
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm@10.34.10 && pnpm install --prod --frozen-lockfile
COPY server.js ./
COPY public ./public
ENV NODE_ENV=production
EXPOSE 3000
USER node
CMD ["node", "server.js"]
````

## `lab1-ssr/.dockerignore`

````
node_modules
.git
.env*
*.log
````

## `lab1-ssg/build-ssg.js`

````js
const fs = require("node:fs");
const path = require("node:path");

// 三个版本使用同一组本地固定文本。替换为外部输入前须处理 HTML 特殊字符。
const posts = [
  { title: "图书馆的清晨", body: "晨光穿过玻璃窗，落在摊开的书页上。" },
  { title: "雨后的操场", body: "跑道上还留着水洼，倒映着一小块蓝天。" },
  { title: "午间电台", body: "午休铃响过，广播站开始播放同学们的点歌。" },
  { title: "银杏大道", body: "路过的同学拾起一片金黄的叶子，把它夹进书里。" },
  { title: "旧书摊", body: "一本二手诗集的扉页上，留着十年前的日期。" },
  { title: "湖边的长椅", body: "风一停，水面上的教学楼就清晰起来。" },
  { title: "实验楼的傍晚", body: "走廊渐渐安静下来，机房里还有清脆的键盘声。" },
  { title: "球场亮灯了", body: "夜色落下时，白色的边线在灯下格外分明。" },
  { title: "晚归的校车", body: "末班校车拐进站台，车窗透出暖黄色的光。" },
  { title: "最后一页", body: "合上笔记本之前，我给明天留下了一个问题。" }
];

// 只在运行这个脚本时取时间和生成 HTML。
const stamp = new Date().toISOString();
const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>SSG · 文章列表</title>
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="./style.css">
</head>
<body>
  <header>
    <p class="label">SE3306　/　实验一　·　SSG</p>
    <h1>文章列表</h1>
    <p class="stamp">静态构建（UTC）<time datetime="${stamp}">${stamp}</time></p>
  </header>
  <main>
    ${posts.map((post, index) => `
      <article>
        <h2><span>${String(index + 1).padStart(2, "0")}</span>${post.title}</h2>
        <p>${post.body}</p>
      </article>`).join("")}
  </main>
</body>
</html>`;

const out = path.join(__dirname, "dist");
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "index.html"), html, "utf8");
fs.copyFileSync(path.join(__dirname, "style.css"), path.join(out, "style.css"));
console.log("已生成 dist/index.html 和 dist/style.css，构建时间", stamp);
````

## `lab1-ssg/style.css`

````css
* { box-sizing: border-box; }
body {
  margin: 0 auto;
  max-width: 1050px;
  padding: 32px 5vw 56px;
  font: 16px/1.65 system-ui, "Microsoft YaHei", sans-serif;
  background: #f8f7f2;
  color: #19342f;
}
header { padding-bottom: 24px; border-bottom: 2px solid #225b50; }
p, h1, h2 { margin: 0; }
.label, h2 span { color: #246b5a; font-weight: 700; letter-spacing: .09em; }
.label { font-size: .86rem; }
h1 { margin: 10px 0; font: bold clamp(2rem, 5vw, 3rem)/1.3 "Songti SC", SimSun, serif; }
.stamp { color: #51635f; font-size: .88rem; }
time { font-family: Consolas, monospace; overflow-wrap: anywhere; }
main { display: grid; grid-template-columns: 1fr 1fr; gap: 0 5%; }
article { padding: 19px 0; border-bottom: 1px solid #cdd5cd; overflow-wrap: anywhere; }
h2 { font-size: 1.12rem; margin-bottom: 5px; }
h2 span { font: 600 .9rem/1 Consolas, monospace; margin-right: 12px; }
article p { color: #44544e; }
@media (max-width: 680px) {
  main { grid-template-columns: 1fr; }
  body { padding-top: 22px; }
  time { display: block; }
}
````
