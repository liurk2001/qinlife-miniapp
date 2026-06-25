# 08｜部署与上线说明

## 1. 环境

```text
local       本地开发
staging     测试环境
production  正式环境
```

## 2. 小程序端

开发工具：

- 微信开发者工具
- AppID 使用真实小程序 AppID
- 本地开发可先使用开发版接口

配置项：

```text
BASE_API_URL
UPLOAD_URL
APP_ENV
```

## 3. 后端部署

第三期当前推荐方案：

- 腾讯云开发 CloudBase 云托管
- 环境 ID：`dlhhqg-v01-d4gb5j8ar90078916`
- 服务名：`qinlife-api`
- API 域名：`https://api.dlhhqg.cn/api/v1`

基础要求：

- HTTPS 域名
- `api.dlhhqg.cn` 绑定到 CloudBase 云托管服务
- 微信 request 合法域名配置为 `https://api.dlhhqg.cn`
- CloudBase 环境变量配置完整
- 日志
- 备份
- 环境变量管理

当前部署文件：

```text
deploy/README_CLOUDBASE.md
deploy/cloudbase.env.example
cloudbaserc.json
server/Dockerfile
```

腾讯云轻量应用服务器部署文件仍保留为备选：

```text
deploy/README_TENCENT_LIGHTHOUSE.md
deploy/docker-compose.yml
deploy/env.production.example
deploy/nginx/api.dlhhqg.cn.conf
```

当前阶段先使用容器临时 JSON 文件跑通 API 和微信联调。正式运营前需要迁移到 CloudBase 数据库和云存储，否则容器重启或重新部署可能导致后台新增内容和上传图片丢失。

## 4. 管理后台部署

可部署到：

- 同一服务器
- 腾讯云静态网站
- Netlify / Vercel

后台必须设置 HTTPS、管理员登录、API 鉴权、上传权限控制。

## 5. 微信支付上线准备

第二版接入真实支付前需要：

- 微信小程序已认证
- 微信支付商户号
- 绑定小程序 AppID
- 配置 APIv3 密钥
- 配置商户证书 / 平台证书
- 配置支付回调地址
- 后端实现回调验签
- 后端实现订单状态幂等更新

## 6. 发布步骤

```text
1. 后端部署 staging
2. 后台部署 staging
3. 小程序配置 staging API
4. 微信开发者工具预览测试
5. 测试课程、民宿、游学、文章、咨询、订单流程
6. 部署 production
7. 小程序上传体验版
8. 内部体验测试
9. 提交微信审核
10. 审核通过后发布
```
