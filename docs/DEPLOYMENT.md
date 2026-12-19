# 部署与 Node.js 安全版本

三个站点共用仓库根目录的 `bun.lock` 和根 `package.json` 的 workspace 声明，包管理器为 [bun](https://bun.sh/)。安装依赖以仓库根目录为入口。

## 版本基线

截至 2026-10-22，采用最新 LTS **Node.js 24.22.1**，最低允许 `>=24.22.1 <25`。根目录和三个站点的 `engines.node` 均声明该范围。`.nvmrc`、`.node-version` 和 CI 固定到 24.22.1。三个站点均为 Astro 纯静态站，线上**没有 Node 运行时**，Node 只在构建（本地与 CI）时使用。

[Node.js 2026-10-21 安全公告](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases)确认 CVE-2026-111497 为 Brotli 解码器越界写入，可能导致远程代码执行；修复版本为 22.23.4、24.22.1 和 26.12.1。本仓库选择最新 LTS 24.22.1，后续 24.x 补丁可通过 `engines` 约束。构建环境的 Node 通过 `.nvmrc` 与 CI 固定，交互终端的 `node --version` 不能证明 CI 实际使用的版本，以 workflow 声明为准。

## 本地开发与构建

```bash
# 仓库根目录
nvm install
nvm use
node --version # v24.22.1
bun install --frozen-lockfile
bun --cwd weare-website run build
bun --cwd story-website run build
bun --cwd esap-ltd run build
```

三个站点均构建出纯静态 `dist/` 目录，整目录部署即可，线上没有 Node 进程需要维护。`build` 脚本内置 prebuild 链（生成 build-info、blur placeholders、story 时间戳等构建期产物，均不入库）。

## Cloudflare Workers（三个站点）

三个站点均为 Astro 纯静态站，由 Cloudflare Workers 静态资产托管（各自目录下的 `wrangler.jsonc`，worker 名分别为 `weare-website`、`esap-stories`、`esap-ltd`），安全头与缓存规则在各自 `public/_headers`（CSP 不含静态站用不到的 `unsafe-eval`）。story-website 另有 `public/_redirects` 承接原 `/rss`、`/atom` 跳转。

`.github/workflows/deploy.yml` 在 push 到 master 时按 matrix 构建并执行 `wrangler deploy`，需要在仓库 Secrets 配置：

- `CLOUDFLARE_API_TOKEN` — 只需 Account 级 **Workers Scripts: Edit** 权限
- `CLOUDFLARE_ACCOUNT_ID`

API token 不含 DNS 权限，因此自定义域绑定（weare.esaps.net / story.esaps.net / esap.ltd → 对应 Worker）在 Cloudflare dashboard 手动配置（Workers → <site> → Domains & Routes）。部署完成后 Worker 立即可通过 `<name>.<account>.workers.dev` 访问验证。本地验证：`bun --cwd <site> run deploy`（需要凭据）或先 `bunx wrangler dev`（在站点目录，直接 serve `dist/`）。

## 持续集成

GitHub Actions 从 `.nvmrc` 读取 Node 版本，依赖安装统一使用 bun（`bun install --frozen-lockfile`，锁文件为根目录 `bun.lock`）；CI 按 `ci-${{ github.ref }}` 分组做 concurrency，同 ref 新推送取消仍在运行的旧 run。`test.yml` 检查覆盖共享组件和三个站点的 Biome、`bun audit`、单元测试、生产构建（三站均为静态产物，检查 `dist/index.html`）。Playwright 运行 weare-website 的 Chromium、Firefox 和 Mobile Chrome 测试（静态 webServer serve `dist/`）。`deploy.yml` 负责三个站点的 Cloudflare Workers 部署（见上文 Cloudflare 段）。

CI Action 版本：checkout 7.0.1、setup-node 7.1.0、upload-artifact 7.0.2、setup-bun v2、wrangler-action v3。Action 自身携带的 Node 补丁由 GitHub Runner 提供，与 `setup-node` 为项目安装的 Node 是两套运行时；GitHub 托管 Runner 的补丁状态仍需由平台保证。
