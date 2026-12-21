/**
 * Серверный модуль расчёта и проверки дисконтной карты (Node.js / Express).
 * - По умолчанию скидка: 1%.
 * - Карты 0000000000001..00000000000100 (1..100) -> 3%.
 * - Остальные валидные 13-значные карты -> 1%.
 * - ВАЖНО: скидка по карте НЕ вычитается из totalAmount заказа!
 *   Она сохраняется справочно в loyaltyCard для предъявления на кассе в магазине.
 */
function normalizeCardNumber(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!/^\d{13}$/.test(digits)) return null;
  return digits;
}

function resolveCardDiscountPercent(cardRaw) {
  const normalized = normalizeCardNumber(cardRaw);
  if (!normalized) return 1;
  const num = BigInt(normalized);
  if (num >= 1n && num <= 100n) return 3;
  return 1;
}

function buildOrderLoyaltyMeta(orderItems, rawCardNumber) {
  const baseTotal = Number(
    orderItems
      .reduce((acc, it) => acc + Number(it.basePrice ?? it.price ?? 0) * Number(it.qty ?? 1), 0)
      .toFixed(2)
  );
  const cardNumber = normalizeCardNumber(rawCardNumber);
  const cardPercent = resolveCardDiscountPercent(cardNumber);
  const previewDiscountAmount = Number((baseTotal * (cardPercent / 100)).toFixed(2));

  return {
    totalAmount: baseTotal, // БЕЗ применённой скидки
    discountApplied: false,
    loyaltyCard: {
      number: cardNumber,
      percent: cardPercent,
      previewDiscountAmount,
      note: 'Скидка не вычтена из суммы заказа; применяется при предъявлении карты в магазине',
    },
  };
}

module.exports = {
  normalizeCardNumber,
  resolveCardDiscountPercent,
  buildOrderLoyaltyMeta,
};
