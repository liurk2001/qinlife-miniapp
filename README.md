# 东方文人生活方式小程序 MVP

本项目按第一期“稳妥 MVP”落地：先跑通品牌展示、内容阅读、咨询表单、简单订单、mock 支付与后台跟进闭环。第二期完成本地内容运营闭环。第三期从真实微信身份、用户持久化和上线 readiness 开始，真实支付、退款、订阅消息和复杂库存继续按风险分步接入。

## 目录

```text
qinlife-miniapp/
├─ miniprogram/   微信原生小程序 + TypeScript
├─ server/        NestJS + Prisma + MySQL，含 mock 支付
├─ admin/         Vue3 + Vite + Element Plus 管理后台
├─ database/      MySQL schema 与种子数据
├─ docs/          项目需求与信息架构文档摘录
└─ .env.example   本地环境变量模板
```

## 一期已覆盖

- 小程序：首页、主人、课程、民宿、游学、文库、咨询、确认订单、我的订单、个人中心。
- 后端：`/api/v1` 统一响应、内容列表/详情、咨询、订单、mock 支付、管理员登录与后台接口。
- 后台：核心资源管理、咨询状态流转、订单状态流转。
- 数据库：沿用文档中的 MySQL 表结构与种子数据，Prisma schema 已预留。

## 本地启动

当前机器如果没有全局 `node`/`npm`，请先安装 Node.js 20+，或在 Codex 环境中使用 bundled Node。

```bash
cd qinlife-miniapp
cp .env.example .env
npm install
npm run dev:server
npm run dev:admin
```

小程序端使用微信开发者工具打开 `miniprogram/` 目录。第一期小程序可用 mock fallback，后端启动后会优先请求 `BASE_API_URL`。

### 无 npm 快速接口测试

如果暂时没有安装 npm，可以先用零依赖本地 API 脚本验证接口：

```bash
cd qinlife-miniapp
/Users/lengyue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node scripts/local-api.mjs
```

另开一个终端执行 smoke test：

```bash
cd qinlife-miniapp
/Users/lengyue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node scripts/smoke-test.mjs
```

如果你的终端已安装 Node.js，也可以直接使用：

```bash
node scripts/local-api.mjs
node scripts/smoke-test.mjs
```

## 二期本地联调

第二期推荐使用本地联调脚本同时启动后端和网页后台：

```bash
cd qinlife-miniapp
node scripts/dev-local.mjs
```

如果提示网页后台依赖不完整，先执行一次：

```bash
npm install
```

如果当前终端没有全局 `node`，可使用 Codex bundled Node：

```bash
cd qinlife-miniapp
/Users/lengyue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node scripts/dev-local.mjs
```

启动后：

- 后端 API：`http://localhost:3000/api/v1`
- 网页后台：`http://localhost:5173`
- 后台账号：`admin / admin123456`

小程序端推荐进入 `我的`，输入白名单管理号码后打开 `本地联调设置`：

- 默认保持关闭，使用本地内容，避免断网或断 VPN 时卡住。
- 后端服务启动后，填写 `http://localhost:3000/api/v1`，先点 `测试连接`，成功后再保存开启。
- 真机调试时如 `localhost` 不通，按脚本提示改成电脑的局域网地址。

也可以在微信开发者工具控制台手动打开小程序后端模式：

```js
wx.setStorageSync("qinlifeApiEnabled", true)
wx.setStorageSync("qinlifeApiBaseUrl", "http://localhost:3000/api/v1")
```

恢复离线模式：

```js
wx.removeStorageSync("qinlifeApiEnabled")
wx.removeStorageSync("qinlifeApiBaseUrl")
```

后端启动后可运行联调检查：

```bash
node scripts/smoke-test.mjs
```

## 默认账号

后台本地开发默认账号来自 `.env`：

```text
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123456
```

## 数据库初始化

```bash
mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS qinlife DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p qinlife < database/schema.sql
mysql -u root -p qinlife < database/seed-data.sql
```

## 二期预留

