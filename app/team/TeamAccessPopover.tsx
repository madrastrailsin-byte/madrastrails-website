'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'

import TeamSecurity from './security/TeamSecurity'
import { LockKeyhole, Eye, EyeOff, X } from 'lucide-react'

import styles from './team-access.module.css'

export default function TeamAccessPopover() {
  const [mfa, setMfa] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [open, setOpen] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const input = useRef<HTMLInputElement>(null)

  function close() {
    setOpen(false)
    setPassword('')
    setVisible(false)
    setError('')
  }

  useEffect(() => {
    const timer = window.setTimeout(() => setMounted(true), 0)
    return () => window.clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!open || mfa || loading) return
    input.current?.focus()

    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) close()
    }

    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close()
        trigger.current?.focus()
      }
    }

    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)

    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open, mfa, loading])

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loading) return
    setLoading(true)
    setError('')

    try {
      const response = await fetch('/api/team/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      if (!response.ok) {
        setError('Unable to sign in. Check your credentials or try again later.')
        return
      }
      setPassword('')

      try {
        sessionStorage.setItem(
          'mt:team-entry',
          location.pathname === '/candy-preview' ? 'candy' : 'classic'
        )
      } catch {}

      setOpen(true)
      window.location.replace('/team')
    } catch {
      setError('Unable to sign in. Try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!mounted) return null

  return (
    <div ref={root} className={styles.root}>
      {open && (mfa ? <div className={styles.panel}><TeamSecurity embedded /></div> : (
        <form id="team-access-popover" className={styles.panel}
          onSubmit={signIn} aria-label="Team access">

          <div className={styles.header}>
            <span>Team Access</span>
            <button type="button" aria-label="Close" onClick={close}>
              <X size={12} />
            </button>
          </div>

          <input ref={input} aria-label="Username"
            placeholder="Username" autoComplete="username"
            value={username} required
            onChange={e => setUsername(e.target.value)} />

          <div className={styles.password}>
            <input aria-label="Password" placeholder="Password"
              autoComplete="current-password"
              type={visible ? 'text' : 'password'}
              value={password} required
              onChange={e => setPassword(e.target.value)} />

            <button type="button"
              aria-label={visible ? 'Hide password' : 'Show password'}
              onClick={() => setVisible(!visible)}>
              {visible ? <Eye size={12} /> : <EyeOff size={12} />}
            </button>
          </div>

          {error && <p role="alert" className={styles.error}>{error}</p>}

          <button className={styles.submit} disabled={loading} type="submit">
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      ))}

      <button ref={trigger} type="button"
        className={styles.lock}
        aria-label="Team access"
        aria-expanded={open}
        aria-controls={open ? 'team-access-popover' : undefined}
        disabled={mfa || loading}
          onClick={async () => {
            if (open) {
              close()
              return
            }
            try {
              const { createSupabaseBrowserClient } =
                await import('@/lib/supabase/browser')
              const db = createSupabaseBrowserClient()
              const { data, error } = await db.rpc('mt_status')
              if (!error && data?.active) {
                window.location.assign('/team')
                return
              }
            } catch {
              // Fall back to standard password login.
            }
            setOpen(true)
          }}>
        <LockKeyhole size={13} strokeWidth={1.4} />
      </button>
    </div>
  )
}
