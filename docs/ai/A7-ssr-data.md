# A7 · SSR 遇到无效文章时如何保住其他内容

2026-12-17　[修改前的 A4 快照](A4-ssr-escape.md) · [server.js](../../lab1-ssr/server.js) · [16 组对照结果](A7-A8-tests.md) · [切换实测样例](A7-A8-compare.html)

下文的修改行号对应第 4 节的 A7 快照。[A10](A10-performance.md) 后，服务启动时调用 `preparePosts(posts)`，每次请求调用 `renderArticleList(preparedPosts)`。异常数据的处理规则保持不变。

**本人决定**　沿用 [CSR 审核规则](A6-csr-data.md)。文章缺标题时显示“无标题”，缺正文时显示“暂无正文”，两项都不可用就跳过。Codex 负责检查代码、实施修改和自动化复测。

## 1. 先跟踪一次失败的请求

入口是 A4 第 32 行的 `app.get("/")` 回调。沿着列表模板找到第 53、54 行。两次插值都会先读取字段，再把字段传给 `escapeHtmlText()`。初稿假设输入始终是字符串。

| 输入 | 执行到哪一步 | A4 实测 |
| --- | --- | --- |
| `{title: null, body: "正文完整。"}` | 取得标题值后，在转义函数中读取 `replaceAll` | 首页 500。错误为 `Cannot read properties of null (reading 'replaceAll')`。 |
| 数组中间为 `null` | 读取 `post.title` | 首页 500。错误为 `Cannot read properties of null (reading 'title')`。 |
| 列表是单个对象 | 试图执行 `posts.map()` | 首页 500。错误为 `posts.map is not a function`。 |

10 组失败请求中，首页都没能正常发出列表，随后请求样式表仍返回 200。此次观察到的影响范围是首页请求，Express 进程仍能响应其他请求。

## 2. 在转义前完成校验

| 新版位置 | 修改与理由 |
| --- | --- |
| 第 21–23 行 `readText` | 先检查字符串类型，再判断是否全为空白。保留有意义的原文，包括首尾空格。 |
| 第 25–35 行 `normalizePost` | 排除 `null`、非对象和数组。若标题和正文都不可用则返回 `null`，其余记录按需补齐字段。先检查再补值，避免凭空生成两项都是占位文字的文章。 |
| 第 48–61 行 `renderArticleList` | 检查顶层数组，区分格式错误、空列表和没有有效记录。过滤后再编号，最后对两个字符串字段分别转义，保留模板结构。 |
| 第 65–89 行首页路由 | 时间和 `renderArticleList(posts)` 仍在每次请求中执行。模板生成完成后，用 `res.send(html)` 返回。 |

若只在转义函数里使用 `String(text)`，缺失的标题可能显示为 `"null"`，也无法处理整条记录为空时的属性访问。因此我要求沿用 CSR 的字段处理规则，Codex 将数据校验和 HTML 转义分开实现。

## 3. 核对两类结果

**带异常数据的测试进程**　16 组中，旧版有 10 组返回 HTTP 500。新版 16 组均返回 200，列表内容或提示文字全部符合 CSR 的规则。输入 `<b>测试</b>` 时，首篇标题和正文都保留尖括号，未生成额外的 `b` 元素。完整输入和期望值见[对照页](A7-A8-compare.html)。

**原始 10 篇文章**　`node --check server.js` 通过。Codex 设置临时端口 59283，直接运行 `node server.js`。首页两次均返回 200、2080 B，`Cache-Control` 为 `no-store`。UTC 时间从 `2026-12-17T10:12:51.627Z` 更新为 `2026-12-17T10:12:51.772Z`。统一时间戳后 HTML 与 A4 一致。禁止页面脚本仍可阅读 10 篇文章，1280 px 双栏、390 px 单栏，样式请求返回 200。

复测后临时服务已关闭。原有 3000 端口的 Node 进程保持原状，重新启动该进程才会加载修改后的文件。

## 4. 本轮代码快照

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

// 只用 trim 判断是否全为空白，展示时保留原文。
function readText(value) {
  return typeof value === "string" && value.trim() !== "" ? value : "";
}

function normalizePost(post) {
  if (post === null || typeof post !== "object" || Array.isArray(post)) {
    return null;
  }

  const title = readText(post.title);
  const body = readText(post.body);
  if (!title && !body) return null;

  return { title: title || "无标题", body: body || "暂无正文" };
}

// 只用于 HTML 标签之间的普通文本。先处理 &，避免再次转义后面生成的实体。
function escapeHtmlText(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// 先检查输入、补齐缺项，再按展示顺序编号并转义。
function renderArticleList(items) {
  if (!Array.isArray(items)) return "<p>文章列表格式错误</p>";

  const validPosts = items.map(normalizePost).filter(post => post !== null);
  if (validPosts.length === 0) {
    return items.length === 0 ? "<p>暂无文章</p>" : "<p>暂无有效文章</p>";
  }

  return validPosts.map((post, index) => `
      <article>
        <h2><span>${String(index + 1).padStart(2, "0")}</span>${escapeHtmlText(post.title)}</h2>
        <p>${escapeHtmlText(post.body)}</p>
      </article>`).join("");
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
    ${renderArticleList(posts)}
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
