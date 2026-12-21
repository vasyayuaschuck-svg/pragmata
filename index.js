require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const { searchAllProviders } = require('./providers');
const { STANDARD_TIERS, SPECIAL_TIERS, calculateSalePrice } = require('./pricing');
const { buildOrderLoyaltyMeta, normalizeCardNumber, resolveCardDiscountPercent } = require('./discount');

const app = express();
const PORT = Number(process.env.PORT || 3001);
const ORDERS_FILE = path.join(__dirname, 'data', 'orders.json');

if (!fs.existsSync(path.dirname(ORDERS_FILE))) {
  fs.mkdirSync(path.dirname(ORDERS_FILE), { recursive: true });
}
if (!fs.existsSync(ORDERS_FILE)) {
  fs.writeFileSync(ORDERS_FILE, '[]', 'utf8');
}

function readOrders() {
  try { return JSON.parse(fs.readFileSync(ORDERS_FILE, 'utf8')); } catch { return []; }
}

function writeOrders(orders) {
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2), 'utf8');
}

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'client')));

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    store: process.env.STORE_NAME || 'ПРАГМАТА',
    email: process.env.STORE_EMAIL || 'POCHTA@PRAGMATA.BY',
    phone: process.env.STORE_PHONE || '+375292949494',
    timestamp: new Date().toISOString(),
  });
});

// Сетки ступенчатой наценки
app.get('/api/pricing/tiers', (req, res) => {
  res.json({
    ok: true,
    standard: STANDARD_TIERS,
    special: SPECIAL_TIERS,
  });
});

// Быстрый расчёт розничной цены по закупочной цене и типу аккаунта
app.get('/api/pricing/calc', (req, res) => {
  const purchase = Number(req.query.purchase || 0);
  const tier = req.query.tier === 'special' ? 'special' : 'standard';
  res.json({ ok: true, ...calculateSalePrice(purchase, tier) });
});

// Поиск по артикулу с учётом типа аккаунта (tier=standard | tier=special)
app.get('/api/search', async (req, res) => {
  const article = String(req.query.q || req.query.article || '').trim();
  const tier = req.query.tier === 'special' ? 'special' : 'standard';
  if (!article) {
    return res.status(400).json({ ok: false, error: 'Укажите артикул (параметр q).' });
  }
  const results = await searchAllProviders(article, tier);
  res.json({ ok: true, query: article, accountTier: tier, count: results.length, items: results });
});

// Проверка 13-значной дисконтной карты
app.get('/api/loyalty/check', (req, res) => {
  const normalized = normalizeCardNumber(req.query.card);
  if (!normalized) {
    return res.json({ ok: true, valid: false, percent: 1, message: 'Карта не указана или неверна — скидка по умолчанию 1%.' });
  }
  const percent = resolveCardDiscountPercent(normalized);
  res.json({
    ok: true,
    valid: true,
    cardNumber: normalized,
    percent,
    message: `Карта ${normalized} подтверждена — индивидуальная скидка ${percent}%`,
  });
});

app.get('/api/orders', (req, res) => {
  res.json({ ok: true, orders: readOrders() });
});

app.post('/api/orders', (req, res) => {
  const { customer = {}, items = [], loyaltyCardNumber = null, paymentType = 'retail', accountTier = 'standard' } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ ok: false, error: 'Корзина пуста.' });
  }

  const loyaltyMeta = buildOrderLoyaltyMeta(items, loyaltyCardNumber);
  const order = {
    id: `PRG-${Date.now()}`,
    createdAt: new Date().toISOString(),
    paymentType,
    accountTier: accountTier === 'special' ? 'special' : 'standard',
    customer: {
      name: String(customer.name || '').trim(),
      phone: String(customer.phone || '').trim(),
      email: String(customer.email || '').trim(),
      unp: String(customer.unp || '').trim(),
    },
    items,
    totalAmount: loyaltyMeta.totalAmount,       // БЕЗ скидки по карте!
    discountApplied: loyaltyMeta.discountApplied,
    loyaltyCard: loyaltyMeta.loyaltyCard,
  };

  const orders = readOrders();
  orders.unshift(order);
  writeOrders(orders);

  res.status(201).json({ ok: true, order });
});

app.get('/api/export/1c', (req, res) => {
  const orders = readOrders();
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="pragmata-orders-1c.json"');
  res.send(JSON.stringify({ exportedAt: new Date().toISOString(), orders }, null, 2));
});

app.listen(PORT, () => {
  console.log(`[PRAGMATA] Сервер запущен на http://localhost:${PORT}`);
});
