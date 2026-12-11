'use client'

import { useEffect, useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const routes = [
  ['Growth', '/growth/'], ['Cost', '/cost/'], ['Power Studio', '/studio/'],
  ['Compare', '/compare/'], ['Data', '/data/'],
] as const

function Wordmark() {
  return (
    <Link href="/" className="wordmark" aria-label="NuclearAtlas home">
      <svg aria-hidden="true" width="27" height="27" viewBox="0 0 40 40" fill="none">
        <g stroke="var(--accent-hover)" strokeWidth="2">
          <ellipse cx="20" cy="20" rx="7" ry="17" transform="rotate(45 20 20)" />
          <ellipse cx="20" cy="20" rx="7" ry="17" transform="rotate(-45 20 20)" />
        </g>
        <circle cx="20" cy="20" r="2.6" fill="currentColor" />
      </svg>
      <span>Nuclear<span className="wordmark-atlas">Atlas</span></span>
    </Link>
  )
}

export function SiteHeader() {
  const path = usePathname().replace(/\/$/, '')
  const [openFor, setOpenFor] = useState<string | null>(null)
  const open = openFor === path
  const button = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenFor(null)
        button.current?.focus()
      }
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!header.current?.contains(event.target as Node)) setOpenFor(null)
    }
    const toggle = button.current
    const observer = new ResizeObserver(() => {
      if (toggle?.getClientRects().length === 0) setOpenFor(null)
    })
    if (toggle) observer.observe(toggle)
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
      observer.disconnect()
    }
  }, [open])

  const links = routes.map(([name, href]) => (
    <Link key={href} href={href} aria-current={path === href.slice(0, -1) ? 'page' : undefined}
      onClick={() => setOpenFor(null)} prefetch={false}>
      {name}
    </Link>
  ))

  return (
    <header className="site-header" ref={header} onBlur={(event) => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpenFor(null)
    }}>
      <div className="shell header-inner">
        <Wordmark />
        <nav className="desktop-nav" aria-label="Primary">{links}</nav>
        <div className="header-actions">
          <Link className="button button-secondary desktop-cta" href="/studio/" prefetch={false}>Open Studio</Link>
          <button type="button" ref={button} className="button button-secondary menu-toggle" aria-expanded={open}
            aria-controls="mobile-navigation" aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpenFor(open ? null : path)}>
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        <nav hidden={!open} className="mobile-nav" id="mobile-navigation" aria-label="Mobile">
          <Link href="/" aria-current={path === '' ? 'page' : undefined} onClick={() => setOpenFor(null)}>Home</Link>
          {links}
        </nav>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <div><Wordmark /><p>An educational atlas of civilian nuclear electricity.</p></div>
        <nav aria-label="Footer">
          {routes.map(([name, href]) => <Link key={href} href={href} prefetch={false}>{name}</Link>)}
        </nav>
      </div>
    </footer>
  )
}
