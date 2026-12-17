# A10 · 十篇文章要处理几遍？

2026-12-17　[切换 SSR 请求次数](A10-compare.html) · [实测数据](A10-results.json) · [AI 使用声明](../../AI%20使用声明.md)

**本人审核意见**　同一进程连续处理 100 次首页请求后，旧版对同一批文章累计校验 1000 次、转义字段 2000 次。针对这组固定文章，我选择“启动时校验、转义固定文章，收到请求后再拼列表、取时间”。

**分工与结论**　我提出检查重复计算和 DOM 操作，先验证再改动。Codex 统计了三种模式的执行次数，修改 SSR 并复测。CSR 在挂载前组装文章，SSG 在构建时生成一次页面，两者保留原实现。测试用的计数代码和样例均只在副本或独立测试进程中运行。

## 1. CSR　先判断节点是否已经在页面里

打开 [main.js](../../lab1-csr/src/main.js)，从最后一行往回看。

```js
app.replaceChildren(header, createArticleList(posts));
```

1. 浏览器先执行 `createArticleList(posts)`，创建一个尚未接入文档的 `main`。每篇文章只调用一次 `normalizePost`。随后 `filter` 去掉无效记录，`forEach` 按显示顺序创建文章节点。
2. 在 `main.append(createArticle(...))` 所在行打断点，查看 `main.isConnected`。此时为 `false`。十次追加都发生在这个独立的 `main` 上。[MDN 对 isConnected 的说明](https://developer.mozilla.org/en-US/docs/Web/API/Node/isConnected)提供了判断依据。
3. 函数返回后，[replaceChildren](https://developer.mozilla.org/en-US/docs/Web/API/Element/replaceChildren) 一次把 `header` 和 `main` 放进 `#app`。在 Elements 展开 `#app` 可以看到两个直接子元素，文章位于 `main` 内。

| 每次页面加载 | 5173 开发版，3 次 | 4173 生产预览，3 次 |
| --- | ---: | ---: |
| 创建 main / article | 1 / 10 | 1 / 10 |
| 挂载前向 main 追加文章 | 10 | 10 |
| 对已接入文档的 #app 执行替换 | 1 | 1 |
| #app 的直接子节点变更记录 | 1 | 1 |
| 观察期内挂载后的额外写入 | 0 | 0 |

Codex 用独立 Chrome 上下文逐次加载，在脚本执行前记录 DOM 方法调用和接收节点的连接状态，并用 `MutationObserver` 检查 `#app` 及其子树。每次加载完成后再观察两帧和 1.5 秒，十篇文章的内容、顺序和节点身份均保持不变。开发版额外统计到 `createArticleList` 1 次、`normalizePost` 10 次、`readText` 20 次、`createArticle` 10 次。生产脚本保持原样。

**取舍**　`map`、`filter`、`forEach` 分别做校验、筛选、建节点。前两步会创建临时数组，当前十条数据没有重复校验或二次挂载的证据。保留原有写法，省去额外的 `DocumentFragment`。这些计数只能说明脚本做了哪些写入，浏览器的布局和绘制次数需要另测。

## 2. SSR　分清固定数据和每次请求的工作

先打开[实测对照页](A10-compare.html)，依次选 0、1、2、100。0 次表示服务器刚启动。第一次请求结束时，两版累计处理的字段一样多。从第二次请求开始，旧版又处理了一遍相同内容。

### 修改前的关键代码

下面保留了 A9 版的列表函数，便于与[现行 server.js](../../lab1-ssr/server.js)对照。上游处理规则见 [A7 数据检查](A7-ssr-data.md)和 [A9 标题分隔](A9-accessibility.md)。

```js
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
```

旧版在首页路由里调用 `renderArticleList(posts)`。数据从启动到关闭都没有变化，每次请求仍校验 10 条、读取 20 个字段、做 20 次文本转义。只看页面时间会漏掉这部分工作。

### 修改后沿两条路径读代码

- **启动一次**　[第 48–67 行](../../lab1-ssr/server.js#L48) 用 `preparePosts(posts)` 遍历固定文章。保留校验、缺项提示和跳过规则，按已保留的文章数编号，将转义结果分别放入 `titleHtml`、`bodyHtml`。无文章时返回固定提示。结果保存在当前进程的 `preparedPosts` 中。
- **每次请求**　[第 70–77 行](../../lab1-ssr/server.js#L70) 的 `renderArticleList` 将字段拼成文章标签。[首页路由](../../lab1-ssr/server.js#L81) 仍在回调内取时间、调用 `renderArticleList(preparedPosts)`、拼完整页面并发送。原有 `Cache-Control: no-store` 保持不变。执行时机可对照 [Node.js 模块加载](https://nodejs.org/api/modules.html#caching)和 [Express 路由](https://expressjs.com/en/guide/routing/)。

**适用边界**　每个进程在启动时先处理一次，并在内存中保留处理结果。没有请求时也有这笔开销。更改本地文章后需要重新启动服务。若以后文章来自数据库，应在数据变化时重新处理。若内容因用户而异，要按用户或请求隔离。两个转义字段只用于当前 HTML 标签间的文本位置，输出时再转义会让读者看到实体编码。

### 复测调用次数

两版分别启动一个独立进程，各串行发送 100 次 `GET /`。下表计入启动时的工作。测试在临时端口运行，避免混入 3000 端口上已启动的旧进程。

| 累计操作 | 修改前 | 修改后 |
| --- | ---: | ---: |
| 文章校验 normalizePost | 1000 | 10 |
| 字段检查 readText | 2000 | 20 |
| 文本转义 escapeHtmlText | 2000 | 20 |
| 列表拼接 renderArticleList | 100 | 100 |
| 获取响应时间 | 100 | 100 |
| 发送完整页面 | 100 | 100 |

两组共 200 份响应全部返回 HTTP 200，每份 2090 B，含 10 篇文章。统一响应时间后，全部与 A9 版逐字一致。每份响应的可见时间都与 `datetime` 相符。单独请求样式表未增加这些计数。

**自己复现**　可在临时副本的 `normalizePost`、`escapeHtmlText`、`renderArticleList` 函数入口分别加 `console.count("normalizePost")`、`console.count("escapeHtmlText")` 和 `console.count("renderArticleList")`。在 `lab1-ssr` 的 PowerShell 终端启动测试进程，使用另一个终端发两次请求。

```powershell
# 启动测试服务的终端
$env:PORT = '3100'
node server.js
```

```powershell
# 另一个终端
1..2 | ForEach-Object {
  (Invoke-WebRequest -Uri 'http://127.0.0.1:3100/').StatusCode
}
```

新版启动后前两个计数达到 10、20。两次请求后它们保持不变，列表计数变成 2。观察更多请求可以把 `1..2` 改为 `1..100` 并从新启动的进程计数。结束后用 Ctrl+C 停止测试进程。正式版没有加入这些日志。

### 复测列表函数耗时

另外取两版未加计数的列表函数和相同十篇文章，在 Node.js 26.15.0 中分别预热 5000 次。各测 12 批，每批 10000 次，批次间轮换两版的先后顺序。使用 `process.hrtime.bigint()` 计时，累计返回字符串长度并校验，另核对两版输出逐字一致。

| 每批生成一万份列表 | 最短 | 中位数 | 最长 |
| --- | ---: | ---: | ---: |
| 修改前 | 42.06 ms | 45.49 ms | 49.85 ms |
| 修改后 | 10.04 ms | 10.69 ms | 12.08 ms |

按批次中位数折算，每次列表生成约省 **3.48 微秒**。100 次请求中，校验和转义的累计调用次数各减少 **99%**。计时范围只覆盖模块初始化后的列表生成，未包含启动、HTTP、页面其他部分或浏览器绘制。原实验 FCP、LCP 保留不变，本轮未重测。

## 3. SSG　分开观察构建和访问

[build-ssg.js](../../lab1-ssg/build-ssg.js) 在构建时生成列表，随后写入 HTML 并复制 CSS。Codex 在测试副本中记录函数调用、文件内容、修改时间及响应体，正式 `dist` 保持不变。

| 操作 | 列表生成 | 校验文章 | 转义字段 | 写 HTML / 复制 CSS |
| --- | ---: | ---: | ---: | ---: |
| 第一次运行构建脚本 | 1 | 10 | 20 | 1 / 1 |
| serve 连续响应 100 次首页请求 | 0 | 0 | 0 | 0 / 0 |
| 再手动构建一次 | 1 | 10 | 20 | 1 / 1 |
| 再访问一次 | 0 | 0 | 0 | 0 / 0 |

100 份响应均为 200、2087 B，与第一次构建文件逐字节相同，文件修改时间未变。再次构建后，时间从 `10:32:56.538Z` 更新为 `10:32:56.929Z`，新响应与新文件相同，统一时间后两版 HTML 一致。普通访问不触发构建。需要验证新构建时间时仍应运行脚本。保留一次构建生成一份静态页的实现。

## 4. 最后检查输出是否改变

- Windows、Node.js 26.15.0、Playwright 1.62.1、Chrome 159.0.8154.107、serve 14.2.8。只改动 SSR 的运行代码。CSR 源码、SSG 构建脚本和正式静态文件与审核前一致。
- 原有 [16 组输入](A7-A8-tests.md)和数字标题合计 17 组，CSR 开发与生产预览、SSR 和 SSG 各通过 17 组。SSR 和 SSG 在禁用页面脚本时仍能显示文章。重新检查了编号、无效记录、提示、空格和标签文字。
- 另用含尖括号、单双引号、`&`、字面量 `&lt;` 和缺标题记录的样例。每版并发请求 12 次，统一时间后结果一致，未重复转义。
- 重跑 A9 的 108 组布局检查、100% / 200% / 400% 缩放及默认字号下的 axe-core 扫描，未发现新增问题。调试用计数器和计时脚本均未放入正式请求路径。
