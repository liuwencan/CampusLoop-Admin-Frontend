# CampusLoop Frontend 工程规范

本文档是 CampusLoop Frontend 的项目级开发约定。所有新增功能、重构和代码评审都应以本文档为基准。当前项目已完成 Vite、Vue 3、Ant Design Vue、Pinia、Vue Router、Axios 基线，以及认证页面、认证 API 和会话管理；后续业务应在这套边界上继续扩展。

## 1. 技术栈

### 核心技术

- **Vue 3**：使用 Composition API 和 `<script setup lang="ts">` 编写组件。
- **TypeScript**：业务代码、接口模型、组件 Props/Emits 和状态均使用明确类型，避免 `any`。
- **Vite**：负责本地开发、构建和环境变量管理。
- **Ant Design Vue**：主要 UI 组件库。优先使用组件库能力，统一主题、表单、表格、反馈和响应式行为。
- **Pinia**：全局状态管理。仅保存跨页面、跨组件共享且需要持久化或集中协调的状态。
- **Vue Router**：负责页面路由、嵌套路由、路由元信息和登录鉴权守卫。

### 配套基础设施

- **Axios**：统一 HTTP 客户端、请求/响应拦截、错误归一化和鉴权处理。
- **ESLint + Prettier**：统一代码质量和格式。
- **Vitest + Vue Test Utils**：为工具函数、组合式函数、状态和关键业务组件提供单元测试。

如果后续实际安装的库与本文档不同，应先更新本文档和依赖清单，再继续扩展业务代码。不要在单个功能中引入新的 UI、请求或状态管理方案。

## 2. 架构原则

1. **按业务模块拆分，而不是按文件类型堆放。** 页面和业务状态放在 `src/modules/<domain>`；后端接口统一放在 `src/api/<domain>`，按业务域组织。
2. **依赖方向单向。** `app -> modules -> api -> services/http`，共享能力由 `shared` 提供；`api` 和 `shared` 不得反向依赖业务模块，业务模块之间通过明确的公共契约协作。
3. **页面负责组合，组件负责展示，服务负责副作用。** 页面不直接拼接 Axios 请求，不在模板中堆叠复杂业务判断。
4. **全局能力集中管理。** 路由、Pinia、HTTP 客户端、主题和错误处理分别由各自入口负责，禁止在业务组件中重复初始化。
5. **共享代码必须有真实复用场景。** 只被一个模块使用的组件、类型或工具留在模块内部，避免过早抽象成全局依赖。
6. **边界清晰、可替换。** UI 组件不直接依赖后端返回结构；通过 API 类型和适配函数隔离接口变化。

## 3. 推荐目录结构

