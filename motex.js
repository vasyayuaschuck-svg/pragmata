/**
 * Адаптер поставщика МОТЕКС (https://api.motexc.by/).
 * Пока API-ключ не задан в .env — возвращает реалистичные демо-данные,
 * чтобы витрина и корзина работали сразу после запуска.
 */
async function searchMotex(article) {
  const apiBase = process.env.MOTEX_API_BASE || 'https://api.motexc.by/';
  const apiKey = process.env.MOTEX_API_KEY;

  if (!apiKey || apiKey === 'your_motex_api_key_here') {
    const clean = String(article || '').trim().toUpperCase();
    return [
      {
        provider: 'МОТЕКС',
        article: clean,
        brand: 'BOSCH',
        name: `Фильтр / деталь ${clean} (демо-остаток Мотекс)`,
        warehouse: 'Минск (Мотекс)',
        deliveryDays: 1,
        qty: 8,
        pricePurchase: 42.50,
      },
    ];
  }

  try {
    const url = new URL('search', apiBase);
    url.searchParams.set('article', article);
    const res = await fetch(url.toString(), {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: 'application/json',
      },
    });
    if (!res.ok) throw new Error(`Motex HTTP ${res.status}`);
    const data = await res.json();
    const list = Array.isArray(data) ? data : data.items || [];
    return list.map((it) => ({
      provider: 'МОТЕКС',
      article: it.article || article,
      brand: it.brand || '—',
      name: it.name || it.description || 'Автозапчасть',
      warehouse: it.warehouse || 'Мотекс',
      deliveryDays: Number(it.deliveryDays ?? 1),
      qty: Number(it.qty ?? 0),
      pricePurchase: Number(it.pricePurchase ?? it.price ?? 0),
    }));
  } catch (err) {
    console.error('[MOTEX] Ошибка запроса:', err.message);
    return [];
  }
}

module.exports = { searchMotex };
