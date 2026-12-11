'use client'

import { preload } from 'react-dom'
import { sitePath } from '@/lib/paths'

export function FontPreload() {
  preload(sitePath('/fonts/InterVariable.woff2'), { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' })
  return <link rel="stylesheet" href={sitePath('/fonts/inter.css')} precedence="default" />
}
