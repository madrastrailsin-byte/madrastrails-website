'use client'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'

export async function confirmCode(factorId: string, code: string, ticket = '', label = '') {
  const db = createSupabaseBrowserClient()
  const result = await db.auth.mfa.challengeAndVerify({ factorId, code })
  if (result.error) throw Error('Authenticator code rejected')
  const response = await fetch('/api/team/activate', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ticket, label }),
  })
  if (!response.ok) throw Error('Activation denied')
}
