#!/usr/bin/env bash
set -e

apt update && apt upgrade -y
apt install -y curl unzip nginx certbot python3-certbot-nginx

if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt install -y nodejs
fi

npm install -g pm2

cd /var/www/pragmata
npm install --omit=dev
pm2 delete pragmata 2>/dev/null || true
pm2 start server/index.js --name pragmata
pm2 save
pm2 startup || true

cp deploy/nginx-pragmata.conf /etc/nginx/sites-available/pragmata.by
ln -sf /etc/nginx/sites-available/pragmata.by /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

echo "Готово! Запустите: certbot --nginx -d pragmata.by -d www.pragmata.by"