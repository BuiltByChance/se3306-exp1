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
        <h2><span>${String(index + 1).padStart(2, "0")}</span> ${escapeHtmlText(post.title)}</h2>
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
