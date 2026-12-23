# shiliang.me · 石亮正EV

「石亮正EV」Blog，基于 [Jekyll](https://jekyllrb.com/) + GitHub Pages。
Liang Shi · Positive EV, built with Jekyll & GitHub Pages.

在线地址 / Live: <https://shiliang.me>

## 写一篇新文章 / Writing a new post

1. 未发布稿放 `_drafts/<slug>.md`，标记 `draft: true`，使用英文短文件名。仅在作者确认进入正式发布阶段后，才移至 `_posts/YYYY-MM-DD-<slug>.md`（使用发布日期）并移除草稿标记。
2. 文件顶部写 front matter:

   ```yaml
   ---
   layout: post
   draft: true       # 仅草稿保留
   title: "文章标题"
   subtitle: "副标题(可选)"
   date: 2026-07-08 10:00:00 -0400
   lang: zh          # zh = 中文，en = 英文
   tags: [标签一, 标签二]
   ---
   ```

3. 正文用 Markdown 编写。依下方约定区分正文图和分享图。私人素材保留在内容项目内，不放进站点公开资源目录。
4. 按下方流程检查，核对文件清单后由石亮本人手动发布文章。不要整库暂存。工程改动（含与文章混合的改动）从最新默认分支开独立 `codex/` 分支；本地预览确认后再分别核对提交、推送、PR 和合并部署权限。仅经 PR 合入默认分支，合入会触发自动部署。预览不代表授权发布。

### 可选的文章资料

以下字段由内容作者按需提供。没有资料时直接省略，不会显示空白模块。

```yaml
key_points:
  - "第一条核心结论"
  - "第二条核心结论"
last_modified_at: 2026-07-10 12:00:00 -0400
sources:
  - title: "资料标题"
    url: "https://example.org/report"
    publisher: "发布机构"
    date: "2026-07-01"
```

- `key_points` 为 2–4 条不同的非空纯文本；`last_modified_at` 仅用于实际修订，带时区，不早于发布且不晚于当前时间。
- `sources` 按填写顺序展示在正文末尾，并同步到 `/llms-full.txt`。每条必填标题和唯一 HTTPS 链接；机构和原资料发布日期（YYYY-MM-DD）选填。校验格式，不代替核实来源。
- 页面自带 H1，正文从 `##` 开始，不跳级。检查以生成的正文为准，代码示例里的井号不会被当作标题。
- 正文图片使用 `![说明](/assets/images/posts/.../图.png)`。新增或替换图片后运行 `./check --update-images` 更新 `_data/post_images.yml`，再运行 `./check` 验证并随文章提交尺寸表。PNG、SVG 直接读取，其他格式使用 macOS 的 sips。外部图片不会下载。

### 视觉与分享图 / Editorial v3.0

- 新制作、重制参考个人 IP 工作区的 `账号矩阵/视觉规范.md`；构建不依赖该工作区。宋体标题、黑体正文；浅色纸底 `#F5F1EA`、墨字 `#1E1D1B`，默认浅色并保留用户选择。麦黄 `#E5C15F` 仅在指定短语下部作笔触，每幅至多一个焦点。禁用旧红色品牌强调、黄字和自动给所有加粗上底色。控件焦点和选中状态不能只靠颜色区分。
- 首页与封面可用黑白剪报；文章以清晰阅读为先。正文默认 0–1 张图，保留说明、来源和数据口径；原始截图、头像、历史图不批量改色。另在 360px 窄屏检查新图与标题的裁切、断行、对比度及减少动画模式。
- 单篇有专属分享图才写 `image: "/assets/images/posts/<slug>/og.png"`。无专图时省略字段，使用 `_config.yml` 的默认图；首页显式图、`og_image` 与默认图保持一致。新 OG 1200×630，关键文字距边至少 72px。正文图片与分享图互不自动替代，保留历史单篇和独立工具的显式配图。检查生成的 OG 与 Twitter 图片地址和实际资源。

本地静态预览的 `text/plain` 响应未指定字符集，因此仅在 development 模式给两份 `llms*.txt` 输出 UTF-8 BOM，避免浏览器误判中文编码。生产环境保留无 BOM 的 Markdown 标题开头。

## 目录结构 / Structure

```
_config.yml          站点配置(标题、社交链接等)
index.html           品牌首页(定位 + 文章列表)
_pages/              关于、归档等独立页面
_pages/about.html    关于我与经历
_pages/work.html     UX 作品
_pages/archive.html  归档
_posts/              所有文章
_layouts/            页面模板
_includes/           头部/底部等片段
assets/css/main.css  样式
assets/js/main.js    语言切换 + 文章筛选
```

## 本地预览 / Local preview

默认使用 Mac mini 静态快照，避免启动第二个服务：

1. 同步前先在本机运行 `./check --preflight` 校验中英文公开目录，失败时禁止同步。核对 `git status --short`、`mini-site snapshot` 和 `mini-site status`。检查所有待同步的内容与资源（包括未跟踪文件），只传允许传输的站点源码、样板资源和公开文章。若含私稿或未经允许的素材，停止同步。
2. 本地 source 摘要与远端一致且服务有效时用 `mini-site open`；变化或到期才用 `mini-site update`，无热更新。访问 `http://127.0.0.1:14126/` 及目标页，核对实际内容和响应头 `X-Preview-Revision`，交付机器、摘要和到期时间。
3. mini 不同步 `_drafts/`，但会同步符合条件的 `assets/` 文件。不得将私稿或私图改名、移入公开目录或去掉标记来预览。mini 不可达时先重试并报告，不自动回退本机。
4. 需要私稿渲染时，先取得明确的本机 Jekyll 授权。核对其他草稿和资源的隔离范围，运行 `./check --draft`；通过后仅在回环地址运行 `./preview --draft --host 127.0.0.1`（默认 4000，端口占用时用 `--port` 另选空闲端口）。未授权时只检查源文件，标注未渲染。

## 发布前检查 / Pre-publish check

`./check` 对比首页、每篇文章源文件与构建产物的 OG / Twitter 标签，检查分享图文件。默认图、三个工具和专用 `og.png` / `og.jpg` 为 1200×630、≤250 KB，保留历史文章显式指定的插图。默认图更新时使用新文件名，保持 OG MIME 一致。不把默认图或专用分享图插入正文。正文图片需填写 alt；程序只检查非空，内容准确性和分享图安全边距仍需目检。标为 draft 或 private 的文章不得放入 `_posts`。

发布前检查入口为 `./check`。允许同步的工作区优先用 `mini-site check` 在 mini 执行，核对 source 摘要；以下为站点脚本本身的命令：

```bash
./check
```

`./check` 会在临时目录执行生产环境构建，并核对首页、文章、作品、归档、工具、关于、404、RSS、sitemap 和 robots 产物；同时检查双语界面、中文内容语义、canonical、Open Graph 以及首页内容顺序。

涉及模板、样式或脚本时，在本地预览中按固定矩阵做一次视觉与键盘复核：

| 视口 | 页面 | 检查点 |
|---|---|---|
| 桌面 1440px | `/`、任一 `/posts/.../`、`/work/`、`/archive/` | 内容顺序、字号/行宽、图片、导航、订阅与页脚 |
| 移动 375px | 同上 | 无横向溢出、文字不截断、导航可达、卡片和表单正常 |
| 键盘 + 浅/深色 | 同上，另加 `/tools/` 和 `/about/` | Tab 顺序连续，每个可操作元素都有清晰焦点环，次要文字可读 |

中文文章可以单独发布。没有译文时，英文界面的文章列表和搜索保留中文标题、原文链接及「中文」提示，不生成英文 hreflang。

确认可公开的英文版放在 `_pages/en/posts/<slug>.md`，设置 `layout: post`、`lang: en`、与原文一致的 `slug` 和 `permalink: /en/posts/YYYY/MM/DD/<slug>/`（中文原文路径前加 `/en`）。填写 `title` 和 `subtitle` 或 `description`；`date` 和可选的 `last_modified_at` 须为带时区、不加引号的完整时间戳（如 `2026-07-24 01:38:38 +0800`），路径日期按 `America/New_York` 计算（本例为 `2026/07/23`）。

各版本可用 `image` 或 `image.path` 指定专属分享图。英文专图用 `/assets/images/posts/<slug>/og-en.jpg`（也支持 `.jpeg`、`.png`），与 `og.*` 一样要求 1200×630、≤250 KB，不能用作正文图。省略时，`_config.yml` 为英文文章指定 `/assets/images/en/og.jpg`，中文文章使用站点默认图。草稿和私稿只放在 `_drafts/`，标记 `draft: true`，不要放入任一公开目录。英文草稿可使用 `lang: en`；默认预览路径为 `/drafts/<文件名>/`，不要与正式路径冲突。`./check --draft` 先检查无草稿的生产版本，再独立检查草稿预览。

## 专题和月度 SEO/GEO 检查

归档页保留按主系列筛选的旧链接。专题是阅读路径，不是筛选结果。`_pages/investing.html` 和 `_pages/poker.html` 用 `topic_series` 自动纳入同系列公开文章，用 `picks` 指定有顺序的导读或跨系列文章 slug，`tool_id` 关联工具。无须修改文章正文。新增独立专题需至少 3 篇有实际关联的文章和独立阅读路径；同步维护 `./check` 的专题映射。上线前基线：14 篇文章、22 个 sitemap URL；本次构建 24 个 URL。投资 13 篇，德州 1 篇主系列 + 3 篇跨读，不把跨读重复计入全站数量。

### 两个会话来源视图

按 GA4 属性时区取上一个完整自然月。用以下命令生成 [GA4 runReport](https://developers.google.com/analytics/devguides/reporting/data/v1/rest/v1beta/properties/runReport) 请求体（示例月份）；命令不联网、不需要凭证，也不会创建 GA4 探索。实际查询需由有权限的账号执行，属性 ID 不是 G- 开头的衡量 ID。也可在 GA4 自由形式探索中配置下表两张标签页。

```sh
node tests/discovery-report.cjs 2026-11 search
node tests/discovery-report.cjs 2026-11 ai
```

两表都按「会话来源 → 会话媒介 → 着陆页（不含查询串）」分行，显示会话数、互动会话数、互动率，按会话数降序。使用[会话级字段](https://developers.google.com/analytics/devguides/reporting/data/v1/api-schema)，不使用首次用户来源。核对有无阈值、截断或自测流量；汇总互动率用互动会话总数除以会话总数。

| 视图 | 过滤 | 解读 |
|---|---|---|
| 自然搜索 | 会话默认渠道组 = Organic Search，排除 AI 来源清单 | 按着陆页区分文章、专题、工具。无法从常规搜索来源拆出搜索结果中的 AI 展示。 |
| 可识别 AI 引荐 | 会话媒介 = referral，来源精确匹配脚本中的 AI_SOURCES（不区分大小写） | 不含 Direct、来源丢失或未列域名。仅代表可识别访问，不代表引用次数。 |

### 每月记录一次（另存于私有工作区）

1. 记录月份、时区、对比月、发布日和数据缺口。首次完整月建立基线，未取数记「未测」，分母为零记「—」。不把个人验收、内部测试与外部用户混算；无法剔除时明确标注。
2. Google Search Console：sitemap 发现量、已索引与排除原因、自然搜索展示/点击/CTR；Bing：抓取错误、搜索点击及 AI 引用分开记录。提交、收录、点击是不同口径。
3. GA4：分别记录两张表的会话数、互动会话数、前三着陆页。另用同一会话内按顺序的「专题 page_view → 对应工具 tool_view → tool_start → tool_complete」看各步到达会话数，直接从文章进工具的路径单列。不用事件次数代替人数。
4. 发布后验证 `cta_click` 的 `topic_hub`、`article_series`、`topic_article`、`topic_tool` 在 GTM/GA4 的实际接收与参数映射。未核验前按页面路径复查，不假设点击已入库。每月只选一个异常做后续检查，不把小样本波动归因于改版。

## 工具基础设施 / BLOG-012

三个工具都在浏览器本地保留编辑状态。写入失败时，按提示另存 Markdown 或复制修改的范围。公众号排版器沿用站点的全部主题和自定义设置，正EV 主题用 `==短语==` 标记重点。表格可用 `:---`、`:---:`、`---:` 设定列对齐。本地图片不会上传；导出前检查补图提示，在公众号编辑器内补图并验收。

三个工具通过 front matter 声明 `title`、`description`、`tool_id` 和 `image`，共享 `_includes/tool-head.html` 和 `_includes/tool-scripts.html`。每页在原 URL 提供静态使用说明（`section#guide`），使用独立的 1200×630 分享图 `/assets/images/tools/<tool_id>.png`。`./check` 检查说明入口、OG / Twitter / WebApplication 图片一致性、唯一元数据、GTM、事件脚本、静态资源与 sitemap。

工具事件和 `cta_click` 复用 GTM 加载的 Google 标签，通过标准 `gtag` 命令队列和 `send_to` 指向现有 GA4；不新增第二份 gtag.js，也不再同时发送同名 GTM 自定义事件。普通预览不发送这些事件。原清单的 `tool_copy` 已被下表统一口径替代，`tool_start` 参数改用 `tool_id`。

开发预览打开 `/archive/?cta_debug=1`，同一标签页点击「投资决策 → 投资决策检查清单 → 浏览投资决策专题」。底栏按顺序显示次数、`cta_type`、`placement`、`content_slug`（来源），点击「关闭」清除记录。此面板仅验证页面点击和参数，正式收数需部署后在 GA4 复验。

实现依据：[Google 标签事件 API](https://developers.google.com/tag-platform/gtagjs/reference)、[事件路由与 send_to](https://developers.google.com/tag-platform/gtagjs/routing)。

| 事件 | 口径 |
|---|---|
| `tool_view` | 工具埋点脚本载入，每次页面加载一次；不等同于已使用工具 |
| `tool_start` | 第一次被记录的操作，每次页面加载一次 |
| `tool_action` | 每种核心动作每次页面加载一次，避免逐字输入或逐格编辑产生大量事件 |
| `tool_complete` | 每次确认保存／复制成功，或已发起 HTML / Markdown 下载；不代表内容质量、文件最终落盘或公众号发布成功 |

| `tool_id` | `action` | 可记为完成的动作 |
|---|---|---|
| `investment-checklist` | `edit`, `save`, `copy_text`, `copy_markdown`, `download_markdown`, `print`, `load_sample` | `save`, `copy_text`, `copy_markdown`, `download_markdown` |
| `wechat-formatter` | `edit`, `insert`, `theme`, `copy_rich`, `copy_text`, `download_html`, `import_md`, `format_pangu` | `copy_rich`, `copy_text`, `download_html` |
| `preflop-range` | `select_position`, `edit_range`, `clear_range`, `restore_range`, `copy_range`, `import_range`, `toggle_diff` | `copy_range` |

自动恢复草稿、示例初始化、悬停和焦点移动不算操作。打印只记录发起动作；复制失败／手动选中文本不算完成。用户直接复制或保存时，会先补齐 start/action，因此不能用事件总数直接计算人数转化率；应按用户或会话并按 `tool_id` 分组观察。

自定义参数仅允许固定的 `tool_id` 和 `action`；工具事件的页面地址移除查询参数和片段，referrer 设为空。不发送输入正文、投资标的、表单字段、牌局范围或 localStorage 内容。现有 Google 标签的自动页面访问／增强型衡量和同意设置仍由 GTM/GA4 管理，不能由上述工具参数白名单推断它们也已通过隐私审计。

### 验证与上线验收

- `node --test tests/tool-analytics.test.cjs`：检查事件顺序、去重、动作白名单、预览禁发、延迟加载队列与失败隔离；不发出网络请求。
- `./check`：生产构建及工具产物检查。
- 可选浏览器回归：在测试环境提供 Playwright 和 Chrome 后，执行 `node tests/tool-browser.cjs <生产构建目录> [Chrome可执行文件] [--offline]`。加 `--offline` 时仅检查隔离构建产物中的实际操作、工具与专题 CTA 命令队列，不访问外部网络。省略此参数还会下载公开 GTM/Google 标签脚本验证四类事件的请求生成；所有 collect 请求均本地拦截，绝不写入生产统计。Playwright 不属于站点运行依赖。
- 发布前实际操作三个工具，覆盖输入/位置选择、复制成功和失败、本地保存及下载；确认工具原有结果不变。
- **PR 合并部署后才能完成生产验收**：在生产页面触发真实操作，用 Tag Assistant／网络面板确认 GA4 collect 请求的 `tid=G-MQH963M94G`、`en` 和 `ep.tool_id`；随后由有权限的 GA4 账号在 Realtime/DebugView 确认接收。队列中存在事件或本地模拟请求均不能代替 GA4 接收确认。
- 若需要在 GA4 报表中按工具和动作筛选，注册事件级自定义维度 `tool_id`、`action`；不需要搭建新仪表盘。
- 回滚：通过回滚本 PR 的新 PR 恢复模板和事件接入；既有工具 URL、输入数据与存储键未迁移。
