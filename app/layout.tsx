import { siteOrigin, socialImage } from '@/lib/publicMetadata'
import ManiTravelCompanion from '@/components/ManiTravelCompanion'
import { cookies } from 'next/headers'
import type { Metadata, Viewport } from 'next'
import { Catamaran, Satisfy } from 'next/font/google'
import localFont from 'next/font/local'
import './globals.css'
import { ThemeProvider } from '@/components/theme/ThemeProvider'
import { THEME_SWITCHING_ENABLED } from '@/lib/theme-config'
import ScrollToTop from './ScrollToTop'

const catamaran = Catamaran({
  variable: '--font-catamaran',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
})

const cormorantGaramond = localFont({
  src: '../public/fonts/cormorant-garamond/CormorantGaramond.ttf',
  variable: '--font-cormorant-garamond',
  weight: '400 700',
  style: 'normal',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
})

const signature = Satisfy({
  variable: '--font-signature',
  subsets: ['latin'],
  weight: ['400'],
  display: 'swap',
})

const crimesTimesSix = localFont({
  preload: false,
  src: '../public/fonts/CrimesTimesSix.ttf',
  variable: '--font-crimes-times-six',
  display: 'swap',
})

const ruthligos = localFont({
  preload: false,
  src: '../public/fonts/ruthligos.ttf',
  variable: '--font-ruthligos',
  display: 'swap',
})

const amalfiCoast = localFont({
  preload: false,
  src: '../public/fonts/amalfi-coast.ttf',
  variable: '--font-amalfi-coast',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),

  title: {
    default: 'MadrasTrails — Beyond Boundaries',
    template: '%s | MadrasTrails',
  },

  description:
    'Curated global journeys, crafted personally. Travel like a local with MadrasTrails.',

  applicationName: 'MadrasTrails',

  openGraph: {
    title: 'MadrasTrails — Beyond Boundaries',
    description:
      'Curated global journeys, crafted personally. Travel like a local with MadrasTrails.',
    url: '/',
    siteName: 'MadrasTrails',
    images: [socialImage],
    locale: 'en_US',
    type: 'website',
  },

  twitter: {
    card: 'summary_large_image',
    title: 'MadrasTrails — Beyond Boundaries',
    description:
      'Curated global journeys, crafted personally. Travel like a local with MadrasTrails.',
    images: [socialImage],
  },

  icons: {
    icon: [
      { url: '/icon.png', type: 'image/png' },
      { url: '/favicon.ico' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0D4C5C',
}

export default async function RootLayout({

  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const cookieStore = THEME_SWITCHING_ENABLED ? await cookies() : null
const storedTheme = cookieStore?.get('madrastrails-theme')?.value

const initialTheme =
  THEME_SWITCHING_ENABLED && storedTheme === 'classic' ? 'classic' : 'signature'
  return (
  <html
    lang="en"
    data-theme={initialTheme}
    className={`${catamaran.variable} ${cormorantGaramond.variable} ${signature.variable} ${crimesTimesSix.variable} ${ruthligos.variable} ${amalfiCoast.variable} min-h-full w-full max-w-none overflow-x-hidden rounded-none border-0 bg-[#071B24] shadow-none`}
  >
  <body>
    <ThemeProvider initialTheme={initialTheme}>
  <ScrollToTop />
  {children}
</ThemeProvider>
    <div data-mani-dock style={{ display: "contents" }}><ManiTravelCompanion /></div>
    </body>
</html>
)
}
