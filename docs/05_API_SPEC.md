# 05｜API 接口规范

接口前缀：

```text
/api/v1
```

统一响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": {}
}
```

错误响应：

```json
{
  "code": 40001,
  "message": "参数错误",
  "data": null
}
```

## 1. 登录

### POST /auth/wechat-login

请求：

```json
{
  "code": "wx.login 返回的 code"
}
```

响应：

```json
{
  "token": "jwt token",
  "user": {
    "id": 1,
    "openid": "xxx",
    "nickname": "琴心"
  }
}
```

## 2. 主人

- GET /hosts
- GET /hosts/:id

## 3. 古琴课程

- GET /courses
- GET /courses/:id
- POST /courses/:id/apply

查询参数：

```text
type=experience|exam|teacher_training|private|event
level=1-3|4-6|7-10|junior|middle|senior
keyword=
page=
pageSize=
```

## 4. 民宿

- GET /stays
- GET /rooms
- GET /rooms/:id
- GET /rooms/:id/calendar
- POST /rooms/:id/book

预订请求：

```json
{
  "checkInDate": "2024-05-15",
  "checkOutDate": "2024-05-16",
  "guestName": "张三",
  "guestPhone": "13800000000",
  "guestCount": 2,
  "remark": "需要安静房间"
}
```

## 5. 游学

- GET /travel-routes
- GET /travel-routes/:id
- POST /travel/inquiries

定制咨询请求：

```json
{
  "name": "张三",
  "phone": "13800000000",
  "wechat": "wechat_id",
  "peopleCount": 2,
  "travelTime": "2024年10月",
  "regions": "西藏、新疆、青海",
  "budget": "30000",
  "message": "希望深度西部旅行，节奏不要太赶"
}
```

## 6. 文章 / 文库

- GET /articles
- GET /articles/:id
- GET /content-sources

文章查询参数：

```text
category=philosophy|guqin|poetry|travel_notes|study_life
sourceId=
sourceType=original|external
page=
pageSize=
```

如果是原创文章，返回 content。  
如果是外部文章，返回 externalUrl 与 guideText。

## 7. 咨询

### POST /inquiries

```json
{
  "type": "course|room|travel|custom",
  "name": "张三",
  "phone": "13800000000",
  "wechat": "wechat_id",
  "message": "咨询内容"
}
```

## 8. 订单

- GET /orders
- GET /orders/:id
- POST /orders

创建订单请求：

```json
{
  "productType": "course|room|travel|activity",
  "productId": 1,
  "amountType": "deposit|full",
  "contactName": "张三",
  "contactPhone": "13800000000",
  "remark": "备注"
}
```

## 9. 支付预留

- POST /payments/wechat/prepay
- POST /payments/wechat/notify

第一版 mock，第二版接入真实微信支付。
