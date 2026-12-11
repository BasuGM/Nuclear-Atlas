'use client'

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore, type CSSProperties } from 'react'
import { ArrowDownUp, Globe2, Pause, Play, RotateCcw, Search, X } from 'lucide-react'
import Link from 'next/link'
import atlasJSON from '@/data/processed/atlas.json'
import mapJSON from '@/data/processed/map.json'
import manifest from '@/data/manifest.json'
import type { AtlasSnapshot, MapFeature } from '@/lib/data/types'
import { maxCountries, metricBin, metrics, parseExplorer, serializeExplorer, type ExplorerState, type Metric } from '@/lib/data/explorer'
import { formatMeasure, formatNumber } from '@/lib/format'
import { RangeControl, SelectControl } from './fields'
import { EmptyState, PanelHeading, SourceNote } from './ui'
import { TrendChart } from './trend-chart'

const { countries, years } = atlasJSON as AtlasSnapshot
const map = mapJSON as MapFeature[]
const coverage = manifest.coverage.metrics
const byCode = new Map(countries.map((country) => [country.code, country]))
const codes = new Set(byCode.keys())
const metricChoices = { generation: 'Generation (TWh)', share: 'Electricity share (%)', capacity: 'Installed capacity (GW)', perCapita: 'Per person (kWh/person)' }
const shapes = ['circle', 'diamond', 'triangle', 'square']
const chartColors = ['--link', '--teal', '--orange', '--blue']
const queryEvent = 'nuclearatlas-query'
const subscribe = (callback: () => void) => {
  window.addEventListener('popstate', callback)
  window.addEventListener(queryEvent, callback)
  return () => {
    window.removeEventListener('popstate', callback)
    window.removeEventListener(queryEvent, callback)
  }
}
const clientQuery = () => window.location.search
const serverQuery = () => ''

function getQuery(state: ExplorerState | null) {
  const query = state ? `?${serializeExplorer(state)}` : ''
  if (window.location.search === query) return
  window.history.replaceState(null, '', `${window.location.pathname}${query}${window.location.hash}`)
  window.dispatchEvent(new Event(queryEvent))
}

function norm(value: string) {
  return value.toLocaleLowerCase('en').normalize('NFD').replace(/\p{Diacritic}/gu, '')
}

