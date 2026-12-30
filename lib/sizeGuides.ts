// Size guides per product (by slug). Measurements in cm, garment laid flat.
// Add a product here to show its Fit Guide on the product page.
export type SizeRow = { size: string; length: number; pitToPit: number }

export const SIZE_GUIDES: Record<string, SizeRow[]> = {
  'titiwangsa-tee': [
    { size: 'L/XL', length: 70.5, pitToPit: 59 },
  ],
}
