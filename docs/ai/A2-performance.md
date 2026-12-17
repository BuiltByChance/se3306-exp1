# A2 · Chrome 绘制时间查询与实测记录

2026-12-17，使用 Codex 协助在 Chrome DevTools 的 Console 中输入测量代码。实验页面为本机的 CSR、SSR、SSG 文章列表。查询只在 Console 中执行，三个页面的源文件均未加入测量代码。

## 实际执行的代码

```js
new PerformanceObserver((l,o)=>{console.table({FCP:performance.getEntriesByName("first-contentful-paint")[0].startTime,LCP:l.getEntries().at(-1).startTime});o.disconnect()}).observe({type:"largest-contentful-paint",buffered:true})
```

代码读取本次页面加载的 FCP 以及查询时已记录的最后一条 LCP 候选记录。参数 `l` 是这次收到的条目列表，`o` 是观察器。`buffered: true` 允许在注册观察器时读取浏览器已缓冲的条目。表格输出后，`o.disconnect()` 停止观察。判断结果时应看表格的 Value 列。

## 初测数据来源（共九次）

本页保留初测的 Console 查询和统计方法。代码审核后的三次 Performance 录制单独记在 [A12](A12-performance-retest.md)。

首次 CSR 的 FCP 单独查询返回 [92 ms](../screenshots/csr-fcp-1.png)，[Performance 面板](../screenshots/csr-perf-1.png) 的 LCP 显示 0.09 s。Codex 在同一次加载中输入上面的合并查询，得到 [92 / 92 ms](../screenshots/csr-lcp-1.png)。此后按提供的截图顺序抄录各次结果。每种模式的两项指标分别排序，取中间值，并用最大值减去最小值计算极差。

## 任务四的场景审核（2026-12-17）

Codex 提出了以下场景及理由。本人审核意见为“我认可这三个场景和理由，保留并记录已审核”。[README 任务四](../../README.md)已保留这三项。

- **CSR 个人选课面板**　学生反复筛选、调整课表，浏览器可以保留选择，局部更新列表。
- **SSR 校园活动报名页**　首页请求到达时查询剩余名额，让首屏同时给出活动介绍和当时的名额。
- **SSG 课程实验手册**　按版本修订，发布时构建一次，后续访问复用静态页。

以上是对适用场景和理由的判断。九次绘制时间来自原实验截图，读数整理、中位数与极差复算由 Codex 完成。
