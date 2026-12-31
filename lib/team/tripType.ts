export const tripTypes = ['domestic', 'international'] as const
export type TripType = typeof tripTypes[number]

export function parseTripType(value: unknown): TripType | null {
  return value === 'domestic' || value === 'international' ? value : null
}

export const tripTypeReview = {
  queryId: 'review-booking',
  quoteId: 'phase-1',
  storageKey: 'crm-pricing-review-trip-type',
} as const

export const domesticTcsBasis = 'Domestic trip. Overseas tour package TCS does not apply.'
