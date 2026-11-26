# 本项目与官方 AFFiNE 的区别

本仓库基于官方 [toeverything/AFFiNE](https://github.com/toeverything/AFFiNE) 的 `canary` 分支（`0.27.0`）二次开发。绝大部分代码与官方完全一致，改动集中在**服务端 AI Copilot 模块**，围绕「自托管场景下如何更好地使用自己的模型」这一个方向展开。以下改动均已与官方仓库逐文件比对确认。

## 优先功能：自托管 AI 的可用性

官方 AFFiNE 已经具备 BYOK（Bring Your Own Key，自带密钥）的基础设施——用户可以在工作区设置里添加 OpenAI / Anthropic / Gemini / Fal 等 Provider 的 API Key。本项目在这个基础上，把优先级放在**让自托管用户真正把自己配置的模型用起来**，具体做了以下增强：

### 1. AI 聊天里的「模型」切换菜单

- 新增文件：[`packages/backend/server/src/plugins/copilot/byok/route-options.ts`](packages/backend/server/src/plugins/copilot/byok/route-options.ts)、[`packages/backend/server/src/plugins/copilot/runtime/byok-selection.ts`](packages/backend/server/src/plugins/copilot/runtime/byok-selection.ts)
- 官方版本里，BYOK 密钥配置好之后由系统按策略自动选择使用哪个模型，用户无法在聊天界面里手动指定。本项目把已启用的 BYOK 档案（profile）和模型枚举出来，暴露成聊天输入框旁的 **Model** 菜单，用户可以为每一次对话手动选择「用哪个密钥的哪个模型」，也可以选 `Auto` 交给系统按优先级自动挑选。
- 对于图片生成场景，`byok-selection.ts` 还专门做了「只输出图片」模型的优先匹配，避免选中那些只是「顺带能出图」的多模态聊天模型。

### 2. AI 幻灯片生成工具（`slides_create`）

- 新增文件：[`packages/backend/server/src/plugins/copilot/tools/slides-create.ts`](packages/backend/server/src/plugins/copilot/tools/slides-create.ts)（官方仓库中不存在此文件）
- 让 AI 助手可以直接根据一个主题/一段素材，生成一份 AFFiNE Frame 演示大纲（可在 edgeless 画布上预览、插入为多张 Frame），相当于「一句话生成 PPT」。

### 3. AI 图片生成工具（`image_create`）

- 新增文件：[`packages/backend/server/src/plugins/copilot/tools/image-create.ts`](packages/backend/server/src/plugins/copilot/tools/image-create.ts)（官方仓库中不存在此文件）
- 让 AI 助手可以根据文字描述直接生成图片并在聊天里内联展示，和上面的模型选择器配合，实际调用的是用户在 BYOK 里配置的图片模型（如 `fal`）。

### 4. `code_artifact` 工具增强

- [`packages/backend/server/src/plugins/copilot/tools/code-artifact.ts`](packages/backend/server/src/plugins/copilot/tools/code-artifact.ts) 在官方版本基础上做了扩展（与官方同名文件相比新增约 190 字节的逻辑），并在工具描述中明确与新增的 `slides_create` 做了职责区分（画布 PPT 用 `slides_create`，代码产物用 `code_artifact`），避免 AI 选错工具。

### 5. 中文自托管部署文档

- 新增 [`.docker/selfhost/DEPLOY.md`](.docker/selfhost/DEPLOY.md)（官方仓库不存在此文件），完整用中文说明了如何用 Docker Compose 自托管、如何在设置里配置多个 BYOK 密钥并调整优先级、如何在聊天里切换模型，以及常见问题排查。
- 本仓库另附 [`USAGE.md`](USAGE.md)，覆盖从零开始的本地开发、构建、自托管部署全流程。

## 已包含、但源自官方基础设施（非本项目新增）的功能

这两项经常被问到，特别说明一下：**它们本来就在官方 AFFiNE 里，本仓库照单全收，不是本项目加的，但确实是本项目重点依赖的能力**：

- **后台管理面板的语言切换** — [`packages/frontend/admin/src/modules/nav/language-switcher.tsx`](packages/frontend/admin/src/modules/nav/language-switcher.tsx)，挂载在管理后台侧边栏，支持约 29 种语言（含简体/繁体中文、英、日、韩、法、德、俄等），切换后调用 `I18n.changeLanguage()` 并持久化到 `localStorage`。
- **第三方模型自定义请求地址（Endpoint）** — 工作区设置 → AI BYOK → 添加密钥，选择 OpenAI 类型并勾选「使用自定义端点」后会出现 URL 输入框（[`add-key-modal.tsx`](packages/frontend/core/src/desktop/dialogs/setting/workspace-setting/byok/add-key-modal.tsx)），可填入 DeepSeek、通义千问等任意兼容 OpenAI 协议的第三方地址；该值会一路传到后端 [`resolver.ts`](packages/backend/server/src/plugins/copilot/byok/resolver.ts) 的 `endpoint.url` 字段，用于构造真实请求，不是占位控件。本项目新增的「模型切换菜单」（见上文第 1 点）正是建立在这个字段之上——选完自定义端点的模型后，才能在聊天里被选中使用。

## 没有变化的部分

- 编辑器内核（BlockSuite）、文档/白板/多维表格等核心产品能力、账号与同步机制、桌面/移动端客户端：与官方一致，未做改动。
- BYOK 密钥管理本身（增删密钥、Provider 支持范围、自定义端点开关）：沿用官方实现，本项目只是在其结果之上增加了「选择用哪个」的能力。

## 一句话总结

> 官方 AFFiNE 提供了「能不能接自己的模型」（BYOK 基础设施），本项目把重点放在「接进来之后好不好用」——聊天里能手动选模型、能一句话出 PPT、能直接生成图片，并配了一份中文自托管教程，降低国内用户自建部署的门槛。