export function GrowthExplorer() {
  const search = useSyncExternalStore(subscribe, clientQuery, serverQuery)
  const committed = useMemo(() => parseExplorer(search, coverage, codes), [search])
  const { metric, countries: selection } = committed
  const [draft, setDraft] = useState<{ metric: Metric; year: number } | null>(null)
  const [playing, setPlaying] = useState(false)
  const [filter, setFilter] = useState('')
  const [showAll, setShowAll] = useState(false)
  const [hover, setHover] = useState<MapFeature | null>(null)
  const [sort, setSort] = useState<'high' | 'low' | 'country'>('high')
  const year = draft?.metric === metric ? draft.year : committed.year
  const { first, last } = coverage[metric]
  const active = metrics.find((entry) => entry.id === metric)!
  const offset = year - years[0]
  const getValue = (code: string | null) => code ? byCode.get(code)?.values[offset]?.[active.index] ?? null : null
  const selected = useMemo(() => selection.map((code) => byCode.get(code)!), [selection])
  const trendSeries = useMemo(() => selected.map((item) => ({
    name: item.name, values: item.values.map((row) => row[active.index]),
  })), [active.index, selected])
  const selectable = countries.filter((country) => norm(`${country.name} ${country.code}`).includes(norm(filter.trim())))
  const valid = countries.filter((country) => getValue(country.code) !== null).length
  const sorted = [...selected].sort((a, b) => {
    if (sort === 'country') return a.name.localeCompare(b.name)
    const aValue = getValue(a.code)
    const bValue = getValue(b.code)
    if (aValue === null) return bValue === null ? 0 : 1
    if (bValue === null) return -1
    return sort === 'high' ? bValue - aValue : aValue - bValue
  })

  const commitYear = useCallback((next: number) => {
    setDraft(null)
    getQuery({ ...parseExplorer(window.location.search, coverage, codes), year: next })
  }, [])

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      if (document.hidden || year >= last - 1) {
        setPlaying(false)
        commitYear(document.hidden ? year : last)
      } else {
        setDraft({ metric, year: year + 1 })
      }
    }, 520)
    return () => window.clearTimeout(timer)
  }, [playing, year, last, metric, commitYear])

  function togglePlay() {
    if (playing) {
      setPlaying(false)
      commitYear(year)
    } else {
      setDraft({ metric, year: year === last ? first : year })
      setPlaying(true)
    }
  }

  function toggleCountry(code: string) {
    const alreadySelected = selection.includes(code)
    if (!alreadySelected && selection.length >= maxCountries) return
    setPlaying(false)
    setDraft(null)
    getQuery({ metric, year, countries: alreadySelected ? selection.filter((value) => value !== code) : [...selection, code] })
  }

  function selectMetric(next: Metric) {
    setPlaying(false)
    setDraft(null)
    const bounds = coverage[next]
    getQuery({ metric: next, countries: selection, year: Math.max(bounds.first, Math.min(year, bounds.last)) })
  }

  function reset() {
    setDraft(null)
    setPlaying(false)
    setFilter('')
    setShowAll(false)
    setHover(null)
    setSort('high')
    getQuery(null)
  }

  const intervals = active.breaks.map((end, index) => {
    const start = index === 0 ? 0 : active.breaks[index - 1]
    return `${index === 0 ? '>' : ''}${formatNumber(start)}–<${formatNumber(end)}`
  })
  intervals.push(`≥${formatNumber(active.breaks.at(-1)!)}`)
  const hoveredValue = hover ? getValue(hover.code) : null

  return (
    <>
      <div className="split-workbench growth-layout">
        <section className="panel map-panel" aria-labelledby="map-title">
          <PanelHeading id="map-title" title={active.label} description={`Country and economy observations · ${active.unit}`}
            action={<strong className="map-year" id="growth-year">{year}</strong>} />
          <div className="year-toolbar">
            <button type="button" className="button button-secondary button-icon" aria-label={playing ? 'Pause years' : 'Play years'} onClick={togglePlay}>
              {playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
            </button>
            <RangeControl label="Year" min={first} max={last} value={year}
              onChange={(next) => { setPlaying(false); setDraft({ metric, year: next }) }} onCommit={commitYear} />
          </div>
          <div className="map-stage" onPointerLeave={() => setHover(null)}>
            <svg className="world-map" viewBox="0 0 900 405" role="img" aria-label={`World map of ${active.label.toLowerCase()} in ${year}. Use Search countries to select without a map.`}>
              <defs>
                <pattern id="map-no-data" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect width="4" height="4" fill="var(--map-empty)" />
                  <path d="M 1 0 V 4" stroke="var(--line)" strokeWidth=".65" />
                </pattern>
                <pattern id="map-grid" width="45" height="34" patternUnits="userSpaceOnUse">
                  <path d="M45 0H0V34" fill="none" stroke="var(--grid)" />
                </pattern>
              </defs>
              <rect width="900" height="405" fill="url(#map-grid)" />
              {map.map((feature) => {
                const index = feature.code ? selection.indexOf(feature.code) : -1
                return (
                  <path key={feature.id} d={feature.path} data-bin={metricBin(getValue(feature.code), active.breaks)}
                    data-selected={index >= 0 || undefined} data-unavailable={Boolean(feature.code) && index < 0 && selection.length === maxCountries || undefined} data-country={feature.code ?? undefined}
                    className="country-outline" role="presentation"
                    onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHover(feature) }} onPointerLeave={() => setHover(null)}
                    onClick={() => { if (feature.code) toggleCountry(feature.code) }} />
                )
              })}
            </svg>
            {hover && (
              <div className="map-tooltip" role="tooltip">
                <strong>{hover.name}</strong>
                <span>{hoveredValue === null ? 'No data' : `${formatMeasure(hoveredValue, 3)} ${active.unit}`} · {year}</span>
              </div>
            )}
          </div>
          <div className="map-footer">
            <ul className="map-legend" aria-label={`Map legend in ${active.unit}`}>
              <li><span data-bin="missing" />No data</li>
              <li><span data-bin="zero" />0</li>
              {intervals.map((label, index) => <li key={label}><span data-bin={index + 1} />{label}</li>)}
            </ul>
            <p className="source-note">{valid} of {countries.length} geographies have data for {year}. Latest included year {last}.</p>
          </div>
        </section>

        <section className="panel explorer-controls" aria-labelledby="explore-title">
          <PanelHeading id="explore-title" title="Explore the atlas" action={<button type="button" className="button button-ghost button-icon" aria-label="Reset atlas"
            title="Reset atlas" onClick={reset}><RotateCcw size={17} aria-hidden="true" /></button>} />
          <div className="controls-stack">
            <SelectControl label="Metric" value={metric} onChange={(value) => selectMetric(value as Metric)}>
              {metrics.map((entry) => <option key={entry.id} value={entry.id}>{metricChoices[entry.id]}</option>)}
            </SelectControl>
            <div className="country-search">
              <label className="input-label" htmlFor="country-search">Search countries</label>
              <div className="search-box"><Search size={16} aria-hidden="true" />
                <input id="country-search" className="text-control" type="search" placeholder="Country, economy, or code"
                  value={filter} onChange={(event) => setFilter(event.target.value)} />
              </div>
            </div>
            {!filter && <button type="button" className="button button-ghost browse-countries" aria-expanded={showAll}
              aria-controls={showAll ? 'country-results' : undefined} onClick={() => setShowAll((open) => !open)}>
              {showAll ? 'Hide country list' : 'Browse countries'}
            </button>}
            {(filter || showAll) && (selectable.length > 0 ? (
              <ul className="country-results" id="country-results" aria-label="Country search results">
                {selectable.map((country) => {
                  const selected = selection.includes(country.code)
                  return (
                    <li key={country.code}><button type="button" aria-pressed={selected}
                      aria-label={`${selected ? 'Remove' : 'Select'} ${country.name}`}
                      disabled={!selected && selection.length >= maxCountries} onClick={() => toggleCountry(country.code)}>
                      <span>{country.name}</span><span className="country-code">{country.code}</span>
                    </button></li>
                  )
                })}
              </ul>
            ) : <p className="search-empty" role="status">No matches. Try a country name or three-letter code.</p>)}
            <div className="selection-header"><h3>Selected countries</h3><span aria-live="polite">{selection.length} of {maxCountries}</span></div>
            <ul className="country-chips">
              {selected.map((country, index) => <li key={country.code}>
                <button type="button" className="button button-secondary" aria-label={`Remove ${country.name} from comparison`} aria-describedby={`chip-${country.code}`} onClick={() => toggleCountry(country.code)}>
                  <SeriesSymbol index={index} /><span>{country.name}</span><span className="chip-value" id={`chip-${country.code}`}>{formatMeasure(getValue(country.code), 3)}{getValue(country.code) !== null && <span className="chip-unit" data-long-unit={active.id === 'perCapita' || undefined}> {active.unit}</span>}</span><X size={14} aria-hidden="true" />
                </button>
              </li>)}
            </ul>
            {selection.length === maxCountries && <p className="source-note">Remove a country to add another.</p>}
          </div>
        </section>
      </div>
      <section className="panel growth-history" aria-labelledby="countries-trend-title">
        <PanelHeading id="countries-trend-title" title="Selected countries over time"
          description={`${active.label} · ${active.unit} · ${first}–${last}`} />
        {selected.length ? (
          <>
            <ul className="series-legend">
              {selected.map((country, index) => <li key={country.code}><SeriesSymbol index={index} />{country.name}</li>)}
            </ul>
            {selected.some((country) => country.values.some((values) => values[active.index] !== null)) ? (
              <TrendChart label={`${active.label} for ${selected.map((item) => item.name).join(', ')} from ${first} to ${last}`}
                unit={active.unit} digits={3} categories={years} marker={year} series={trendSeries} />
            ) : <EmptyState title="No historical values for this selection">Try a different metric or add another country.</EmptyState>}
            <div className="table-scroll" role="region" aria-label={`Selected results for ${year}`} tabIndex={0}>
              <table className="data-table growth-table">
                <thead><tr>
                  <th scope="col" aria-sort={sort === 'country' ? 'ascending' : undefined}><button className="table-sort" type="button" onClick={() => setSort('country')}>Country <ArrowDownUp size={13} aria-hidden="true" /></button></th>
                  <th scope="col" className="numeric" aria-sort={sort === 'country' ? undefined : sort === 'high' ? 'descending' : 'ascending'}><button className="table-sort growth-value-sort" type="button" onClick={() => setSort((prior) => prior === 'high' ? 'low' : 'high')}>
                    <span>{year} <ArrowDownUp size={13} aria-hidden="true" /></span><span className="growth-sort-unit">({active.unit})</span>
                  </button></th>
                </tr></thead>
                <tbody>{sorted.map((item) => <tr key={item.code}>
                  <th scope="row">{item.name}</th><td className={getValue(item.code) === null ? 'numeric missing' : 'numeric'}>{formatMeasure(getValue(item.code), 3)}</td>
                </tr>)}</tbody>
              </table>
            </div>
          </>
        ) : <EmptyState title="Select a country to see its history">Choose from the search results or tap a country on the map.</EmptyState>}
        <div className="growth-source"><SourceNote><Globe2 size={14} aria-hidden="true" /> Ember · World Bank · Natural Earth. <Link href="/data/">Sources and coverage</Link></SourceNote></div>
      </section>
    </>
  )
}

function SeriesSymbol({ index }: { index: number }) {
  return <span aria-hidden="true" className="series-symbol" data-shape={shapes[index]}
    style={{ '--series': `var(${chartColors[index]})` } as CSSProperties} />
}
