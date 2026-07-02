# 程序结构备注

更新时间：2026-07-02

本文档记录当前程序的真实结构和维护备注。它不是早期规划，而是按照现在已经实现的代码整理，方便后续继续开发、排查问题、部署和交接。

## 一、项目总览

项目根目录：`qinlife-miniapp/`

当前程序由四部分组成：

| 目录 | 作用 | 是否线上使用 |
| --- | --- | --- |
| `miniprogram/` | 微信小程序端，用户实际使用的 App | 是 |
| `server/` | NestJS 后端 API，提供内容、登录、咨询、订单、上传、后台接口 | 是 |
| `admin/` | Web 管理后台，浏览器访问 `/admin/` | 是 |
| `website/` | 宣传展示页，独立 HTML/CSS/JS 页面 | 是 |
| `deploy/` | 阿里云服务器部署脚本、Nginx 配置、环境变量示例、清理脚本 | 是 |
| `docs/` | 项目文档、验收清单、结构备注 | 维护用 |

核心线上域名：

| 域名 | 用途 |
| --- | --- |
| `https://dlhhqg.cn` | 宣传展示页 |
| `https://www.dlhhqg.cn` | 宣传展示页 |
| `https://api.dlhhqg.cn` | 后端 API、后台、上传文件访问 |
| `https://api.dlhhqg.cn/api/v1` | 小程序请求 API 根地址 |
| `https://api.dlhhqg.cn/admin/` | Web 管理后台 |

## 二、小程序结构

目录：`miniprogram/`

### 1. 入口配置

| 文件 | 作用 |
| --- | --- |
| `app.js` | 小程序全局配置，固定 API 地址为 `https://api.dlhhqg.cn/api/v1` |
| `app.json` | 页面注册、TabBar、窗口配置 |
| `app.wxss` | 全局样式 |
| `project.config.json` | 微信开发者工具项目配置 |

### 2. 主要页面

| 页面目录 | 作用 |
| --- | --- |
| `pages/home/` | 首页，包含琴馆轮播、琴馆/主人入口、首页模块、自定义模块、联系入口 |
| `pages/qinguan/` | 琴馆介绍，展示琴馆图片和视频 |
| `pages/hosts/` | 主人介绍 |
| `pages/courses/` | 古琴课程列表和详情 |
| `pages/stays/` | 民宿列表、房间详情、日期选择 |
| `pages/travel/` | 游学列表、游学详情、私人定制咨询 |
| `pages/articles/` | 文库文章、原创文章详情、外部文章导读 |
| `pages/orders/` | 定金预约确认、我的订单 |
| `pages/user/` | 我的、登录、后台入口、收藏入口 |
| `pages/admin/` | 小程序内置简版后台 |
| `pages/dev-settings/` | 管理员临时联调设置页 |

### 3. 首页模块逻辑

首页现在分为两类模块：

| 类型 | 数据来源 | 后台入口 |
| --- | --- | --- |
| 系统模块 | 课程、民宿、游学、文章等固定资源 | `首页管理 -> 模块显示` |
| 自定义模块 | 后台新增的任意首页模块 | `首页管理 -> 自定义模块`、`首页管理 -> 自定义条目` |

系统模块包括：

- `古琴课程`
- `文人民宿`
- `游学旅行`
- `文库文章`

每个系统模块可配置：

- 显示顺序
- 显示/隐藏整个模块
- 是否显示标题图片区
- 是否显示子项目区
- 卡片模式：无图、窄图、覆盖图

自定义模块可配置：

- `moduleKey`：模块标识，用来关联条目
- 标题
- 副标题
- 顶部图
- 显示顺序
- 显示/隐藏
- 是否显示标题图片区
- 是否显示子项目区
- 卡片模式

自定义条目可配置：

- `moduleKey`：必须和对应模块一致
- 小标题
- 副标题
- 说明文字
- 图片
- 跳转类型
- 跳转 ID 或外部链接
- 排序
- 显示/隐藏

