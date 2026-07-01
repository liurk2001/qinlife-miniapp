# 阿里云 ECS 部署说明

目标：

- API 域名：`https://api.dlhhqg.cn`
- 后端端口：`127.0.0.1:3000`
- 图片存储：阿里云 OSS Bucket `qinlife-assets`
- 小程序 API：`https://api.dlhhqg.cn/api/v1`

## 1. 安全组

ECS 安全组需要开放：

- `22`：SSH
- `80`：HTTP
- `443`：HTTPS

后端 `3000` 只监听本机，不需要开放公网。

## 2. 域名解析

在 DNS 中添加：

```text
api.dlhhqg.cn  A  47.108.153.37
```

## 3. 上传项目

推荐服务器目录：

```bash
sudo mkdir -p /opt/qinlife
sudo chown -R $USER:$USER /opt/qinlife
```

把本项目放到：

```text
/opt/qinlife/app
```

## 4. 生产环境变量

```bash
cd /opt/qinlife/app/deploy
cp env.production.example env.production
nano env.production
```

至少填写：

```text
JWT_SECRET=一个长随机字符串
ADMIN_USERNAME=admin
ADMIN_PASSWORD=l9751154

BASE_API_URL=https://api.dlhhqg.cn/api/v1
UPLOAD_URL=https://api.dlhhqg.cn/api/v1/uploads
MINIAPP_REQUEST_DOMAIN=https://api.dlhhqg.cn

UPLOAD_STORAGE=oss
UPLOAD_STORAGE_STRICT=true
OSS_REGION=oss-cn-chengdu
OSS_BUCKET=qinlife-assets
OSS_ACCESS_KEY_ID=你的 AccessKey ID
OSS_ACCESS_KEY_SECRET=你的 AccessKey Secret
OSS_UPLOAD_PREFIX=qinlife/uploads
OSS_INTERNAL=true

WECHAT_APPID=wxde5b380a7efa19c7
WECHAT_SECRET=你的小程序 AppSecret
```

如果 OSS 上传失败，先把 `OSS_INTERNAL=true` 改为：

```text
OSS_INTERNAL=false
```

## 5. 启动后端

```bash
cd /opt/qinlife/app/deploy
mkdir -p data/uploads
docker compose up -d --build
docker compose logs -f api
```

## 6. Nginx

把配置放入 Nginx：

```bash
sudo cp /opt/qinlife/app/deploy/nginx/api.dlhhqg.cn.aliyun.conf /etc/nginx/conf.d/api.dlhhqg.cn.conf
sudo nginx -t
sudo systemctl reload nginx
```

## 7. HTTPS

如已安装 Certbot：

```bash
sudo certbot --nginx -d api.dlhhqg.cn
```

## 8. 验证

```bash
curl https://api.dlhhqg.cn/api/v1/system/health
curl https://api.dlhhqg.cn/api/v1/system/readiness
```

后台本地开发访问：

```bash
cd /opt/qinlife/app/admin
VITE_API_BASE_URL=https://api.dlhhqg.cn/api/v1 npm run dev -- --host 127.0.0.1 --port 5173
```

小程序重新上传前，微信公众平台需要把 request 合法域名改为：

```text
https://api.dlhhqg.cn
```

