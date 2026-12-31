import type { PublicOptionPrice } from '@/lib/team/itineraryPricing'
import { CUSTOMER_TYPES, type PricingResult } from './pricingModel'

export function customerQuotePrice(optionId: string, result: PricingResult): PublicOptionPrice {
  const bundleVisa = result.settings.absorbVisa === true
  return {
    optionId,
    ...(result.settings.bookingPricing ? {
      // Zero denotes an aggregate with no single display rate in the public snapshot.
      bookingPricingVersion: 1 as const, gstRate: 0, tcsRate: 0,
    } : {}),
    ...(result.centralized ? { financialCalculationVersion: 1 as const } : {}),
    showCustomerTaxes: result.settings.showCustomerTaxes !== false,
    landBeforeTax: result.sellingSubtotal,
    packageLines: bundleVisa ? [{ label: 'Package cost', amount: result.sellingSubtotal }] : result.packageLines.filter(line => line.amount > 0),
    ...(!bundleVisa && result.discount > 0 ? { discountInr: result.discount } : {}),
    flightsBeforeTax: result.flightsSellingPrice,
    totalWithFlights: result.expectedTotals.allIncluded,
    totalWithoutFlights: result.expectedTotals.withTaxes,
    // Customer-visible tax components from the existing calculator; no
    // supplier costs, markup or internal exchange rates are saved here.
    gst: result.gst,
    tcs: result.tcs,
    ...(!result.settings.bookingPricing && result.settings.customerTerms && result.gst > 0 ? { gstRate: Number(result.settings.customerTerms.gst.rate) } : {}),
    ...(!result.settings.bookingPricing && result.settings.customerTerms && result.tcs > 0 ? { tcsRate: Number(result.settings.customerTerms.tcs.rate) } : {}),
    perPerson: CUSTOMER_TYPES.map(type => ({
      label: type.label,
      count: result.counts[type.key],
      landBeforeTax: result.perPersonPrices[type.key].base,
      originalLandPerPerson: bundleVisa ? result.perPersonPrices[type.key].base : result.counts[type.key] > 0
        ? result.landByBasis[type.key] / result.counts[type.key] + result.landByBasis.group / result.count
        : 0,
      withFlights: result.perPersonPrices[type.key].allIncluded,
      withoutFlights: result.perPersonPrices[type.key].withTaxes,
    })),
  }
}
