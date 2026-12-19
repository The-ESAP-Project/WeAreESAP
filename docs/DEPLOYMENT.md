# 部署与 Node.js 安全版本

三个站点共用仓库根目录的 `bun.lock` 和根 `package.json` 的 workspace 声明，包管理器为 [bun](https://bun.sh/)。安装依赖和 Docker 构建都以仓库根目录为入口。

## 版本基线

截至 2026-10-22，采用最新 LTS **Node.js 24.22.1**，最低允许 `>=24.22.1 <25`。根目录和三个站点的 `engines.node` 均声明该范围。`.nvmrc`、`.node-version` 和 CI 固定到 24.22.1。weare-website 的运行镜像、story-website 和 esap-ltd 的构建环境都依赖该基线；story-website 与 esap-ltd 是纯静态站（Astro），线上**没有 Node 运行时**，只有构建时使用。

[Node.js 2026-10-21 安全公告](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases)确认 CVE-2026-111497 为 Brotli 解码器越界写入，可能导致远程代码执行；修复版本为 22.23.4、24.22.1 和 26.12.1。本仓库选择最新 LTS 24.22.1，后续 24.x 补丁可通过 `engines` 约束。不要继续运行旧镜像中的 Node.js，也不要只更新 `@types/node` 就认为运行时已经修复。

## 本地开发与宿主机部署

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

使用其他版本管理器时，将 Node 设置为 `.node-version` 声明的版本（若管理器不自动识别该文件，需要显式配置）。裸机或进程管理器部署需要升级**实际启动应用的 Node 可执行文件**并重启进程；交互终端的 `node --version` 不能证明服务进程也已经更新。

weare-website 输出 monorepo standalone 包。手动部署时复制整个 `weare-website/.next/standalone/`，再把 `weare-website/.next/static/`、`weare-website/public/` 和 `weare-website/data/` 放到包内站点目录，保留根目录的 `node_modules` 和 workspace 结构。进入包内目录，用已修复的 Node 运行 `server.js`。原生依赖必须在与目标系统相同的 OS、架构和 libc 环境中构建；不要把 macOS 构建产物直接搬到 Linux。

story-website 是 Astro 纯静态站，构建产物为 `dist/`（见下文 Cloudflare Workers 段），不使用 standalone 输出。

## Cloudflare Workers（esap-ltd / story-website）

两个站均为 Astro 纯静态站，由 Cloudflare Workers 静态资产托管（各自的 `wrangler.jsonc`），安全头与缓存规则在各自 `public/_headers`，旧地址跳转在 `public/_redirects`（仅 story-website 需要，承接原 `/rss`、`/atom` redirect）。`.github/workflows/deploy.yml` 目前只覆盖 esap-ltd（push 到 master 时构建并执行 `wrangler deploy`）；story-website 的 CI 部署另行安排，过渡期手动执行 `bun --cwd story-website run deploy`。需要在仓库 Secrets 配置：

- `CLOUDFLARE_API_TOKEN` — 只需 Account 级 **Workers Scripts: Edit** 权限
- `CLOUDFLARE_ACCOUNT_ID`

API token 不含 DNS 权限，因此自定义域绑定（esap.ltd → Worker）在 Cloudflare dashboard 手动配置（Workers → esap-ltd → Domains & Routes）。部署完成后 Worker 立即可通过 `esap-ltd.<account>.workers.dev` 访问验证。本地验证：`bun --cwd esap-ltd run deploy` 或先 `bunx wrangler dev`（在 esap-ltd 目录）。

## Docker

weare-website 提供 Dockerfile，从仓库根目录运行（story-website 与 esap-ltd 为静态站，无 Docker 镜像）：

```bash
docker build --pull -f weare-website/Dockerfile -t weare-esap .

docker run -d --name weare-esap -p 3000:3000 weare-esap
```

构建镜像固定 `node:24.22.1-bookworm-slim`，运行镜像使用 `gcr.io/distroless/cc-debian12:nonroot`，从构建镜像复制官方 Node 24.22.1 可执行文件。两阶段均使用 Debian/glibc，保留 distroless 和非 root 运行。构建时直接执行最终镜像中的 Node 检查 `>=24.22.1 <25`，未达到安全基线则拒绝构建。2026-10-22 拉取的 `distroless/nodejs24-debian12:nonroot` 实际仍为 24.14.0，因此不再依赖该标签的 Node 更新进度。每次部署使用 `--pull` 拉取运行基础镜像，应用镜像仍须重新构建并替换已有容器。

健康检查使用无需 shell 的 exec 形式，读取容器的 `PORT`；默认 3000，也支持如 `-e PORT=3080 -p 3080:3080`。CI 为三个镜像分别验证实际 Node 版本及非默认端口下的容器健康状态。

```bash
docker run --rm weare-esap --version
docker exec weare-esap /nodejs/bin/node --version
docker inspect --format '{{.State.Health.Status}}' weare-esap
```

检查运行容器应为 Node.js 24.22.1 或更新的 24.x，健康状态应为 `healthy`，并访问首页、角色/章节页面和静态资源验证实际服务。

## Vercel（weare-website）

项目 Root Directory 为 `weare-website`，允许构建访问根目录与共享包。story-website 与 esap-ltd 不再使用 Vercel，已迁移至 Cloudflare Workers（见上文）。

[Vercel Node.js 版本文档](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)目前列出 24.x 和 22.x，最高为 24.x；平台仅允许选择主版本，补丁版本由 Vercel 自动分发。两个站点的 `engines.node: ">=24.22.1 <25"` 选择 Node 24 并覆盖项目中的旧主版本设置。

提交升级后需为两个项目创建新部署。检查构建日志中的 `node --version`，同时检查部署详情中的函数运行时版本或对应平台的安全补丁公告。仓库的 `engines` 声明和本地构建通过不能证明平台已经为函数分发补丁；如果实际运行时低于 24.22.1，应等待平台修复或先部署到已验证的 Docker/宿主机环境。旧部署不会因为代码里的版本约束改变而自动替换。

## 持续集成

GitHub Actions 从 `.nvmrc` 读取 Node 版本，依赖安装统一使用 bun（`bun install --frozen-lockfile`，锁文件为根目录 `bun.lock`）。`test.yml` 检查覆盖共享组件和三个站点的 Biome、`bun audit`、单元测试、生产构建。Playwright 运行 weare-website 的 Chromium、Firefox 和 Mobile Chrome 测试。`deploy.yml` 负责 esap-ltd 的 Cloudflare Workers 部署（见上文 Cloudflare 段）。

CI Action 版本：checkout 7.0.1、setup-node 7.1.0、upload-artifact 7.0.2、setup-bun v2、wrangler-action v3。Action 自身携带的 Node 补丁由 GitHub Runner 提供，与 `setup-node` 为项目安装的 Node 是两套运行时；GitHub 托管 Runner 的补丁状态仍需由平台保证。
