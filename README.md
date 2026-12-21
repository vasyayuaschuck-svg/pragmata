# ПРАГМАТА — Полноценный B2B-сайт автозапчастей (v6)

Полноценный сервер + клиент для **HB-VPS-2 (Ubuntu 22.04 / 24.04)**.

## Что уже работает в коде
- **Сервер (Express)**:
  - `GET /api/catalog?q=&supplier=&tier=` — поиск по каталогу (живой импорт из 1С/JSON + адаптеры Мотекс/Армтек с безопасным fallback на демо-склад).
  - `POST /api/catalog/import` — загрузка каталога из 1С (массив товаров в JSON, защищено `x-admin-token`).
  - `POST /api/pricing/calculate` — расчёт цены по матрице `standard` / `special` (0.01–500+ BYN).
  - `POST /api/loyalty/check` — проверка 13-значной карты (1% / 3%, информационно).
  - `POST /api/orders` — создание заказа на сервере, сохранение в `server/data/orders.json` (базовая цена без вычета скидки).
  - `GET /api/orders` и `GET /api/export/1c` — журнал заказов и выгрузка JSON/XML (`?format=xml`) для 1С.
- **Клиент (`client/index.html`)**: каталог, «Гараж», корзина, оформление заказа на сервере, журнал заказов с сервера, экспорт 1С, проверка карты и калькулятор.

## Запуск на HB-VPS-2
```bash
mkdir -p /var/www/pragmata
# распакуйте архив в /var/www/pragmata
cd /var/www/pragmata
cp .env.example .env
nano .env
chmod +x deploy/setup-vps.sh
bash deploy/setup-vps.sh
certbot --nginx -d pragmata.by -d www.pragmata.by
```
