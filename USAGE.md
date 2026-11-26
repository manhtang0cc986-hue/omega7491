# 使用教程

本仓库基于开源项目 [AFFiNE](https://affine.pro) 二次开发，是一款隐私优先、本地优先的一体化知识库工具（文档 + 白板 + 多维表格），并额外集成了 **AI BYOK（Bring Your Own Key）多模型** 能力，支持接入 OpenAI、Anthropic、Gemini、Fal 及兼容自定义端点的模型（如 DeepSeek、通义千问等）。

仓库地址：<https://github.com/manhtang0cc986-hue/omega19471>

---

## 目录

- [环境要求](#环境要求)
- [本地开发](#本地开发)
- [自托管部署（Docker）](#自托管部署docker)
- [配置 AI BYOK 密钥](#配置-ai-byok-密钥)
- [测试与代码检查](#测试与代码检查)
- [常见问题](#常见问题)
- [相关文档](#相关文档)

---

## 环境要求

| 工具 | 版本 | 说明 |
| --- | --- | --- |
| Node.js | 22.x（见 [`.nvmrc`](.nvmrc)） | 建议用 `fnm` / `nvm` 按 `.nvmrc` 安装 |
| Yarn | 4.x（Corepack 管理） | 运行 `corepack enable` 后 `yarn -v` 应输出 `4.x` |
| Rust | 见 [`rust-toolchain.toml`](rust-toolchain.toml) | 通过 [rustup](https://rustup.rs/) 安装，首次构建时会自动装好指定版本 |
| Docker + Docker Compose | 最新稳定版 | 仅自托管部署需要 |

## 本地开发

```bash
# 1. 克隆仓库
git clone https://github.com/manhtang0cc986-hue/omega19471.git
cd omega19471

# 2. 启用 Yarn 4（Corepack 随 Node.js 自带）
corepack enable

# 3. 安装依赖（同时会执行 yarn affine init 等 postinstall 脚本）
yarn install

# 4. 构建前端原生模块（首次构建耗时较久）
yarn affine @affine/native build

# 5. 如需云端功能（账号、同步、协作、AI），再构建服务端原生模块
yarn affine @affine/server-native build

# 6. 启动开发服务器
yarn dev
```

`yarn dev` 会提示选择要运行的包，日常开发选 `@affine/web` 即可，浏览器打开 <http://localhost:8080>。也可以用参数跳过选择：

```bash
yarn dev -p @affine/web
```

其他可选目标：`@affine/server`（本地服务端）、`@affine/electron`（桌面端）、`@affine/mobile`、`@affine/admin`、`@affine/ios`、`@affine/android`。

只跑 `@affine/web` 即可满足大部分编辑器/界面开发需求（数据存在浏览器本地）；如果要开发**云端功能**（账号、同步、协作、AI），需要额外启动本地服务端，参见 [`docs/developing-server.md`](docs/developing-server.md)。

## 自托管部署（Docker）

生产/自托管部署推荐直接用 Docker Compose，参考 [`.docker/selfhost/DEPLOY.md`](.docker/selfhost/DEPLOY.md)，简要步骤：

```bash
cd .docker/selfhost
mkdir -p config data/storage data/postgres
cp config.json.example config/config.json

# 编辑 config/config.json，至少确认：
#   - copilot.enabled: true
#   - copilot.byok.enabled: true
#   - copilot.byok.allowedProviders: 按需填写 openai / anthropic / gemini / fal
#   - server.externalUrl: 改成你的公网访问地址

docker compose up -d
```

首次启动后访问 `http://localhost:3010` 完成初始化。

若要部署本仓库改动过的代码而非官方镜像，可参考 `DEPLOY.md` 中的「从源码构建部署」一节，自行构建镜像或产物后替换 `compose.yml` 中的 `image` 配置。

> 仓库内也附带了 [`render.yaml`](render.yaml)，可以直接在 [Render](https://render.com/) 上一键部署。

## 配置 AI BYOK 密钥

1. 登录 AFFiNE
2. 进入 **工作区设置 → 集成 → AI BYOK**
3. 点击 **添加密钥**，为每个 Provider（openai / anthropic / gemini / fal）填入 API Key 并选择可用模型
4. 可添加多个密钥，拖拽调整优先级；接入 DeepSeek、通义千问等 OpenAI 兼容 API 时，在添加密钥时开启「自定义端点」
5. 配置完成后，AI 聊天输入框左侧偏好设置会出现 **Model** 菜单，可随时切换模型（`Auto` 按优先级自动选择，或指定某个密钥/模型）

## 测试与代码检查

```bash
# 单元测试（Vitest）
yarn test

# E2E 测试（Playwright，首次需先安装浏览器）
npx playwright install
yarn workspace @affine-test/affine-local e2e   # 纯 Web，不需要服务端
yarn workspace @affine-test/affine-cloud e2e   # 需要本地服务端

# lint + 格式检查
yarn lint
yarn lint:fix   # 自动修复

# TypeScript 类型检查
yarn typecheck
```

## 常见问题

- **`yarn install` 报 Node/Yarn 版本错误** — 确认 `node -v` 与 [`.nvmrc`](.nvmrc) 一致，并且 `corepack enable` 已执行（`yarn -v` 应为 `4.x`）。
- **原生模块构建失败** — 参考 [`docs/BUILDING.md`](docs/BUILDING.md#troubleshooting) 的故障排查章节。
- **拉取最新代码后启动报错** — 依赖或 Rust 绑定可能变了，重新执行 `yarn install` 与 `yarn affine @affine/native build`。
- **AI 聊天里没有模型选项** — 确认 `copilot.enabled` 与 `copilot.byok.enabled` 均为 `true`，且已在工作区 BYOK 设置中添加至少一个密钥和模型。
- **AI 请求失败** — 在 BYOK 设置中点击「测试连接」验证密钥；检查自定义端点 URL 是否正确；查看服务端日志 `docker compose logs -f affine`。

## 相关文档

- [`docs/BUILDING.md`](docs/BUILDING.md) — 完整的 Web 端构建/开发指南（英文）
- [`docs/developing-server.md`](docs/developing-server.md) — 本地服务端（云端功能）开发
- [`docs/building-desktop-client-app.md`](docs/building-desktop-client-app.md) — 桌面客户端构建
- [`.docker/selfhost/DEPLOY.md`](.docker/selfhost/DEPLOY.md) — 自托管部署与 AI BYOK 配置详解
- [`docs/contributing/tutorial.md`](docs/contributing/tutorial.md) — 代码库结构导览
- [`DIFFERENCES.md`](DIFFERENCES.md) — 本项目与官方 AFFiNE 的具体区别、优先功能说明
