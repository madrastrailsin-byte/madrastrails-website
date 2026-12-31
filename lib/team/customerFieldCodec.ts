export const billingFields = ['billing_address','gstin','place_of_supply','address_line_1','address_line_2','city','state','postal_code','country'] as const
export const travelFields = ['departure_state','departure_city','special_requirements'] as const
export const contactFields = ['phone','email'] as const
export type FieldValues = Record<string, string | null>
export type FieldScope = readonly [string, string, string]
export function transformCustomerFields(table: string, id: string, data: FieldValues, fields: readonly string[], transform: (value: string, scope: FieldScope) => string) {
  return Object.fromEntries(fields.map(field => {
    const value = data[field]
    if (value !== null && typeof value !== 'string') throw new Error('Invalid protected field')
    return [field, value === null ? null : transform(value, [table, id.toLowerCase(), field])]
  }))
}
export function phoneSearchTerm(value: string) {
  if (value.length > 80 || !/^[+0-9() .-]+$/.test(value.trim())) return null
  const digits = value.replace(/[^0-9]/g, '')
  return digits.length >= 3 ? digits : null
}
