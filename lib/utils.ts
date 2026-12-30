import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(amount: number, currency = 'MYR') {
  return new Intl.NumberFormat('ms-MY', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount)
}

export function generateOrderNumber() {
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `BNJ-${timestamp}-${random}`
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

export type ShippingRates = { westMY: number; eastMY: number; freeAbove: number }
export const DEFAULT_SHIPPING_RATES: ShippingRates = { westMY: 10, eastMY: 15, freeAbove: 150 }

/** Rates come from Admin → Settings; defaults used if not set. */
export function calculateShipping(subtotal: number, state?: string, rates: Partial<ShippingRates> = {}): number {
  const r = { ...DEFAULT_SHIPPING_RATES, ...rates }
  if (r.freeAbove > 0 && subtotal >= r.freeAbove) return 0
  const eastMalaysia = ['Sabah', 'Sarawak', 'Labuan', 'WP Labuan']
  if (state && eastMalaysia.includes(state)) return r.eastMY
  return r.westMY
}

// ---- Fulfilment: delivery (default) or free self pickup ----
export const PICKUP_LOCATIONS = {
  'pickup-ipoh': 'Ipoh, Perak',
  'pickup-putrajaya': 'Putrajaya',
} as const
export type Fulfilment = 'delivery' | keyof typeof PICKUP_LOCATIONS
export const isPickup = (f: unknown): f is keyof typeof PICKUP_LOCATIONS =>
  typeof f === 'string' && f in PICKUP_LOCATIONS

/** Shape stored in Order.shippingAddress */
export type OrderFulfilment =
  | { method?: 'delivery'; line1: string; line2?: string; city: string; state: string; postcode: string }
  | { method: 'pickup'; pickupLocation: string }