```text
CampusLoop-Frontend/
├─ public/                         # 不参与打包处理的静态资源
├─ src/
│  ├─ app/                         # 应用装配层，不承载具体业务
│  │  ├─ App.vue                   # 根组件
│  │  └─ bootstrap.ts              # 插件、主题和全局能力初始化
│  ├─ main.ts                      # 创建并挂载 Vue 应用
│  ├─ assets/                      # 会被 Vite 处理的图片、字体等资源
│  ├─ layouts/                     # 页面布局，如主布局、登录布局
│  ├─ api/                          # 后端接口层，按后端业务域组织
│  │  ├─ auth/                      # 认证相关接口
│  │  │  ├─ auth.api.ts
│  │  │  └─ auth.dto.ts              # 后端请求/响应 DTO
│  │  ├─ user/                      # 用户相关接口
│  │  └─ index.ts                   # 对外 API 汇总（按需导出）
│  ├─ modules/                     # 按领域拆分的业务模块
│  │  └─ <domain>/
│  │     ├─ components/            # 只服务于该领域的组件
│  │     ├─ composables/           # 只服务于该领域的组合式函数
│  │     ├─ pages/                 # 路由页面级组件
│  │     ├─ stores/                # 只服务于该领域的 Pinia store
│  │     ├─ types/                 # 该领域的类型和接口
│  │     └─ index.ts               # 模块对外暴露的最小公共入口
│  ├─ router/                      # Vue Router 实例、路由表和守卫
│  │  ├─ index.ts
│  │  ├─ routes.ts
│  │  └─ guards.ts
│  ├─ services/                    # 跨模块基础设施和外部服务
│  │  └─ http/                     # Axios 实例、拦截器、错误模型
│  ├─ store/                       # 全局 Pinia 状态，仅放跨模块状态
│  └─ shared/                      # 跨业务复用且无领域归属的能力
│     ├─ components/               # 通用组件
│     │  ├─ base/                  # 二次封装的基础控件
│     │  └─ business/              # 多个模块共同使用的业务组件
│     ├─ composables/              # 跨模块通用的组合式函数
│     ├─ constants/                # 跨模块常量和枚举
│     ├─ directives/               # 全局自定义指令
│     ├─ styles/                   # 全局样式、Ant Design Vue 主题变量
│     ├─ types/                    # 全局类型、分页和通用响应模型
│     └─ utils/                    # 无业务副作用的通用工具函数
├─ .env.example                    # 环境变量模板，不放真实密钥
├─ index.html
├─ package.json
├─ tsconfig.json
├─ vite.config.ts
└─ Agents.md
```

### 业务模块示例

以用户认证为例，页面和前端业务状态放在 `src/modules/auth`，后端接口单独放在 `src/api/auth`：

```text
src/api/auth/
├─ auth.api.ts                     # 登录、刷新令牌、退出登录请求
└─ auth.dto.ts                     # 后端请求参数和响应 DTO

src/modules/auth/
├─ components/LoginForm.vue        # 认证领域组件
├─ pages/LoginPage.vue             # 路由页面
├─ stores/auth.store.ts            # 当前用户和令牌相关状态
├─ types/auth.types.ts             # 前端认证领域模型
└─ index.ts                        # 对外导出页面、路由或必要契约
```

新增领域时复制这个边界，不要把所有页面、请求和状态分别集中到全局 `views`、`api`、`store` 目录。只有跨模块共享的内容，才提升到 `components`、`composables`、`services` 或全局 `store`。

## 4. 各层职责与约束

### App 与入口层

- `main.ts` 只负责创建 Vue 应用、注册 Pinia、Router、Ant Design Vue 和挂载根组件。
- 复杂初始化放入 `app/bootstrap.ts`，避免入口文件变成“万能文件”。
- `App.vue` 只负责根级布局、全局通知容器和路由出口，不承载具体业务流程。

### 路由层

- 路由按业务模块拆分，再由 `router/routes.ts` 汇总。
- 使用 `meta.requiresAuth`、`meta.layout` 等元信息表达路由需求。
- 登录鉴权、权限和页面标题统一放在 `router/guards.ts`，页面组件不得自行重复判断。
- 页面组件通过路由参数获取标识，并在页面或领域 composable 中加载数据。

### 状态层

- Pinia store 只保存需要跨组件或跨页面共享的状态，例如当前用户、权限、应用配置和全局字典。
- 表单输入、弹窗开关、单页临时筛选条件优先使用组件本地 `ref/reactive`。
- 每个 store 一个文件，使用 `defineStore` 和明确的 State/Getters/Actions 类型。
- 令牌等敏感信息遵循后端安全方案；持久化必须通过统一插件或封装，禁止在任意组件中直接操作 `localStorage`。

### API 与服务层

- 所有后端接口定义和请求函数放在 `src/api/<domain>`，按认证、用户等业务域组织；页面和业务模块不得直接调用 Axios。
- 所有 API 请求经过 `services/http` 的统一 Axios 实例，由它处理 base URL、超时、鉴权、拦截器和通用错误归一化。
- API 函数只负责请求参数、调用 HTTP 客户端和返回数据，不直接修改 Pinia 或页面状态。
- 后端 DTO 与前端领域模型分离；接口字段变化在 API 适配层转换，避免后端结构渗透到 UI。
- 错误提示由统一错误处理策略决定，避免每个页面复制一套 `try/catch` 提示文本。

