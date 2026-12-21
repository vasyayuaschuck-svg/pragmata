const { searchMotex } = require('./motex');
const { searchArmtek } = require('./armtek');
const { calculateSalePrice } = require('../pricing');

/**
 * Агрегатор поставщиков: опрашивает все подключённые склады параллельно
 * и применяет ступенчатую наценку для выбранного типа аккаунта
 * (standard — розница, special — отдельные аккаунты).
 */
async function searchAllProviders(article, accountTier = 'standard') {
  const minMargin = Number(process.env.MIN_MARGIN_PERCENT || 3);
  const [motexRes, armtekRes] = await Promise.allSettled([
    searchMotex(article),
    searchArmtek(article),
  ]);

  const combined = [
    ...(motexRes.status === 'fulfilled' ? motexRes.value : []),
    ...(armtekRes.status === 'fulfilled' ? armtekRes.value : []),
  ];

  return combined
    .map((item) => {
      const priced = calculateSalePrice(item.pricePurchase, accountTier);
      const minAllowed = priced.pricePurchase > 0
        ? +(priced.pricePurchase * (1 + minMargin / 100)).toFixed(2)
        : 0;
      const finalPrice = Math.max(priced.price, minAllowed);

      return {
        ...item,
        pricePurchase: priced.pricePurchase,
        markupPercent: priced.markupPercent,
        accountTier: priced.accountTier,
        price: +finalPrice.toFixed(2),
      };
    })
    .sort((a, b) => a.price - b.price);
}

module.exports = { searchAllProviders };
