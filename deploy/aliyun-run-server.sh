#!/usr/bin/env bash
set -euo pipefail

systemctl stop qinlife-api 2>/dev/null || true
pkill -f /opt/qinlife/app/server/dist/main.js 2>/dev/null || true

mkdir -p /opt/qinlife/app
if [ -f /opt/qinlife/app/deploy/env.production ]; then
  cp /opt/qinlife/app/deploy/env.production /tmp/qinlife-env.production
fi

tar --warning=no-unknown-keyword -xzf /tmp/qinlife-server-runtime.tar.gz -C /opt/qinlife/app
mkdir -p /opt/qinlife/app/deploy/data/uploads

if [ -f /tmp/qinlife-env.production ]; then
  mv /tmp/qinlife-env.production /opt/qinlife/app/deploy/env.production
fi

cd /opt/qinlife/app/server
npm install --omit=dev --workspaces=false --registry=https://registry.npmmirror.com

cat > /etc/systemd/system/qinlife-api.service <<'UNIT'
[Unit]
Description=Qinlife API
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/qinlife/app/server
EnvironmentFile=/opt/qinlife/app/deploy/env.production
ExecStart=/usr/bin/node dist/main.js
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
UNIT

systemctl daemon-reload
systemctl enable qinlife-api
systemctl restart qinlife-api
sleep 3
systemctl --no-pager --full status qinlife-api | sed -n '1,18p'
journalctl -u qinlife-api -n 80 --no-pager
