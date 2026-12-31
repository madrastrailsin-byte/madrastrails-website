'use client'
import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { createSupabaseBrowserClient } from '@/lib/supabase/browser'

export default function SessionGuard() {
  const path = usePathname()
  const login = path === '/team/login'
  const security = path === '/team/security'
  useEffect(() => {
    if (login) return
    const db = createSupabaseBrowserClient()
    let alive = true, checking = false, last = Date.now(), sent = 0
    let deadline: ReturnType<typeof setTimeout> | undefined
    let verifiedUntil = 0
    function retry() {
      if (!alive) return
      if (Date.now() >= verifiedUntil) return lock()
      clearTimeout(deadline)
      deadline = setTimeout(() => void check(), 5000)
    }

    function lock() {
      if (!alive) return
      alive = false
      document.documentElement.style.visibility = 'hidden'
      window.location.replace((() => { try { return sessionStorage.getItem('mt:team-entry') === 'candy' ? '/candy-preview' : '/' } catch { return '/' } })())
    }
    async function check(touch = false) {
      if (!alive || checking) return
      checking = true
      try {
        if (security) {
          const status = await db.rpc('mt_login')
          if (!status.data) return lock()
          if (!status.data.active) return
        }
        const { data, error } = await db.rpc('mt_status', { p_touch: touch })
        if (!alive) return
        if (error) {
          if (!error.code || error.code.startsWith('08') ||
              ['PGRST000','PGRST001','PGRST002'].includes(error.code)) return retry()
          return lock()
        }
        if (!data?.expires) return lock()
        verifiedUntil = Date.parse(data.expires)
        if (!Number.isFinite(verifiedUntil) ||
            verifiedUntil <= Date.now()) return lock()
        if (touch) sent = Date.now()
        clearTimeout(deadline)
        deadline = setTimeout(() => void check(), Math.max(1000, Date.parse(data.expires) - Date.now()))
      } catch { retry() } finally { checking = false }
    }
    function activity(event: Event) {
      if (!event.isTrusted || document.hidden) return
      last = Date.now()
      if (last - sent > 15000) void check(true)
    }
    function visible() { if (!document.hidden) void check() }
    // A restored private page may belong to a signed-out user or reassigned booking.
    function restore(event: PageTransitionEvent) { if (event.persisted) window.location.reload() }
    const events = ['keydown','pointerdown','wheel','touchstart']
    for (const name of events) window.addEventListener(name, activity, { passive: true })
    window.addEventListener('pageshow', restore)
    document.addEventListener('visibilitychange', visible)
    void check()
    const timer = setInterval(() => void check(!document.hidden && last > sent && sent !== 0), 30000)
    return () => {
      alive = false
      clearInterval(timer)
      clearTimeout(deadline)
      for (const name of events) window.removeEventListener(name, activity)
      window.removeEventListener('pageshow', restore)
      document.removeEventListener('visibilitychange', visible)
    }
  }, [login, security])
  return null
}