跳转类型说明：

| 类型 | 说明 |
| --- | --- |
| `none` | 不跳转 |
| `course` | 跳课程详情，需要填写课程 ID |
| `stay` | 跳民宿详情，需要填写民宿 ID |
| `travel` | 跳游学详情，需要填写游学 ID |
| `article` | 跳文章；原创进详情，外部文章进导读 |
| `external` | 外部链接导读页，不直接打开外链，避免微信限制 |

### 4. 小程序数据服务

| 文件 | 作用 |
| --- | --- |
| `services/api.js` | 后端 API 请求、登录、咨询、订单、后台接口、上传接口 |
| `services/content.js` | 内容读取、默认内容、远程内容缓存、图片地址规范化 |
| `utils/auth.js` | 登录状态、手填手机号资料、openid 绑定、管理员手机号判断 |
| `utils/favorites.js` | 收藏逻辑 |

小程序读取内容的顺序：

1. 优先请求线上后端 `/api/v1/content`。
2. 请求失败时使用本地缓存。
3. 仍没有内容时使用 `services/content.js` 里的默认内容。

当前小程序登录方案：

- 个人小程序无法使用完整微信手机号一键授权能力。
- 当前采用 `wx.login` 获取 openid。
- 用户手填昵称、手机号、性别。
- 后端把 openid、昵称、手机号、性别写入用户管理。
- 管理员权限通过手机号白名单判断。

管理员手机号：

- `18982339090`
- `19728723235`
- `67792672`

其中 `19728723235` 不显示删除按钮，防止误删。

## 三、后端结构

目录：`server/`

技术栈：

- NestJS
- JSON 文件内容库
- JWT 管理员鉴权
- 阿里云 OSS 上传
- 当前未接真实微信支付

### 1. 后端入口

| 文件 | 作用 |
| --- | --- |
| `src/main.ts` | NestJS 启动入口，统一响应、CORS、上传体积限制 |
| `src/app.module.ts` | 注册所有控制器 |

### 2. 通用模块

| 文件 | 作用 |
| --- | --- |
| `common/response.interceptor.ts` | 统一 API 响应格式 |
| `common/admin.guard.ts` | 管理后台 JWT 鉴权 |
| `common/token.ts` | JWT 签发与解析 |

统一响应格式：

```json
{
  "code": 0,
  "message": "ok",
  "data": {}
}
```

### 3. 数据层

| 文件 | 作用 |
| --- | --- |
| `data/mock-store.ts` | 当前核心内容库，读写 JSON 数据 |
| `data/admin-credentials.ts` | 管理员账号密码 |
| `data/upload-storage.ts` | 上传存储，支持本地、OSS、CloudBase 旧兼容 |

当前生产内容数据默认位置：

```text
/opt/qinlife/app/deploy/data/content-store.json
```

注意：

- 目前还不是 MySQL 正式库。
- 后台所有内容、首页模块、订单、咨询、用户都写入 JSON 内容库。
- 上线稳定后，可考虑把内容库迁移到 MySQL 或更正式的数据表结构。

### 4. 控制器

| 文件 | API 作用 |
| --- | --- |
| `modules/public.controller.ts` | 小程序公开内容接口，如首页内容、课程、民宿、游学、文章 |
| `modules/auth.controller.ts` | 微信 openid 登录、手填资料登录、管理员登录 |
| `modules/admin.controller.ts` | Web 后台 CRUD、备份、恢复 |
| `modules/upload.controller.ts` | 图片/视频上传与读取 |
| `modules/inquiry.controller.ts` | 咨询提交 |
| `modules/order.controller.ts` | 定金预约订单提交与查询 |
| `modules/payment.controller.ts` | mock 支付接口，当前小程序不使用，暂时保留 |
| `modules/system.controller.ts` | 健康检查、上线 readiness 检查 |

