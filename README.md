# CampusLoop 循物管理端

Vue 3 + TypeScript + Vite 管理端。已提供登录、首页看板、用户管理、商品管理（含审核）、分类管理、订单管理、举报处理及交易数据统计。

## 本地启动

要求 Node.js >= 22.12，使用 npm 和已提交的 package-lock.json 锁定依赖。

```bash
npm ci
npm run dev
```

打开 http://127.0.0.1:5173。未登录会进入 `/login`。

开发请求 `/api` 默认由 Vite 代理到 `http://localhost:8082`。如需更换后端，复制 `.env.example` 为 `.env.local` 并修改 `VITE_API_PROXY_TARGET`。只有实际需要直连服务时才设置 `VITE_API_BASE_URL`，此时后端需配置 CORS；环境变量修改后重启开发服务器。

## 已对接接口

| 用途           | 请求                                 |
| -------------- | ------------------------------------ |
| 登录           | `POST /api/business/auth/login`      |
| 发送短信验证码 | `POST /api/business/auth/phone-code` |
| 后台分类列表   | `GET /api/admin/categories`          |
| 新增分类       | `POST /api/admin/categories`         |
| 完整修改分类   | `PUT /api/admin/categories/{id}`     |
| 删除分类       | `DELETE /api/admin/categories/{id}`  |

登录支持 `PHONE_CODE`、`PHONE_PASSWORD`、`USERNAME_PASSWORD`，每个请求只发送该模式所需字段。验证码为 6 位数字，有效期 60 秒；发送成功后按手机号倒计时，服务端仍是限流依据。未增加注册、刷新令牌、查询用户或注销接口。

管理端仅允许 `ADMIN` / `SUPER_ADMIN` 建立本地会话。实际权限必须继续由后端 `/api/admin/**` 校验。Token 由统一封装保存在 `sessionStorage`，当前标签页刷新后恢复，关闭标签页后清除；受保护请求自动携带 `Authorization: Bearer <token>`。会话失效由 HTTP 层通知装配层清理并回到登录页。

登录成功后进入 `/dashboard` 首页看板。桌面端侧栏和移动端导航抽屉底部显示头像、昵称和退出按钮。点击“退出登录”立即清理本地会话并返回登录页，不调用服务端注销。

## 运营菜单与接口

以 `CampusLoop-Backend/管理端接口文档.md` 为准，各运营接口均使用管理员会话。

| 菜单 / 路由                      | 接口及能力                                                                                        |
| -------------------------------- | ------------------------------------------------------------------------------------------------- |
| 首页看板 `/dashboard`            | `GET /api/admin/dashboard`；累计/当前状态概览和每日交易                                           |
| 用户管理 `/users`                | `GET /api/admin/users`、`GET /api/admin/users/{id}`；`PUT .../{id}/status` 与 `PUT .../{id}/role` |
| 商品管理 `/products`             | `GET /api/admin/items`、`GET .../{id}`；`POST .../{id}/force-off-shelf`                           |
| 订单管理 `/orders`               | `GET /api/admin/orders`、`GET .../{id}`；订单、支付、退款和不可变商品快照详情                     |
| 举报处理 `/reports`              | `GET /api/admin/reports`、`GET .../{id}`、`POST .../{id}/handle`                                  |
| 交易数据统计 `/trade-statistics` | `GET /api/admin/dashboard/trade-statistics`；期间支付、完成、退款和净支付金额                     |

用户/商品/订单/举报使用服务端分页（默认 20 条，最多 100 条），支持关键词、创建日期及模块筛选。操作原因必填、最多 500 字。改角色只允许超级管理员，不能授予超级管理员；状态变更保护自己、超级管理员和系统 AI。只有在售商品显示强制下架；订单占用冲突按服务端提示展示。举报驳回只记录结论，商品举报可联动下架、用户举报可联动封禁，订单举报仅记录结论。订单页只读，不直接修改资金状态。看板日期只影响每日数据，交易统计按各事件日期计算，默认北京时间最近七天，最长 366 天。

