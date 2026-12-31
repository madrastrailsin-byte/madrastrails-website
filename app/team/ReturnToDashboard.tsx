'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRef } from 'react'

export default function ReturnToDashboard({ beforeLeave, className, href = '/team', label = 'Return to Dashboard' }: {
  beforeLeave?: () => Promise<boolean>
  className?: string
  href?: string
  label?: string
}) {
  const router = useRouter()
  const leaving = useRef(false)

  return <Link prefetch={false} href={href} className={className ?? 'text-sm text-[#777771]'}
    onNavigate={beforeLeave ? async event => {
      event.preventDefault()
      if (leaving.current) return
      leaving.current = true
      try {
        if (await beforeLeave()) router.push(href)
      } finally {
        leaving.current = false
      }
    } : undefined}>
    ← {label}
  </Link>
}
