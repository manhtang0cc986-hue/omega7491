# AFFiNE 自托管部署（含 AI BYOK 多模型）

## 1. 准备配置

```bash
cd .docker/selfhost
mkdir -p config data/storage data/postgres
cp config.json.example config/config.json
```

编辑 `config/config.json`，至少确认：

- `copilot.enabled`: `true`
- `copilot.byok.enabled`: `true`
- `copilot.byok.allowedProviders`: 按需填写 `openai` / `anthropic` / `gemini` / `fal`
- `server.externalUrl`: 改成你的公网访问地址

## 2. 启动服务

```bash
docker compose up -d
```

首次启动后访问：`http://localhost:3010`

## 3. 配置 AI 密钥（BYOK）

1. 登录 AFFiNE
2. 进入 **工作区设置 → 集成 → AI BYOK**
3. 点击 **添加密钥**
4. 为每个 Provider 填入 API Key，并选择可用模型
5. 可添加多个密钥，拖拽调整优先级

支持的 Provider：

| Provider | 说明 |
|----------|------|
| openai | OpenAI 及兼容 API |
| anthropic | Claude |
| gemini | Google Gemini |
| fal | 图像生成 |

自定义端点：在添加密钥时开启「自定义端点」，可接入 DeepSeek、通义千问等 OpenAI 兼容 API。

## 4. 聊天中切换模型

配置 BYOK 密钥后，在 AI 聊天输入框左侧偏好设置中会出现 **Model** 菜单，可随时切换模型。

- **Auto**：按密钥优先级自动选择
- 指定模型：使用对应 BYOK 密钥和模型

## 5. 从源码构建部署

若使用本仓库修改后的代码：

```bash
# 安装依赖
corepack enable
yarn install

# 构建服务端 native 模块
yarn affine @affine/server-native build

# 初始化数据库
yarn affine server init

# 开发模式启动
yarn affine server dev
yarn dev
```

生产环境建议使用官方 Docker 镜像，或将构建产物打包进自定义镜像。

## 6. 常见问题

**聊天里没有模型选项？**

- 确认 `copilot.enabled` 和 `copilot.byok.enabled` 已开启
- 确认已在工作区 BYOK 设置中添加至少一个密钥和模型

**AI 请求失败？**

- 在 BYOK 设置中点击「测试连接」验证密钥
- 检查自定义端点 URL 是否正确
- 查看服务端日志：`docker compose logs -f affine`
