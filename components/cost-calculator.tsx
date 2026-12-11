'use client'

import { useState, type CSSProperties } from 'react'
import { RotateCcw } from 'lucide-react'
import { defaultEconomics, economicsInputs, levelizedCost, type EconomicsInputs } from '@/lib/models/economics'
import { conciseMoney, formatMeasure, formatNumber } from '@/lib/format'
import { NumberControl } from './fields'
import { TrendChart } from './trend-chart'
import { EmptyState, PanelHeading, Readout } from './ui'

const fields: { key: keyof EconomicsInputs; label: string; min: number; max: number; step: number }[] = [
  { key: 'capacityMW', label: 'Plant capacity (MWe)', min: 1, max: 10000, step: 1 },
  { key: 'capexPerKW', label: 'Overnight cost (USD/kW)', min: 0, max: 30000, step: 100 },
  { key: 'constructionYears', label: 'Construction (years)', min: 0, max: 20, step: 1 },
  { key: 'ratePct', label: 'Real discount rate (%)', min: 0, max: 20, step: .1 },
  { key: 'lifetimeYears', label: 'Operating life (years)', min: 1, max: 100, step: 1 },
  { key: 'capacityFactorPct', label: 'Capacity factor (%)', min: 0, max: 100, step: .1 },
  { key: 'fixedOM', label: 'Fixed O&M (USD/kW-year)', min: 0, max: 1000, step: 1 },
  { key: 'variableOM', label: 'Variable O&M (USD/MWh)', min: 0, max: 300, step: .1 },
  { key: 'fuel', label: 'Fuel (USD/MWh)', min: 0, max: 300, step: .1 },
]

const costParts = [
  { key: 'capital', name: 'Capital', tone: 'violet' },
  { key: 'fixed', name: 'Fixed O&M', tone: 'blue' },
  { key: 'variable', name: 'Variable O&M', tone: 'teal' },
  { key: 'fuel', name: 'Fuel', tone: 'orange' },
] as const
const years = Array.from({ length: 21 }, (_, index) => index)

type Draft = Record<keyof EconomicsInputs, string>
function toDraft(input: EconomicsInputs): Draft {
  return Object.fromEntries(fields.map(({ key }) => [key, String(input[key])])) as Draft
}

export function CostCalculator() {
  const [draft, setDraft] = useState(() => toDraft(defaultEconomics))
  const input = economicsInputs.safeParse(Object.fromEntries(fields.map(({ key }) => [key, draft[key] === '' ? NaN : Number(draft[key])])))
  const result = input.success ? levelizedCost(input.data) : null
  const sensitivity = input.success && result?.lcoe !== null
    ? years.map((constructionYears) => levelizedCost({ ...input.data, constructionYears }).lcoe) : null

  function preset(constructionYears: number) {
    setDraft(toDraft({ ...defaultEconomics, constructionYears }))
  }

  return (
    <div className="split-workbench cost-layout">
      <div className="workbench-main">
        <section className="panel cost-result" aria-labelledby="lcoe-title">
          <PanelHeading id="lcoe-title" title="Levelized cost of electricity" description="Modeled cost per megawatt-hour over the operating life" />
          <div className="cost-kpi" aria-live="polite" aria-atomic="true">
            <div><strong id="cost-lcoe">{result?.lcoe != null ? formatNumber(result.lcoe, 2) : '—'}</strong><span>USD/MWh</span></div>
            <p>{!result ? 'Enter valid assumptions to calculate LCOE.' : result.lcoe === null ? 'LCOE is unavailable at zero generation.' : 'Illustrative inputs · constant 2025 USD'}</p>
          </div>
          {result?.components && (
            <>
              <div className="cost-stack" role="img" aria-label={costParts.map(({ key, name }) => `${name}: ${formatNumber(result.components![key], 2)} USD per MWh`).join('. ')}>
                {costParts.map(({ key, tone }) => (
                  <div key={key} data-pattern={tone} className="series-fill"
                    style={{ '--fraction': ((result.components![key] / (result.lcoe || 1)) * 100) + '%' } as CSSProperties} />
                ))}
              </div>
              <dl className="cost-legend">
                {costParts.map(({ key, name, tone }) => <div key={key}>
                  <dt><span className="series-fill" data-pattern={tone} />{name}</dt><dd>{formatNumber(result.components![key], 2)}</dd>
                </div>)}
              </dl>
            </>
          )}
        </section>

        <section className="panel cost-sensitivity" aria-labelledby="sensitivity-title">
          <PanelHeading id="sensitivity-title" title="Construction duration sensitivity"
            description="Modeled USD/MWh by construction years, with other inputs fixed" />
          {sensitivity && input.success ? (
            <>
              <TrendChart label="Levelized cost of electricity by construction duration from 0 to 20 years, in USD per MWh"
                unit="USD/MWh" categories={years} marker={input.data.constructionYears} series={[{ name: 'LCOE', values: sensitivity }]} />
              <details className="history-data">
                <summary>View sensitivity values</summary>
                <table className="data-table">
                  <thead><tr><th scope="col">Construction (years)</th><th scope="col" className="numeric">USD/MWh</th></tr></thead>
                  <tbody>{years.map((year) => <tr key={year}><th scope="row">{year}</th><td className="numeric">{formatMeasure(sensitivity[year], 2)}</td></tr>)}</tbody>
                </table>
              </details>
            </>
          ) : <EmptyState title="Sensitivity unavailable">Use valid assumptions and a positive capacity factor.</EmptyState>}
        </section>

        {result && (
          <dl className="measurements cost-totals">
            <Readout label="Annual generation" value={formatNumber(result.annualMWh / 1e6, 2)} unit="TWh" id="cost-annual" />
            <Readout label="Overnight capital" {...conciseMoney(result.overnightUSD)} />
            <Readout label="Financed capital" {...conciseMoney(result.financedUSD)} />
            <Readout label="Annualized total cost" {...conciseMoney(result.annualUSD)} />
          </dl>
        )}
      </div>

      <section className="panel cost-controls" aria-labelledby="cost-controls-title">
        <PanelHeading id="cost-controls-title" title="Cost assumptions"
          action={<button className="button button-ghost button-icon" type="button" aria-label="Reset cost calculator"
            onClick={() => preset(defaultEconomics.constructionYears)}><RotateCcw size={17} aria-hidden="true" /></button>} />
        <div className="cost-fields">
          {fields.map(({ key, min, max, ...field }) => {
            const value = draft[key]
            const invalid = !input.success && input.error.issues.some((entry) => entry.path[0] === key)
            const integers = key === 'constructionYears' || key === 'lifetimeYears'
            const error = invalid
              ? `Enter ${integers ? 'a whole number' : 'a value'} from ${formatNumber(min)} to ${formatNumber(max)}.`
              : undefined
            return <NumberControl key={key} value={value} error={error} min={min} max={max}
              onChange={(next) => setDraft({ ...draft, [key]: next })} {...field} />
          })}
        </div>
        <div className="cost-presets">
          <p className="input-label">Illustrative presets</p>
          <div className="action-row">
            <button type="button" className="button button-secondary" onClick={() => preset(3)}>Short build</button>
            <button type="button" className="button button-secondary" onClick={() => preset(10)}>Long build</button>
          </div>
        </div>
      </section>
    </div>
  )
}
