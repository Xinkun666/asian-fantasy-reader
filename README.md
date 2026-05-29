# Chinese Fantasy AI Reader

Chinese Fantasy AI Reader 是一个面向中国玄幻、仙侠、网文与经典武侠作品的双语阅读与内容社区 MVP。项目以 Next.js 为前端与服务端框架，使用 Supabase 提供认证、数据库、权限策略和私有文件存储，并预留了 OpenAI-compatible AI provider 接入，用于章节翻译、术语表、角色抽取和阅读辅助。

> 当前项目已经完成 Phase 0-7 的 MVP 框架：书库、AI Reader、积分与模拟支付、成本监控、SEO/合规页面、版权投诉、二创社区与后台审核均已搭建完成。真实支付仍是 Mock Checkout，需要上线前替换为 Stripe 或其他支付服务。

## 功能概览

### 书库与中国幻想主题

- 中国玄幻、仙侠、网文、武侠作品发现页。
- 首页精选、趋势书籍、分类筛选、搜索与书籍详情页。
- 支持中英文书名、作者、标签、字数、章节数、状态、评分等信息。
- 书籍详情页包含 schema.org `Book` JSON-LD，利于搜索引擎理解内容。

### AI Reader

- 用户可上传私有 TXT / EPUB 文件。
- 服务器端章节解析与阅读项目管理。
- AI 章节翻译，支持批量翻译与进度跟踪。
- 双语阅读、中文阅读、英文阅读、段落对照等阅读模式。
- 项目术语表、锁定术语优先级、AI 术语抽取。
- 角色记录、AI 角色抽取、章节摘要与阅读进度恢复。

### 积分与成本控制

- 内部积分余额、积分流水与安全扣费/退款。
- `/pricing` 提供 `$5 / 500 credits`、`$10 / 1200 credits`、`$20 / 3000 credits` 三档 Mock Checkout 积分包。
- 购买积分使用 `purchase` 类型记录到统一积分账本。
- Mock checkout session 支持幂等完成，重复刷新或重复提交不会重复到账。
- AI token 使用日志、每日 token 上限、多 provider fallback、翻译缓存与后台成本监控。

### 后台管理

- 管理员书籍 CRUD。
- 成本仪表盘：按日期、用户、项目、任务类型、provider 查看消耗。
- 积分后台：手动调整用户积分、查看积分流水。
- 二创审核后台：approve / reject 用户上传内容。
- 版权投诉后台：查看公开版权投诉表单提交记录。

### SEO、法律与上线准备

- 首页、书库、书籍详情、定价页、法律页、二创页面的基础 metadata。
- 自动生成 `/sitemap.xml` 和 `/robots.txt`。
- Cookie 同意弹窗，使用 `localStorage` 记录选择。
- 法律页面：Terms、Privacy、Copyright、Cookies。
- 版权投诉表单：`/legal/copyright`。
- 安全审计与上线检查文档位于 `docs/`。

### 二创社区 MVP

- `/creations` 浏览已审核通过的二创作品。
- `/creations/new` 发布图片、音频、视频二创。
- 支持点赞、评论、举报。
- 上传文件保存到私有 Supabase Storage bucket，通过服务端 signed URL 展示。
- 新内容默认 `pending`，只有 `approved` 内容公开展示。
- AI 二创生成入口保留为 Coming Soon，当前未接模型。

## 技术栈

- Next.js 14 App Router
- TypeScript
- Tailwind CSS
- next-intl 国际化
- Supabase Auth / PostgreSQL / Storage / RLS
- OpenAI-compatible AI provider adapter
- Vercel 部署推荐

## 本地开发

### 1. 环境要求

- Node.js `>= 20.0.0`
- npm `>= 9`
- Supabase 项目或本地 Supabase CLI 环境

### 2. 安装依赖

```bash
git clone https://github.com/Xinkun666/asian-fantasy-reader.git
cd asian-fantasy-reader
npm install
```

### 3. 配置环境变量

复制示例文件：

```bash
cp .env.example .env.local
```

核心变量：

| 变量 | 用途 |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | 服务端账本、上传签名、后台操作所需的 service role key |
| `DATABASE_URL` | PostgreSQL 连接字符串，用于 seed 或脚本 |
| `NEXT_PUBLIC_SITE_URL` | 生产站点 URL，用于 sitemap/robots/canonical 链接 |
| `AI_PROVIDER_API_KEY` | OpenAI-compatible provider API key |
| `AI_PROVIDER_BASE_URL` | Provider base URL，例如 DeepSeek `/v1` 地址 |
| `AI_PROVIDER_MODEL` | 默认模型名 |
| `AI_PROVIDERS` | 可选，多 provider fallback JSON 配置 |
| `INITIAL_CREDITS` | 新用户初始积分，默认 `5000` |
| `DAILY_TOKEN_LIMIT` | 每用户每日 token 上限，默认 `1000000` |
| `CREDITS_PER_USD` | USD 成本到积分的换算比例 |

无 Supabase 配置时，公开页面会显示友好 empty state，相关 API 会返回 `503`，方便先做纯前端预览。

### 4. 数据库迁移

使用 Supabase CLI：

```bash
supabase migration up
```

或在 Supabase Dashboard SQL editor 中按顺序执行：

```text
supabase/migrations/0000_users.sql
supabase/migrations/0001_books.sql
supabase/migrations/0002_reader_core.sql
supabase/migrations/0003_reader_mvp.sql
supabase/migrations/0004_credits_cost_control.sql
supabase/migrations/0005_mock_payments.sql
supabase/migrations/0006_legal_reports.sql
supabase/migrations/0007_creations_community.sql
```

### 5. 导入书籍种子数据

