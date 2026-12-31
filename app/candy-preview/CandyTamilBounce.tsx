'use client'
import { useEffect, useState } from 'react'

export default function CandyTamilBounce() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    document.fonts.load('32px CandyBamini51')
      .then(f => setReady(f.length > 0))
      .catch(() => setReady(false))
  }, [])

  return <span role="img" aria-label="கிளம்பிட்டோம்ல!"
    style={{
      fontFamily: ready ? 'CandyBamini51' : 'CandyBalooThambi',
      fontWeight: ready ? 400 : 800
    }}>
    {ready ? 'fpsk;gpl;Nlhk;y!' : 'கிளம்பிட்டோம்ல!'}
  </span>
}
