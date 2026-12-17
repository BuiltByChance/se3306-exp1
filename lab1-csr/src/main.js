// 三个版本使用同一组本地固定文本。标题和正文都按普通文本显示。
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

function createArticle(post, index) {
  const article = document.createElement("article");
  const heading = document.createElement("h2");
  const number = document.createElement("span");
  number.textContent = String(index + 1).padStart(2, "0");
  // 用文本空格分隔编号和标题，避免数字开头的标题与编号连在一起。
  heading.append(number, " ", post.title);

  const body = document.createElement("p");
  body.textContent = post.body;
  article.append(heading, body);
  return article;
}

function createArticleList(items) {
  const main = document.createElement("main");
  if (!Array.isArray(items)) {
    main.textContent = "文章列表格式错误";
    return main;
  }

  // 先跳过无效记录，再按实际展示顺序编号。
  const validPosts = items.map(normalizePost).filter(post => post !== null);
  if (validPosts.length === 0) {
    main.textContent = items.length === 0 ? "暂无文章" : "暂无有效文章";
    return main;
  }

  validPosts.forEach((post, index) => main.append(createArticle(post, index)));
  return main;
}

const header = document.createElement("header");
const label = document.createElement("p");
label.className = "label";
label.textContent = "SE3306　/　实验一　·　CSR";
const title = document.createElement("h1");
title.textContent = "文章列表";

const stamp = new Date().toISOString();
const stampLine = document.createElement("p");
stampLine.className = "stamp";
const time = document.createElement("time");
time.dateTime = stamp;
time.textContent = stamp;
stampLine.append("浏览器渲染（UTC）", time);
header.append(label, title, stampLine);

app.replaceChildren(header, createArticleList(posts));
