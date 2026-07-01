# Oracle Cloud 部署说明

本文档用于把“大理和合琴馆”小程序后端部署到 Oracle Cloud Infrastructure，并继续使用：

```text
https://api.dlhhqg.cn/api/v1
```

当前阶段仍使用 Docker Compose 运行 NestJS API，内容数据保存在服务器磁盘 `deploy/data/`。MySQL、对象存储和真实微信支付暂不在本次上线中启用。

## 一、控制台资源规划

优先选择 Always Free 范围内的资源。创建任何显示明确计费、升级或购买提示的资源前，应停止并确认。

建议命名：

```text
Compartment: qinlife-prod
VCN: qinlife-prod-vcn
Subnet: qinlife-prod-public-subnet
Instance: qinlife-prod-api-01
```

实例建议：

```text
Image: Ubuntu 22.04 LTS
Shape: VM.Standard.A1.Flex
OCPU / Memory: 1 OCPU / 6 GB RAM
Boot volume: 50 GB
Public IPv4: 需要开启，用于 api.dlhhqg.cn
```

Oracle 控制台中，如果 Ampere A1 免费规格暂时没有容量，先换同 Region 的可用域重试，或稍后再试。不要直接改为付费规格，除非明确确认。

参考官方文档：

- Always Free 资源说明：https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier.htm
- 安全列表与入站规则：https://docs.oracle.com/en-us/iaas/Content/Network/Concepts/securitylists.htm

## 二、VCN 与安全规则

创建 VCN 时使用公有子网即可。公网入站规则只开放：

```text
TCP 22   SSH
TCP 80   HTTP，用于 Certbot 申请证书与跳转 HTTPS
TCP 443  HTTPS，对小程序和后台开放
```

不要开放 `3000` 到公网。后端容器只监听服务器本机 `127.0.0.1:3000`，由 Nginx 反代。

如果实例内还有系统防火墙，可在 Ubuntu 上执行：

```bash
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
ufw status
```

## 三、服务器初始化

SSH 登录：

```bash
ssh ubuntu@你的服务器公网IP
```

安装基础组件：

```bash
sudo apt update
sudo apt install -y ca-certificates curl git nginx certbot python3-certbot-nginx
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo usermod -aG docker ubuntu
```

重新登录 SSH，让 `docker` 用户组生效。

## 四、上传或拉取项目

如果服务器能拉 Git 仓库：

```bash
sudo mkdir -p /opt/qinlife
sudo chown -R ubuntu:ubuntu /opt/qinlife
cd /opt/qinlife
git clone 你的仓库地址 app
cd app
```

如果暂时没有远程仓库，可在本机打包上传：

```bash
cd /Users/lengyue/Desktop/大理和合琴馆/微信小程序
tar --exclude=node_modules --exclude=.git --exclude=admin/dist --exclude=server/dist -czf qinlife-miniapp.tar.gz qinlife-miniapp
scp qinlife-miniapp.tar.gz ubuntu@你的服务器公网IP:/opt/qinlife/
```

服务器解压：

```bash
cd /opt/qinlife
tar -xzf qinlife-miniapp.tar.gz
mv qinlife-miniapp app
cd app
```

## 五、生产环境变量

```bash
cd /opt/qinlife/app/deploy
cp env.production.example env.production
nano env.production
```

必须修改：

```text
BASE_API_URL=https://api.dlhhqg.cn/api/v1
UPLOAD_URL=https://api.dlhhqg.cn/api/v1/uploads
MINIAPP_REQUEST_DOMAIN=https://api.dlhhqg.cn
MINIAPP_PRIVACY_VERSION=微信公众平台隐私保护指引版本号或发布日期
JWT_SECRET=强随机字符串
ADMIN_PASSWORD=强后台密码
WECHAT_SECRET=微信小程序 AppSecret
```

生成随机密钥：

```bash
openssl rand -hex 32
```

不要把 `deploy/env.production` 提交到 Git。

## 六、启动 API

```bash
cd /opt/qinlife/app/deploy
mkdir -p data/uploads
docker compose up -d --build
docker compose ps
```

服务器本机检查：

```bash
curl http://127.0.0.1:3000/api/v1/system/health
curl http://127.0.0.1:3000/api/v1/system/readiness
```

## 七、构建后台

后台会部署到：

```text
https://api.dlhhqg.cn/admin/
```

服务器上构建：

```bash
cd /opt/qinlife/app
npm install
VITE_API_BASE_URL=/api/v1 npm run build:admin
```

如果服务器内存吃紧，可在本机先构建 `admin/dist`，再上传到 `/opt/qinlife/app/admin/dist/`。

## 八、DNS 与 HTTPS

在域名 DNS 服务商处设置：

```text
主机记录：api
记录类型：A
记录值：Oracle VM 公网 IP
```

DNS 生效后，先申请证书：

```bash
sudo certbot --nginx -d api.dlhhqg.cn
```

复制 Oracle 专用 Nginx 模板：

```bash
sudo cp /opt/qinlife/app/deploy/nginx/api.dlhhqg.cn.oracle.conf /etc/nginx/sites-available/api.dlhhqg.cn
sudo ln -sf /etc/nginx/sites-available/api.dlhhqg.cn /etc/nginx/sites-enabled/api.dlhhqg.cn
sudo nginx -t
sudo systemctl reload nginx
```

公网检查：

```bash
curl https://api.dlhhqg.cn/api/v1/system/health
curl https://api.dlhhqg.cn/api/v1/system/readiness
```

浏览器检查：

```text
https://api.dlhhqg.cn/admin/
```

## 九、小程序配置

微信公众平台或第三方平台中，request 合法域名配置：

```text
https://api.dlhhqg.cn
```

小程序本地联调或生产配置接口根路径：

```text
https://api.dlhhqg.cn/api/v1
```

## 十、维护命令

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
npm install
VITE_API_BASE_URL=/api/v1 npm run build:admin
cd deploy
docker compose up -d --build
```

备份内容数据：

```bash
cd /opt/qinlife/app/deploy
tar -czf qinlife-data-$(date +%Y%m%d-%H%M%S).tar.gz data
```

## 十一、上线验收

逐项确认：

```text
1. Oracle VM 状态为 Running
2. VCN 入站规则只开放 22、80、443
3. 服务器本机 http://127.0.0.1:3000/api/v1/system/health 返回 ok: true
4. https://api.dlhhqg.cn/api/v1/system/health 返回 ok: true
5. https://api.dlhhqg.cn/admin/ 可以打开后台登录页
6. 微信 request 合法域名包含 https://api.dlhhqg.cn
7. 小程序本地联调填写 https://api.dlhhqg.cn/api/v1 后测试连接成功
8. 真机 wx.login 能返回 mode=wechat
9. 后台用户管理能看到 openid
10. 创建咨询、订单后，网页后台能看到数据
```

微信支付可以暂时保持“待配置”。等 API 域名、微信登录、手机号授权、后台内容维护和数据备份都稳定后，再单独接微信支付 APIv3。
