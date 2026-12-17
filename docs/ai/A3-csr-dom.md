# A3 · CSR 标题和正文如何按纯文本显示

2026-12-17，Codex 辅助检查 [A1 初稿](A1-original.md) 中的 `lab1-csr/src/main.js`，修改[当前源文件](../../lab1-csr/src/main.js)，并用 Playwright 在本机无头 Chrome 159.0.8154.107 中复测。下图截取自独立测试页的第一篇文章，只包含测试文字和编号。

## 1. 找出哪些字符会被当作标签

在 A1 中搜索 `app.innerHTML`。初稿第 28、29 行把 `post.title` 和 `post.body` 插入模板，`map()` 和 `join("")` 把 10 段标记拼成字符串。第 19 行的赋值让浏览器将整个字符串解析成 HTML。

当前数据是本地写好的 10 篇文章。如果将来从外部接收普通文本，形如 `<b>测试</b>` 的内容就可能改变页面结构。这个对照只验证了标签解析行为，未测试脚本执行。[MDN 对 innerHTML 的说明](https://developer.mozilla.org/zh-CN/docs/Web/API/Element/innerHTML)解释了赋值时的解析过程。

## 2. 保留编号，把文章内容写成文本

以下行号对应第 5 节的 A3 快照。后续 [A6](A6-csr-data.md) 增加了数据校验，[A9](A9-accessibility.md) 在编号和标题之间加了空格。

- 第 19–31 行的 `createArticle` 用 `createElement()` 创建文章、二级标题、编号和段落。
- 第 25 行的 `heading.append(number, post.title)` 同时放入编号元素和标题字符串。[append()](https://developer.mozilla.org/zh-CN/docs/Web/API/Element/append) 会将字符串转为文本节点。如果先插入编号再给整个标题赋 `textContent`，编号也会被替换掉。
- 第 28 行给空段落设置 [textContent](https://developer.mozilla.org/zh-CN/docs/Web/API/Node/textContent)，正文里的尖括号会保留下来。
- 第 50、51 行用 `map(createArticle)` 得到文章节点，在 `main` 中排好后，调用 `app.replaceChildren(header, main)` 一次挂载页头和列表。

## 3. 用同一份输入对照

在独立浏览器测试中，仅在内存里将首篇的标题和正文都换成 `<b>测试</b>`。正式数据未改。标题文字一栏省略单独的编号 `01`。

| 版本 | 标题文字 | 正文文字 | 首篇中的 `b` 元素数 |
| --- | --- | --- | ---: |
| A1 初稿 | 测试 | 测试 | 2 |
| A3 修改后 | `<b>测试</b>` | `<b>测试</b>` | 0 |

| 修改前 · 浏览器解析出标签 | 修改后 · 标签字符完整显示 |
| --- | --- |
| ![修改前，两处只显示加粗的测试](A3-before.png) | ![修改后，标题和正文都保留尖括号](A3-after.png) |

**手动复现**　可在项目副本的 `lab1-csr` 中用 `pnpm run dev` 启动开发页。在副本的 `src/main.js` 内将第一条数据临时改成下面这一行，保存后查看页面。

```js
  { title: "<b>测试</b>", body: "<b>测试</b>" },
```

按 F12 打开 Elements，展开第一篇 `article`，检查 `h2` 中是否保留 `span` 编号，并看标题和段落下面有没有 `b` 子元素。标题本身就有粗体样式，单看粗细容易误判。检查完撤销测试数据，确认首篇恢复为《图书馆的清晨》。

## 4. 用原始数据复测

| 检查 | Codex 自动化复测结果 |
| --- | --- |
| 语法和构建 | `node --check src/main.js`、`pnpm run build` 均通过。 |
| 开发页 5173 和生产预览 4173 | 两个首页均返回 200，初始 HTML 的 `#app` 为空，搜不到首篇正文。脚本执行后，10 篇标题、正文、顺序和编号 01–10 均与初稿一致。 |
| 刷新和时间 | 两页刷新后仍各有 10 篇，UTC 时间均更新。可见时间与 `datetime` 一致。正常加载和刷新均未发现页面或控制台错误。 |
| 布局 | 1280 px 宽时为双栏，390 px 宽时为单栏。两种宽度下页头和 10 篇文章的位置、尺寸与初稿一致。单独测试 150 个连续字母的长标题时，390 px 宽的页面无横向溢出。 |
| 测试边界 | 两个版本的服务在修改后均将测试标题和正文写为文本节点。开发页的隔离副本移除 `#app` 后，按预期提示“index.html 缺少 #app 容器”。 |
| 生产构建 | 主文档仍为 436 B，CSS 仍为 865 B。JS 从 `index-baSbAtBX.js` 的 2139 B 增至 `index-BnTLPeZr.js` 的 2480 B。未重新测量 FCP 和 LCP。 |

## 5. 本轮 Codex 修改后的代码快照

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

const main = document.createElement("main");
main.append(...posts.map(createArticle));
app.replaceChildren(header, main);
```
