import type { FormValidationErrors } from '../types';

export function normalizePartNumber(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
}

export function generateProductSku(prefixSeed?: string): string {
  const cleanPrefix =
    (prefixSeed || 'PRT')
      .replace(/[^a-zA-Z0-9-]/g, '')
      .toUpperCase()
      .slice(0, 10) || 'PRT';
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `SKU-${cleanPrefix}-${randomDigits}`;
}

export function calculateDiscountPercent(
  priceRaw: string,
  compareRaw: string
): number {
  const price = Number(priceRaw) || 0;
  const compare = Number(compareRaw) || 0;
  if (price > 0 && compare > price) {
    return Math.round(((compare - price) / compare) * 100);
  }
  return 0;
}

export function isInitialStockLow(
  qtyRaw: string,
  thresholdRaw: string
): boolean {
  const qty = Number(qtyRaw) || 0;
  const threshold = Number(thresholdRaw) || 0;
  return qty > 0 && threshold > 0 && qty <= threshold;
}

export function scrollToFirstError(errors: FormValidationErrors): void {
  const targetSectionId = errors.master_part
    ? 'section-master-part'
    : errors.product_name_ar || errors.sku
    ? 'section-commercial-info'
    : 'section-pricing-inventory';

  document
    .getElementById(targetSectionId)
    ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}