- 后端内容管理已从纯内存 mock 升级为 JSON 文件持久化，默认写入 `server/data/content-store.json`。
- 后台新增 `DELETE /api/v1/admin/:resource/:id` 删除接口，以及 `POST /api/v1/admin/uploads` 图片上传接口。
- 上传图片默认存储在 `server/data/uploads/`，访问地址形如 `/api/v1/uploads/文件名`。
- 小程序新增远程内容聚合读取：`GET /api/v1/content`，返回首页、课程、民宿、游学和文库文章统一结构。
- 首页、课程、民宿、游学、文库、详情与确认订单页已接入远程内容优先、本地内容兜底。
- 后台新增“首页文字轮播”和“板块顶部展示”，可管理琴馆介绍、主人介绍、首页 9 图、课程/民宿/游学顶部标题、副标题和大图。
- 后台文章管理已区分“原创文章”和“外部导读”：原创填写小程序内正文，外部导读填写导读文字和原文链接。
- 后台资源列表已加入关键词搜索和快速筛选：文章按类型，课程按课程类型，订单/咨询按状态，其它资源按对应类型或状态筛选。
- 后台内容资源已加入排序和上下架：课程、民宿、游学、文章、主人、板块顶部等可调整展示顺序；隐藏/草稿内容不会返回给小程序前台。
- 后台咨询和订单已加入跟进记录：编辑时可填写本次沟通备注，状态变化会追加历史记录，便于后续追踪处理过程。
- 后台已加入数据导出：数据概览可导出完整 JSON 备份，各资源列表可按当前筛选结果导出 CSV。
- 后台已加入安全恢复：上传 JSON 备份后先预览各资源条数变化，输入“确认恢复”后才会覆盖当前数据。
- 微信登录已完成技术预埋：后端配置 `WECHAT_APPID` / `WECHAT_SECRET` 后可用 `wx.login` code 换取 openid；未配置时继续返回 mock 用户。手机号授权接口已预留。
- 小程序内置“内容管理后台”已降级为“本地应急工具”。正式内容维护以网页后台为准；小程序内的本地修改不会同步到服务器。
- 小程序默认仍使用本地 mock，避免断网或断 VPN 卡顿；如需打开后端模式，可在开发者工具中写入：

```js
wx.setStorageSync("qinlifeApiEnabled", true)
wx.setStorageSync("qinlifeApiBaseUrl", "http://localhost:3000/api/v1")
```

真机调试时，`localhost` 需要替换为电脑局域网 IP，并确保手机和电脑在同一网络。

- `auth/wechat-login` 已支持配置后调用微信 code2session；正式上线前需要在微信公众平台配置 AppID、AppSecret、服务器域名和隐私协议。
- `auth/wechat-phone` 当前为手机号授权预留接口；正式上线前需按微信手机号授权能力补充服务端换取手机号逻辑。
- `payments/wechat/prepay` 当前执行 mock 支付，后续接微信支付 APIv3。
- 民宿日历表已建，一期只做基础日期与价格展示，复杂库存扣减后续补。
- 外部文章默认进入导读页，`web-view` 域名受微信后台配置限制，打不开时复制链接。

## 三期起步

第三期第一步先做上线前地基，不直接开启真实扣款：

- 后端用户 token 改为基于 `JWT_SECRET` 的签名 token，并保留本地开发兼容。
- 新增 `users` 数据资源，微信登录会写入或更新用户资料。
- `auth/wechat-phone` 已接入微信 `getPhoneNumber` 服务端换取手机号的真实路径；未配置微信密钥时仍只记录预留状态，不阻塞本地开发。
- 新增 `GET /api/v1/system/health` 与 `GET /api/v1/system/readiness`，用于检查微信登录、手机号、支付、上传目录等上线配置是否齐全。
- 后台新增“用户管理”，可查看微信 OpenID、手机号绑定、登录方式与绑定时间。
- 订单支付状态由后端状态机保护，普通订单接口不能直接修改支付字段。
- 小程序端订单已按登录用户隔离，`我的订单` 只返回当前账号创建的订单。
- 下单已强制登录，未登录用户会被引导先完成微信登录。
- 后台“数据概览”已加入“上线联调检查”，用于核对微信登录、手机号授权、微信支付、上传目录、服务配置和小程序发布配置。
- `payments/wechat/prepay` 仍不生成真实支付参数，只返回配置 readiness；正式支付下单、签名、回调验签和退款仍需单独接入。

三期真机联调前，至少需要补齐：

```text
WECHAT_APPID=小程序 AppID
WECHAT_SECRET=小程序 AppSecret
BASE_API_URL=https://你的后端域名/api/v1
MINIAPP_REQUEST_DOMAIN=https://你的后端域名
MINIAPP_PRIVACY_VERSION=微信公众平台隐私保护指引版本号或发布日期
JWT_SECRET=强随机字符串
```

补齐后进入网页后台“数据概览”，确认“微信登录”“手机号授权”“服务配置”“小程序发布”为“就绪”，再用微信开发者工具真机调试。微信支付可以暂时保持“待配置”，等正式接 APIv3 时再处理。

生产部署当前优先使用腾讯云开发 CloudBase 云托管承载 API：

```text
API 域名：https://api.dlhhqg.cn/api/v1
CloudBase 环境 ID：dlhhqg-v01-d4gb5j8ar90078916
部署文档：deploy/README_CLOUDBASE.md
部署配置：cloudbaserc.json
环境变量模板：deploy/cloudbase.env.example
```

腾讯云轻量应用服务器部署文件仍保留为备选方案。当前不建议把 NestJS 后端直接放在 Netlify。Netlify 可继续用于静态官网或后台网页。

注意：CloudBase 云托管第一版仍使用容器临时 JSON 文件保存内容，适合微信登录和 API 联调。正式运营前应迁移到 CloudBase 数据库和云存储。

## 合规提醒

页面文案不得使用“包过”“官方授权”“内部通道”“保证通过”等高风险表达。正式上线前需要准备小程序主体、隐私政策、用户协议，并核对住宿、培训、游学相关资质。
