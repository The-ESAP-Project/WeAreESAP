# We Are ESAP | 向那卫星许愿

[![Astro](https://img.shields.io/badge/Astro-7-ff5d01)](https://astro.build/)
[![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](https://www.apache.org/licenses/LICENSE-2.0)

科幻世界观创作企划网站 — 角色档案、时间线、技术文档、关系图谱。

**https://weare.esaps.net**

## 功能

- 角色档案 — 详细的角色信息与背景故事
- 关系图谱 — 基于 ReactFlow + ELK 的交互式角色关系可视化
- 时间线 — 世界观重大事件的时间轴展示
- 全文搜索 — Fuse.js 客户端模糊搜索
- 多语言 — 中文 / English / 日本語
- 图片模糊占位 — 预生成 base64 blur placeholder，提升加载体验

## 技术栈

| 分类     | 技术                                            |
| -------- | ----------------------------------------------- |
| 框架     | Astro 7（纯静态站，Cloudflare Workers 托管）    |
| UI       | React 19 islands, Tailwind CSS 4, Framer Motion |
| 国际化   | 构建时取词（缺 key 构建失败）                   |
| 图谱     | ReactFlow + ELK (自动布局)                      |
| 搜索     | Fuse.js                                         |
| 代码质量 | Biome (lint + format), TypeScript               |
| 测试     | Vitest (单元) + Playwright (E2E)                |

## 开发

需要 Node.js **24.22.1 或更新的 24.x 安全版本**和 [bun](https://bun.sh/)（1.4+）。在仓库根目录运行 `nvm install && nvm use`、`bun install --frozen-lockfile`，然后：

```bash
cd weare-website

bun dev                    # 启动开发服务器（http://localhost:3000）
bun run build              # 生产构建 → dist/
bun run preview            # 本地预览 dist/（http://localhost:4321）
bun run lint               # 代码检查
bun run lint:fix           # 自动修复
bun run format             # 格式化
bun run test:unit          # 单元测试 (watch)
bun run test:unit:run      # 单元测试 (CI)
bun run test:unit:coverage # 单元测试覆盖率
bun run test:e2e           # E2E 测试 (Chromium + Firefox + Mobile Chrome)
bun run blur:generate      # 重新生成图片模糊占位
```

## 项目结构

```
src/
  pages/                Astro 路由（zh-CN 默认无前缀，en/ ja/ 前缀）
    characters/[id]/    角色详情（getStaticPaths 枚举）
    timeline/           时间线
    tech/               技术文档
    organizations/      组织档案

  components/
    pages/              页面模板（.astro）与页面 island
    character/          角色卡片、手风琴、详情页
    layout/             导航 island、Footer.astro
    ui/                 通用 UI 组件（Icon、BlurImage、LocaleLink）
    search/             全站搜索

  i18n/                 构建时取词 + 三语 messages JSON
  data/
    characters/
      shared/           语言无关数据 (基础属性)
      zh-CN/ en/ ja/    各语言角色传记
      relations/        角色关系定义
    timeline/           时间线数据

  lib/
    data-loader.ts        通用 JSON 加载 (支持 locale 回退)
    relationship-parser.ts  关系数据解析
    graph-layout.ts       ELK 图谱自动布局

scripts/
  generate-blur-placeholders.mjs  图片模糊占位生成 → src/data/
  generate-build-info.mjs         构建元数据生成 → src/data/
```

## 许可证

代码部分基于 [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0) 许可。

创作内容基于 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 许可。

---

**向那卫星许愿** — The ESAP Project

部署方式与安全版本要求见[部署指南](../docs/DEPLOYMENT.md)。
