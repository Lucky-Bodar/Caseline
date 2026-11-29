import { PriceTier, Product } from '../types';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export function formatCompactNumber(num: number): string {
  return new Intl.NumberFormat('en-IN').format(num);
}

export function getActiveTier(product: Product, quantity: number): PriceTier {
  const sorted = [...product.tiers].sort((a, b) => b.minQty - a.minQty);
  for (const tier of sorted) {
    if (quantity >= tier.minQty) {
      return tier;
    }
  }
  return product.tiers[0];
}

export function getMaxSavingsPercent(product: Product): number {
  if (!product.tiers.length) return 0;
  const base = product.tiers[0].unitPrice;
  const best = product.tiers[product.tiers.length - 1].unitPrice;
  if (base <= 0) return 0;
  return Math.round(((base - best) / base) * 100);
}

export function getFreightEstimate(
  subtotal: number,
  freightMode: 'PTL_PALLET' | 'FTL_DEDICATED' | 'AIR_EXPEDITE'
): number {
  if (subtotal <= 0) return 0;
  if (freightMode === 'PTL_PALLET') {
    return subtotal >= 25000 ? 0 : 1450;
  }
  if (freightMode === 'FTL_DEDICATED') {
    return subtotal >= 95000 ? 0 : 4800;
  }
  return Math.max(2200, Math.round(subtotal * 0.055));
}
