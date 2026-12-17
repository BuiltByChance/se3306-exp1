# A8 · SSG 怎样确认新构建真正生效

2026-12-17　[修改前的 A5 快照](A5-ssg-escape.md) · [build-ssg.js](../../lab1-ssg/build-ssg.js) · [16 组对照结果](A7-A8-tests.md) · [切换实测样例](A7-A8-compare.html)

下文的修改行号和构建结果对应第 4 节的 A8 快照。随项目提供的静态页在 [A9](A9-accessibility.md) 调整编号间隔后重新构建。

**本人审核意见**　沿用 [CSR 的异常数据规则](A6-csr-data.md)。对于旧版构建失败但页面还能打开的情况，我的判断是“核对构建退出码，再确认新文件和页面都出现了预期的‘无标题’”。代码修改和以下自动化复测由 Codex 完成。

## 1. 为什么静态页还能打开

A5 第 46–50 行在构建时遍历文章并转义字段，第 57 行才会把结果写入文件。首篇标题若为 `null`，转义函数读取 `replaceAll` 就会报错，构建在执行 `fs.writeFileSync()` 之前中断。

为复现这个问题，Codex 在每个测试副本中先放入一份构建成功的旧文件。10 组异常数据让初稿构建以退出码 1 结束。逐一对比后，磁盘上的旧文件仍然原封不动，静态服务器继续返回它，状态均为 200。没有预先生成的文件时，不能据此推断一定存在可访问的旧页面。

## 2. 修改位置与处理规则

1. 第 19–33 行的 `readText`、`normalizePost` 与 CSR 的实现一致。只接受非空白字符串，保留正常字段，缺项补“无标题”或“暂无正文”，两项无效就跳过。
2. 第 46–59 行的 `renderArticleList` 与 A7 阶段的 SSR 使用相同逻辑。先检查 [Array.isArray()](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Array/isArray)，再过滤、连续编号和转义。列表格式错误、空数组、全部无效时，依次采用“文章列表格式错误”“暂无文章”“暂无有效文章”。
3. 第 62、79、86–87 行在运行构建脚本时取时间、生成列表并写入静态文件、复制样式。SSR 和 SSG 各自保留这段处理函数，两个实验目录仍能独立运行。

## 3. 沿着退出码、文件、页面逐项核对

以 `{title: null, body: "正文完整。"}` 为首篇数据，测试副本的实测结果如下。

| 检查项 | A5 | A8 |
| --- | --- | --- |
| Node 构建进程 | 退出码 1，读取 `replaceAll` 时出错 | 退出码 0 |
| `dist/index.html` | 内容仍是之前成功生成的原版文章 | 首篇为“无标题”，保留“正文完整。” |
| 浏览器访问静态服务 | HTTP 200，仍显示原版内容 | HTTP 200，响应与新文件一致，首篇和后续正常文章均可读 |

其余输入见[实测表](A7-A8-tests.md)。新版 16 组均成功生成文件，浏览器内容和提示与 CSR、SSR 一致。对于顶层数据格式错误，本实验按 CSR 规则输出提示页。普通文本位置的标签仍按原文显示。

**正式目录**　`node --check build-ssg.js` 通过。修改脚本后、运行构建前，8080 端口返回的文件与备份一致。重新运行 `node build-ssg.js` 后，[正式静态文件](../../lab1-ssg/dist/index.html)的构建时间从 `2026-12-17T09:48:40.938Z` 更新为 `2026-12-17T10:12:28.029Z`。两次请求均为 200、2077 B，构建时间相同，响应与磁盘文件逐字相同。统一时间戳后 HTML 与 A5 一致。禁用页面脚本后仍能读到 10 篇文章，1280 px 双栏、390 px 单栏，样式请求返回 200。

## 4. 本轮代码快照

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
    ${renderArticleList(posts)}
  </main>
</body>
</html>`;

const out = path.join(__dirname, "dist");
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "index.html"), html, "utf8");
fs.copyFileSync(path.join(__dirname, "style.css"), path.join(out, "style.css"));
console.log("已生成 dist/index.html 和 dist/style.css，构建时间", stamp);
```