### 5. 订单状态

文件：`src/domain/order-state.ts`

当前采用“定金预约 + 人工确认收款”。

状态：

| 状态 | 含义 |
| --- | --- |
| `pending_payment` | 待确认定金 |
| `paid` | 已收定金 |
| `pending_confirm` | 待琴馆确认 |
| `confirmed` | 已确认 |
| `completed` | 已完成 |
| `cancelled` | 已取消 |
| `refunded` | 已退款 |

重要规则：

- 小程序公开下单接口不能直接修改支付字段。
- 新订单创建时 `paidAmount` 固定为 `0`。
- 收款金额、收款方式、收款备注只能由后台修改。
- 真实微信支付还没接入。

## 四、Web 管理后台结构

目录：`admin/`

技术栈：

- Vue 3
- Vite
- Element Plus
- Pinia
- Axios

### 1. 入口文件

| 文件 | 作用 |
| --- | --- |
| `src/main.ts` | Vue 启动入口 |
| `src/router/index.ts` | 后台路由和菜单配置 |
| `src/services/api.ts` | 后台 API 请求封装、上传 |
| `src/stores/auth.ts` | 管理员登录状态 |
| `vite.config.ts` | Vite 配置，已做路由懒加载和分包 |

### 2. 页面组件

| 文件 | 作用 |
| --- | --- |
| `views/LoginView.vue` | 后台登录 |
| `views/ShellLayout.vue` | 后台整体布局、菜单、修改密码 |
| `views/DashboardView.vue` | 数据概览、备份恢复、readiness 检查 |
| `views/HomeConfigView.vue` | 首页管理聚合页 |
| `views/ResourceView.vue` | 通用资源 CRUD 页面 |

### 3. 首页管理

入口：`后台 -> 首页管理`

首页管理现在聚合以下标签页：

| 标签 | 实际资源 |
| --- | --- |
| 简介与轮播图 | `site-settings` |
| 轮播文字 | `home-banners` |
| 板块顶部 | `content-sections` |
| 模块显示 | `display-settings` |
| 自定义模块 | `home-modules` |
| 自定义条目 | `home-module-items` |

旧地址仍可访问：

- `/site-settings`
- `/home-banners`
- `/content-sections`
- `/display-settings`
- `/home-modules`
- `/home-module-items`

但左侧菜单只显示“首页管理”，避免配置入口过于分散。

### 4. 内容管理

| 菜单 | 实际资源 |
| --- | --- |
| 琴馆图片视频 | `qinguan-media` |
| 主人资料 | `hosts` |
| 古琴课程 | `courses` |
| 民宿管理 | `stays` |
| 游学路线 | `travel-routes` |
| 文库文章 | `articles` |
| 内容来源 | `content-sources` |

### 5. 宣传页管理

| 菜单 | 实际资源 |
| --- | --- |
| 宣传页文案 | `website-pages` |
| 宣传页图片 | `website-images`，前端别名，实际写入 `website-media` |
| 宣传页视频 | `website-videos`，前端别名，实际写入 `website-media` |
| 宣传页联系方式 | `website-contacts` |

说明：

- `website-images` 和 `website-videos` 不在后端白名单中，这是正常的。
- 它们只是 Web 后台前端别名。
- 实际 API 请求会转为 `website-media`。

### 6. 运营管理

| 菜单 | 实际资源 |
| --- | --- |
| 用户 | `users` |
| 咨询 | `inquiries` |
| 订单 | `orders` |

## 五、宣传展示页结构

目录：`website/`

主要文件：

| 文件 | 作用 |
| --- | --- |
| `index.html` | 宣传页主页面 |
| `styles.css` | 宣传页样式 |
| `script.js` | 宣传页交互 |
| `assets/images/` | 宣传页图片 |
| `assets/videos/` | 宣传页视频 |
| `assets/fonts/` | 宣传页字体 |

