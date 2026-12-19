# 架构设计文档

本文档描述了 WeAreESAP 项目的整体架构、设计决策和技术实现细节。

## 目录

- [项目概览](#项目概览)
- [技术栈](#技术栈)
- [目录结构](#目录结构)
- [核心架构](#核心架构)
- [关键设计决策](#关键设计决策)
- [数据流](#数据流)
- [性能优化](#性能优化)
- [扩展指南](#扩展指南)

---

## 项目概览

WeAreESAP 是一个科幻世界观创作企划的官方网站，讲述仿生人与人类共存的未来故事。项目采用现代化的 Web 技术栈，注重性能、用户体验和可维护性。

**核心特性：**

- 📱 响应式设计（桌面端 + 移动端）
- 🌍 国际化支持（中文、英文、日文）
- 🎨 深浅色主题切换
- ⚡ 性能优化（虚拟滚动、图片优化、缓存）
- ♿ 无障碍支持（减少动画、语义化 HTML）

---

## 技术栈

### 核心框架

| 技术             | 版本   | 用途                     |
| ---------------- | ------ | ------------------------ |
| **Astro**        | 7.x    | 静态站框架，islands 架构 |
| **React**        | 19.3.0 | 交互 island 组件         |
| **TypeScript**   | 5.x    | 类型安全                 |
| **Tailwind CSS** | 4.x    | 原子化 CSS 框架          |

### 功能库

| 技术                        | 用途                            |
| --------------------------- | ------------------------------- |
| **构建时 i18n**             | 国际化（i18n，缺 key 构建失败） |
| **framer-motion**           | 动画和过渡效果                  |
| **next-themes**             | 主题切换                        |
| **reactflow**               | 关系图谱可视化                  |
| **elkjs**                   | 图布局算法                      |
| **@tanstack/react-virtual** | 虚拟滚动                        |
| **pangu**                   | 中英文排版优化                  |

### 测试工具

| 技术                      | 用途     |
| ------------------------- | -------- |
| **Vitest**                | 单元测试 |
| **Playwright**            | E2E 测试 |
| **React Testing Library** | 组件测试 |

---

## 目录结构

```
weare-website/
├── src/
│   ├── pages/                 # Astro 路由（zh-CN 默认无前缀）
│   │   ├── en/                # 英文路由（/en）
│   │   ├── ja/                # 日文路由（/ja）
│   │   ├── characters/[id].astro  # 角色详情（getStaticPaths 枚举）
│   │   └── ...
│   ├── components/            # 页面模板（.astro）与 React island 组件
│   ├── character/            # 角色相关组件
│   │   ├── CharacterAccordion.tsx    # 手风琴展示
│   │   ├── CharacterCard.tsx         # 角色卡片
│   │   └── detail/                   # 详情页组件
│   ├── layout/               # 布局组件（Navigation island、Footer.astro）
│   ├── pages/                # 页面 island 与 .astro 页面模板
│   ├── timeline/             # 时间线组件
│   ├── tech/                 # 技术设定组件
│   ├── search/               # 全站搜索（Fuse.js）
│   ├── ui/                   # 通用 UI 组件（Icon、BlurImage、LocaleLink 等）
│   └── seo/                  # JSON-LD（构建时静态渲染）
│
├── src/data/                  # JSON 数据存储（构建时读取/打包）
│   ├── characters/           # 角色数据（zh-CN / en / ja / shared / relations）
│   ├── timeline/            # 时间线数据
│   ├── tech/                # 技术设定
│   └── project/             # 项目介绍
│
├── src/lib/                  # 工具函数库（data-loader、graph-layout 等）
├── src/i18n/                 # 构建时取词 + 三语 messages JSON
├── src/hooks/                # 自定义 React Hooks
├── src/types/                # TypeScript 类型定义
├── src/layouts/              # BaseLayout（SEO、主题防闪、全局 chrome）
├── src/styles/               # 全局样式（Tailwind v4）
├── e2e/                      # E2E 测试
├── public/                   # 静态资源与 _headers
└── scripts/                  # 构建脚本（blur 占位符、build-info）
```

---

## 核心架构

### 1. Astro 静态站架构

项目使用 Astro 文件系统路由，全部页面在构建时预渲染为静态 HTML：

```
src/pages/
├── index.astro               → /
├── en/characters.astro       → /en/characters
├── characters/[id].astro     → /characters/1547（getStaticPaths 枚举）
└── timeline/index.astro      → /timeline
```

**关键特性：**

- ✅ 构建时全量预渲染（SEO 友好，首屏完整 HTML）
- ✅ 交互组件以 islands 形式按需 hydrate（`client:load` / `client:visible`）
- ✅ 页面模板 `.astro` 承担数据加载与 SEO meta（构建时取词）
- ✅ 详情路由通过 `getStaticPaths` 从 `src/data/<segment>/zh-CN` 枚举 id

### 2. 数据驱动架构

**设计理念：** 所有内容（角色、时间线、技术设定）存储为 JSON 文件，通过统一的数据加载器读取。

```typescript
// 数据加载示例
const characters = await loadJsonFiles<CharacterCardData>(
  ["data", "characters"],
  locale
);
```

**优势：**

- ✅ 易于版本控制（Git）
- ✅ 支持社区贡献
- ✅ 无需数据库
- ✅ 构建时生成静态页面
- ✅ 多语言回退机制

### 3. 国际化方案

三语 messages JSON 静态 import 进 `src/i18n/index.ts`，构建时取词（缺 key 直接构建失败）：

```typescript
// src/i18n/index.ts
export const locales = ["zh-CN", "en", "ja"] as const;
export const defaultLocale: Locale = "zh-CN";
// createTranslator(locale, namespace)：t / t.raw / t.rich
// localePath(locale, path)：默认 locale 无前缀
```

island 内使用 `src/i18n/client.tsx` 的 `useT`，与原 next-intl 调用形态一致（t / t.raw / t.rich），messages 树由页面 .astro 壳通过 props 传入。

**URL 结构：**

- `/` → 中文版（默认）
- `/en` → 英文版
- `/ja` → 日文版

**回退机制：**
当某个 locale 的内容不存在时，自动回退到 `zh-CN`。

---

## 关键设计决策

### 1. 为什么用 JSON 而不是 CMS？

**理由：**

- ✅ **版本控制友好**：Git 可以追踪所有内容变更
- ✅ **开源社区友好**：贡献者可以直接提交 PR 添加内容
- ✅ **零运维成本**：无需维护数据库
- ✅ **静态生成**：构建时生成所有页面，性能最佳
- ✅ **类型安全**：TypeScript 类型定义确保数据格式正确

**权衡：**

- ❌ 缺少所见即所得编辑器
- ❌ 非技术用户编辑内容需要学习 JSON 语法

### 2. 为什么用手风琴交互？

**桌面端角色列表使用手风琴（Accordion）而不是网格（Grid）：**

**理由：**

- ✅ **独特的视觉体验**：斜切多边形布局，契合科幻风格
- ✅ **信息密度高**：一屏展示更多角色
- ✅ **交互更流畅**：展开/收起动画，用户参与感强
- ✅ **性能优化**：智能延迟展开，减少不必要的重渲染

**移动端：** 使用折叠列表，适应小屏幕。

### 3. 为什么选择 ReactFlow？

**用于角色关系图谱可视化：**

**理由：**

- ✅ **功能完善**：拖拽、缩放、平移开箱即用
- ✅ **自定义节点**：可以自定义节点样式
- ✅ **性能优秀**：虚拟化渲染，支持大规模图谱
- ✅ **社区活跃**：文档完善，生态成熟

**配合 ELK 算法：** 自动布局，无需手动调整节点位置。

---

## 数据流

### 1. 数据加载流程

```
构建时渲染 /characters
    ↓
CharactersPage.astro frontmatter
    ↓
loadJsonFiles(['data', 'characters'], locale)
    ↓
检查 locale 目录是否存在
    ↓ 存在              ↓ 不存在
读取 locale 文件    回退到 zh-CN
    ↓
返回数据
    ↓
渲染页面
```

### 2. 缓存策略

数据在构建时一次性读取（`data-loader.ts`），产物本身就是静态文件，无需运行时缓存。

**HTTP 缓存头（`public/_headers`）：**

- `/_astro/*`：`max-age=31536000, immutable`（带内容哈希，1 年）
- `/assets/images/*`：`max-age=86400` + SWR 1 周

### 3. 国际化回退机制

```
请求 /en/characters
    ↓
检查 src/data/characters/en/ 是否存在
    ↓ 不存在
回退到 src/data/characters/zh-CN/
    ↓
返回中文数据
```

---

## 性能优化

### 1. 图片优化

**技术：**

- `BlurImage` 组件（`src/components/ui/BlurImage.tsx`，next/image 用法的等价替换）
- AVIF / WebP 格式
- 懒加载（默认 `loading="lazy"`，首屏 `priority`）
- 模糊占位符（Blur Placeholder）

**实现：**

```typescript
<BlurImage
  src={character.backgroundImage}
  alt={character.name}
  fill
  priority={priority}
/>
```

图片位于 `public/`，静态站按原样分发（无运行时优化）；blur 底图由 prebuild 脚本从 plaiceholder 生成到 `src/data/blur-placeholders.json`。

### 2. 虚拟滚动

**时间线页面使用 `@tanstack/react-virtual`：**

```typescript
const virtualizer = useVirtualizer({
  count: events.length,
  getScrollElement: () => parentRef.current,
  estimateSize: () => 200, // 估算每项高度
});
```

**优势：**

- ✅ 只渲染可见区域的元素
- ✅ 支持大量事件展示（1000+ 条）
- ✅ 滚动性能优秀

### 3. 代码分割

**自动分割：**

- Astro 按 island 入口分割代码（每页一个页面 island + SiteChrome/ScrollToTop）
- 关系图谱等重组件随页面 island 一起构建，不单独懒加载

### 4. React 性能优化

**使用场景：**

- `memo` - 避免不必要的重渲染
- `useCallback` - 缓存回调函数
- `useMemo` - 缓存计算结果

**统计：** 项目中共使用 47 处性能优化。

### 5. 无障碍支持

**减少动画：**

```typescript
const shouldReduceMotion = useReducedMotion()

// 根据用户偏好禁用动画
initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
```

**CSS 配置：**

```css
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
  }
}
```

---

## 扩展指南

### 1. 如何添加新角色

**步骤：**

1. **创建角色数据文件**

在 `src/data/characters/zh-CN/` 目录下创建 `{id}.json`：

```json
{
  "id": "9999",
  "name": "AptS:9999",
  "tier": "core",
  "tags": ["标签1", "标签2"],
  "quote": "引言",
  "color": {
    "primary": "#FF6B6B",
    "secondary": "#4ECDC4"
  },
  "backgroundImage": "/assets/images/characters/9999.webp"
}
```

2. **添加翻译**

复制文件到 `src/data/characters/en/` 和 `src/data/characters/ja/`，翻译内容。

3. **（可选）添加关系数据**

在 `src/data/characters/relations/` 创建 `{id}.json`：

```json
{
  "characterId": "9999",
  "relationships": [
    {
      "targetId": "1547",
      "type": "friend",
      "label": "朋友",
      "description": "描述"
    }
  ]
}
```

4. **添加头像/背景图**

将图片放到 `public/assets/images/characters/` 目录。

5. **重新构建**

```bash
bun run build
```

### 2. 如何添加新页面

**步骤：**

1. **创建页面模板与路由**

在 `src/components/pages/` 创建 `NewPage.astro`（数据加载 + SEO meta + island），然后在三个 locale 目录下创建路由薄壳：

```astro
---
// src/pages/new-page.astro（en/ja 目录各放一份）
import NewPage from "@/components/pages/NewPage.astro";
---

<NewPage locale="zh-CN" pathname="/new-page" basePath="/new-page" />
```

2. **添加导航链接**

编辑 `src/components/layout/Navigation.tsx`：

```typescript
const navLinks = [
  // ...
  { href: "/new-page", key: "newPage" },
];
```

3. **添加翻译**

在 `src/i18n/messages/zh-CN/common.json` 中添加：

```json
{
  "navigation": {
    "newPage": "新页面"
  }
}
```

4. **（可选）添加元数据**

页面模板 frontmatter 里用 `createTranslator(locale, "common.metadata")` 生成 title/description 传给 `BaseLayout`。

### 3. 如何添加新语言

**步骤：**

1. **更新 locale 列表**

编辑 `src/i18n/index.ts`：`locales` 加入 `"ko"`，为每个 namespace 增加 ko 的静态 import。

2. **创建翻译文件**

复制 `src/i18n/messages/zh-CN/` 到 `src/i18n/messages/ko/`，翻译所有内容。

3. **创建数据文件**

复制 `src/data/characters/zh-CN/` 到 `src/data/characters/ko/`，翻译角色数据（tech/organizations/timeline/project 同理）。

4. **创建 ko 路由目录**

复制 `src/pages/en/` 为 `src/pages/ko/`，薄壳里的 locale 改为 `"ko"`。

5. **更新语言切换器**

编辑 `src/components/layout/Navigation.tsx` 的 locale 名称映射。`LanguageSwitcher` 组件本身是回调 props 设计，零改动。

### 4. 如何添加新的时间线事件

**步骤：**

1. **编辑时间线数据**

在 `src/data/timeline/zh-CN/` 下找到对应年份的文件（如 `2025.json`）：

```json
{
  "events": [
    {
      "id": "new-event-1",
      "date": "2025-12-01",
      "type": "milestone",
      "importance": "major",
      "title": "事件标题",
      "content": [{ "type": "paragraph", "text": "事件描述" }]
    }
  ]
}
```

2. **添加翻译**

复制到其他语言目录并翻译。

3. **重新构建**

```bash
bun run build
```

---

## 测试策略

### 单元测试（Vitest）

**覆盖范围：**

- 数据加载工具（`data-loader.ts`）
- 关系解析器（`relationship-parser.ts`）
- 图布局算法（`graph-layout.ts`）

**运行测试：**

```bash
bun run test:unit         # 交互式
bun run test:unit:run     # CI 模式
bun run test:unit:coverage # 覆盖率报告
```

### E2E 测试（Playwright）

**覆盖范围：**

- 首页和导航
- 角色列表和详情页
- 国际化切换

**运行测试：**

```bash
bun run test:e2e      # 运行 E2E 测试（build + astro preview + Playwright）
bun run test:e2e:ui   # UI 模式
```

---

## 安全措施

### 1. 内容安全策略（CSP）

配置在 `public/_headers`（由 Cloudflare Workers 静态资产下发）：

```
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; ...
X-Frame-Options: SAMEORIGIN
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
```

### 2. 静态站安全

- 线上没有 Node 运行时，攻击面只剩静态资产
- `/_astro/*` 内容哈希文件名，immutable 缓存
- 404 页 `noindex`，robots.txt 指向 sitemap

---

## 部署

### 构建

```bash
bun run build
```

**输出：**

- `dist/` - Astro 纯静态产物（HTML + `_astro/` 哈希资源）
- `dist/sitemap-index.xml` - 三语 sitemap（hreflang alternates）

### Cloudflare Workers 部署

`wrangler.jsonc` 声明静态资产目录与 404 处理；安全头与缓存规则在 `public/_headers`。完整说明见[部署指南](../docs/DEPLOYMENT.md)。本地验证：`bunx wrangler dev`（直接 serve `dist/`）。

```bash
# 在仓库根目录运行
docker build --pull -f weare-website/Dockerfile -t weare-esap .
docker run -p 3000:3000 weare-esap
```

### 健康检查

Docker 容器包含健康检查：

```yaml
healthcheck:
  test:
    [
      "CMD",
      "/nodejs/bin/node",
      "-e",
      "require('http').get('http://127.0.0.1:3000/', (r) => { process.exit(r.statusCode === 200 ? 0 : 1) })",
    ]
  interval: 30s
  timeout: 10s
  retries: 3
```

---

## 性能监控

项目已集成 Web Vitals 性能监控：

**监控指标：**

- **CLS** - 累积布局偏移
- **FID** - 首次输入延迟
- **FCP** - 首次内容绘制
- **LCP** - 最大内容绘制
- **TTFB** - 首字节时间
- **INP** - 交互到下次绘制

**查看数据：**

- 开发环境：浏览器控制台
- 生产环境：localStorage（`web-vitals` key）

---

## 贡献指南

参见 [CONTRIBUTING.md](../CONTRIBUTING.md) 了解如何为项目贡献代码。

---

## 许可证

- 代码：Apache License 2.0
- 内容：CC-BY 4.0

---

## 联系方式

- 官网：https://weare.esaps.net
- GitHub：https://github.com/The-ESAP-Project/WeAreESAP
- 邮件：apts-1547@esaps.net
