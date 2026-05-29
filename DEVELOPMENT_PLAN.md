# Asian Fantasy AI Reader — 阶段开发计划书

> 本文档是逐阶段可执行的工程计划。每个阶段独立可验收，不提前实现复杂功能。
> 核心定位收敛为：**中国玄幻/网文发现平台 + 私人 AI Reader MVP**。
> 任务项标记 `M` = MVP 必做，`S` = 第二阶段可做，`N` = 本阶段不做。

---

## 目录

- [总体策略](#总体策略)
- [Phase 0：基础架构](#phase-0基础架构)
- [Phase 1：最小书籍发现平台](#phase-1最小书籍发现平台)
- [Phase 2：AI Reader 技术验证版](#phase-2ai-reader-技术验证版)
- [Phase 3：AI Reader MVP 完整闭环](#phase-3ai-reader-mvp-完整闭环)
- [Phase 4：积分系统与成本控制](#phase-4积分系统与成本控制)
- [Phase 5：支付与商业化](#phase-5支付与商业化)
- [Phase 6：SEO、合规、上线准备](#phase-6seo合规上线准备)
- [Phase 7：二创社区（后续版本）](#phase-7二创社区后续版本)
- [关键指标总览](#关键指标总览)
- [里程碑时间线](#里程碑时间线)
- [Schema 演进策略](#schema-演进策略)

---

## 总体策略

### MVP 核心闭环（Phase 0-4）

```
用户发现书籍 → 浏览详情/AI解读 → 上传TXT → 解析章节 → 批量选择章节翻译 → 双语阅读
```

**5 个环节，缺一不可。** 这是上线前必须跑通的最小闭环。

### MVP 明确不做

- 二创社区（短剧/配音/漫画/角色图/社区 Feed）
- 评论/评分/收藏/排行榜
- 支付接入 Stripe（仅做内部积分 + 后台手动充值）
- PDF 解析
- Kindle/EPUB 导出
- 日语/韩语多语言
- 移动 App
- 复杂推荐算法
- 整本书一键翻译
- AI 问答
- 多 provider 切换

### 核心设计原则

1. **每个 Phase 可独立验收**，不依赖后续 Phase 的未完成功能
2. **AI Reader 前置**，Phase 2 就验证技术可行性
3. **积分与支付拆分**，先内部积分再接 Stripe
4. **成本控制与缓存内建**，Phase 4 统一收敛多 provider、缓存、成本监控
5. **上传内容默认 private**，翻译结果不公开
6. **Schema 增量演进**，每个 Phase 通过 migration 扩展表结构，不提前创建后续 Phase 才需要的字段

---

## Phase 0：基础架构

**周期：3-5 天**

### 1. 阶段目标

搭建工程骨架，确保项目可运行、可开发、可部署。产出空壳应用：首页静态占位、Auth 可注册登录、中英双语可切换、**本 Phase 所需核心表**创建就绪、AI Gateway 接口抽象层就位。后续 Phase 通过增量 migration 扩展 schema。

### 2. 具体任务清单

| # | 任务 | 类型 |
|---|------|------|
| 0.1 | `npx create-next-app@latest` 初始化项目，使用 App Router + TypeScript | M |
| 0.2 | 安装并配置 Tailwind CSS、shadcn/ui | M |
| 0.3 | 创建 Supabase 项目，获取 ANON_KEY / SERVICE_ROLE_KEY / DATABASE_URL | M |
| 0.4 | 安装 `@supabase/ssr`，配置 server client / browser client / middleware | M |
| 0.5 | 配置 Supabase Auth：email/password 注册登录 | M |
| 0.6 | 安装 `next-intl`，配置 i18n 中间件、语言切换器 | M |
| 0.7 | 创建 `messages/en.json` 和 `messages/zh.json` 文件 | M |
| 0.8 | 创建 migration 版本管理目录（`/supabase/migrations`），编写第一版 migration：仅创建 `users` 表 | M |
| 0.9 | 执行 migration，验证表结构 | M |
| 0.10 | 创建 AI Gateway 接口抽象层：统一请求格式 + provider 抽象（先不接任何 provider） | M |
| 0.11 | 创建基础 Layout：Header（Logo、导航、语言切换、登录状态）、Footer | M |
| 0.12 | 创建首页静态占位：Hero 区域标题 + CTA 按钮（按钮指向 `/books`） | M |
| 0.13 | 创建 404 / 500 错误页面 | M |
| 0.14 | 配置 ESLint、Prettier、tsconfig 严格模式 | M |
| 0.15 | 创建项目目录结构约定 | M |
| 0.16 | 配置 Vercel 部署，关联 GitHub 仓库 | M |
| 0.17 | 编写 `.env.example` 和 README.md | M |

### 3. 涉及页面

| 页面 | 路由 | 说明 |
|------|------|------|
| 首页 | `/` | Hero + CTA 占位 |
| 登录 | `/login` | Supabase Auth 登录表单 |
| 注册 | `/signup` | Supabase Auth 注册表单 |
| 404 | 任意不存在路由 | 友好错误页 |
| 500 | `/error` | 服务端错误页 |

### 4. 涉及数据库表

> **Schema 增量策略**：仅在当前 Phase 创建确定需要的表。后续 Phase 通过新 migration 文件增量添加表和字段。详见文末 [Schema 演进策略](#schema-演进策略)。

| 表 | Phase | 说明 |
|----|-------|------|
| `users` | Phase 0（本次创建） | 基础用户表：id、email、display_name、avatar_url、role、locale、created_at、updated_at |

> Phase 0 只创建 `users` 表。其他表在后续 Phase 按需增量创建。

### 5. 涉及 API

| 路由 | 方法 | 说明 |
|------|------|------|
| `/api/auth/callback` | GET | Supabase auth callback |
| `/api/health` | GET | 健康检查 |

### 6. 涉及组件

| 组件 | 路径 | 说明 | 类型 |
|------|------|------|------|
| `Header` | `components/layout/Header.tsx` | 全局导航、Auth 状态、语言切换 | M |
| `Footer` | `components/layout/Footer.tsx` | 全局页脚、链接 | M |
| `LanguageSwitcher` | `components/ui/LanguageSwitcher.tsx` | 中/英切换 | M |
| `AuthForm` | `components/auth/AuthForm.tsx` | 登录/注册复用表单 | M |
| `I18nProvider` | `components/providers/I18nProvider.tsx` | next-intl provider | M |
| `SupabaseProvider` | `components/providers/SupabaseProvider.tsx` | Supabase client context | M |
| `ErrorBoundary` | `components/providers/ErrorBoundary.tsx` | 全局错误边界 | M |
| `AIGatewayClient` | `lib/ai-gateway/client.ts` | AI Gateway 抽象层（接口 + 类型定义） | M |

### 7. 交付物

- 可从 GitHub clone 后在本地 `npm run dev` 运行的项目
- 用户可注册、登录、登出
- 页面底部可切换中/英文
- 首页显示 Hero 区域占位
- `users` 表已创建，migration 版本管理就绪
- AI Gateway 接口定义就绪（不接任何 provider）
- Vercel 预览 URL 可访问

### 8. 验收标准

- [ ] `npm run dev` 正常启动，无报错
- [ ] 注册 → 登录 → 登出 流程正常
- [ ] 中/英切换后页面文案正确
- [ ] `supabase migration list` 显示 Phase 0 migration 已应用
- [ ] Vercel 部署成功，可公网访问
- [ ] TypeScript 编译零错误
- [ ] ESLint 零 error
- [ ] 404 页面友好展示
- [ ] ai-gateway 模块类型定义完整

### 9. 不做什么

- **不**写任何业务页面（书籍、阅读器）
- **不**创建 users 以外的表（books、reader_* 等放到后续 Phase）
- **不**接入任何 AI 模型 provider
- **不**实现支付
- **不**做 SEO 优化
- **不**做复杂动画
- **不**写测试（本阶段测试不是阻塞项）

### 10. 风险点

| 风险 | 应对 |
|------|------|
| Supabase Auth 配置出错导致登录失败 | 严格按 Supabase 官方文档配置 redirect URL |
| next-intl 路由配置冲突 | 使用官方 App Router 指南的 middleware 方案 |
| 后续 migration 与已有数据冲突 | 每个 migration 用 `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`；不删除列，只用 `DROP COLUMN IF EXISTS` 在确认无依赖后执行 |
| shadcn/ui 与 Tailwind v4 兼容问题 | 锁定 shadcn/ui 最新稳定版 |

---

## Phase 1：最小书籍发现平台

**周期：2-3 周**

### 1. 阶段目标

构建最小可用书籍发现体验：首页展示热门书籍，列表页支持搜索和基础筛选，详情页展示完整书籍信息。管理员可录入和管理书籍。**不包含评论、收藏、排行榜。** 所有内容由人工录入 30 本种子书籍，不涉及 AI。

### 2. 具体任务清单

| # | 任务 | 类型 |
|---|------|------|
| 1.1 | **Migration**：创建 `books` 表（id、slug、title_zh、title_en、author_name、source_platform、source_url、cover_url、status、word_count、chapter_count、language、original_country、synopsis_en、synopsis_zh、genres、tags、rating_avg、rating_count、view_count、created_at、updated_at） | M |
| 1.2 | 实现首页 Hero 区域（标题、副标题、CTA 按钮、背景设计） | M |
| 1.3 | 实现首页 Trending Books 区域（6-12 本卡片，按 view_count 排序） | M |
| 1.4 | 实现首页 Why Asian Fantasy 介绍区域（静态内容，中英双语） | M |
| 1.5 | 实现首页 AI Reading Features 展示区域（静态卡片：Glossary / Bilingual Reading / AI Translation） | M |
| 1.6 | 实现 BookCard 组件（封面、英文标题、类型标签、AI 标签占位） | M |
| 1.7 | 实现书籍列表页 `/books`：搜索（title_en / title_zh）、类型筛选、状态筛选、排序 | M |
| 1.8 | 实现 BookGrid 组件 + 分页 | M |
| 1.9 | 实现书籍详情页 `/books/[slug]`：基础信息、AI 字段预留展示区域 | M |
| 1.10 | 实现详情页 AI Glossary Preview 占位区域（显示 "Coming Soon"） | M |
| 1.11 | 实现详情页 Character Preview 占位区域 | M |
| 1.12 | 实现详情页 Reader CTA 区域（"Already own the Chinese ebook? Upload and read with AI"） | M |
| 1.13 | 实现详情页官方购买/阅读链接展示 | M |
| 1.14 | 实现详情页 Similar Books 区域（同类型书籍简单推荐） | M |
| 1.15 | 实现后台 Admin Layout（侧边导航 + 内容区） | M |
| 1.16 | 实现后台书籍管理列表页 `/admin/books` | M |
| 1.17 | 实现后台新增/编辑书籍页 `/admin/books/new`、`/admin/books/[id]/edit` | M |
| 1.18 | 实现后台书籍删除（软删除或用 status 标记） | M |
| 1.19 | 编写 RLS 策略：public 可读 books 表，仅 admin 可写 | M |
| 1.20 | 创建种子数据脚本：至少 30 本书籍（含中英文标题、作者、类型、状态、简介、标签） | M |
| 1.21 | 实现用户中心基础页 `/profile`：显示基本信息 | M |

### 3. 涉及页面

| 页面 | 路由 | 类型 |
|------|------|------|
| 首页 | `/` | M |
| 书籍列表 | `/books` | M |
| 书籍详情 | `/books/[slug]` | M |
| 用户中心 | `/profile` | M |
| 后台 - 书籍管理 | `/admin/books` | M |
| 后台 - 新增书籍 | `/admin/books/new` | M |
| 后台 - 编辑书籍 | `/admin/books/[id]/edit` | M |

### 4. 涉及数据库表

| 表 | Phase | 操作 |
|----|-------|------|
| `books` | Phase 1（本次创建） | 查询（搜索/筛选/排序/分页）、admin CRUD |
| `users` | Phase 0（已存在） | 读取 display_name、avatar_url、role |

### 5. 涉及 API

| 路由 | 方法 | 说明 | 类型 |
|------|------|------|------|
| `/api/books` | GET | 书籍列表（搜索 q、类型 genre、状态 status、排序 sort、分页） | M |
| `/api/books/[slug]` | GET | 书籍详情 | M |
| `/api/admin/books` | POST | 新增书籍（admin） | M |
| `/api/admin/books/[id]` | PATCH | 编辑书籍（admin） | M |
| `/api/admin/books/[id]` | DELETE | 删除书籍（admin） | M |
| `/api/profile` | GET | 当前用户基本信息 | M |

### 6. 涉及组件

| 组件 | 路径 | 说明 | 类型 |
|------|------|------|------|
| `BookCard` | `components/books/BookCard.tsx` | 书籍卡片（封面、标题、标签） | M |
| `BookGrid` | `components/books/BookGrid.tsx` | 书籍卡片网格布局 | M |
| `BookSearchBar` | `components/books/BookSearchBar.tsx` | 搜索输入框 | M |
| `BookFilterPanel` | `components/books/BookFilterPanel.tsx` | 筛选面板（类型、状态） | M |
| `BookDetailHeader` | `components/books/BookDetailHeader.tsx` | 详情页头部（封面、标题、作者、状态） | M |
| `BookMetadata` | `components/books/BookMetadata.tsx` | 元信息展示（字数、章节、来源平台、官方链接） | M |
| `BookSynopsis` | `components/books/BookSynopsis.tsx` | 英文简介展示 | M |
| `SimilarBooks` | `components/books/SimilarBooks.tsx` | 同类型书籍推荐 | M |
| `ReaderCTA` | `components/books/ReaderCTA.tsx` | "上传阅读"引导区域 | M |
| `PlaceholderCard` | `components/ui/PlaceholderCard.tsx` | AI 内容占位卡片（Coming Soon） | M |
| `AdminBookForm` | `components/admin/AdminBookForm.tsx` | 书籍新增/编辑表单 | M |
| `AdminBookTable` | `components/admin/AdminBookTable.tsx` | 后台书籍表格 | M |
| `AdminSidebar` | `components/admin/AdminSidebar.tsx` | 后台侧边导航 | M |
| `EmptyState` | `components/ui/EmptyState.tsx` | 空状态占位 | M |
| `LoadingSkeleton` | `components/ui/LoadingSkeleton.tsx` | 加载骨架屏 | M |
| `Pagination` | `components/ui/Pagination.tsx` | 分页组件 | M |

### 7. 交付物

- 首页含 Hero、Trending Books、Why Asian Fantasy、AI Reading Features 四个区域
- 书籍列表页支持搜索、类型筛选、状态筛选、排序
- 书籍详情页展示完整信息 + AI 卡片占位 + Reader CTA
- 后台可新增/编辑/删除书籍
- 数据库中至少 30 本种子书籍
- 中英文切换时，所有页面文案正确

### 8. 验收标准

- [ ] 首页加载 < 3s（Lighthouse Performance > 80）
- [ ] 书籍列表搜索 + 筛选 + 排序联动正确
- [ ] 书籍详情页 slug 访问正常，基本信息完整
- [ ] 后台只有 admin 角色可访问（RLS + middleware 双重校验）
- [ ] 后台新建书籍后，前台列表页可立即看到
- [ ] 响应式：首页、列表、详情在手机端布局正常
- [ ] 中英文切换后，所有页面文案正确，无 key 原文泄漏
- [ ] 书籍详情页 SEO meta title/description 正确

### 9. 不做什么

- **不**实现评论/评分
- **不**实现收藏/点赞
- **不**实现排行榜页
- **不**实现类型页 `/genres/[genre]`
- **不**接入任何 AI 服务（AI 卡片全部用占位）
- **不**实现文件上传
- **不**实现支付
- **不**做 SSG/ISR 优化（本阶段 SSR 即可）
- **不**做复杂推荐（同类型简单查询即可）

### 10. 风险点

| 风险 | 应对 |
|------|------|
| 种子内容准备耗时 | 提前至少 1 周收集 30 本书的完整元数据 |
| 30 本书首页显得空 | Trending Books 一次展示 6-12 本，30 本足够首页和列表 |
| 没有评论/收藏导致详情页信息量不足 | 加强 AI 占位区域的引导性文案，预告后续功能 |
| 多语言 i18n key 遗漏 | CI 中加 lint 检查缺失 key |

---

## Phase 2：AI Reader 技术验证版

**周期：2-3 周**

> **这是整个项目风险最高的 Phase。** 核心目标不是做全功能 Reader，而是用最小代价验证：用户上传 TXT → 解析章节 → AI 翻译 → 双语展示 这条链路在技术上可行，且成本和体验可控。
>
> **Provider 策略：本阶段只接一个 OpenAI-compatible provider。** 不做多 provider 切换，不做 fallback。多 provider 能力统一放到 Phase 4。

### 1. 阶段目标

实现 TXT 文件上传、章节解析、**选择 1-3 章翻译**、双语阅读页的最小可用版本。验证翻译质量、术语一致性、token 成本、响应时间。**不做 EPUB、不做批量翻译、不做高级阅读器功能、不做多 provider。**

### 2. 具体任务清单

| # | 任务 | 类型 |
|---|------|------|
| 2.1 | **Migration**：创建 `reader_projects`、`reader_chapters`、`project_glossary_terms`、`ai_jobs` 表（仅包含 Phase 2 必需字段） | M |
| 2.2 | 实现文件上传组件：拖拽上传 + 点击上传，仅支持 TXT | M |
| 2.3 | 文件校验：格式（.txt）、大小上限（5MB）、字符数上限（50 万字符） | M |
| 2.4 | 实现 TXT 解析器：按正则识别章节标题（"第X章"、数字序号等），拆分为 chapters | M |
| 2.5 | 实现文件存储到 Supabase Storage（private bucket，不公开访问） | M |
| 2.6 | 创建 `reader_projects` 记录，状态流转：uploaded → parsing → parsed | M |
| 2.7 | 创建 `reader_chapters` 记录，按拆分结果逐条写入 | M |
| 2.8 | 实现字符数/token 估算函数（中文约 1 字符 ≈ 1.5-2 tokens，英文约 1 字符 ≈ 0.3 tokens） | M |
| 2.9 | 实现 AI Gateway 对接 **唯一一个** OpenAI-compatible provider（推荐 DeepSeek，性价比最高）。只写一个 provider adapter | M |
| 2.10 | 实现 Prompt 模板管理：章节翻译 prompt、术语提取 prompt（独立文件管理，不硬编码） | M |
| 2.11 | 实现 "扫描前 3-5 章提取初始术语表" 功能 | M |
| 2.12 | 实现单章翻译流水线：术语注入 → 组装 prompt → API 调用 → 存储结果 | M |
| 2.13 | 翻译时注入术语表到 system prompt（简单版本：项目提取术语） | M |
| 2.14 | 实现翻译状态追踪：pending → translating → translated → failed | M |
| 2.15 | 实现 `ai_jobs` 记录：每次翻译创建一条 job，记录 prompt_tokens / completion_tokens / model / provider | M |
| 2.16 | 实现失败重试：翻译失败自动重试 2 次（指数退避 2s → 4s），仅对同一 provider 重试 | M |
| 2.17 | 实现超时处理：单章翻译 60s 超时，超时标记 failed | M |
| 2.18 | 实现 "我的阅读器" 列表页 `/reader`：展示已创建的项目 | M |
| 2.19 | 实现项目详情页 `/reader/[projectId]`：章节列表 + 翻译状态 | M |
| 2.20 | 实现双语阅读页 `/reader/[projectId]/read`：中英对照展示（简单版，上中下英） | M |
| 2.21 | 实现简单的章节目录侧边栏（左侧） | M |
| 2.22 | 实现 "选择章节翻译" 功能：用户可勾选 1-3 章进行翻译 | M |
| 2.23 | 实现简单的术语提示：阅读页点击术语显示 tooltip 解释 | M |
| 2.24 | 记录技术验证指标：解析成功率、翻译成功率、单章平均耗时、单章 token 成本 | M |

### 3. 涉及页面

| 页面 | 路由 | 类型 |
|------|------|------|
| 我的阅读器列表 | `/reader` | M |
| 项目详情 | `/reader/[projectId]` | M |
| 双语阅读页 | `/reader/[projectId]/read` | M |

### 4. 涉及数据库表

| 表 | Phase | 操作 |
|----|-------|------|
| `reader_projects` | Phase 2（本次创建） | 创建、查询、状态流转（uploaded → parsing → parsed） |
| `reader_chapters` | Phase 2（本次创建） | 批量创建、更新翻译状态和内容 |
| `project_glossary_terms` | Phase 2（本次创建） | AI 写入初始术语 |
| `ai_jobs` | Phase 2（本次创建） | 创建翻译任务、更新状态、记录 token 消耗 |

> 以上表本次只创建 Phase 2 必需字段。Phase 3 会通过 migration 扩展字段。

### 5. 涉及 API

| 路由 | 方法 | 说明 | 类型 |
|------|------|------|------|
| `/api/reader/upload` | POST | 上传 TXT 文件 | M |
| `/api/reader/projects` | GET | 我的项目列表 | M |
| `/api/reader/projects` | POST | 创建阅读项目 | M |
| `/api/reader/projects/[id]` | GET | 项目详情 + 章节列表 | M |
| `/api/reader/projects/[id]` | DELETE | 删除项目 | M |
| `/api/reader/projects/[id]/parse` | POST | 解析章节 | M |
| `/api/reader/projects/[id]/chapters` | GET | 章节列表 | M |
| `/api/reader/chapters/[id]` | GET | 单章内容（原文 + 译文） | M |
| `/api/ai/translate-chapter` | POST | AI 翻译单章（仅用单一 provider） | M |
| `/api/ai/extract-glossary` | POST | AI 提取初始术语表 | M |

### 6. 涉及组件

| 组件 | 路径 | 说明 | 类型 |
|------|------|------|------|
| `FileUploader` | `components/reader/FileUploader.tsx` | TXT 拖拽上传组件 | M |
| `ReaderProjectCard` | `components/reader/ReaderProjectCard.tsx` | 项目列表卡片 | M |
| `ReaderProjectList` | `components/reader/ReaderProjectList.tsx` | 项目列表 | M |
| `ChapterNav` | `components/reader/ChapterNav.tsx` | 左侧章节目录 | M |
| `BilingualView` | `components/reader/BilingualView.tsx` | 中英段落对照（上中下英） | M |
| `ReadingArea` | `components/reader/ReadingArea.tsx` | 正文阅读区容器 | M |
| `TranslationStatusBadge` | `components/reader/TranslationStatusBadge.tsx` | 翻译状态标签 | M |
| `ChapterSelector` | `components/reader/ChapterSelector.tsx` | 勾选章节翻译（最多 3 章） | M |
| `GlossaryTooltip` | `components/reader/GlossaryTooltip.tsx` | 术语点击 tooltip | M |
| `UploadProgressBar` | `components/reader/UploadProgressBar.tsx` | 上传进度条 | M |
| `ParseResultView` | `components/reader/ParseResultView.tsx` | 解析结果展示（章节数、总字符数） | M |
| `TranslateButton` | `components/reader/TranslateButton.tsx` | 开始翻译按钮 + 确认弹窗 | M |

### 7. 交付物

- 用户可上传 TXT 文件，系统自动解析章节
- 用户可勾选 1-3 章发起翻译
- 翻译完成后可在双语阅读页查看中英对照
- 点击术语可查看 tooltip 解释
- ai_jobs 记录每次翻译的完整数据（prompt_tokens、completion_tokens、model、耗时）
- 一份技术验证报告，包含：解析成功率、翻译成功率、单章平均耗时、单章平均 token 成本、术语一致性观察

### 8. 验收标准（含关键指标）

#### 功能验收

- [ ] TXT 上传 + 解析：50 万字符以内文件，30 秒内完成章节拆分
- [ ] 章节拆分准确率 > 90%（人工抽查 5 本不同格式的 TXT）
- [ ] 单章（3000-5000 字）翻译在 60 秒内完成
- [ ] 翻译成功率 > 90%（单一 provider，失败后重试 2 次计入成功率）
- [ ] 同一中文术语在同一文件中至少 80% 情况下翻译一致
- [ ] 双语阅读页中英对照清晰可读
- [ ] 移动端阅读页基本可用（不要求完美，但不错位）

#### 技术验证指标

| 指标 | 目标值 | 说明 |
|------|--------|------|
| TXT 解析成功率 | > 95% | 常见章节标题格式可识别 |
| 单章翻译成功率 | > 90% | 单一 provider，含重试 |
| 单章平均 token 成本 | 记录但不设上限 | Phase 2 先收集数据 |
| 单章平均耗时 | < 60s | 3000 字章节 |
| 术语一致率 | > 80% | 人工抽查 20 个核心术语 |

### 9. 不做什么

- **不**支持 EPUB 上传
- **不**支持 PDF 上传
- **不**做整本书或批量翻译（最多 3 章）
- **不**做多 provider 切换 / fallback（Phase 4 统一实现）
- **不**做高级阅读模式（English Only / Chinese Only / Paragraph Comparison）
- **不**做 AI 辅助面板（术语面板、人物笔记、AI 问答）
- **不**做章节摘要/前情回顾
- **不**做用户锁定术语
- **不**做进度追踪
- **不**做积分扣费（Phase 2 翻译免费，用于技术验证和数据收集）
- **不**做翻译缓存
- **不**做并发限制

### 10. 风险点

| 风险 | 应对 |
|------|------|
| TXT 章节标题格式多样导致拆分失败 | 先用 10 种常见 TXT 格式测试正则；提供手动输入章节标题模式的 fallback |
| AI 翻译质量差（中式英语/术语错误） | Prompt 中增加翻译规范约束；从手动整理的 50 个通用玄幻术语开始注入 |
| 单一 provider API 不稳定导致大面积失败 | Phase 2 的 90% 成功率目标已考虑此风险。翻译失败时清晰展示错误原因，允许用户手动重试 |
| Token 成本估算偏差过大 | 先跑 10 个样本章节收集实际成本数据，调整估算公式 |
| 大文件上传 + 解析阻塞用户体验 | > 5MB 文件拒绝上传；解析用 Server Action 异步处理 |
| 用户上传版权内容后期待免费整本翻译 | UI 明确提示 "技术验证期最多翻译 3 章" |

---

## Phase 3：AI Reader MVP 完整闭环

**周期：3-4 周**

> Phase 2 验证了链路可行、成本可控后，Phase 3 将 Reader 补全为完整可用的产品。核心变化：**EPUB 支持、批量章节翻译（5-10 章/批）、术语锁定、阅读模式切换、阅读进度、章节摘要。不包含整本书一键翻译、不包含 AI 问答、人物管理降级为 S。**

### 1. 阶段目标

基于 Phase 2 的技术验证结果，实现完整的 AI Reader 体验：支持 TXT + EPUB 上传、**批量章节翻译（每次最多 10 章，可分批继续）**、术语一致管理（用户可锁定术语）、多阅读模式、阅读进度追踪、章节摘要。

### 2. 具体任务清单

| # | 任务 | 类型 |
|---|------|------|
| 3.1 | **Migration**：扩展 `reader_projects` 表（增加 translating / ready 状态、total_chars、translated_chars、file_type 等字段）；扩展 `reader_chapters` 表（增加 chapter_recap、progress 字段）；创建 `project_characters` 表；创建 `book_glossary_terms` 表（平台全局术语） | M |
| 3.2 | 实现 EPUB 解析器（服务端解析，提取文本和章节结构） | M |
| 3.3 | 文件上传组件扩展：支持 EPUB，上限提升至 20MB | M |
| 3.4 | 实现批量章节翻译：用户可选择章节范围（默认 1-10 章，可自定义选择），逐章创建 ai_jobs | M |
| 3.5 | 完成一批后，用户可继续选择下一批章节翻译（10 章一组分批推进） | M |
| 3.6 | 限制单用户同时只能有 1 个活跃翻译任务 | M |
| 3.7 | 翻译时注入三级术语优先级：用户锁定 > 项目术语 > 平台全局 > AI 自行判断 | M |
| 3.8 | 实现项目术语管理页 `/reader/[projectId]/glossary`：查看、编辑、锁定/解锁术语 | M |
| 3.9 | 实现项目人物管理页 `/reader/[projectId]/characters`：查看、编辑人物信息 | S |
| 3.10 | 实现 AI 人物提取功能：翻译过程中识别新人物并写入 project_characters | S |
| 3.11 | 实现每章翻译后自动生成章节摘要（50-100 字英文），存入 chapter_recap 字段 | M |
| 3.12 | 实现 4 种阅读模式：English Only / Chinese Only / Bilingual Side-by-Side / Paragraph Comparison | M |
| 3.13 | 实现阅读模式切换组件（无刷新切换） | M |
| 3.14 | 实现 AI 辅助面板（右侧）：术语面板、章节摘要 | M |
| 3.14b | 实现 AI 辅助面板 - 人物面板 | S |
| 3.15 | 实现阅读进度追踪：记录用户读到第几章、章节内滚动位置 | M |
| 3.16 | 恢复阅读功能：下次打开自动跳转到上次阅读位置 | M |
| 3.17 | 实现项目删除（同时清理 storage 文件、关联 chapters/glossary/characters） | M |
| 3.18 | 实现平台全局术语表种子数据（至少 50 个通用玄幻术语，含中英文和解释） | M |
| 3.19 | 优化阅读器移动端体验（单栏布局，AI 面板改为底部弹出） | M |
| 3.20 | 实现首页/详情页到 Reader 的引导链路优化 | M |
| 3.21 | 添加翻译进度通知（章节翻译完成后的视觉反馈） | M |

### 3. 涉及页面

| 页面 | 路由 | 类型 |
|------|------|------|
| 我的阅读器列表 | `/reader` | M |
| 项目详情 | `/reader/[projectId]` | M |
| 双语阅读页 | `/reader/[projectId]/read` | M |
| 项目术语管理 | `/reader/[projectId]/glossary` | M |
| 项目人物管理 | `/reader/[projectId]/characters` | S |

### 4. 涉及数据库表

| 表 | Phase | 操作 |
|----|-------|------|
| `reader_projects` | Phase 2 创建 / Phase 3 扩展 | CRUD，状态流转（增加 translating / ready 状态） |
| `reader_chapters` | Phase 2 创建 / Phase 3 扩展 | 更新翻译内容、chapter_recap、progress |
| `project_glossary_terms` | Phase 2 创建 / Phase 3 扩展 | AI 写入、用户编辑、锁定/解锁 |
| `project_characters` | Phase 3（本次创建） | AI 写入、用户编辑 |
| `book_glossary_terms` | Phase 3（本次创建） | 读取（平台全局术语表） |
| `ai_jobs` | Phase 2（已存在） | 创建批量翻译任务、追踪状态 |
| `credit_transactions` | Phase 4（预留） | 本阶段暂不创建，预留字段引用 |

### 5. 涉及 API

| 路由 | 方法 | 说明 | 类型 |
|------|------|------|------|
| `/api/reader/upload` | POST | 上传文件（扩展支持 EPUB） | M |
| `/api/reader/projects` | GET | 我的项目列表 | M |
| `/api/reader/projects/[id]` | GET | 项目详情 + 章节列表 + 进度 | M |
| `/api/reader/projects/[id]` | DELETE | 删除项目（级联清理） | M |
| `/api/reader/projects/[id]/parse` | POST | 解析章节 | M |
| `/api/reader/projects/[id]/translate` | POST | 开始批量翻译（指定章节范围，默认最多 10 章） | M |
| `/api/reader/projects/[id]/chapters` | GET | 章节列表 | M |
| `/api/reader/chapters/[id]` | GET | 单章内容（原文 + 译文 + 摘要） | M |
| `/api/reader/chapters/[id]/progress` | PUT | 更新阅读进度 | M |
| `/api/reader/projects/[id]/glossary` | GET | 项目术语表 | M |
| `/api/reader/projects/[id]/glossary/[termId]` | PATCH | 编辑/锁定术语 | M |
| `/api/reader/projects/[id]/characters` | GET | 项目人物 | S |
| `/api/reader/projects/[id]/characters/[charId]` | PATCH | 编辑人物信息 | S |
| `/api/ai/translate-chapter` | POST | AI 翻译单章（含术语注入） | M |
| `/api/ai/extract-project-glossary` | POST | AI 提取项目术语 | M |
| `/api/ai/extract-characters` | POST | AI 提取人物 | S |
| `/api/ai/chapter-recap` | POST | AI 生成章节摘要 | M |

### 6. 涉及组件

| 组件 | 路径 | 说明 | 类型 |
|------|------|------|------|
| `FileUploader` | `components/reader/FileUploader.tsx` | 扩展支持 EPUB | M |
| `ReaderProjectCard` | `components/reader/ReaderProjectCard.tsx` | 项目列表卡片 | M |
| `ReaderProjectList` | `components/reader/ReaderProjectList.tsx` | 项目列表 | M |
| `ReaderLayout` | `components/reader/ReaderLayout.tsx` | 三栏阅读器布局（响应式降级） | M |
| `ChapterNav` | `components/reader/ChapterNav.tsx` | 左侧章节目录 + 进度标记 | M |
| `ReadingArea` | `components/reader/ReadingArea.tsx` | 中间正文阅读区容器 | M |
| `BilingualView` | `components/reader/BilingualView.tsx` | 双语对照视图 | M |
| `ChineseOnlyView` | `components/reader/ChineseOnlyView.tsx` | 中文视图 | M |
| `EnglishOnlyView` | `components/reader/EnglishOnlyView.tsx` | 英文视图 | M |
| `ParagraphComparisonView` | `components/reader/ParagraphComparisonView.tsx` | 段落对照视图 | M |
| `ReadingModeSwitch` | `components/reader/ReadingModeSwitch.tsx` | 4 模式切换按钮组 | M |
| `AIAssistantPanel` | `components/reader/AIAssistantPanel.tsx` | 右侧 AI 辅助面板容器 | M |
| `GlossaryPanel` | `components/reader/GlossaryPanel.tsx` | 术语面板 | M |
| `CharacterPanel` | `components/reader/CharacterPanel.tsx` | 人物面板 | S |
| `ChapterRecap` | `components/reader/ChapterRecap.tsx` | 章节摘要展示 | M |
| `GlossaryTable` | `components/reader/GlossaryTable.tsx` | 术语管理表格（含锁定按钮） | M |
| `CharacterTable` | `components/reader/CharacterTable.tsx` | 人物管理表格 | S |
| `TranslationProgress` | `components/reader/TranslationProgress.tsx` | 翻译进度条 + 当前章节指示 | M |
| `CreditEstimateModal` | `components/reader/CreditEstimateModal.tsx` | 翻译前成本估算弹窗 | M |
| `ReadingProgressIndicator` | `components/reader/ReadingProgressIndicator.tsx` | 阅读进度指示 | M |
| `ChapterBatchSelector` | `components/reader/ChapterBatchSelector.tsx` | 批量章节选择器（首批 1-10 章，后续可按范围选） | M |

### 7. 交付物

- 支持 TXT + EPUB 上传
- 批量章节翻译（每次最多 10 章，可分批继续）
- 术语管理：提取 → 查看 → 编辑 → 锁定（锁定后翻译保持术语一致）
- 4 种阅读模式自由切换
- AI 辅助面板：术语/章节摘要
- 人物管理（提取 → 查看 → 编辑）：S，不阻塞 MVP
- 阅读进度追踪 + 恢复阅读
- 平台全局术语表 50+ 术语种子数据
- 移动端可用

### 8. 验收标准（含关键指标）

#### 功能验收

- [ ] EPUB 文件上传后 1 分钟内完成解析
- [ ] 批量选择 10 章翻译完成后，所有选中章节可正常阅读
- [ ] 用户翻译完前 10 章后，可继续选择第 11-20 章翻译，流程正常
- [ ] 锁定术语后，后续翻译章节中该术语翻译一致
- [ ] 4 种阅读模式切换无白屏闪烁
- [ ] 阅读进度恢复：关闭页面后重新打开跳转到上次位置
- [ ] 移动端三栏降级为单栏，AI 面板底部弹出
- [ ] 项目删除后 storage 文件 + 所有关联数据级联清理

#### Reader 核心指标

| 指标 | 目标值 | 说明 |
|------|--------|------|
| TXT 解析成功率 | > 98% | Phase 2 反馈改进后 |
| EPUB 解析成功率 | > 90% | 常见 EPUB3 格式 |
| 单章翻译成功率 | > 95% | 含重试（单一 provider） |
| 单章平均 token 成本 | 持续追踪 | 建立 baseline |
| 单章平均耗时 | < 45s | 3000 字章节 |
| 术语一致率 | > 90% | 锁定术语后 |
| 上传到翻译转化率 | > 60% | 上传后至少翻译 1 章 |
| 章节阅读完成率 | > 40% | 已翻译章节至少被打开阅读 |

### 9. 不做什么

- **不**支持 PDF 上传
- **不**实现整本书一键翻译（用户必须分批选择，每批最多 10 章）
- **不**实现 Kindle/EPUB 导出
- **不**实现朗读/TTS
- **不**实现离线阅读
- **不**实现增量翻译（新章节追加翻译）
- **不**实现 "Ask AI about this chapter"（AI 问答放到 Phase 5 之后）
- **不**实现 AI 短剧/漫画/配音生成
- **不**接入积分扣费（如果 Phase 4 未完成，Reader 暂时免费）
- **不**做多 provider 切换

### 10. 风险点

| 风险 | 应对 |
|------|------|
| EPUB 格式多样性导致解析失败 | 建立 EPUB 兼容性测试集（至少 20 种来源）；解析失败时给出明确错误信息 |
| 分批翻译时用户需要多次点击 | 每批翻译完成后给出明确的 "继续翻译下一批" 引导；显示总进度（已译 X/总章节数） |
| 翻译过程长时用户离开 | 后台持续翻译；前端用轮询/supabase realtime 订阅更新进度；翻译完成通知 |
| 大文件翻译 token 成本高 | 翻译前展示精确成本估算（按选中章节的字符数）；鼓励用户分批翻译 |
| 分批翻译断点管理——如果第二批翻译时术语表已修改 | 第二批翻译自动使用最新术语表（含已锁定术语）；翻译前提示术语表变更 |
| 多阅读模式缓存失效 | 翻译结果只存一份；不同模式在前端渲染时动态切换，不重复存储 |
| 全局术语表 seed data 维护成本 | 初期手动维护 50 个，后续可 AI 辅助扩充 |

---

## Phase 4：积分系统与成本控制

**周期：1-2 周**

> 积分与支付拆分，Phase 4 只做内部积分系统 + 成本监控 + 缓存策略 + **多 provider 支持**。**不接入 Stripe。** 支持后台手动充值，方便 MVP 测试和早期用户运营。

### 1. 阶段目标

建立完整的积分系统（balance + transaction）、AI 成本监控 dashboard、翻译缓存机制、多 provider 管理与 fallback。为 Phase 5 接入 Stripe 打好基础。确保每个 AI 调用可追踪、可计量、可控制。**本阶段是多 provider、缓存、成本控制的统一收敛点。**

### 2. 具体任务清单

| # | 任务 | 类型 |
|---|------|------|
| 4.1 | **Migration**：创建 `credit_transactions`、`token_usage_logs`、`translation_cache` 表；扩展 `users` 表增加 credit_balance 字段 | M |
| 4.2 | 实现积分余额查询：`GET /api/credits/balance` | M |
| 4.3 | 实现积分流水查询：`GET /api/credits/transactions`（分页、按类型筛选） | M |
| 4.4 | 实现积分消耗函数：事务安全的扣减操作（SELECT ... FOR UPDATE） | M |
| 4.5 | 实现任务失败自动退款：ai_job failed → 退还未消耗积分 | M |
| 4.6 | 实现积分不足时的友好提示 + 引导 | M |
| 4.7 | 实现后台手动充值 `POST /api/admin/credits/adjust`（仅 admin） | M |
| 4.8 | 注册新用户自动赠送初始积分（环境变量配置数量） | M |
| 4.9 | 实现 `token_usage_logs` 表：记录每次 AI 调用的 model、provider、prompt_tokens、completion_tokens、cost（$）、credit_cost、job_id、project_id、user_id | M |
| 4.10 | 实现 AI 成本统计 Dashboard `/admin/costs`：按日期/用户/项目/job_type 聚合查询 | M |
| 4.11 | 实现 per-user 并发翻译限制（同一时间只能 1 个翻译任务） | M |
| 4.12 | 实现 per-user daily token 硬上限（环境变量配置，默认 100 万 tokens/天） | M |
| 4.13 | 实现 usage alert：超过 80% 上限时前端提示 | M |
| 4.14 | 实现 max_tokens 限制：每次 AI 调用设置 max_tokens 上限 | M |
| 4.15 | 实现 provider cost 记录：每次调用记录实际花费（$） | M |
| 4.16 | 实现 retry cost 记录：重试消耗单独标记 | M |
| 4.17 | **实现多 provider 管理**：AI Gateway 扩展为支持多个 provider adapter，按优先级排列。MVP 阶段通过环境变量配置 provider 列表和优先级（`AI_PROVIDERS` JSON），不依赖后台管理页面 | M |
| 4.18 | **实现 provider fallback**：首选 provider 失败后自动切换备用 provider（最多 2 级 fallback）。fallback 链由环境变量定义 | M |
| 4.19 | **实现 `translation_cache` 表**：字段 file_hash、chapter_hash、source_text_hash、glossary_version、model、provider、translated_text、user_id、scope、created_at | M |
| 4.20 | 实现翻译前查缓存：相同 source_text_hash + glossary_version + model 命中则直接返回 | M |
| 4.21 | 实现 glossary 版本管理：项目术语表变更时递增 glossary_version，旧版本缓存不失效但新翻译走新版本 | M |
| 4.22 | 实现后台价格配置管理：各 AI 任务类型的 credit 定价（可动态调整，无需改代码） | S |

### 3. 涉及页面

| 页面 | 路由 | 类型 |
|------|------|------|
| 用户积分页 | `/profile/credits` | M |
| 后台 - 成本 Dashboard | `/admin/costs` | M |
| 后台 - 积分流水 | `/admin/credits` | M |
| 后台 - Provider 管理 | `/admin/providers` | S |
| 后台 - 价格配置 | `/admin/pricing` | S |

### 4. 涉及数据库表

| 表 | Phase | 操作 |
|----|-------|------|
| `users.credit_balance` | Phase 4（本次扩展） | 事务安全更新 |
| `credit_transactions` | Phase 4（本次创建） | 创建、查询（按 user_id / type / 时间范围） |
| `token_usage_logs` | Phase 4（本次创建） | 创建（每次 AI 调用）、聚合查询 |
| `translation_cache` | Phase 4（本次创建） | 创建、查询（按 hash 命中） |
| `ai_jobs` | Phase 2（已存在） | 关联读取 credit_cost |

### 5. 涉及 API

| 路由 | 方法 | 说明 | 类型 |
|------|------|------|------|
| `/api/credits/balance` | GET | 当前余额 | M |
| `/api/credits/transactions` | GET | 积分流水列表 | M |
| `/api/admin/credits/adjust` | POST | 后台手动调整积分 | M |
| `/api/admin/costs/summary` | GET | 成本统计汇总 | M |
| `/api/admin/costs/by-date` | GET | 按日期成本趋势 | M |
| `/api/admin/costs/by-user` | GET | 按用户成本排名 | M |
| `/api/admin/costs/by-job-type` | GET | 按任务类型成本分布 | M |
| `/api/admin/providers` | GET/PATCH | Provider 配置管理 | S |
| `/api/admin/pricing` | GET/PATCH | 价格配置管理 | S |

### 6. 涉及组件

| 组件 | 路径 | 说明 | 类型 |
|------|------|------|------|
| `CreditBalance` | `components/credits/CreditBalance.tsx` | 积分余额展示 | M |
| `CreditTransactionList` | `components/credits/CreditTransactionList.tsx` | 积分流水列表 | M |
| `InsufficientCreditsModal` | `components/credits/InsufficientCreditsModal.tsx` | 积分不足引导弹窗 | M |
| `CostSummaryCards` | `components/admin/CostSummaryCards.tsx` | 成本概览卡片（今日/本月/总计） | M |
| `CostChart` | `components/admin/CostChart.tsx` | 成本趋势图 | M |
| `TokenUsageTable` | `components/admin/TokenUsageTable.tsx` | Token 消耗明细表 | M |
| `ProviderConfigPanel` | `components/admin/ProviderConfigPanel.tsx` | Provider 配置与优先级管理 | S |
| `UsageLimitWarning` | `components/ui/UsageLimitWarning.tsx` | 用量预警提示 | M |
| `CreditEstimateModal` | `components/reader/CreditEstimateModal.tsx` | 任务前积分估算弹窗 | M |
| `CacheStatsCard` | `components/admin/CacheStatsCard.tsx` | 缓存命中率统计卡片 | M |

### 7. 交付物

- 积分余额 + 流水查询
- 后台手动充值
- AI 任务扣费 + 失败退款
- token_usage_logs 记录每次 API 调用
- 成本 Dashboard（按日/用户/任务类型/provider 聚合）
- per-user 并发限制 + daily token 硬上限
- 多 provider 管理 + fallback 机制（通过环境变量配置，后台管理 UI 为 S）
- 翻译缓存：相同内容 + 相同 glossary_version + 相同 model 命中缓存直接返回
- 术语变更时不影响已有缓存，新翻译走新 glossary_version

### 8. 验收标准

- [ ] 积分扣除在事务中执行，不会出现负数余额
- [ ] 翻译失败后 credit_transactions 出现 refund 记录
- [ ] 后台手动充值后用户余额即时更新
- [ ] token_usage_logs 记录与 ai_jobs 一一对应
- [ ] 成本 Dashboard 数据准确（与 API provider 账单对账）
- [ ] 首选 provider 故障时自动 fallback 到备用 provider
- [ ] 相同章节 + 相同 glossary_version + 相同 model 翻译两次，第二次命中缓存，无 API 调用
- [ ] 术语变更（glossary_version 递增）后重新翻译，缓存未命中，走 API 调用
- [ ] 缓存只对同一用户的同一项目生效（跨用户缓存复用需要用户主动 opt-in，默认关闭）
- [ ] 超过 daily token 上限后翻译请求被拒绝
- [ ] 并发翻译限制生效：第二个翻译请求返回 "已有翻译任务进行中"

### 9. 翻译缓存隐私与版权规则

> **缓存机制必须严格遵守以下规则，确保用户隐私和版权合规：**

1. **hash-only 匹配**：缓存仅通过 hash 值匹配（file_hash + chapter_hash + source_text_hash + glossary_version + model），不对原文进行文本搜索或索引。
2. **默认隔离**：缓存默认按 user_id 隔离。用户 A 的翻译结果不会被用户 B 复用，即使用户 A 和 B 上传了相同的文件。
3. **跨用户复用需 opt-in**：用户可在设置中主动开启 "允许我的翻译缓存帮助其他用户"（默认关闭）。即使开启，其他用户也无法查看该用户的原文，只能复用翻译结果。
4. **缓存不存储可公开索引的上传全文**：translation_cache 表只存 hash 和翻译结果，不存储原始中文文本。
5. **用户私有术语表不同时不复用**：glossary_version 不同（即术语表有差异）时，缓存视为未命中，走完整的术语注入 + 翻译流程。
6. **用户可查看自己的缓存**：在 `/profile/cache` 页面上，用户可查看自己贡献的缓存条目，并可随时删除。
7. **管理员不可查看用户私有缓存原文**：管理员只可查看缓存汇总统计数据（命中率、总条数），不可访问具体 hash 对应的原文。

### 10. 不做什么

- **不**接入 Stripe 或其他支付渠道
- **不**实现积分包购买页面
- **不**实现订阅制
- **不**实现优惠券/折扣码
- **不**实现用户自助申请退款
- **不**做复杂价格策略（动态定价、按模型定价等）
- **不**实现 Provider 后台可视化管理页面（MVP 用环境变量配置，后台管理 UI 放到后续版本）

### 11. 风险点

| 风险 | 应对 |
|------|------|
| 并发扣费导致超扣 | PostgreSQL 行锁 `SELECT ... FOR UPDATE` |
| 缓存 hash 碰撞导致错误复用 | 组合 hash：file_hash + chapter_index + source_text_hash + model + glossary_version + user_id（默认隔离） |
| 用户私有术语表被意外暴露 | 缓存默认 user_id 隔离；跨用户复用强制 opt-in + 后端校验 |
| 成本 Dashboard 查询慢 | token_usage_logs 按日期建索引；聚合查询加物化视图（后续优化） |
| 硬上限影响正常用户 | 100 万 tokens/天 对个人用户足够；admin 可手动提高上限 |
| Provider fallback 导致成本不可控 | 备用 provider 的价格在 provider 配置中标注；Dashboard 显示每个 provider 的成本占比 |
| 用户上传版权内容后缓存被误用 | 缓存 opt-in 默认关闭；用户可在设置中管理自己的缓存数据 |

---

## Phase 5：支付与商业化

**周期：1-2 周**

> 确认 Reader 体验可用、积分体系稳定后，接入 Stripe 实现积分购买。**这是一个独立可插拔的 Phase，不影响 Phase 0-4 的核心闭环。**

### 1. 阶段目标

接入 Stripe Checkout，实现积分包购买。用户在积分不足时可自助充值，完成支付闭环。

### 2. 具体任务清单

| # | 任务 | 类型 |
|---|------|------|
| 5.1 | 注册 Stripe 账号，获取 API Key（Test Mode 先行） | M |
| 5.2 | 在 Stripe Dashboard 创建 3 档积分包商品（$5/500cr、$10/1200cr、$20/3000cr） | M |
| 5.3 | 实现 Stripe Checkout Session 创建 API | M |
| 5.4 | 前端实现购买按钮 → 创建 session → 跳转 Stripe Checkout | M |
| 5.5 | 实现 Stripe Webhook 接收端点（签名验证） | M |
| 5.6 | 实现 Webhook 事件处理：`checkout.session.completed` → 增加积分 + 创建 transaction | M |
| 5.7 | Webhook 幂等处理（用 Stripe event id 去重） | M |
| 5.8 | 实现积分不足弹窗中的 "购买积分" 按钮 | M |
| 5.9 | 实现定价页 `/pricing`：3 档积分包 + 各 AI 任务消耗参考表 | M |
| 5.10 | 实现 Stripe Test Mode → Live Mode 切换文档 | M |

### 3. 涉及页面

| 页面 | 路由 | 类型 |
|------|------|------|
| 定价页 | `/pricing` | M |

### 4. 涉及数据库表

| 表 | 操作 |
|----|------|
| `credit_transactions` | 创建 purchase 类型记录（Phase 4 已创建） |
| `users.credit_balance` | 增加（Phase 4 已有字段） |

### 5. 涉及 API

| 路由 | 方法 | 说明 | 类型 |
|------|------|------|------|
| `/api/credits/create-checkout-session` | POST | 创建 Stripe Checkout Session | M |
| `/api/webhooks/stripe` | POST | Stripe Webhook 接收 | M |

### 6. 涉及组件

| 组件 | 路径 | 说明 | 类型 |
|------|------|------|------|
| `PricingCard` | `components/pricing/PricingCard.tsx` | 定价套餐卡片 | M |
| `PricingGrid` | `components/pricing/PricingGrid.tsx` | 套餐对比布局 | M |
| `CheckoutButton` | `components/pricing/CheckoutButton.tsx` | Stripe 支付跳转按钮 | M |
| `CreditCostTable` | `components/pricing/CreditCostTable.tsx` | AI 任务消耗参考表 | M |

### 7. 交付物

- 3 档积分包可正常购买（Stripe Test Mode）
- Webhook 签名验证 + 幂等处理
- 支付成功后积分即时到账
- 定价页展示积分包 + 消耗参考
- Stripe 上线切换文档

### 8. 验收标准

- [ ] Stripe Test Mode 下完整购买流程正常
- [ ] 支付后 5 秒内积分到账
- [ ] Webhook 重复发送不导致积分重复增加
- [ ] 定价页中英文切换正常
- [ ] 积分不足弹窗 → 跳转定价页 → 购买 → 返回原页面 链路流畅
- [ ] Stripe Test → Live 切换后，Live 支付正常

### 9. 不做什么

- **不**实现订阅制（Subscription）
- **不**接入 Lemon Squeezy / Paddle 等其他渠道
- **不**实现优惠券/折扣码
- **不**实现发票/账单系统
- **不**实现用户自助退款申请

### 10. 风险点

| 风险 | 应对 |
|------|------|
| Webhook 未达导致积分不到账 | Webhook 幂等处理 + 定时任务对账（后续实现） |
| Stripe 配置在生产环境出错 | 环境变量严格分离 + Test Mode 完整验证清单 |
| 支付合规（海外） | 定价页展示完整 Terms + Cookie 同意 + 价格含税说明 |

---

## Phase 6：SEO、合规、上线准备

**周期：2-3 周**

### 1. 阶段目标

对 Phase 0-5 的全部功能进行打磨优化，完善 SEO 基础设施，补齐法律合规页面，准备生产环境上线。

### 2. 具体任务清单

| # | 任务 | 类型 |
|---|------|------|
| 6.1 | SEO：所有公开页面添加 meta title/description/og:image | M |
| 6.2 | 实现 sitemap.xml 动态生成（含书籍详情页） | M |
| 6.3 | 实现 robots.txt | M |
| 6.4 | 书籍详情页实现 schema.org Book 结构化数据（JSON-LD） | M |
| 6.5 | 书籍详情页 ISR 优化（revalidate 3600s） | M |
| 6.6 | 图片优化：封面使用 Next.js Image + lazy loading + WebP | M |
| 6.7 | 性能优化：Lighthouse Performance 目标 > 85 | M |
| 6.8 | 移动端全面适配测试（iPhone / Android / iPad 主流机型） | M |
| 6.9 | 实现 Cookie 同意弹窗 | M |
| 6.10 | 完整法律页面：Terms of Service、Privacy Policy、Copyright/DMCA | M |
| 6.11 | 版权投诉受理页面 `/legal/copyright`：表单 + 提交 → 后台查看 | M |
| 6.12 | 全局加载状态完善：所有异步操作使用 Loading Skeleton | M |
| 6.13 | 配置 Cloudflare DNS + CDN | M |
| 6.14 | 配置生产环境 Supabase 项目（与开发环境隔离） | M |
| 6.15 | 安全审计 Checklist：RLS 策略逐表检查、API 权限逐路由检查、环境变量检查 | M |
| 6.16 | 编写部署文档与运维手册 | M |
| 6.17 | 前端错误上报（Sentry 或替代方案） | S |
| 6.18 | API 性能监控 | S |
| 6.19 | Load Testing（预估 1000 DAU 并发） | S |
| 6.20 | Email 模板：欢迎邮件、密码重置、积分变动通知 | S |

### 3. 涉及页面

| 页面 | 路由 | 类型 |
|------|------|------|
| 服务条款 | `/legal/terms` | M |
| 隐私政策 | `/legal/privacy` | M |
| 版权投诉 | `/legal/copyright` | M |
| Cookie 设置 | `/legal/cookies` | M |

### 4. 涉及数据库表

无新增表。可能微调索引。

### 5. 涉及 API

无新增 API。优化现有 API 的错误处理和响应时间。

### 6. 涉及组件

| 组件 | 路径 | 说明 | 类型 |
|------|------|------|------|
| `SEOMeta` | `components/seo/SEOMeta.tsx` | SEO Meta 标签统一组件 | M |
| `JsonLd` | `components/seo/JsonLd.tsx` | 结构化数据 JSON-LD | M |
| `CookieConsent` | `components/ui/CookieConsent.tsx` | Cookie 同意弹窗 | M |
| `CopyrightReportForm` | `components/legal/CopyrightReportForm.tsx` | 版权投诉表单 | M |

### 7. 交付物

- 全部公开页面 SEO 就绪
- sitemap.xml + robots.txt 生效
- 法律页面完整
- Cookie 同意弹窗
- 生产环境部署文档
- 安全审计报告

### 8. 验收标准

- [ ] Lighthouse Performance > 85，SEO = 100
- [ ] Google Search Console 可正常抓取
- [ ] sitemap.xml 包含全部书籍详情页
- [ ] Cookie 弹窗在首次访问时显示
- [ ] 未捕获错误显示 500 页面而非白屏
- [ ] 手机/iPad/桌面端 Chrome/Safari/Firefox 显示正常
- [ ] 环境变量全部配置到 Vercel/Supabase 生产环境
- [ ] RLS 策略：未登录用户无法写任何表
- [ ] DMCA 版权投诉表单可用，后台可见投诉记录

### 9. 不做什么

- **不**开发移动 App
- **不**做日语/韩语多语言
- **不**做 hreflang 国际化 SEO
- **不**做 A/B 测试框架
- **不**做 Feature Flag 系统
- **不**做 CI/CD 流水线自动化

### 10. 风险点

| 风险 | 应对 |
|------|------|
| ISR 缓存导致内容更新不及时 | 后台编辑后主动 revalidate 对应路径 |
| 法律页面不完善导致合规风险 | 请法务审查 Terms/Privacy/DMCA 页面后再上线 |
| 上线后 API 调用量超预期 | 设置 Supabase/模型 API 的 billing alert 和 hard limit |
| 生产环境配置遗漏 | 逐项核对上线 Checklist |

---

## Phase 7：二创社区（后续版本）

**周期：3-4 周（不入 MVP）**

> **二创社区不是 MVP 范围。** 在 Reader 闭环跑通、用户数据积累后再启动。本阶段在此列出框架，不展开细节。

### 1. 阶段目标

建设二创内容展示与消费社区：用户可浏览、发布二创内容（图片/音频/视频），可点赞评论。

### 2. 核心范围

- 二创内容列表页 `/creations`
- 二创内容详情页 `/creations/[id]`
- 用户发布二创（上传图片/音频/视频）
- 点赞、评论
- 审核流程（pending → approved → rejected）
- 举报功能
- AI 二创生成入口预留（Coming Soon）
- 首页 Trending Creations 区域
- 书籍详情页关联二创展示

### 启动条件

- Phase 0-6 全部完成且稳定运行
- Reader 周活用户 > 500
- 有足够的内容审核人力
- AI 短剧/配音/漫画模型能力成熟

---

## Schema 演进策略

> **核心原则：每个 Phase 只创建本 Phase 需要的表和字段。后续 Phase 通过增量 migration 扩展。不提前预测所有 schema。**

### Migration 版本管理

```bash
/supabase/migrations/
  0000_users.sql              # Phase 0
  0001_books.sql              # Phase 1
  0002_reader_core.sql        # Phase 2
  0003_reader_extend.sql      # Phase 3
  0004_credits_cache.sql      # Phase 4
  # Phase 5, 6 不新增表，仅可能微调索引
```

### 各 Phase 表范围

| Phase | 创建的表 | 扩展的表 |
|-------|---------|---------|
| 0 | `users` | — |
| 1 | `books` | — |
| 2 | `reader_projects`、`reader_chapters`、`project_glossary_terms`、`ai_jobs` | — |
| 3 | `project_characters`、`book_glossary_terms` | `reader_projects`（+status、+total_chars 等）、`reader_chapters`（+chapter_recap、+progress）、`project_glossary_terms`（+locked） |
| 4 | `credit_transactions`、`token_usage_logs`、`translation_cache` | `users`（+credit_balance） |
| 5 | 无 | 无 |
| 6 | 无 | 可能微调索引 |
| 7 | 按需创建 | 按需扩展 |

### Migration 规范

1. **每个 migration 文件独立可执行**，包含完整的 `CREATE TABLE IF NOT EXISTS` 或 `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`
2. **不删除字段**，除非确认完全无依赖。废弃字段保留，用 `-- deprecated` 注释标记
3. **Migration 不可逆**（不做 down migration），向前滚动
4. **执行前 diff 检查**：`supabase db diff` 确认变更范围
5. **RLS 策略在 migration 中定义**，不在 Supabase Dashboard 手动创建

---

## 关键指标总览

### 内容发现指标（Phase 1 起追踪）

| 指标 | 说明 |
|------|------|
| 首页 UV | 独立访客 |
| 首页 → 列表页点击率 | Hero CTA 点击率 |
| 列表页 → 详情页点击率 | 书籍卡片点击率 |
| 详情页平均停留时长 | 内容吸引力 |
| 官方购买链接点击率 | 商业价值 |

### Reader 核心指标（Phase 2 起追踪）

| 指标 | 目标值 | 说明 |
|------|--------|------|
| TXT 解析成功率 | > 98% | Phase 2 收集基线，Phase 3 改善 |
| EPUB 解析成功率 | > 90% | Phase 3 起追踪 |
| 单章翻译成功率 | > 95% | 含失败重试 |
| 单章平均 token 成本 | 持续优化 | Phase 2 收集基线 |
| 单章平均耗时 | < 45s | 3000 字章节 |
| 术语一致率 | > 90% | 锁定术语后 |
| 上传到翻译转化率 | > 60% | 上传后至少翻译 1 章 |
| 章节阅读完成率 | > 40% | 已翻译章节被打开阅读 |

### 成本控制指标（Phase 4 起追踪）

| 指标 | 说明 |
|------|------|
| 日均 token 消耗 | 按 model/provider 拆分 |
| 翻译缓存命中率 | 降低重复翻译成本 |
| Provider fallback 触发率 | 首选 provider 的稳定性指标 |
| 单用户日均成本 | 发现重度用户 |
| 翻译毛利率 | (积分收入 - API 成本) / 积分收入 |
| 注册到付费转化率 | Phase 5 起追踪 |

### 付费指标（Phase 5 起追踪）

| 指标 | 说明 |
|------|------|
| ARPU | 每用户平均收入 |
| 积分复购率 | 首次购买后再次购买比例 |
| LTV/CAC | 用户生命周期价值 / 获客成本 |

---

## 里程碑时间线

```
Week  1       : Phase 0  基础架构
Week  2-4     : Phase 1  最小书籍发现平台
Week  5-7     : Phase 2  AI Reader 技术验证版  ← 风险最高的阶段
Week  8-11    : Phase 3  AI Reader MVP 完整闭环 ← 最核心的阶段
Week 12-13    : Phase 4  积分系统与成本控制     ← 多provider/缓存/成本统一收敛
Week 14-15    : Phase 5  支付与商业化
Week 16-18    : Phase 6  SEO、合规、上线准备
─────────────────────────────────────────────
Week 19+      : 正式上线
Week 未来     : Phase 7  二创社区
```

**MVP 核心闭环（Phase 0-4）：约 13 周（3 个月）。**  
**完整上线（Phase 0-6）：约 18 周（4.5 个月）。**

---

## 附：开发优先级速查

### 最高优先级（阻塞 MVP）
1. 数据库 schema（增量 migration）
2. 首页 + 书籍列表 + 书籍详情
3. Admin 书籍管理
4. TXT 上传 + 解析
5. AI 章节翻译（单一 provider）
6. 双语阅读页
7. 术语管理
8. 积分系统
9. 成本 Dashboard + 多 provider fallback
10. Stripe 支付

### 中优先级（MVP 内但非阻塞）
- EPUB 解析
- 章节摘要
- 阅读进度追踪
- 翻译缓存
- 定价页

### 低优先级（后续版本）
- 人物管理（提取/管理页/面板）
- 二创社区
- 评论/评分/收藏/排行榜
- AI 问答
- 日语/韩语多语言
- PDF 支持
- Kindle/EPUB 导出
- 整本书一键翻译
- AI 短剧/漫画/配音
- 移动 App
- 复杂推荐算法
