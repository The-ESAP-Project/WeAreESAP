# ESAP Stories | 逃离计划故事站

[![Astro](https://img.shields.io/badge/Astro-7-ff5d01)](https://astro.build/)
[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](https://www.apache.org/licenses/LICENSE-2.0)

支持交互式叙事的科幻故事阅读平台。

**https://story.esaps.net**

## 功能

- 交互式分支叙事 — 读者选择影响故事走向
- 章节解锁系统 — 阅读进度触发隐藏内容
- 探索场景 — 可交互的场景探索模式
- 多视角叙事 — 同一事件的不同角色视角
- 多语言 — 中文 / English / 日本語
- RSS 订阅 — `/rss.xml`、`/en/rss.xml`、`/ja/rss.xml`
- 阅读状态持久化 — 进度、选择、解锁内容本地存储

## 技术栈

| 分类     | 技术                                    |
| -------- | --------------------------------------- |
| 框架     | Astro 7（纯静态输出）+ React 19 islands |
| UI       | Tailwind CSS 4, Framer Motion           |
| 国际化   | 构建时取词（缺 key 构建失败）           |
| 搜索     | Fuse.js                                 |
| 代码质量 | Biome (lint + format), TypeScript       |
| 测试     | Vitest                                  |
| 字体     | LXGW WenKai, Yaku Han JP, Geist         |

## 开发

需要 Node.js **24.22.1 或更新的 24.x 安全版本**和 **bun 1.4+**。在仓库根目录先运行 `bun install --frozen-lockfile`，然后：

```bash
cd story-website

bun dev               # 启动开发服务器 (http://localhost:3001)
bun run build         # 生产构建 → dist/
bun run lint          # 代码检查
bun run lint:fix      # 自动修复
bun run format        # 格式化
bun run test:unit     # 单元测试 (watch)
bun run test:unit:run # 单元测试 (CI)
bun run deploy        # wrangler deploy（需要 Cloudflare 凭据）
```

## 项目结构

```
src/pages/              路由薄壳（zh-CN 默认无前缀，en/、ja/ 按语言前缀）
  stories/[slug]/       故事详情
  stories/[slug]/[chapterId]/   章节阅读（含视角变体）
  stories/[slug]/explore/[sceneId]/  场景探索
  characters/[id]/      角色页
  rss.xml / atom.xml    RSS / Atom 订阅（每语言一份）
  sitemap.xml.ts        hreflang 站点地图

src/components/pages/   页面模板与 React islands（阅读器、列表、探索）
src/i18n/               构建时取词 + 客户端 island 词表注入
src/lib/                数据加载、分支解析、解锁引擎、阅读状态

data/stories/
  shared/               语言无关数据 (注册表、结构元数据)
  zh-CN/ en/ ja/        各语言故事内容
```

## 许可证

代码部分基于 [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0) 许可。

故事内容基于 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 许可。

---

**向那卫星许愿** — The ESAP Project

部署方式与安全版本要求见[部署指南](../docs/DEPLOYMENT.md)。
