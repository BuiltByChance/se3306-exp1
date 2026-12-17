# A12 · 任务四的 Chrome Performance 补测

2026-12-17　[实验报告](../../README.md) · [A2 九次初测](A2-performance.md) · [A11 页面版本核对](A11-preflight.md) · [AI 使用声明](../../AI%20使用声明.md)

## 1. 本人操作与 Codex 协助范围

- **本人**　在 Chrome 中依次录制 CSR、SSR 和 SSG 的页面加载。三次均使用桌面模式，勾选 Network 的 `Disable cache`，网络和 CPU 均不限速。这些设置由本人确认，截图未完整展示设置面板。
- **Codex**　在录制前按我的要求重启了 3000 端口的 SSR 服务，核对 [server.js](../../lab1-ssr/server.js) 与 [A10](A10-performance.md) 修改后的校验值。随后在我录好的轨迹中定位两个绘制标记，交叉核对时间，保存截图并整理报告。查看标记时未刷新页面或重新录制。
- **记录取舍**　我要求“保留原来的九次测量记录，两组数据分开呈现”。A2 的原始读数、中位数和极差保留在第一组。本轮每个页面各一次录制，每次对应两张图，合计三次补测。

## 2. 从截图复核读数

点击毫秒数可查看全尺寸截图。先核对地址栏、页面模式和页头时间，再看时间线底部选中的绿色标记，以及下方 `Summary` 的事件名称。页头时间均为 2026-12-17 的 UTC 时间。

| 页面 | 页头时间及含义 | FCP（ms） | LCP（ms） | Summary 中的 FCP / LCP（ms） | Insights 中的 LCP（s） |
| --- | --- | ---: | ---: | ---: | ---: |
| CSR · 4173 | 浏览器渲染 `11:59:38.144Z` | [63.02](../screenshots/csr-performance-retest-1-fcp.png) | [63.02](../screenshots/csr-performance-retest-1-lcp.png) | 63.0 / 63.0 | 0.06 |
| SSR · 3000 | 服务端响应 `12:06:11.651Z` | [62.31](../screenshots/ssr-performance-retest-1-fcp.png) | [62.31](../screenshots/ssr-performance-retest-1-lcp.png) | 62.3 / 62.3 | 0.06 |
| SSG · 8080 | 静态构建 `10:23:41.051Z` | [65.78](../screenshots/ssg-performance-retest-1-fcp.png) | [65.78](../screenshots/ssg-performance-retest-1-lcp.png) | 65.8 / 65.8 | 0.07 |

三组的 CLS 都为 0。三张 LCP 截图的 `Related node` 均为 `h1`，对应页面标题“文章列表”。FCP 和 LCP 的时间分别读取自各自的悬浮提示。两种事件的读数在每次录制中都相同。

## 3. 审核时发现的问题与处理

| 核对项 | 处理方式与理由 |
| --- | --- |
| FCP 标记不易辨认 | CSR 最初选中的是 `DOMContentLoaded`，其 19.6 ms 属于 DCL。调整时间轴范围后，确认摘要标题为 `First Contentful Paint`。稍后回到原 CSR 录制，核对页面时间和原 FCP 记录后再截取 LCP。 |
| 同一指标的显示精度不同 | 保留悬浮提示的两位小数毫秒值，用摘要的一位小数和概览的秒值交叉核对。例如 SSG 的 65.78 ms 换算为 0.06578 s，概览显示 0.07 s。 |
| 如何确认 SSG 版本 | SSG 页头时间与[项目静态文件](../../lab1-ssg/dist/index.html)一致。它表示构建时间，多次访问也可能相同。两张截图的配对依据是同一条录制中依次选中 FCP 和 LCP。 |
| 两组数据如何使用 | 初测基于 Console 读取的九次记录，补测基于审核后版本的三条 Performance 轨迹。现版主文档字节数来自 A11。补测按单次读数列出，不用单次结果推算优化幅度。 |

## 4. 文件核对

整理 A12 时，六张截图以独立文件名复制到 `docs/screenshots/`，与本地留存原图逐字节一致。原有 26 张实验截图的 SHA-256 均未改变。README 中原九次读数、对应截图链接、中位数和极差均已与更新前的记录核对。该轮只整理文档和截图，三个项目的运行代码及静态构建文件保持不变。

随后按 [A13 的脱敏范围](A13-screenshot-privacy.md)遮挡了浏览器标签栏。上表链接指向脱敏后的全尺寸 PNG，原件保存在项目外。