展示页特点：

- 以展示为主，不承担复杂咨询和订单。
- 咨询、预约、订阅类功能以后主要由小程序承接。
- 目前展示页视频和图片文件如果不变，不建议重复打入上传包。

## 六、上传与媒体存储

当前上传支持：

- 图片：jpg、jpeg、png、webp、gif
- 视频：mp4、m4v、mov、webm

上传存储：

- 当前生产推荐：阿里云 OSS
- 配置项在 `deploy/env.production.example`
- 实际服务器配置在 `/opt/qinlife/app/deploy/env.production`

关键环境变量：

```env
UPLOAD_STORAGE=oss
UPLOAD_STORAGE_STRICT=true
OSS_REGION=oss-cn-chengdu
OSS_BUCKET=qinlife-assets
OSS_UPLOAD_PREFIX=qinlife/uploads
REQUEST_BODY_LIMIT=20mb
MAX_UPLOAD_BYTES=20971520
```

备注：

- 当前你已经把图片、视频压小，所以上传限制已恢复到 20MB 级别。
- 如果未来要上传更大视频，建议不要再走后台直传 base64，应改成更正式的 multipart 或前端直传 OSS。
- Web 后台已经使用 multipart/form-data 上传。
- 小程序内置后台仍是轻量管理工具，不建议长期承担大量媒体上传。

## 七、部署结构

服务器：

```text
47.108.153.37
```

线上主要路径：

| 路径 | 作用 |
| --- | --- |
| `/opt/qinlife/app/` | 线上程序目录 |
| `/opt/qinlife/app/server/dist/` | 后端构建产物 |
| `/opt/qinlife/app/admin-dist/` | Web 后台构建产物 |
| `/opt/qinlife/app/website/` | 宣传页文件 |
| `/opt/qinlife/app/deploy/env.production` | 后端生产环境变量 |
| `/opt/qinlife/app/deploy/data/` | 内容 JSON、上传数据备份等 |

常用部署包：

| 本地包 | 用途 |
| --- | --- |
| `/tmp/qinlife-server-runtime.tar.gz` | 后端运行包 |
| `/tmp/qinlife-admin-dist.tar.gz` | Web 后台静态包 |

后端部署命令：

```bash
cd "/Users/lengyue/Desktop/大理和合琴馆/微信小程序/qinlife-miniapp"

scp /tmp/qinlife-server-runtime.tar.gz root@47.108.153.37:/tmp/
scp deploy/aliyun-run-server.sh root@47.108.153.37:/tmp/

ssh root@47.108.153.37 'chmod +x /tmp/aliyun-run-server.sh && /tmp/aliyun-run-server.sh'

curl https://api.dlhhqg.cn/api/v1/system/health
```

后台部署命令：

```bash
cd "/Users/lengyue/Desktop/大理和合琴馆/微信小程序/qinlife-miniapp"

scp /tmp/qinlife-admin-dist.tar.gz root@47.108.153.37:/tmp/

ssh root@47.108.153.37 'mkdir -p /opt/qinlife/app/admin-dist && tar -xzf /tmp/qinlife-admin-dist.tar.gz -C /opt/qinlife/app/admin-dist && nginx -t && systemctl reload nginx'
```

小程序发布：

- 如果修改了 `miniprogram/`，需要在微信开发者工具中重新编译、上传体验版。
- 如果只改 `server/`，只部署后端。
- 如果只改 `admin/`，只部署后台静态包。
- 如果只改 `website/`，只上传展示页文件。

## 八、当前保留项与技术债

### 1. 后台首页配置仍有可继续合并的空间

当前已经有“首页管理”聚合页，但内部仍然分为多个标签：

- 简介与轮播图
- 轮播文字
- 板块顶部
- 模块显示
- 自定义模块
- 自定义条目

后续可进一步做成真正的“页面搭建器”：

