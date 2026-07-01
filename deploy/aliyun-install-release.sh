#!/usr/bin/env bash
set -euo pipefail

APP_DIR=/opt/qinlife/app
RELEASE=/tmp/qinlife-cloud-release.tar.gz

if [ ! -f "$RELEASE" ]; then
  echo "未找到发布包：$RELEASE" >&2
  exit 1
fi

mkdir -p "$APP_DIR"

if [ -f "$APP_DIR/deploy/env.production" ]; then
  cp "$APP_DIR/deploy/env.production" /tmp/qinlife-env.production
fi

if [ -d "$APP_DIR/deploy/data" ]; then
  mkdir -p /tmp/qinlife-data-backup
  cp -a "$APP_DIR/deploy/data/." /tmp/qinlife-data-backup/
fi

tar --warning=no-unknown-keyword -xzf "$RELEASE" -C "$APP_DIR"

mkdir -p "$APP_DIR/deploy/data/uploads"
if [ -f /tmp/qinlife-env.production ]; then
  mv /tmp/qinlife-env.production "$APP_DIR/deploy/env.production"
else
  cp "$APP_DIR/deploy/env.production.example" "$APP_DIR/deploy/env.production"
fi

if [ -d /tmp/qinlife-data-backup ]; then
  cp -a /tmp/qinlife-data-backup/. "$APP_DIR/deploy/data/"
fi

cd "$APP_DIR/server"
npm install --omit=dev --workspaces=false --registry=https://registry.npmmirror.com

if [ ! -f "$APP_DIR/website/index.html" ]; then
  echo "部署失败：未找到 $APP_DIR/website/index.html" >&2
  find "$APP_DIR" -maxdepth 3 -type f -name index.html -print >&2 || true
  exit 1
fi

if [ ! -f "$APP_DIR/admin-dist/index.html" ]; then
  echo "部署失败：未找到 $APP_DIR/admin-dist/index.html" >&2
  find "$APP_DIR" -maxdepth 3 -type f -name index.html -print >&2 || true
  exit 1
fi

cat > /etc/systemd/system/qinlife-api.service <<'UNIT'
[Unit]
Description=Qinlife API
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/qinlife/app/server
EnvironmentFile=/opt/qinlife/app/deploy/env.production
Environment=APP_ENV=production
Environment=NODE_ENV=production
Environment=HOST=127.0.0.1
Environment=PORT=3000
Environment=CONTENT_STORE_PATH=/opt/qinlife/app/deploy/data/content-store.json
Environment=UPLOAD_DIR=/opt/qinlife/app/deploy/data/uploads
ExecStart=/usr/bin/node dist/main.js
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
UNIT

systemctl daemon-reload
systemctl enable qinlife-api
systemctl restart qinlife-api

mkdir -p /etc/nginx/conf.d
cp "$APP_DIR/deploy/nginx/qinlife-site.conf" /etc/nginx/conf.d/00-qinlife-site.conf
nginx -t
systemctl reload nginx

sleep 2
echo "== qinlife-api =="
systemctl --no-pager --full status qinlife-api | sed -n '1,16p'
echo "== health =="
curl -fsS http://127.0.0.1:3000/api/v1/system/health || true
echo
echo "== nginx local =="
curl -I http://127.0.0.1/ || true
echo
echo "== nginx qinlife config =="
nginx -T 2>/dev/null | grep -n "qinlife\\|/opt/qinlife/app/website\\|admin-dist" || true
echo
echo "已部署："
echo "展示页：http://47.108.153.37/"
echo "后台：http://47.108.153.37/admin/"
echo "API：http://47.108.153.37/api/v1/system/health"
