/**
 * Модуль ступенчатой наценки ПРАГМАТА.
 *
 * Стандартная сетка (розница / обычные аккаунты):
 *   0.01 – 4.90 р.     -> 60%
 *   4.91 – 15.00 р.    -> 30%
 *   15.01 – 50.00 р.   -> 15%
 *   50.01 – 100.00 р.  -> 12%
 *   100.01 – 180.00 р. -> 10%
 *   180.01 – 500.00 р. -> 7.5%
 *   500.01+ р.         -> 5.5%
 *
 * Специальная сетка (для отдельных аккаунтов / опт / B2B):
 *   0.01 – 4.90 р.     -> 40%
 *   4.91 – 15.00 р.    -> 23%
 *   15.01 – 50.00 р.   -> 11%
 *   50.01 – 200.00 р.  -> 8%
 *   200.01 – 500.00 р. -> 5%
 *   500.01+ р.         -> 4%
 */

const STANDARD_TIERS = [
  { max: 4.90, percent: 60 },
  { max: 15.00, percent: 30 },
  { max: 50.00, percent: 15 },
  { max: 100.00, percent: 12 },
  { max: 180.00, percent: 10 },
  { max: 500.00, percent: 7.5 },
  { max: Infinity, percent: 5.5 },
];

const SPECIAL_TIERS = [
  { max: 4.90, percent: 40 },
  { max: 15.00, percent: 23 },
  { max: 50.00, percent: 11 },
  { max: 200.00, percent: 8 },
  { max: 500.00, percent: 5 },
  { max: Infinity, percent: 4 },
];

function getMarkupPercent(purchasePrice, accountTier = 'standard') {
  const price = Number(purchasePrice) || 0;
  if (price <= 0) return 0;
  const tiers = accountTier === 'special' ? SPECIAL_TIERS : STANDARD_TIERS;
  for (const tier of tiers) {
    if (price <= tier.max) return tier.percent;
  }
  return tiers[tiers.length - 1].percent;
}

function calculateSalePrice(purchasePrice, accountTier = 'standard') {
  const base = Number(purchasePrice) || 0;
  const markupPercent = getMarkupPercent(base, accountTier);
  const salePrice = +(base * (1 + markupPercent / 100)).toFixed(2);
  return {
    pricePurchase: +base.toFixed(2),
    markupPercent,
    price: salePrice,
    accountTier: accountTier === 'special' ? 'special' : 'standard',
  };
}

module.exports = {
  STANDARD_TIERS,
  SPECIAL_TIERS,
  getMarkupPercent,
  calculateSalePrice,
};
