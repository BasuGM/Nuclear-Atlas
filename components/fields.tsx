'use client'

import { ChevronDown } from 'lucide-react'
import { useId, type CSSProperties, type ReactNode } from 'react'
import { formatMeasure } from '@/lib/format'

export function RangeControl({ label, value, min, max, step = 1, unit, onChange, onCommit }: {
  label: string; value: number; min: number; max: number; step?: number; unit?: string
  onChange: (value: number) => void; onCommit?: (value: number) => void
}) {
  const id = useId()
  return (
    <div className="field">
      <div className="field-row">
        <label htmlFor={id}>{label}</label>
        <output aria-hidden="true">{formatMeasure(value, 1)}{unit && <span>{unit}</span>}</output>
      </div>
      <input className="range-input" id={id} type="range" min={min} max={max} step={step} value={value}
        aria-valuetext={unit ? `${value} ${unit}` : String(value)}
        style={{ '--fill': `${(value - min) / (max - min) * 100}%` } as CSSProperties}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
        onPointerUp={(event) => onCommit?.(event.currentTarget.valueAsNumber)}
        onKeyUp={(event) => onCommit?.(event.currentTarget.valueAsNumber)}
        onBlur={(event) => onCommit?.(event.currentTarget.valueAsNumber)} />
    </div>
  )
}

export function SelectControl({ label, value, onChange, children }: {
  label: string; value: string; onChange: (value: string) => void; children: ReactNode
}) {
  const id = useId()
  return (
    <div className="number-field">
      <label className="input-label" htmlFor={id}>{label}</label>
      <div className="select-wrap">
        <select id={id} value={value} className="select-control" onChange={(event) => onChange(event.target.value)}>
          {children}
        </select>
        <ChevronDown size={16} aria-hidden="true" />
      </div>
    </div>
  )
}

export function NumberControl({ label, value, onChange, min, max, step = 1, error }: {
  label: string; value: string; onChange: (value: string) => void; min: number; max: number; step?: number; error?: string
}) {
  const id = useId()
  return (
    <div className="number-field">
      <label htmlFor={id} className="input-label">{label}</label>
      <input id={id} className="text-control" type="number" inputMode={step < 1 ? 'decimal' : 'numeric'}
        min={min} max={max} step={step} value={value} aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined} onChange={(event) => onChange(event.currentTarget.value)} />
      {error && <p id={`${id}-error`} className="field-error">{error}</p>}
    </div>
  )
}
