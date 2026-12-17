# A5 · SSG 什么时候会把修改写入页面？

2026-12-17　[初稿存档](A1-original.md) · [当前构建脚本](../../lab1-ssg/build-ssg.js) · [四步离线对照](A5-compare.html)

**本人审核判断**　“在脚本里转义标题和正文，重新运行 `node build-ssg.js`，再刷新页面”。

## 1. 审核文章从脚本到浏览器的过程

在 A1 的 `lab1-ssg/build-ssg.js` 中，`posts.map()` 遍历 10 篇本地文章。初稿第 38、39 行把 `post.title` 和 `post.body` 直接拼进 HTML，第 47 行用 `fs.writeFileSync()` 写入 `dist/index.html`。文章如果含有标签，浏览器读到这份静态文件时就可能创建额外的元素。

用 `serve` 预览时，服务器直接返回 `dist` 里的文件。修改脚本后，即使浏览器忽略缓存，磁盘上仍是上次的构建结果。

## 2. 在构建时转义两处字段

第 5 节的 A5 快照中，第 19–26 行定义 `escapeHtmlText()`，第 48、49 行在插值时调用。保留模板中的 `h2`、编号 `span` 和 `p`，只转义两处普通文本。处理顺序与 SSR 一致，先处理原文的 `&`，避免再次转义后续产生的字符引用。两个实验目录各自可以独立运行。SSG 无需加载会启动 Express 的 `server.js`。 后续 [A8](A8-ssg-data.md) 增加了数据检查，[A9](A9-accessibility.md) 调整了编号与标题的间隔。

| 原文 | 写入文件的 HTML 片段 | 浏览器显示 |
| --- | --- | --- |
| `<b>测试</b>` | `<p>&lt;b&gt;测试&lt;/b&gt;</p>` | `<b>测试</b>` |
| `&lt;` | `<p>&amp;lt;</p>` | `&lt;` |

这个函数仅适用于当前 HTML 普通文本位置。参考 [OWASP 的 HTML 输出编码说明](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html#output-encoding-for-html-contexts)和 [MDN 字符引用](https://developer.mozilla.org/zh-CN/docs/Glossary/Character_reference)。

## 3. 在同一份副本上分四步验证

Codex 在独立目录把首篇标题和正文都设为 `<b>测试</b>`。用 Node.js v26.15.0 构建，使用同一个 serve 14.2.8 进程提供静态文件。Playwright 在无头 Chrome 159.0.8154.107 中禁用页面 JavaScript 和缓存，核对磁盘 HTML、HTTP 响应和 DOM。每次响应均为 200，内容与当时的静态文件一致。

| 操作 | 构建时间（UTC） | HTML 字节数 | 文件 SHA-256 前 12 位 | 首篇 b 元素 |
| --- | --- | ---: | --- | ---: |
| 运行初稿，首次预览 | `09:47:11.879Z` | 2034 | `7f947cb97a99` | 2 |
| 仅换成修改后的脚本，刷新 | `09:47:11.879Z` | 2034 | `7f947cb97a99` | 2 |
| 执行 node build-ssg.js，再刷新 | `09:48:28.208Z` | 2058 | `57055002f88b` | 0 |
| 再次普通刷新 | `09:48:28.208Z` | 2058 | `57055002f88b` | 0 |

前两步的文件内容相同，第三步重建后才改变，第四步刷新又保持不变。两次刷新均未重启静态服务器。

| 只改脚本后刷新 | 重新构建后刷新 |
| --- | --- |
| ![旧文件的标题与正文都只有测试二字](A5-no-build.png) | ![重建后的标题与正文都保留尖括号](A5-rebuilt.png) |

**动手核对**　打开本目录的 [A5-compare.html](A5-compare.html)。先在 01 和 02 之间切换，检查时间、校验值和页面文字。再切到 03，比较文件里 `<p>` 的内容和右侧截图。最后切到 04，观察刷新是否改变静态文件。离线页展示已保存的实验记录，不执行构建。

如需重做实验，可复制一份 `lab1-ssg`，使用 A1 初稿和下方脚本，分别把第一条文章改成 `{ title: "<b>测试</b>", body: "<b>测试</b>" }`。按表中顺序操作，保持两版输入一致。具体时间和校验值会随构建变化。

## 4. 正式目录复测

- 通过 `node --check build-ssg.js`。修改脚本后尚未构建时，8080 端口仍返回 `2026-12-17T07:51:41.090Z`，与原实验记录一致。
- 正式目录保留原来的 10 篇文章。运行 `node build-ssg.js` 后，[dist/index.html](../../lab1-ssg/dist/index.html) 的时间为 `2026-12-17T09:48:40.938Z`，刷新后保持不变。两次页面请求均返回 200，内容与磁盘文件一致，均为 2077 B。统一时间戳后与旧版逐字一致，样式表与源文件相同。
- 禁用页面脚本后仍能读到全部文章。标题、正文、编号 01–10 及顺序与 A1 相符。1280 px 为双栏，390 px 为单栏，页面没有横向溢出。
- 独立副本另测了尖括号、单双引号、`&`、字面量 `&lt;`、`&amp;`、中文、表情符号、空字符串和连续 150 个字母。显示文字与输入一致，窄屏下没有横向溢出。
- 本次为功能复测，未重新测量 FCP 和 LCP。原实验数据保留在 [README](../../README.md)。

## 5. 本次 Codex 修改后的代码快照

```js
const fs = require("node:fs");
const path = require("node:path");

// 三个版本使用同一组本地固定文本，保留文章的原始内容。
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

// 只用于 HTML 标签之间的普通文本。先处理 &，避免再次转义后面生成的实体。
function escapeHtmlText(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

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
        <h2><span>${String(index + 1).padStart(2, "0")}</span>${escapeHtmlText(post.title)}</h2>
        <p>${escapeHtmlText(post.body)}</p>
      </article>`).join("")}
  </main>
</body>
</html>`;

const out = path.join(__dirname, "dist");
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "index.html"), html, "utf8");
fs.copyFileSync(path.join(__dirname, "style.css"), path.join(out, "style.css"));
console.log("已生成 dist/index.html 和 dist/style.css，构建时间", stamp);
```