若新运营接口返回 404，请确认运行中的后端已包含 `system/dashboard`、`system/user`、`system/item`、`system/order`、`system/report`；举报功能需要按后端部署流程执行 V15 迁移。前端不执行数据库迁移。

`/categories` 为分类管理：查询全部启用/停用分类，按名称和状态在前端筛选及分页，默认按排序值和 ID 升序显示。支持新增、编辑名称/排序/启用状态和确认删除；修改时提交完整对象。名称必填、最多 64 字符，排序为 Java Integer 范围内的整数。被商品引用时，删除的 `409 CATEGORY_IN_USE` 按后端提示显示并保留记录。列表失败显示重试入口，保存失败保留弹窗和输入，提交时防止重复操作。需先启动 `8082` 后端才能使用真实数据。

## 商品管理与审核

商品管理的“商品状态”下拉框提供全部商品、待审核、在售、已驳回、已下架和已售出六个选项。选择后点击“查询”可与其他条件一起筛选，点击“重置”恢复全部商品。“待审核”选项显示全部待审商品数量。旧地址 `/product-reviews` 自动跳转到 `/products?status=PENDING_REVIEW` 并选中待审核。

待审商品可在操作栏选择“通过”或“驳回”，确认窗口展示商品信息和图片。提交时分别调用`POST /api/admin/content-reviews/{id}/approve`或`POST /api/admin/content-reviews/{id}/reject`，只发送必填的`reason`，最多 500 字符。成功后商品变为`ON_SALE`或`REJECTED`并移出待审列表。状态冲突时刷新列表，网络失败时保留输入。完整图片 URL 直接展示，旧对象键通过`VITE_ITEM_IMAGE_BASE_URL`解析。未配置图片源时显示图片暂不可用。

## 目录与依赖边界

```text
src/
├─ app/                 # 根组件、bootstrap、应用错误页
├─ api/auth/            # 两个后端接口和 DTO
├─ api/category/        # 分类增删改查接口和 DTO
├─ api/product-review/  # 待审商品、批准与驳回接口和 DTO
├─ api/{user,product,order,report,dashboard}/ # 管理端运营 API 与 DTO
├─ layouts/             # 认证布局、后台布局和管理菜单配置
├─ modules/auth/        # 认证页面、组件、composable、store、适配与领域类型
├─ modules/user/        # 用户管理页面与路由
├─ modules/product/     # 商品管理页面与路由
├─ modules/category/    # 分类页面、表单、组合式函数、模型和适配
├─ modules/product-review/ # 商品审核弹窗、操作流程、模型和适配
├─ modules/{dashboard,order,report}/ # 运营统计、订单查询和举报处理
├─ router/              # 路由汇总、元信息、鉴权守卫
├─ services/http/       # Axios、拦截器、统一错误
├─ shared/              # 复用品牌与列表容器、常量、主题样式、通用响应类型
├─ store/               # 唯一 Pinia 实例
└─ test/                # 测试环境
```

依赖按 `app → modules → api → services/http` 使用，共享能力由 `shared` 提供。Ant Design Vue 按需统一注册在 `app/bootstrap.ts`，主题由 `shared/styles/theme.ts` 和全局 CSS 变量集中管理。新增模块遵循 `Agents.md`，暂不创建无使用方的空目录。

## 检查与构建

```bash
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
```

测试覆盖三个登录请求契约、错误响应、Bearer 注入、401、会话持久化与角色、路由守卫、短信倒计时和表单提交，以及分类 API、表单、筛选、保存、删除冲突、加载失败重试与并发读取。

生产部署上传 `dist/`，静态服务器需将 SPA 页面回退到 `index.html`，并把 `/api` 转发到后端；Vite 开发代理不参与生产部署。也可在构建时设置 `VITE_API_BASE_URL`，并由后端允许对应生产域名跨域。
