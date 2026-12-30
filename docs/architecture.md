# 网站架构

网站由 Next.js App Router、TypeScript 和 next-intl 构建。文章来自 Markdown，项目、合作方式和个人资料来自仓库里的双语数据。公开页面在构建时生成 HTML。阅读正文、查找资料和联系作者都不依赖 3D 场景。

## 访客路径

| 读者的问题 | 入口 | 下一步 |
| --- | --- | --- |
| 苏鹏在做什么 | 首页、`/about` | 从个人经历找到作品和文章 |
| 有哪些实际项目 | `/projects` | 产品走 `/projects/[slug]`，案例走 `/work/[slug]` |
| 具体是怎么做的 | `/blog`、`/blog/topic/[slug]` | 阅读文章、查看原始资料、前往 `/podcast` |
| 能否一起做事 | `/collaborate` | 讨论新业务、查看 `/consulting` 费用或通过 `/services` 邀请分享 |
| 想先体验一下 | `/studio` | 试用分工练习、浏览像素小镇或进入 `#courtyard` |

表中的路径省略了 `/zh` 和 `/en`。默认语言是英文。缺少译文的文章只公开已有语言，语言切换不能生成一篇不存在的译文。旧的 `/work` 列表会跳转到 `/projects`，案例详情地址保持有效。

## 数据从哪里来

| 修改目标 | 维护入口 |
| --- | --- |
| 路由与语言选择 | `src/app/[locale]/`、`src/i18n/`、`src/proxy.ts`、`next.config.ts` |
| 身份、社交账号、公开栏目 | `src/lib/site-config.ts`。主导航保留核心路径，完整栏目同时用于页脚与内容目录 |
| 咨询和共同创业 | `src/lib/consulting-copy.ts` 管理服务与费用，`collaboration-copy.ts` 管理合作介绍，`contact.ts` 生成邮件草稿 |
| 作品 | `src/lib/portfolio/directory.ts` 汇总产品与案例。`portfolio/{zh,en}.ts` 记录案例事实，`directory-types.ts` 声明产品编号 |
| 写作 | `src/lib/blog.ts` 读取 `content/blog/{zh,en}/`，`series.ts` 提供专题，`journal.ts` 组织阅读入口 |
| 个人经历与讲座 | `src/lib/about.ts`、`experience-archive.ts`、`talk-records.ts`。区分出席、主持、组织与主讲 |
| 视图 | `src/components/studio/` 管理首页，`spatial/` 管理内页及共享导航，`cloud-studio/` 管理造物所 |

内容规范见 [内容维护](content-strategy.md)。字体和样式分别由 [字体流程](site-fonts.md)、`src/styles/` 和各模块的样式文件维护。

## 搜索与 AI 读取

1. `src/lib/public-urls.ts` 负责语言前缀、规范网址、替代语言和正文路径判断。域名来自 `site-config.ts`，预览构建保留正式域名。
2. `src/lib/public-index.ts` 从各语言实际存在的内容生成目录。`sitemap.xml`、`catalog.json` 与 `llms.txt` 共享该目录。新增页面应更新内容来源和静态参数，再检查栏目入口及内链。
3. `seo.ts` 为页面生成搜索摘要、分享卡和结构化数据。人物使用稳定的 `/#person` 标识，文章、案例和产品分别使用其规范网址加 `#article`、`#case-study`、`#project`。这些标识用于连接数据，跳转链接仍使用页面地址。
4. `catalog.json` 的每个语言分组提供个人资料、咨询方式、栏目和专题。既有 `projects` 字段继续返回案例，产品另列在 `products`，文章位于 `articles`。三类详情都提供 `url` 和 `markdown`。引用使用 HTML，读取全文可以使用对应的 `source.md`。HTTP Link 和正文头部都标明原页。
5. `content-source.ts` 生成 Markdown。保留文章署名、共同创作者、职责和原文链接。活动年份和产品状态不能用作文章发布日期。RSS 输出文章摘要，站点地图只在有修订依据时填写更新时间。
6. `robots.ts` 管理公开抓取规则。`/privacy` 兼容地址用于隐私说明，不进入内容目录。站点地图收录工作室主页面，昼夜、漫游和视角状态共享同一规范地址。

## 互动和性能

首页的 `Summit`、`StudioExperience` 与 `StudioPurpose` 负责山景和滚动故事。工作室的默认书桌提供内容入口，`?view=3d` 进入立体书桌，`#courtyard` 按需加载三维小院。普通文章和项目详情无需初始化 WebGL。

小院入口是 `cloud-studio/scene/createStudio.ts`。`Lakeside.ts` 负责建筑、山林、水面及共享几何体的倒影，`LakeLight.ts` 负责光照着色。`VisitController.ts` 管理翻书、倒茶和模型拆解。修改场景后运行 `tests/lakeside.test.mjs`，再按 [发布检查](verification.md) 验证实际互动。几何体预算只约束场景复杂度，不能预测每台设备的帧率。
