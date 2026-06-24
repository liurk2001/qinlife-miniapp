# 东方文人生活方式小程序 MVP

本项目按第一期“稳妥 MVP”落地：先跑通品牌展示、内容阅读、咨询表单、简单订单、mock 支付与后台跟进闭环。第二期从后端持久化、图片上传和微信登录预留开始，真实支付、退款、订阅消息和复杂库存继续后置。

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
- 小程序内置“内容管理后台”已降级为“本地应急工具”。正式内容维护以网页后台为准；小程序内的本地修改不会同步到服务器。
- 小程序默认仍使用本地 mock，避免断网或断 VPN 卡顿；如需打开后端模式，可在开发者工具中写入：

```js
wx.setStorageSync("qinlifeApiEnabled", true)
wx.setStorageSync("qinlifeApiBaseUrl", "http://localhost:3000/api/v1")
```

真机调试时，`localhost` 需要替换为电脑局域网 IP，并确保手机和电脑在同一网络。

- `auth/wechat-login` 当前返回 mock 用户结构，后续接 `wx.login` 换 openid。
- `payments/wechat/prepay` 当前执行 mock 支付，后续接微信支付 APIv3。
- 民宿日历表已建，一期只做基础日期与价格展示，复杂库存扣减后续补。
- 外部文章默认进入导读页，`web-view` 域名受微信后台配置限制，打不开时复制链接。

## 合规提醒

页面文案不得使用“包过”“官方授权”“内部通道”“保证通过”等高风险表达。正式上线前需要准备小程序主体、隐私政策、用户协议，并核对住宿、培训、游学相关资质。