```bash
psql "$DATABASE_URL" -f supabase/seed_books.sql
```

或将 `supabase/seed_books.sql` 复制到 Supabase Dashboard SQL editor 执行。

如需从 JSON 重新生成 seed SQL：

```bash
node scripts/generate-books-seed-sql.mjs
```

### 6. 启动开发服务器

```bash
npm run dev
```

打开：

```text
http://localhost:3000
```

常用页面：

```text
/en
/en/books
/en/reader
/en/pricing
/en/creations
/en/admin/books
/en/admin/costs
/en/admin/creations
/en/legal/terms
/en/legal/privacy
/en/legal/copyright
/en/legal/cookies
```

## 部署到 Vercel

推荐架构：

```text
Vercel: Next.js 网站、SSR、API routes
Supabase: Auth、PostgreSQL、Storage、RLS
域名/DNS: Cloudflare 或域名服务商
```

### 1. 准备 Supabase 生产项目

1. 创建 Supabase project。
2. 执行 `supabase/migrations/` 中的全部 SQL。
3. 执行 `supabase/seed_books.sql`。
4. 确认 Storage buckets 已创建：Reader 上传 bucket 与 `creation_uploads` bucket。
5. 在 Supabase Auth 中配置站点 URL 和 redirect URL，例如：

```text
https://your-domain.com/api/auth/callback
```

### 2. 推送 GitHub 后连接 Vercel

1. 在 Vercel 创建新项目。
2. 选择 GitHub 仓库 `Xinkun666/asian-fantasy-reader`。
3. Framework preset 选择 Next.js。
4. Build command 使用默认：

```bash
npm run build
```

5. Output directory 保持默认。

### 3. 设置 Vercel 环境变量

至少配置：

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
DATABASE_URL
NEXT_PUBLIC_SITE_URL
AI_PROVIDER_API_KEY
AI_PROVIDER_BASE_URL
AI_PROVIDER_MODEL
INITIAL_CREDITS
DAILY_TOKEN_LIMIT
CREDITS_PER_USD
```

如果暂时不接 AI provider，可以先不开放 Reader 翻译功能，但上传、书库、法律页、二创展示等页面仍可工作。

### 4. 绑定域名

1. 在 Vercel Project Settings 中添加域名。
2. 按 Vercel 提示配置 DNS 记录。
3. 将 `NEXT_PUBLIC_SITE_URL` 改成正式域名，例如：

```text
https://your-domain.com
```

4. 重新部署，使 sitemap 和 robots 使用正式域名。

### 5. 上线前检查

```bash
npm run format
npm run lint
npx tsc --noEmit --pretty false
npm run build
```

上线后建议检查：

- `/sitemap.xml`
- `/robots.txt`
- `/en/books/lord-of-the-mysteries`
- `/en/pricing`
- `/en/creations`
- `/en/legal/copyright`
- 注册、登录、上传 TXT/EPUB、AI 翻译、积分流水、二创发布、后台审核。

## Mock Checkout 说明

当前 `/pricing` 是全环境可用的模拟支付流程，不会真实扣款。它用于 MVP 测试积分购买与到账闭环。

正式商业化前需要：

- 替换为 Stripe、Creem、Lemon Squeezy 或其他真实支付服务。
- 使用 webhook 确认真实支付成功后再发放积分。
- 保留当前幂等到账设计，避免 webhook 重试导致重复发放积分。

## 项目结构

```text
app/                     Next.js App Router routes and API routes
components/              UI, layout, books, reader, pricing, creations, admin components
data/                    Seed source data
lib/                     Domain logic: books, reader, credits, AI gateway, Supabase, creations
messages/                next-intl translation files
supabase/migrations/     Database schema, RLS policies, functions, storage policies
supabase/seed_books.sql   Initial curated book data
scripts/                 Utility scripts
docs/                    Phase reports, security audit, launch checklist
types/                   Shared TypeScript types
```

## 开发命令

```bash
npm run dev              # 本地开发
npm run format           # 检查格式
npm run format:write     # 自动格式化
npm run lint             # ESLint
npx tsc --noEmit         # TypeScript 检查
npm run build            # 生产构建
npm run start            # 启动生产构建
```

## 当前阶段状态

- Phase 0：项目初始化、Auth、i18n、基础布局、用户表、AI Gateway 抽象。完成。
- Phase 1：书库、书籍 API、后台书籍 CRUD、用户资料、种子数据。完成。
- Phase 2：TXT 上传、章节解析、AI 翻译、术语抽取、双语 Reader、AI job metrics。完成。
- Phase 3：Reader MVP 完整闭环，EPUB、批量翻译、术语锁定、摘要、角色、阅读模式、进度。完成。
- Phase 4：积分、扣费退款、token usage logs、成本后台、多 provider fallback、每日 token 限制、翻译缓存。完成。
- Phase 5：Mock Checkout 积分购买闭环。完成。
- Phase 6：SEO、sitemap、robots、法律页、Cookie、版权投诉、安全审计与上线清单。完成。
- Phase 7：二创社区 MVP、上传、点赞、评论、举报、后台审核。完成。

## 重要安全提醒

- 不要把 `.env.local` 或真实密钥提交到 GitHub。
- `SUPABASE_SERVICE_ROLE_KEY` 只能放在服务端环境变量中，不能暴露到浏览器。
- Supabase RLS 和 Storage policies 已在 migrations 中配置，上线前仍建议用普通用户和管理员账号各跑一次权限测试。
- 法律页面是产品模板，不替代正式法律意见。
- 如果部署到中国大陆服务器，通常需要为域名做 ICP 备案。

## License

Proprietary. All rights reserved.
