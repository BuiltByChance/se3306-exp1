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

// 这组文章在进程运行期间固定，启动时只校验、编号和转义一次。
function preparePosts(items) {
  if (!Array.isArray(items)) return { message: "文章列表格式错误" };

  const articles = [];
  for (const item of items) {
    const post = normalizePost(item);
    if (!post) continue;
    articles.push({
      number: String(articles.length + 1).padStart(2, "0"),
      titleHtml: escapeHtmlText(post.title),
      bodyHtml: escapeHtmlText(post.body)
    });
  }
  if (articles.length === 0) {
    return { message: items.length === 0 ? "暂无文章" : "暂无有效文章" };
  }
  return { articles };
}

const preparedPosts = preparePosts(posts);

// 每次请求仍拼接列表。两个文本字段已经转义，直接放在标签之间。
function renderArticleList({ articles, message }) {
  if (message) return `<p>${message}</p>`;
  return articles.map(post => `
      <article>
        <h2><span>${post.number}</span> ${post.titleHtml}</h2>
        <p>${post.bodyHtml}</p>
      </article>`).join("");
}

// Express 只公开 public 中的样式文件。首页由下面的路由处理。
app.use(express.static(path.join(__dirname, "public")));
app.get("/", (req, res) => {
  // 只复用固定字段，响应时间和列表 HTML 都在本次请求中生成。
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
    ${renderArticleList(preparedPosts)}
  </main>
</body>
</html>`;
  res.set("Cache-Control", "no-store");
  res.send(html);
});

app.listen(port, "0.0.0.0", () => {
  console.log(`SSR 已启动，访问 http://localhost:${port}/`);
});