### 组件层

- `shared/components/base` 只封装通用交互和视觉规范，不依赖任何具体业务。
- `shared/components/business` 可包含跨模块业务语义，但必须有至少两个使用方。
- 组件通过 Props、Emits 和插槽通信，禁止通过隐式全局变量互相修改内部状态。
- 优先使用 Ant Design Vue 的可访问控件和设计令牌，不在业务页面重复实现表格、表单、弹窗等基础能力。

## 5. 命名、导入和样式规范

- Vue 组件使用 `PascalCase`，如 `UserTable.vue`；组合式函数使用 `useXxx`；store 使用 `xxx.store.ts`。
- 普通变量和函数使用 `camelCase`，常量使用有语义的 `UPPER_SNAKE_CASE`。
- 类型和接口使用 `PascalCase`，避免使用无语义的 `Data`、`Info` 作为核心模型名称。
- 使用 `@/` 指向 `src` 的路径别名，禁止超过两层的相对路径导入。
- 页面样式优先使用 `<style scoped>`；跨页面的变量、重置和主题放入 `src/shared/styles`。
- 不在组件中硬编码 API 地址、接口路径、权限字符串、颜色和重复文案；接口路径由 `src/api` 管理，其他配置放入对应常量或主题配置。

## 6. 新功能开发流程

1. 先确定功能所属领域，在 `src/modules/<domain>` 下建立页面和业务状态边界。
2. 在 `src/api/<domain>` 定义后端 DTO 和 API 契约，再实现前端领域模型、store、composable、组件和页面。
3. 将领域路由接入 `router/routes.ts`，需要登录或权限时补充路由元信息。
4. 只有确认存在跨模块复用时，才把代码提升到全局共享目录。
5. 为关键状态、工具函数和核心交互补充测试，并在提交前执行类型检查、Lint、构建和测试。

## 7. 质量基线

- TypeScript 类型检查必须通过，不以关闭规则或扩大 `any` 范围解决问题。
- ESLint 和 Prettier 必须通过，提交内容不包含调试日志、真实密钥或本地环境文件。
- 生产构建必须成功，路由懒加载和错误页应覆盖主要入口。
- 公共组件和全局状态的修改需要检查所有引用方，避免通过修改共享接口影响其他模块。
- 每个提交围绕一个清晰目的，提交信息使用统一格式，例如 `feat(auth): add login flow`、`fix(router): guard expired session`。

## 8. 当前初始化顺序

工程基线和认证模块已经建立。新增业务或继续扩展时，按以下顺序执行：

1. 在 `src/api/<domain>` 定义后端 DTO、接口路径和响应契约。
2. 在 `src/modules/<domain>` 建立页面、组件、领域模型、composable 和 store。
3. 将模块路由接入 `src/router`，需要登录或权限时补充路由元信息和守卫测试。
4. 为关键状态、接口错误和用户流程补充测试，并执行 `npm run typecheck`、`npm run lint`、`npm test` 和 `npm run build`。
5. 在出现真实复用需求后再扩展全局组件和工具，持续保持模块低耦合。

## 9. 管理端当前落地约定