- 一个模块列表管理所有首页模块。
- 点击模块后编辑顶部图、标题、副标题、显示状态、子项目。
- 轮播图也可合并为一张图一条记录，图片和文字在同一个表单里。

### 2. `mockPay` 仍保留

后端还有 mock 支付接口：

```text
server/src/modules/payment.controller.ts
```

当前小程序不再调用。

保留原因：

- 后续讨论微信支付前，可作为测试订单状态流转的临时接口。
- 等真实支付方案确定后，可以删除或替换为正式支付模块。

### 3. 老部署文档仍在

`deploy/README_CLOUDBASE.md`、`deploy/README_ORACLE_CLOUD.md` 等旧部署说明仍保留。

当前主线是阿里云 ECS + Nginx + OSS。

后续可整理：

- 保留 `README_ALIYUN_ECS.md`
- 旧 CloudBase、Oracle 文档移到归档目录，避免误用

### 4. 内容库仍是 JSON

目前内容、用户、订单、咨询都写 JSON。

优点：

- 快速
- 易备份
- 适合当前阶段

风险：

- 并发写入能力有限
- 数据结构约束弱
- 后续真实订单、支付、会员体系增加后不够稳

后续建议：

- 内容可以继续 JSON 一段时间。
- 用户、订单、咨询、支付记录应优先迁移到 MySQL。

### 5. Web 后台依赖体积较大

已做：

- 路由懒加载
- Vue / Element Plus / vendor 分包

仍有提示：

- Element Plus 本身体积较大

这不是运行错误。后续如果要优化，可按需引入 Element Plus 组件或替换更轻的后台组件方案。

## 九、排查问题的推荐顺序

### 小程序页面显示不对

1. 先看后台内容是否保存成功。
2. 再看 `/api/v1/content` 返回是否有对应字段。
3. 再看 `miniprogram/services/content.js` 是否正确规范化字段。
4. 再看对应页面 JS 是否把数据传给 WXML。
5. 最后看 WXML/WXSS 是否条件隐藏或样式覆盖。

### 后台修改后小程序不变化

1. 确认后端已部署。
2. 确认后台静态包已部署。
3. 确认小程序连接的是 `https://api.dlhhqg.cn/api/v1`。
4. 清理小程序缓存并重新进入。
5. 如改了小程序代码，必须重新上传体验版。

### 图片看不到

1. 后台预览能否显示。
2. 图片地址是否是 `https://api.dlhhqg.cn/api/v1/uploads/...` 或 OSS 可访问地址。
3. 微信公众平台 request/downloadFile 合法域名是否包含对应域名。
4. 图片是否仍引用已经被清理的旧文件。

### 上传失败

1. 看文件大小是否超过 `MAX_UPLOAD_BYTES`。
2. 看 Nginx `client_max_body_size` 是否匹配。
3. 看 OSS 配置是否正确。
4. 看后端日志是否有 OSS 上传失败。
5. 如果是小程序内置后台上传大图，优先改用 Web 后台上传。

### 订单状态不对

1. 小程序只负责提交预约。
2. 新订单默认 `pending_payment`，含义是待确认定金。
3. 后台人工记录收款方式、已收金额、收款备注。
4. 后台再把状态改为已收定金、待琴馆确认、已确认等。

## 十、最近一次完整检查结果

检查时间：2026-07-02

已通过：

- 后端 `npm run build`
- 后台 `npm run build`
- 小程序全部 JS `node --check`
- `app.json` 页面注册文件存在性检查
- 后台路由和后端资源白名单检查

已修复：

- 自定义首页模块条目图片不显示问题。
- 自定义首页模块排序 key 重复问题。
- 自定义条目跳转文章时未区分原创/外部文章的问题。
- 自定义外链导读分享参数丢失问题。
- 后台和联调页里“手机号授权 / CloudBase / 云托管”等旧文案误导问题。

当前无阻断编译问题。

