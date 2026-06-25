# CloudBase 云开发部署说明

本文档用于把小程序后端部署到腾讯云开发 CloudBase 云托管。

```text
CloudBase 环境 ID：dlhhqg-v01-d4gb5j8ar90078916
服务名：qinlife-api
API 域名：https://api.dlhhqg.cn/api/v1
```

当前阶段目标是先让 API 在线，跑通微信登录、手机号授权预留、咨询、订单和后台内容读取。真实支付、CloudBase 数据库、CloudBase 云存储在后续阶段再接入。

## 一、当前技术选择

使用 CloudBase 云托管运行现有 NestJS 后端：

```text
server/Dockerfile
cloudbaserc.json
```

部署后容器监听：

```text
0.0.0.0:3000
```

后端路径保持：

```text
/api/v1/system/health
/api/v1/system/readiness
```

## 二、重要限制

当前后端内容库仍是 JSON 文件：

```text
CONTENT_STORE_PATH=/tmp/qinlife/content-store.json
UPLOAD_DIR=/tmp/qinlife/uploads
```

这在 CloudBase 云托管里属于容器临时文件，适合开发联调，不适合作为正式运营数据源。容器重启、扩缩容或重新部署后，后台新增内容和上传图片可能丢失。

正式运营前建议迁移为：

```text
内容数据：CloudBase 数据库
图片文件：CloudBase 云存储
订单/用户：CloudBase 数据库或 MySQL
```

## 三、本机准备

安装 CloudBase CLI：

```bash
npm install -g @cloudbase/cli
```

登录：

```bash
cloudbase login
```

如果你的 CLI 只提供 `tcb` 命令，也可以使用：

```bash
tcb login
```

## 四、配置部署环境变量

在项目根目录执行：

```bash
cp deploy/cloudbase.env.example deploy/cloudbase.env
```

编辑：

```bash
nano deploy/cloudbase.env
```

必须填写：

```text
JWT_SECRET=强随机字符串
ADMIN_USERNAME=后台账号
ADMIN_PASSWORD=后台强密码
WECHAT_SECRET=微信小程序 AppSecret
MINIAPP_PRIVACY_VERSION=隐私保护指引版本号或发布日期
```

生成随机密钥：

```bash
openssl rand -hex 32
```

不要提交 `deploy/cloudbase.env`。

## 五、部署到 CloudBase

在项目根目录执行：

```bash
set -a
. deploy/cloudbase.env
set +a
cloudbase framework deploy
```

如果使用 `tcb` 命令：

```bash
set -a
. deploy/cloudbase.env
set +a
tcb framework deploy
```

部署完成后，在 CloudBase 控制台确认：

```text
云托管 / 服务列表 / qinlife-api
状态：运行中
端口：3000
访问路径：/
```

## 六、绑定自定义域名

在 CloudBase 控制台进入：

```text
云托管 / qinlife-api / 域名管理
```

绑定：

```text
api.dlhhqg.cn
```

如果 CloudBase 要求 DNS CNAME，按控制台给出的目标值修改 DNS。

最终微信 request 合法域名仍然填：

```text
https://api.dlhhqg.cn
```

## 七、上线检查

部署完成后检查：

```bash
curl https://api.dlhhqg.cn/api/v1/system/health
curl https://api.dlhhqg.cn/api/v1/system/readiness
```

正常目标：

```text
health 返回 ok: true
readiness 返回 phase-3-readiness
微信登录、手机号授权、服务配置、小程序发布为就绪
微信支付可暂时待配置
```

小程序开发者工具里临时打开远程 API：

```js
wx.setStorageSync("qinlifeApiEnabled", true)
wx.setStorageSync("qinlifeApiBaseUrl", "https://api.dlhhqg.cn/api/v1")
```

然后重启小程序，进入“我的”执行微信登录，再检查后台用户管理是否出现 openid。

## 八、后续必须补的生产化工作

CloudBase 云托管跑通后，下一步按这个顺序做：

```text
1. 把 JSON 内容库迁到 CloudBase 数据库
2. 把图片上传迁到 CloudBase 云存储
3. 给后台部署正式 HTTPS 访问入口
4. 增加数据备份和恢复机制
5. 接微信支付 APIv3、回调验签和退款
```

当前不要直接接真实支付。先把 API 域名、微信登录、手机号授权和后台数据链路稳定下来。
