# A4 · SSR 怎样保留模板标签并原样显示文章文字

2026-12-17　[初稿存档](A1-original.md) · [当前 server.js](../../lab1-ssr/server.js) · [离线对照页](A4-compare.html)

## 1. 沿着一次请求读代码

在 A1 的 `lab1-ssr/server.js` 中，先找 `app.get("/")`，再看 `posts.map()`。第 43、44 行直接把标题和正文插进 `h2` 和 `p`，第 50 行的 `res.send(html)` 发出整页。浏览器收到 HTML 时，模板标签和文章中的标签写法相同，都会参与解析。

现有文章是本地固定字符串。下面用无害的粗体标签观察两处插值的行为，未模拟脚本攻击。测试数据只用于独立进程，保留正式项目的 10 篇原文。

## 2. 确定转义范围

**本人审核判断**　“只转义 `post.title` 和 `post.body`，保留模板标签”。

`<article>`、`<h2>`、`<span>` 和 `<p>` 用来组织页面。整页一起转义会把这些标签也显示成文字。编号由数组下标生成，时间由 `toISOString()` 生成。两处文章字段需要作为纯文本插入。

**Codex 修改**　第 5 节的 A4 快照中，第 20–28 行定义 `escapeHtmlText(text)`，第 53、54 行在输出标题和正文时各调用一次。函数先处理原文中的 `&`，再处理尖括号和单双引号，从而保留原文中的字符引用写法。 后续 [A7](A7-ssr-data.md) 加入校验，[A10](A10-performance.md) 将固定字段的校验和转义移到服务启动时，保留请求时的列表拼接。

| 原始文字 | 响应里的 HTML 文本 | 页面显示 |
| --- | --- | --- |
| `<` | `&lt;` | `<` |
| `&lt;` | `&amp;lt;` | `&lt;` |
| `A & B` | `A &amp; B` | `A & B` |

第一行与第二行对应两种不同输入。如果先把 `<` 换成 `&lt;`，最后才处理 `&`，第一行也会变成第二行的响应，页面就多显示了字母。

该函数用于 HTML 普通元素的文本内容。将来若需要在链接、脚本或样式中插值，应按相应位置另行处理。依据见 [OWASP 的 HTML 输出编码说明](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html#output-encoding-for-html-contexts)和 [MDN 字符引用](https://developer.mozilla.org/zh-CN/docs/Glossary/Character_reference)。

## 3. 对照响应与浏览器显示

Codex 在两个独立的 Express 测试进程中把第一篇的标题和正文都设为 `<b>测试</b>`，禁用页面 JavaScript 后读取 HTTP 响应并检查 DOM。以下片段来自实测响应，已整理缩进。

**修改前**

```html
<article>
<h2><span>01</span><b>测试</b></h2>
<p><b>测试</b></p>
</article>
```

**修改后**

```html
<article>
<h2><span>01</span>&lt;b&gt;测试&lt;/b&gt;</h2>
<p>&lt;b&gt;测试&lt;/b&gt;</p>
</article>
```

| 修改前 · 首篇有 2 个 `b` 元素 | 修改后 · 首篇有 0 个 `b` 元素 |
| --- | --- |
| ![修改前，标题和正文只显示测试二字](A4-before.png) | ![修改后，标题和正文都原样显示尖括号及标签文字](A4-after.png) |

**自己复核，无需粘贴命令**

1. 用浏览器打开本目录的 [A4-compare.html](A4-compare.html)。对照页面中的两份首篇响应，先找出哪段把文章里的尖括号写成了字符引用。
2. 分别右键点击两边的正文，选择“检查”。在 Elements 里展开 `article`，检查两边的编号 `span`，再分别数 `h2` 和 `p` 下的 `b` 元素。离线页展示已保存的响应片段。
3. 如要从服务重新取证，可以在实验副本里临时替换首篇标题和正文，重启该副本的 Node 服务。打开 Network 的 Doc 请求，在 Response 中查找 `&lt;b&gt;`，再回 Elements 检查节点。完成后撤销测试数据并重启副本。

## 4. 自动化复测结果

环境为 Windows、Node.js v26.15.0、Express 4.22.3、Playwright 和无头 Chrome 159.0.8154.107。测试使用临时端口，未接管原有 3000 端口的进程。

| 检查 | 结果 |
| --- | --- |
| 正式入口 | `node --check server.js` 通过。单独运行修改后的 `node server.js`，连续请求两次首页均返回 200，`Cache-Control` 保持 `no-store`，样式表返回 200。 |
| 生成时机 | 两次响应的 UTC 时间分别为 `2026-12-17T09:35:12.721Z`、`2026-12-17T09:35:12.781Z`。响应体均为 2080 B，统一时间戳后与 A1 响应逐字一致。 |
| 原始文章 | 禁用页面 JavaScript 后仍能读到全部 10 篇，标题、正文、顺序和编号 01–10 均与初稿一致，时间文字与 `datetime` 相符。 |
| 特殊输入 | 标题和正文分别覆盖 `&`、`<`、`>`、单双引号、字面量 `&lt;` 和 `&amp;`、中文、表情符号及空字符串。浏览器读出的文字均与输入相同。 |
| 布局 | 1280 px 宽时双栏，390 px 宽时单栏。两种宽度下页头和 10 篇文章的位置、尺寸都与 A1 一致。390 px 宽时另测 150 个连续字母的标题，页面未横向溢出。 |

以上为 Codex 执行的功能复测。此次未重新采集 FCP 和 LCP，未改动原有性能测量数据。

## 5. 本轮 Codex 修改后的代码快照

```js
const express = require("express");
const path = require("node:path");
const app = express();
const port = Number(process.env.PORT || 3000);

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
        <h2><span>${String(index + 1).padStart(2, "0")}</span>${escapeHtmlText(post.title)}</h2>
        <p>${escapeHtmlText(post.body)}</p>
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
```