- 本仓库为 `CampusLoop-Admin-Frontend`，使用 Node.js >= 22.12 与 npm；依赖锁定在 `package-lock.json`，新环境执行 `npm ci`。
- Vue Test Utils 使用 `~2.4.6`，保持测试工具的间接依赖与当前 Node.js 基线兼容。
- `app/bootstrap.ts` 是插件注册入口：统一注册唯一的 Pinia、Router、使用中的 Ant Design Vue 组件，并装配 HTTP 会话回调；不要在页面重复注册。
- `shared/styles/theme.ts` 维护 Ant Design Vue 令牌，`shared/styles/main.css` 维护全局样式变量。组件使用令牌或 CSS 变量，不直接新增颜色值。
- 当前认证 API 仅包含登录和发送手机验证码，不实现注册、刷新令牌、资料查询或服务端注销。登录仅允许 `ADMIN`、`SUPER_ADMIN` 角色建立本地会话，后端仍是最终权限校验方。
- 认证 DTO 位于 `api/auth`，前端会话类型位于 `modules/auth/types`，映射集中在 `modules/auth/auth.adapter.ts`。API 层不导入业务模块。
- Token 和最小用户资料仅通过 `modules/auth/stores/auth.storage.ts` 持久化至 `sessionStorage`，不保存密码或验证码。关闭标签页后会话清除。侧栏底部的“退出登录”仅清除本地会话并返回登录页。
- 统一响应在 `services/http` 校验和归一化。公开认证请求不携带旧 Token，登录失败的 401 不触发全局会话跳转；受保护请求的 401 统一清理会话并返回登录页。
- `/login` 为登录页，`/` 默认跳转 `/dashboard` 首页看板；所有管理模块通过 `AdminLayout.vue` 嵌套路由共享侧栏与顶部栏，均需管理员会话。新业务通过自身领域路由接入 `router/routes.ts`；未知地址进入 404 页，登录回跳只接受存在的站内路由。
- 管理端导航配置放在 `layouts/admin.navigation.ts`，选中状态由当前路由派生；移动端改用抽屉菜单。品牌组件及列表页面容器已有真实跨模块使用方，统一放在 `shared/components/base`。
- 运营接口以《管理端接口文档.md》为准：`dashboard` 提供看板和交易统计，`user` 提供用户分页/详情/账号状态/角色，`product` 提供全量商品和强制下架，`order` 提供全量订单与快照只读详情，`report` 提供举报列表/详情/处理。API DTO 与领域类型、适配分离；`shared` 的通用列表、详情和原因确认组件不得导入领域模块。
- 用户、商品、订单、举报列表使用服务端分页和筛选，日期仅过滤创建时间。统计默认北京时间最近 7 天、最长 366 天，累计看板与期间统计分别展示。用户状态变更保护自己、超级管理员和 AI；改角色仅超级管理员可见；商品下架仅在售可操作；举报联动必须匹配目标类型，驳回只允许 NONE。后端仍负责最终权限、状态与事务校验。
- `/categories` 为受管理员守卫保护的分类管理，接口放在 `api/category`，业务类型、适配、表单与列表状态放在 `modules/category`。已接入分类查询、新增、完整更新和删除；筛选与分页为本地状态，不存全局 store。分类被商品引用时保留服务端删除冲突提示，不从界面移除记录。`ManagementPage` 提供可选标题操作、列表补充信息和内容插槽，默认行为仍用于用户与商品页面。
- `/product-reviews` 为商品审核，API 位于 `api/product-review`，页面、详情审核表单、适配和临时状态位于 `modules/product-review`。仅查询待审商品；通过和驳回均提交必填的 `reason`（最多 500 字符），商品状态与审核记录 decision 分开处理。审核成功移出待审列表，状态冲突刷新；网络失败保留表单。图片完整 URL 直接使用，旧对象键通过 `VITE_ITEM_IMAGE_BASE_URL` 解析，不硬编码存储服务地址。
- 开发环境代理 `/api` 到 `http://localhost:8082`，通过 `.env.example` 说明配置。生产环境需单独配置 API 反向代理和 SPA 回退，不依赖 Vite 的开发代理。
- 新增目录必须有实际用途；目前不预建无使用方的 `shared/components/business`、全局字典或其他业务模块。表单、验证码倒计时等单页状态留在领域 composable。
- 提交前额外执行 `npm run format:check`；关键接口契约、状态、鉴权和表单交互测试与源文件相邻放置。
