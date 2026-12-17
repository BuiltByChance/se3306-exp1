# A6 · CSR 类型检查与异常数据处理

2026-12-17　[修改前的 A3 快照](A3-csr-dom.md) · [现行 main.js](../../lab1-csr/src/main.js) · [可编辑对照练习](A6-compare.html)

**本人审核意见**　“保留有用内容，缺标题显示‘无标题’，缺正文显示‘暂无正文’，整条无效就跳过”。

**分工**　本人确定字段缺失时的处理规则。Codex 在此基础上定义有效文字、连续编号和列表提示，修改代码，编写离线练习，并在 Chrome 中执行以下对照测试。这里记录的是 JavaScript 运行时校验，本次未引入 TypeScript 或外部依赖。

## 1. 先复现问题

在[练习页](A6-compare.html)中选择“列表中间有 null”。同一份 JSON 会分别交给 A3 和 A6 的列表代码。试着把中间的 `null` 换成 `{"body":"只有正文"}`，先预测现在应该有几篇文章、编号如何排列，再点击“运行对照”。可用“恢复样例”撤销练习中的更改。

- A3 第 25 行把 `post.title` 交给 `append()`。当文章对象存在、标题值为 `null` 时，页面显示文字 `null`。第 28 行的正文缺失时，段落内容为空。
- 当整条记录为 `null` 时，读取 `post.title` 会抛出 `Cannot read properties of null (reading 'title')`。A3 第 50 行的 `map()` 被中断，第 51 行来不及把页头和列表挂载到页面。练习页为了对照，额外捕获并展示了这条异常。
- 整个列表若为普通对象，A3 会抛出 `posts.map is not a function`。空数组则没有异常，但读者看不到解释。

## 2. 分三层检查数据

| 检查位置 | 规则及理由 |
| --- | --- |
| 列表 · 第 50–62 行 | 先用 [Array.isArray()](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/Array/isArray) 判断能否按数组遍历。分别提示“文章列表格式错误”“暂无文章”“暂无有效文章”。 |
| 单条记录 · 第 24–34 行 | 单独排除 `null`、非对象和数组，因为 [typeof](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Operators/typeof) 对 `null` 和数组都会返回 `"object"`。两项都不可用时返回 `null`，过滤后连续编号。 |
| 字段 · 第 19–22 行 | 先检查 `typeof value === "string"`，再用 [trim()](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Reference/Global_Objects/String/trim) 检查是否全为空白。合法文字返回原始字符串，保留原文两端的空格。 |

只用 `post.title || "无标题"` 有两个遗漏。读取空记录的属性时已经会报错，且对象和纯空白字符串都可能通过这个判断。A6 先确定字段可用性，等确认至少有一个字段有效后再补缺项，避免产生只有占位文字的文章。

## 3. 实测结果

Codex 使用 Playwright 和无头 Chrome 159.0.8154.107，在独立测试页面内存中替换开发入口或生产脚本的文章数组。正式源码中的 10 篇文章未变。5173 和 4173 各执行以下 16 组，校验文章数量、顺序、编号、文字、提示及浏览器错误，两组结果一致。

| 组 | 输入 | 修改后的实测结果 |
| ---: | --- | --- |
| 1 | 标题为 `null`，正文正常 | 标题为“无标题”，正文保留。 |
| 2 | 缺正文 | 标题保留，正文为“暂无正文”。 |
| 3 | 两条正常文章中间夹一条 `null` | 正常文章均显示，编号为 01、02。 |
| 4 | 有两条记录的字段是对象、数字、布尔值或数组 | 两条都跳过，后续正常文章编号 01。 |
| 5 | 一条标题全空格，另一条正文仅有制表符和换行 | 分别补“无标题”和“暂无正文”。 |
| 6 | 空数组 | 显示“暂无文章”。 |
| 7 | 顶层是单个对象 | 显示“文章列表格式错误”。 |
| 8 | 顶层是 `null` | 显示“文章列表格式错误”。 |
| 9 | 全部记录为无效值或空对象 | 显示“暂无有效文章”。 |
| 10 | 混合空记录、缺项、错型和完整记录 | 保留三篇可用文章，编号 01–03，分别补缺项或保留原文。 |
| 11 | 标题和正文含 `<b>测试</b>` | 两处显示全部字符，额外的 `b` 元素数为 0。 |
| 12 | 合法文字两边有空格 | 文本节点保留原始空格。 |
| 13 | 缺标题 | 显示“无标题”，正文保留。 |
| 14 | 标题是连续 150 个字母 | 文字完整，390 px 宽时无横向溢出。 |
| 15 | 所有记录均为对象，但两个字段都不可用 | 显示“暂无有效文章”。 |
| 16 | 原始 10 篇文章 | 文字和顺序与 A3 一致，编号 01–10。 |

**构建及回归**　`node --check src/main.js` 与 `pnpm run build` 通过。正常访问 5173 和 4173 均返回 200，初始 HTML 的 `#app` 为空，刷新后仍有 10 篇且 UTC 时间更新。1280 px 双栏、390 px 单栏，位置和尺寸与原实验一致。单独移除 `#app` 时，仍按预期抛出缺少容器的错误。页面结构错误需要开发者修复，不宜静默忽略。

生产 JS 从 A3 的 2480 B 增为 2940 B，HTML 仍为 436 B，CSS 仍为 865 B。未重测 FCP 或 LCP。练习页采用下方 A6 函数快照，输入只在本地页面内处理。非法 JSON 的语法提示仅针对练习编辑器，正式项目仍使用本地数组。 [A9](A9-accessibility.md) 随后调整了编号间隔和正文字号。

## 4. A6 修改后的代码快照

```js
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
  // append 保留编号元素，并把标题字符串作为文本节点追加。
  heading.append(number, post.title);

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
```
