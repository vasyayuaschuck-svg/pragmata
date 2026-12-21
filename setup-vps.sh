#!/usr/bin/env bash
set -e
apt update && apt install -y nodejs npm nginx unzip certbot python3-certbot-nginx
npm install -g pm2
npm install --omit=dev
pm2 start server/index.js --name pragmata --max-memory-restart 512M
pm2 save
pm2 startup
echo "Готово! Теперь настройте Nginx (deploy/nginx-pragmata.conf) и запустите certbot."
