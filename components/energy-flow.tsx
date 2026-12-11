'use client'

import { useId } from 'react'

function band(x1: number, x2: number, y1: number, y2: number, width: number) {
  const bend = (x1 + x2) / 2
  return `M ${x1} ${y1} C ${bend} ${y1}, ${bend} ${y2}, ${x2} ${y2}
    L ${x2} ${y2 + width} C ${bend} ${y2 + width}, ${bend} ${y1 + width}, ${x1} ${y1 + width} Z`
}

export function EnergyFlow({ efficiencyPct }: { efficiencyPct: number }) {
  const id = useId()
  const electric = 103 * efficiencyPct / 100
  const rejected = 103 - electric
  const electricY = 42 - electric / 2
  const rejectedY = 120 - rejected / 2
  return (
    <svg className="energy-flow" viewBox="0 0 550 162" role="img"
      aria-label={`At rated operation, ${efficiencyPct}% becomes net electricity and ${100 - efficiencyPct}% is rejected as heat.`}>
      <defs>
        <linearGradient id={`${id}-electric`}>
          <stop stopColor="var(--orange)" stopOpacity=".26" /><stop offset=".89" stopColor="var(--accent)" stopOpacity=".58" />
        </linearGradient>
        <linearGradient id={`${id}-heat`}>
          <stop stopColor="var(--orange)" stopOpacity=".35" /><stop offset=".89" stopColor="var(--neutral)" stopOpacity=".18" />
        </linearGradient>
        <pattern id={`${id}-hatch`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(135)">
          <path d="M 0 0 V 6" stroke="var(--neutral)" strokeOpacity=".22" />
        </pattern>
        <pattern id={`${id}-grid`} width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="M 22 0 H 0 V 22" stroke="var(--grid)" fill="none" />
        </pattern>
      </defs>
      <rect x="1" y="1" width="548" height="160" rx="5" fill={`url(#${id}-grid)`} />
      <path d={band(43, 506, 29.5, electricY, electric)} fill={`url(#${id}-electric)`} stroke="var(--accent)" strokeOpacity=".35" />
      <path d={band(43, 506, 29.5 + electric, rejectedY, rejected)} fill={`url(#${id}-heat)`} stroke="var(--neutral)" strokeOpacity=".25" />
      <path d={band(43, 506, 29.5 + electric, rejectedY, rejected)} fill={`url(#${id}-hatch)`} />
      <rect x="32" y="29.5" width="11" height="103" rx="3" fill="var(--orange)" />
      <rect x="506" y={electricY} width="11" height={electric} rx="3" fill="var(--accent)" />
      <rect x="506" y={rejectedY} width="11" height={rejected} rx="3" fill="var(--neutral)" />
      <path d="M70 81 H96 M457 42 H481 M457 120 H481" fill="none" stroke="var(--text)" strokeOpacity=".45" strokeDasharray="3 4" />
    </svg>
  )
}
