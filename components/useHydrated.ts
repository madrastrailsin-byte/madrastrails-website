'use client'

import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}
const client = () => true
const server = () => false

// Browser-only state must not participate in the server or hydration render.
export function useHydrated() {
  return useSyncExternalStore(subscribe, client, server)
}
