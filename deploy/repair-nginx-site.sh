#!/usr/bin/env bash
set -euo pipefail

APP_DIR=/opt/qinlife/app

echo "== check files =="
ls -la "$APP_DIR/website/index.html"
ls -la "$APP_DIR/admin-dist/index.html"

mkdir -p /etc/nginx/conf.d
BACKUP_DIR="/etc/nginx/conf.d.disabled-qinlife-$(date +%Y%m%d%H%M%S)"
mkdir -p "$BACKUP_DIR"

for file in /etc/nginx/conf.d/*.conf; do
  [ -f "$file" ] || continue
  if grep -Eq 'qinlife|47\.108\.153\.37|proxy_pass http://127\.0\.0\.1:3000|server_name _' "$file"; then
    echo "备份并移走旧配置：$file -> $BACKUP_DIR/"
    mv "$file" "$BACKUP_DIR/"
  fi
done

cat > /etc/nginx/conf.d/00-qinlife-site.conf <<'NGINX'
server {
    listen 80 default_server;
    server_name 47.108.153.37 localhost 127.0.0.1 _;

    client_max_body_size 20m;

    root /opt/qinlife/app/website;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /admin/ {
        alias /opt/qinlife/app/admin-dist/;
        try_files $uri $uri/ /admin/index.html;
    }

    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 120s;
    }

    location /uploads/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 120s;
    }
}
NGINX

if ! nginx -t; then
  echo "Nginx 配置仍未通过。请把上面 nginx -t 输出的具体错误发给我。" >&2
  exit 1
fi
systemctl reload nginx

echo "== local result =="
curl -I http://127.0.0.1/
curl -I -H 'Host: 47.108.153.37' http://127.0.0.1/
curl -I http://127.0.0.1/admin/
curl -fsS http://127.0.0.1/api/v1/system/health || true
echo
echo "旧配置已备份到：$BACKUP_DIR"
