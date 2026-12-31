import CandyManiPreview from './CandyManiPreview'
import CandyAnalyticsProvider from './CandyAnalyticsProvider'
import CandyReturnNavigation from './CandyReturnNavigation'
import './CandyVisualStandard.css'
import type { ReactNode } from 'react'
import type { Metadata } from 'next'
import CandyScrollMemory from './CandyScrollMemory'
import CandyDestinationTransition from './destinations/CandyDestinationTransition'


export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true },
  alternates: { canonical: null },
  openGraph: null,
  twitter: null,
}

export default function CandyLayout({children}: {children: ReactNode}) {
  return (<><CandyDestinationTransition/>{<><CandyReturnNavigation/><CandyAnalyticsProvider/>{<><CandyScrollMemory/>{children}</>}<CandyManiPreview/></>}</>)
}
