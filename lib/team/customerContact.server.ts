import 'server-only'

import type { SupabaseClient } from '@supabase/supabase-js'
import { privateCustomerDb } from './privateCustomerDb.server'
import {
  protectCustomerData,
  revealCustomerData
} from './sensitiveKeys.server'

type Contact = {
  phone: string
  email: string | null
}

export function encryptContact(id: string, contact: Contact) {
  return {
    phone: protectCustomerData(
      contact.phone, ['team_queries', id, 'phone']
    ),
    email: contact.email === null ? null :
      protectCustomerData(
        contact.email, ['team_queries', id, 'email']
      )
  }
}

export async function readCustomerContact(
  db: SupabaseClient, id: string
): Promise<Contact> {
  id = id.toLowerCase()
  const { service, identity } = await privateCustomerDb(db)
  const { data, error } = await service.rpc('mt_customer_contact', { ...identity, p_query: id })

  if (error || !data)
    throw new Error('Customer data unavailable')

  return {
    phone: revealCustomerData(
      data.phone, ['team_queries', id, 'phone']
    ),
    email: data.email === null ? null :
      revealCustomerData(
        data.email, ['team_queries', id, 'email']
      )
  }
}
