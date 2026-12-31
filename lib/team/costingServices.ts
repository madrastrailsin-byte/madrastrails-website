export const costingServiceNames = {
  land: 'Land Package',
  visa: 'Visa',
  insurance: 'Travel Insurance',
  flight: 'Flight',
  standaloneHotel: 'Standalone Hotel',
  standaloneTransfer: 'Standalone Transfer',
  standaloneSightseeing: 'Standalone Sightseeing',
  additional: 'Additional Service',
} as const

export type CostingService = keyof typeof costingServiceNames
export type PricingComponent = Exclude<CostingService, `standalone${string}`>

export function pricingComponent(service: CostingService): PricingComponent {
  switch (service) {
    case 'standaloneHotel':
    case 'standaloneTransfer':
    case 'standaloneSightseeing':
      return 'additional'
    default:
      return service
  }
}

export function costingSupplierName(name: string | undefined, primaryVendor: string): string {
  return name?.trim() || primaryVendor
}
