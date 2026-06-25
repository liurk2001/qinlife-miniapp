# 腾讯云轻量服务器部署说明

本文档用于把小程序后端部署到：

```text
https://api.dlhhqg.cn/api/v1
```

当前阶段先部署 NestJS API，并使用服务器磁盘上的 JSON 文件保存内容数据。MySQL、对象存储、真实微信支付可在后续阶段接入。

## 一、服务器建议

推荐配置：

```text
腾讯云轻量应用服务器
系统：Ubuntu 22.04 LTS
规格：2C2G 起步，后续可升级
公网带宽：4Mbps 起步
防火墙开放：22、80、443
```

域名 DNS：

```text
主机记录：api
记录类型：A
记录值：服务器公网 IP
```

微信第三方平台或微信公众平台 request 合法域名：

```text
https://api.dlhhqg.cn
```

## 二、服务器初始化

登录服务器：

```bash
ssh root@你的服务器公网IP
```

安装基础组件：

```bash
apt update
apt install -y ca-certificates curl git nginx certbot python3-certbot-nginx
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" > /etc/apt/sources.list.d/docker.list
apt update
apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

## 三、上传项目

如果服务器可以拉 Git 仓库：

```bash
mkdir -p /opt/qinlife
cd /opt/qinlife
git clone 你的仓库地址 app
cd app
```

如果暂时没有远程仓库，可以在本机打包后上传：

```bash
tar --exclude=node_modules --exclude=.git --exclude=admin/dist --exclude=server/dist -czf qinlife-miniapp.tar.gz qinlife-miniapp
scp qinlife-miniapp.tar.gz root@你的服务器公网IP:/opt/qinlife/
```

服务器解压：

```bash
cd /opt/qinlife
tar -xzf qinlife-miniapp.tar.gz
mv qinlife-miniapp app
cd app
```

## 四、配置生产环境变量

```bash
cd /opt/qinlife/app/deploy
cp env.production.example env.production
nano env.production
```

必须修改：

```text
JWT_SECRET=强随机字符串
ADMIN_PASSWORD=强后台密码
WECHAT_SECRET=微信小程序 AppSecret
MINIAPP_PRIVACY_VERSION=隐私保护指引版本号或发布日期
```

生成随机密钥可用：

```bash
openssl rand -hex 32
```

不要把 `deploy/env.production` 提交到 Git。

## 五、启动 API

```bash
cd /opt/qinlife/app/deploy
mkdir -p data/uploads
docker compose up -d --build
docker compose ps
```

本机检查：

```bash
curl http://127.0.0.1:3000/api/v1/system/health
curl http://127.0.0.1:3000/api/v1/system/readiness
```

## 六、配置 Nginx 和 HTTPS

先申请证书：

```bash
certbot --nginx -d api.dlhhqg.cn
```

复制项目里的 Nginx 模板：

```bash
cp /opt/qinlife/app/deploy/nginx/api.dlhhqg.cn.conf /etc/nginx/sites-available/api.dlhhqg.cn
ln -sf /etc/nginx/sites-available/api.dlhhqg.cn /etc/nginx/sites-enabled/api.dlhhqg.cn
nginx -t
systemctl reload nginx
```

公网检查：

```bash
curl https://api.dlhhqg.cn/api/v1/system/health
curl https://api.dlhhqg.cn/api/v1/system/readiness
```

正常情况下，`health` 应返回 `ok: true`；`readiness` 中微信登录、手机号授权、服务配置、小程序发布应为就绪。微信支付可以暂时保持待配置。

## 七、常用维护命令

查看服务：

```bash
cd /opt/qinlife/app/deploy
docker compose ps
docker compose logs -f api
```

重启：

```bash
docker compose restart api
```

更新代码：

```bash
cd /opt/qinlife/app
git pull
cd deploy
docker compose up -d --build
```

备份内容数据：

```bash
cd /opt/qinlife/app/deploy
tar -czf qinlife-data-$(date +%Y%m%d-%H%M%S).tar.gz data
```

## 八、上线验收

逐项确认：

```text
1. https://api.dlhhqg.cn/api/v1/system/health 返回 ok: true
2. https://api.dlhhqg.cn/api/v1/system/readiness 返回 phase-3-readiness
3. 微信 request 合法域名包含 https://api.dlhhqg.cn
4. 小程序本地联调设置填写 https://api.dlhhqg.cn/api/v1 后测试连接成功
5. 真机 wx.login 能返回 mode=wechat
6. 后台用户管理能看到 openid
7. 创建咨询、订单后，网页后台能看到数据
```

## 九、暂不建议立刻做的事

当前先不要直接接真实支付。等 API 域名、微信登录、手机号授权、后台内容维护、数据备份都稳定后，再接微信支付 APIv3、回调验签、退款和订单幂等更新。
