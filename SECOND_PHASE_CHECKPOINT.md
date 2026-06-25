# 第二期阶段保存点

日期：2026-06-25

## 当前范围

本阶段完成了第二期的本地内容管理闭环：

- 后端 JSON 文件持久化，默认写入 `server/data/content-store.json`。
- 后端图片上传和静态访问，默认写入 `server/data/uploads/`。
- 小程序默认离线内容，白名单管理员可在 `我的 -> 本地联调设置` 手动开启后端模式。
- 网页后台支持核心资源 CRUD、图片上传预览、字段中文化、表单校验、错误提示。
- 首页文字轮播、板块顶部展示、课程、民宿、房间、游学、文章、主人、咨询、订单均可在网页后台管理。
- 文章管理区分原创文章和外部导读。
- 内容资源支持排序、上架、隐藏；小程序前台只读取 `published` / `active` 内容。
- 咨询和订单支持跟进记录。
- 数据概览支持完整 JSON 备份导出、备份预览和确认恢复。
- 各资源列表支持按当前筛选结果导出 CSV。
- 微信登录完成技术预埋：未配置微信密钥时返回 mock 用户，配置 `WECHAT_APPID` / `WECHAT_SECRET` 后可通过 `wx.login` code 换取 openid。手机号授权接口已预留。

## 本地运行

推荐命令：

```bash
cd /Users/lengyue/Desktop/大理和合琴馆/微信小程序/qinlife-miniapp
/Users/lengyue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node scripts/dev-local.mjs
```

如果本机已安装 Node.js，也可以使用：

```bash
npm run dev:local
```

启动后：

- 后端 API：`http://localhost:3000/api/v1`
- 网页后台：`http://localhost:5173`
- 后台账号：`admin / admin123456`

小程序真机调试时，`localhost` 需要改成电脑局域网 IP。

## 验证命令

已通过的检查：

```bash
cd /Users/lengyue/Desktop/大理和合琴馆/微信小程序/qinlife-miniapp/admin
env PATH=/Users/lengyue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:../node_modules/.bin:$PATH vue-tsc -b
```

```bash
cd /Users/lengyue/Desktop/大理和合琴馆/微信小程序/qinlife-miniapp/server
env PATH=/Users/lengyue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:../node_modules/.bin:$PATH nest build
```

```bash
cd /Users/lengyue/Desktop/大理和合琴馆/微信小程序/qinlife-miniapp
find miniprogram -name '*.js' -exec /Users/lengyue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --check {} +
/Users/lengyue/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --check scripts/smoke-test.mjs
du -sk miniprogram
```

当前小程序目录体积约 `1748KB`，低于微信真机调试 2MB 限制。

## 收口验收记录

日期：2026-06-25

第二期按“本地内容运营闭环 + 小程序后台联调 + 微信身份预备”收口。已完成以下验收：

- 后端 Nest 构建通过。
- 网页后台 TypeScript 检查通过。
- 网页后台生产打包通过。
- 小程序 JS 语法检查通过。
- 小程序目录体积约 `1752KB`，低于微信真机调试 2MB 限制。
- 接口烟测通过：公开内容读取、微信 mock 登录、手机号授权预留、咨询创建、订单创建、mock 支付、后台跟进、备份导出、备份预览、图片上传均可用。

本次收口修复：

- 将上传控制器注册顺序提前，避免 `/api/v1/admin/uploads` 被后台通用资源路由截走。
- 设置网页后台 Vite 生产构建目标为 `esnext`，避免当前本地 esbuild 版本在低版本目标转译时报错。

## 已知限制

- 微信登录已有服务端 code2session 预埋，但正式上线前仍需配置微信后台域名、隐私协议并做真机验证。
- 手机号授权只有接口预留，真实手机号换取逻辑仍需按微信能力补充。
- 真实微信支付、退款、订阅消息仍未接入。
- 后台数据仍是 JSON 文件存储，不是生产级数据库写入。
- 安全恢复会整体覆盖 JSON 数据，已做预览和确认文字保护，但还没有逐项差异合并。
- 图片上传未做压缩，上传前仍应控制图片大小。
- 小程序端“本地应急工具”只影响当前设备缓存，不同步后端。
- `server/data/`、`server/dist/`、`node_modules/` 为本地运行产物，不应纳入提交。

## 建议保存点

Git 可写时建议执行：

```bash
git add README.md SECOND_PHASE_CHECKPOINT.md package.json scripts/dev-local.mjs scripts/smoke-test.mjs \
  admin/src/services/api.ts admin/src/views/DashboardView.vue admin/src/views/ResourceView.vue \
  server/src/data/mock-store.ts server/src/main.ts server/src/modules/admin.controller.ts server/src/modules/public.controller.ts \
  miniprogram/app.json miniprogram/pages/user/index.js miniprogram/pages/user/index.wxml miniprogram/pages/dev-settings
git commit -m "feat: expand phase two content operations"
git tag v2-content-ops-20260625
```

## 下一步建议

进入真实微信能力前，建议先做一次人工联调：

- 后台上传首页 9 图，确认小程序首页能读取。
- 后台新增课程、民宿、游学各 1 条，确认小程序列表和详情可见。
- 后台隐藏一条内容，确认小程序前台不再显示。
- 创建咨询和订单，确认后台可跟进并导出备份。
- 导出完整备份，再用“预览恢复备份”确认资源条数正确。
