# 第三期阶段保存点

日期：2026-06-25

## 当前范围

第三期第一步按“真实微信身份能力基础 + 上线 readiness”推进，暂不接真实微信支付扣款。

本阶段完成：

- 创建第三期开发分支 `codex/phase-3`。
- 后端新增签名用户 token，使用 `JWT_SECRET` 生成和校验。
- 后端新增 `users` 数据资源，微信登录会持久化用户 openid、unionid、登录方式和最后登录时间。
- 微信手机号授权接口进入真实接入路径：配置 `WECHAT_APPID` / `WECHAT_SECRET` 后，服务端可用 `getPhoneNumber` code 换取手机号；未配置时返回本地预留状态。
- 后台新增“用户管理”，可查看用户 openid、手机号、登录方式和绑定时间。
- 新增系统检查接口：
  - `GET /api/v1/system/health`
  - `GET /api/v1/system/readiness`
- 后台“数据概览”新增“上线联调检查”，可直接查看微信登录、手机号授权、支付、上传、服务配置、小程序发布配置是否齐全。
- 微信支付接口仍保持安全预备状态：`payments/wechat/prepay` 只检查配置是否齐全，不生成真实支付参数。
- 订单支付字段已收紧：普通 `/orders/:id` 接口不能修改支付状态、已付金额、支付时间、交易号等字段。
- 订单状态变更已进入后端状态机：mock 支付只能把“待支付”推进到“已支付”；后台管理可以按允许路径推进确认、完成、取消、退款。
- 订单已绑定登录用户：小程序端带用户 token 创建订单后，`/orders` 只返回当前用户自己的订单；后台管理仍可查看全部订单。
- 下单已强制登录：未带用户 token 调用 `POST /orders` 会被拒绝，小程序下单页会引导先登录。
- 小程序手机号授权成功后会使用服务端返回的用户资料更新本地用户信息。
- `.env.example` 补充第三期微信身份、支付证书和 token 过期配置。

## 本地验证

推荐先启动本地后端：

```bash
cd /Users/lengyue/Desktop/大理和合琴馆/微信小程序/qinlife-miniapp
/Users/lengyue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node scripts/dev-local.mjs
```

关键检查：

```bash
curl http://localhost:3000/api/v1/system/health
curl http://localhost:3000/api/v1/system/readiness
```

未填写真实微信配置时，`readiness.checks.wechatLogin.ready` 和 `readiness.checks.wechatPhone.ready` 应为 `false`，本地开发仍可继续使用 mock 登录。

真机验证前需要准备：

```text
WECHAT_APPID=小程序 AppID
WECHAT_SECRET=小程序 AppSecret
BASE_API_URL=https://你的后端域名/api/v1
MINIAPP_REQUEST_DOMAIN=https://你的后端域名
MINIAPP_PRIVACY_VERSION=微信公众平台隐私保护指引版本号或发布日期
JWT_SECRET=强随机字符串
```

填写后进入网页后台“数据概览”，确认“微信登录”“手机号授权”“服务配置”“小程序发布”显示为“就绪”，再用微信开发者工具真机调试。

## 已知限制

- 真实微信登录和手机号授权需要在微信公众平台配置合法域名、隐私协议，并用真机调试验证。
- 当前 `users` 仍写入 JSON 文件，正式上线前建议迁移到 MySQL/Prisma。
- 微信支付仍未真实接入；APIv3 下单签名、回调验签、退款、证书管理尚未实现。
- 当前退款只是订单状态预留，尚未调用微信退款接口，也没有退款金额校验。
- 订阅消息、复杂民宿库存、生产部署和定时备份尚未实现。
- 管理后台可以查看用户资料，但还没有角色权限、操作审计和用户禁用逻辑。

## 下一步建议

1. 配置真实小程序 `WECHAT_APPID` / `WECHAT_SECRET`，在开发环境完成真机微信登录和手机号授权验证。
2. 决定是否先迁移 MySQL/Prisma；如果准备上线，应在真实支付前完成数据层迁移。
3. 接入微信支付 APIv3 下单、签名、回调验签，再接退款。
4. 增加订单支付状态机保护，避免前端直接改支付状态。
