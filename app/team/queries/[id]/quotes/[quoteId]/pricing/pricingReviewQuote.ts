import { tripTypeReview } from '@/lib/team/tripType'
import type { PricingQuote } from './PricingCalculator'
import { customerDefaults, supplierDefaults } from '@/lib/team/pricingFinance'

export const pricingReviewQuote: PricingQuote = {
  id: tripTypeReview.quoteId,
  queryId: tripTypeReview.queryId,
  tripType: 'international',
  vendorName: 'Sample supplier',
  title: 'Local pricing review',
  travellers: { adults: 2, children: 0 },
  options: [{
    id: 'review-option',
    name: 'Overseas package with separately sold flights',
    hotels: [],
    costs: [
      { id: 'review-land', category: 'land', description: 'Land package', currency: 'USD', amount: 1000,
        pricingBasis: 'group', rateOverride: '100', supplierTerms: {
          ...supplierDefaults, gst: { applies: true, rate: '5' }, tcs: { applies: true, rate: '2' },
          tcsOnGst: true, recoverableGst: '5000',
        } },
      { id: 'review-flight', category: 'flight', description: 'Standalone flights', currency: 'INR',
        amount: 20000, pricingBasis: 'group' },
    ],
    pricing: {
      bookingPricing: {
        services: { 'review-land': 'package', 'review-flight': 'separate' },
        separateTerms: {
          'review-flight': {
            gst: { applies: false, rate: '', exempt: '', basis: 'Sample assumes airline invoice and no separate agency fee' },
            tcs: { applies: false, rate: '', exempt: '', basis: 'Standalone ticket' },
            tcsOnGst: false, gstExcludedFromTcs: '',
          },
        },
      },
      markupPct: '15',
      directExpenses: '1500',
      illustrativePricing: true,
      customerTerms: {
        ...customerDefaults,
        gst: { ...customerDefaults.gst, basis: 'Sample qualifying tour operator service' },
        tcs: { ...customerDefaults.tcs, basis: 'Sample qualifying overseas package, consideration plus GST' },
      },
    },
  }],
}
