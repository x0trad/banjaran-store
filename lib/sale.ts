// Year End Sale: ends 1 Jan 2027, 12:00am Malaysia time (UTC+8).
// After this moment every product on sale (price below comparePrice) is sold at its
// comparePrice again, everywhere: shop, product pages, cart checkout and manual orders.
export const SALE_ENDS_AT = '2026-12-31T16:00:00.000Z'
export const SALE_NAME = 'Year End Sale'

export const saleActive = (now: number = Date.now()) => now < Date.parse(SALE_ENDS_AT)

type Priced = { price: number; comparePrice?: number | null }

/** Returns the product with its live price: the sale price while the sale runs, the normal price after. */
export function withSalePricing<T extends Priced>(p: T, now: number = Date.now()): T {
  if (!p || saleActive(now)) return p
  if (p.comparePrice && p.comparePrice > p.price) return { ...p, price: p.comparePrice, comparePrice: null }
  return p
}
