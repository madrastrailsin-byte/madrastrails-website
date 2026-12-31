import 'server-only'
import { protectCustomerData, revealCustomerData } from './sensitiveKeys.server'
import { transformCustomerFields, type FieldValues } from './customerFieldCodec'
export { billingFields, travelFields } from './customerFieldCodec'

export function protectFields(table: string, id: string, data: FieldValues) {
  return transformCustomerFields(table, id, data, Object.keys(data), protectCustomerData)
}
export function revealFields(table: string, id: string, data: FieldValues | null, fields: readonly string[]) {
  return data === null ? null : transformCustomerFields(table, id, data, fields, revealCustomerData)
}
