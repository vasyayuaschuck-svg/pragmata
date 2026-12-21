/**
 * Адаптер поставщика АРМТЕК (Armtek API).
 * Пока логин/пароль не заданы в .env — возвращает демо-данные.
 */
async function searchArmtek(article) {
  const apiBase = process.env.ARMTEK_API_BASE || 'https://ws.armtek.by/api/ws_search/search';
  const login = process.env.ARMTEK_LOGIN;
  const password = process.env.ARMTEK_PASSWORD;
  const vkorg = process.env.ARMTEK_VKORG || '4000';

  if (!login || login === 'your_armtek_login' || !password) {
    const clean = String(article || '').trim().toUpperCase();
    return [
      {
        provider: 'АРМТЕК',
        article: clean,
        brand: 'MANN-FILTER',
        name: `Деталь ${clean} (демо-остаток Армтек)`,
        warehouse: 'Минск (Армтек)',
        deliveryDays: 2,
        qty: 5,
        pricePurchase: 39.80,
      },
    ];
  }

  try {
    const auth = Buffer.from(`${login}:${password}`).toString('base64');
    const url = `${apiBase}?format=json&VKORG=${encodeURIComponent(vkorg)}&PIN=${encodeURIComponent(article)}`;
    const res = await fetch(url, {
      headers: {
        Authorization: `Basic ${auth}`,
        Accept: 'application/json',
      },
    });
    if (!res.ok) throw new Error(`Armtek HTTP ${res.status}`);
    const data = await res.json();
    const list = (data && data.RESP) || [];
    return list.map((it) => ({
      provider: 'АРМТЕК',
      article: it.PIN || article,
      brand: it.BRAND || '—',
      name: it.NAME || 'Автозапчасть',
      warehouse: it.KEYZAK || 'Армтек',
      deliveryDays: Number(it.DLVDT ?? 2),
      qty: Number(it.RVALUE ?? 0),
      pricePurchase: Number(it.PRICE ?? 0),
    }));
  } catch (err) {
    console.error('[ARMTEK] Ошибка запроса:', err.message);
    return [];
  }
}

module.exports = { searchArmtek };
