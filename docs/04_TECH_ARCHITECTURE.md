# 04｜技术架构文档

## 1. 总体架构

```text
微信小程序端
    ↓ HTTPS API
Node.js 后端服务
    ↓
MySQL 数据库
    ↓
Vue3 管理后台
    ↓
文件存储 / 微信支付 / 订阅消息
```

## 2. 技术栈

### 小程序端

- 微信原生小程序
- TypeScript
- TDesign WeChat 或 Vant Weapp
- 分包加载
- API service 层统一封装

### 后端

- Node.js + NestJS 或 Express
- Prisma
- MySQL 8.x
- JWT 登录态
- Redis 第二版加入

### 后台

- Vue 3
- Vite
- Element Plus
- Pinia
- Axios

### 文件存储

- 腾讯云 COS 或 CloudBase 云存储

### 支付

- 第一版：mock 支付
- 第二版：微信支付 APIv3、支付回调验签、退款

## 3. 登录流程

```text
小程序 wx.login
→ 获取 code
→ 后端换取 openid/session_key
→ 创建或查询用户
→ 返回 JWT token
→ 小程序保存 token
```

## 4. 订单流程

### 课程订单

```text
选择课程 → 填写报名信息 → 创建订单 → 支付定金/全款 → 后台确认 → 客服联系
```

### 民宿订单

```text
选择房间 → 选择入住日期 → 查询库存和价格 → 填写入住人信息 → 创建订单 → 支付定金 → 后台确认
```

### 游学定制

```text
查看路线 → 填写需求 → 后台收到线索 → 人工沟通 → 创建定金订单 → 支付
```

## 5. 安全要求

- AppSecret、支付密钥、商户证书不得写入仓库
- 使用 `.env` 管理敏感配置
- 支付和订单状态变更必须由后端处理
- 支付回调必须验签
- 管理后台必须有登录和权限控制
