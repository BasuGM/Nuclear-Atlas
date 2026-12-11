import type { Metadata } from 'next'
import { SiteFooter, SiteHeader } from '@/components/site-navigation'
import { sitePath } from '@/lib/paths'
import { FontPreload } from './font-preload'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'NuclearAtlas — The power within', template: '%s · NuclearAtlas' },
  description: 'An interactive atlas of civilian nuclear electricity, from historical generation to plant energy and economics.',
  icons: { icon: sitePath('/nuclearatlas.svg') },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <FontPreload />
        <a className="skip-link" href="#main">Skip to content</a>
        <SiteHeader />
        <main id="main" tabIndex={-1}>{children}</main>
        <SiteFooter />
      </body>
    </html>
  )
}
