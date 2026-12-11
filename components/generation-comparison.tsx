'use client'

import { RotateCcw } from 'lucide-react'
import { useState, type CSSProperties } from 'react'
import { annualGeneration, defaultFactors, matchGeneration, technologies, type Factors } from '@/lib/models/comparison'
import { formatMeasure, formatNumber } from '@/lib/format'
import { RangeControl } from './fields'
import { PanelHeading, SourceNote } from './ui'

function draftFactors(values: Factors) {
  return Object.fromEntries(technologies.map(({ key }) => [key, String(values[key])])) as Record<keyof Factors, string>
}

export function GenerationComparison() {
  const [capacity, setCapacity] = useState(1)
  const [draft, setDraft] = useState(() => draftFactors(defaultFactors))
  const rows = technologies.map((technology) => {
    const value = draft[technology.key]
    const factor = value === '' ? NaN : Number(value)
    const result = Number.isFinite(factor) && factor >= 0 && factor <= 100 ? annualGeneration(capacity, factor) : null
    return { ...technology, factor, result }
  })
  const target = rows[0].result?.annualTWh ?? null
  const theoreticalMax = annualGeneration(capacity, 100).annualTWh
  const axisStep = theoreticalMax > 40 ? 25 : theoreticalMax > 20 ? 10 : theoreticalMax > 10 ? 5 : theoreticalMax > 5 ? 2.5 : 1.25
  const axisMax = 4 * axisStep

  function reset() {
    setCapacity(1)
    setDraft(draftFactors(defaultFactors))
  }

  return (
    <>
      <section className="panel compare-panel" aria-labelledby="comparison-chart-title">
        <PanelHeading id="comparison-chart-title" title="Annual electricity generation" description="Illustrative capacity factors · edit the percentages to compare"
          action={<button type="button" className="button button-ghost button-icon" aria-label="Reset comparison" onClick={reset}>
            <RotateCcw size={17} aria-hidden="true" />
          </button>} />
        <div className="compare-toolbar">
          <RangeControl label="Shared capacity" min={.5} max={10} step={.1} unit="GW" value={capacity} onChange={setCapacity} />
          <div className="compare-target" aria-live="polite">
            <span>Nuclear reference</span>
            <strong id="compare-target">{target === null ? '—' : formatNumber(target, 2)}</strong>
            <span>TWh/year</span>
          </div>
        </div>
        <div className="compare-axis" aria-hidden="true">
          <span>Technology</span>
          <div className="compare-ticks">{[0, 1, 2, 3, 4].map((tick) => <span key={tick}>{formatMeasure(tick * axisStep, 2)}</span>)}</div>
          <span className="compare-unit-label">TWh/year</span>
          <span className="factor-heading">Capacity factor</span>
        </div>
        <ul className="compare-bars" aria-label="Annual generation and capacity factor by technology">
          {rows.map(({ key, name, tone, result }) => (
            <li className="compare-bar-row" key={key}>
              <span className="compare-tech"><span aria-hidden="true" className="series-fill" data-pattern={tone} />{name}</span>
              <div className="compare-track" aria-hidden="true">
                <div data-pattern={tone} className="series-fill compare-fill"
                  style={{ '--fraction': `${(result?.annualTWh ?? 0) / axisMax * 100}%` } as CSSProperties} />
              </div>
              <span className="compare-row-value"><output id={`compare-${key}`}>{result ? formatNumber(result.annualTWh, 2) : '—'}</output> <span className="compare-row-unit">TWh</span></span>
              <div className="factor-field">
                <input className="text-control" type="number" inputMode="decimal" min="0" max="100" step=".1" aria-label={`${name} capacity factor (%)`}
                  aria-invalid={result === null ? true : undefined} aria-describedby={result === null ? 'compare-factor-error' : undefined}
                  value={draft[key]} onChange={(event) => setDraft({ ...draft, [key]: event.currentTarget.value })} />
                <span aria-hidden="true">%</span>
              </div>
            </li>
          ))}
        </ul>
        {rows.some(({ result }) => !result) && <p className="field-error compare-error" id="compare-factor-error" role="status">Capacity factors must be between 0 and 100%.</p>}
        <div className="compare-presets">
          <p className="input-label">Illustrative presets</p>
          <div className="action-row">
            <button type="button" className="button button-secondary" onClick={() => setDraft(draftFactors(defaultFactors))}>Reference factors</button>
            <button type="button" className="button button-secondary" onClick={() => setDraft(draftFactors({ nuclear: 50, solar: 50, onshore: 50, offshore: 50, gas: 50 }))}>All at 50%</button>
          </div>
        </div>
      </section>

      <section className="panel compare-table-panel" aria-labelledby="equivalence-title">
        <PanelHeading id="equivalence-title" title="Capacity needed to match nuclear"
          description={target === null ? 'Enter a valid nuclear capacity factor to set a target.' : `Reference output: ${formatNumber(target, 2)} TWh/year at ${formatMeasure(capacity, 1)} GW`} />
        <p className="compare-scroll-hint source-note" id="compare-scroll-hint">Scroll across the table for all columns.</p>
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Generation and equivalent capacity results" aria-describedby="compare-scroll-hint">
          <table className="data-table compare-table">
            <thead><tr><th scope="col">Technology</th><th scope="col" className="numeric compare-match">Match (GW)</th>
              <th scope="col" className="numeric">Capacity (GW)</th><th scope="col" className="numeric">Factor (%)</th>
              <th scope="col" className="numeric">Annual TWh</th><th scope="col" className="numeric">Full-load hours</th></tr></thead>
            <tbody>{rows.map(({ key, name, factor, result }) => {
              const match = target === null || !result ? null : matchGeneration(target, factor)
              const matching = !match ? '—' : match.kind === 'capacity' ? formatNumber(match.capacityGW, 2)
                : match.kind === 'unavailable' ? 'Unavailable' : 'No unique result'
              return (
                <tr key={key}>
                  <th scope="row">{name}</th><td className="numeric compare-match">{matching}</td><td className="numeric">{formatMeasure(capacity, 1)}</td>
                  <td className="numeric">{result ? formatMeasure(factor, 1) : '—'}</td>
                  <td className="numeric">{result ? formatNumber(result.annualTWh, 2) : '—'}</td>
                  <td className="numeric">{result ? formatNumber(result.fullLoadHours) : '—'}</td>
                </tr>
              )
            })}</tbody>
          </table>
        </div>
        <div className="compare-table-note"><SourceNote>
          {target === 0
            ? 'A positive factor matches zero annual output at zero capacity. At a zero factor, any capacity produces zero annual output.'
            : 'A zero capacity factor cannot match a positive output target. All calculations use 8,760 hours per year.'}
        </SourceNote></div>
      </section>
    </>
  )
}
