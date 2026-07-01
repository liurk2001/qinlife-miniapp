#!/usr/bin/env bash
set -euo pipefail

SERVER=${SERVER:-47.108.153.37}
USER=${USER:-root}
RELEASE=${RELEASE:-/tmp/qinlife-cloud-release.tar.gz}

if [ ! -f "$RELEASE" ]; then
  echo "未找到发布包：$RELEASE" >&2
  echo "请先在项目根目录生成 /tmp/qinlife-cloud-release.tar.gz" >&2
  exit 1
fi

echo "上传发布包到 root@$SERVER ..."
scp "$RELEASE" "root@$SERVER:/tmp/qinlife-cloud-release.tar.gz"

echo "上传部署脚本 ..."
scp "$(dirname "$0")/aliyun-install-release.sh" "root@$SERVER:/tmp/aliyun-install-release.sh"

echo "执行服务器部署 ..."
ssh "root@$SERVER" "chmod +x /tmp/aliyun-install-release.sh && /tmp/aliyun-install-release.sh"
