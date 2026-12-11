'use client'

import { LineChart, type LineSeriesOption } from 'echarts/charts'
import { GridComponent, MarkLineComponent, TooltipComponent } from 'echarts/components'
import { init, use as registerChartModules, type EChartsType, type EChartsCoreOption } from 'echarts/core'
import { SVGRenderer } from 'echarts/renderers'
import { useEffect, useRef } from 'react'
import { formatMeasure } from '@/lib/format'

registerChartModules([GridComponent, TooltipComponent, MarkLineComponent, LineChart, SVGRenderer])

export type TrendSeries = { name: string; values: (number | null)[]; color?: string }
export type TrendChartProps = {
  label: string
  unit: string
  categories: (string | number)[]
  series: TrendSeries[]
  marker?: string | number
  digits?: number
}

export const trendColors = ['--link', '--teal', '--orange', '--blue']
const symbols = ['circle', 'diamond', 'triangle', 'rect'] as const
const lineTypes = ['solid', 'dashed', 'dotted', 'dashed'] as const
const tooltipSymbols = ['●', '◆', '▲', '■']

function tooltipContent(
  raw: unknown, props: TrendChartProps, width: number, color: (key: string) => string,
) {
  if (!Array.isArray(raw)) return ''
  const points = raw as { axisValueLabel?: string; seriesName?: string; seriesIndex?: number; value?: unknown }[]
  const panel = document.createElement('div')
  panel.className = 'chart-tooltip-content'
  panel.dataset.compact = String(width < 440)
  panel.style.maxWidth = `${Math.max(100, width - 32)}px`
  const year = document.createElement('strong')
  year.textContent = points[0]?.axisValueLabel ?? ''
  panel.append(year)
  for (const point of points) {
    const index = point.seriesIndex ?? 0
    const row = document.createElement('div')
    row.className = 'chart-tooltip-line'
    const mark = document.createElement('span')
    mark.style.color = color(props.series[index]?.color ?? trendColors[index % trendColors.length])
    mark.textContent = tooltipSymbols[index % tooltipSymbols.length]
    mark.setAttribute('aria-hidden', 'true')
    const name = document.createElement('span')
    name.textContent = point.seriesName ?? ''
    const value = document.createElement('span')
    value.className = 'chart-tooltip-value'
    value.textContent = typeof point.value === 'number'
      ? `${formatMeasure(point.value, props.digits ?? 2)} ${props.unit}` : 'No data'
    row.append(mark, name, value)
    panel.append(row)
  }
  return panel
}

function labelInterval(length: number, width: number) {
  const slots = width < 480 ? 5 : width < 760 ? 7 : 9
  return Math.max(0, Math.ceil((length - 1) / (slots - 1)) - 1)
}

function gridSplitCount(width: number) {
  return width < 480 ? 3 : 4
}

function chartTypography(style: CSSStyleDeclaration) {
  return {
    fontFamily: style.fontFamily,
    fontSize: parseFloat(style.fontSize),
    fontWeight: Number(style.fontWeight),
  }
}

function makeTooltip(props: TrendChartProps, width: number, style: CSSStyleDeclaration) {
  const color = (key: string) => style.getPropertyValue(key).trim()
  return {
    trigger: 'axis', confine: true, renderMode: 'html', backgroundColor: color('--elevated'),
    borderColor: color('--line'), padding: [8, 12], extraCssText: 'box-shadow: none;',
    textStyle: { ...chartTypography(style), color: color('--text') },
    formatter: (params: unknown) => tooltipContent(params, props, width, color),
    axisPointer: { lineStyle: { color: color('--neutral'), type: 'dotted' } },
    transitionDuration: 0,
  }
}

function makeOption(props: TrendChartProps, host: HTMLElement): EChartsCoreOption {
  const { categories, series, marker } = props
  const width = host.clientWidth
  const style = getComputedStyle(host)
  const typography = chartTypography(style)
  const color = (key: string) => style.getPropertyValue(key).trim()
  const lineSeries: LineSeriesOption[] = series.map((entry, index) => {
    const tone = color(entry.color ?? trendColors[index % trendColors.length])
    return {
      type: 'line',
      name: entry.name,
      data: entry.values,
      connectNulls: false,
      showSymbol: series.length > 1,
      symbol: symbols[index % symbols.length],
      symbolSize: index === 0 ? 4 : 5,
      lineStyle: { width: 2, type: lineTypes[index % lineTypes.length], color: tone },
      itemStyle: { color: tone },
      areaStyle: series.length === 1 ? { color: tone, opacity: .06 } : undefined,
      markLine: index === 0 && marker !== undefined ? {
        silent: true, symbol: 'none', label: { show: false },
        lineStyle: { color: color('--neutral'), opacity: .6, type: 'dashed' },
        data: [{ xAxis: String(marker) }],
      } : undefined,
    }
  })
  const axisLabel = { ...typography, color: color('--muted'), hideOverlap: true }
  return {
    animation: false,
    textStyle: typography,
    grid: { left: 3, right: 15, top: 15, bottom: 4, outerBoundsMode: 'same', outerBoundsContain: 'axisLabel' },
    xAxis: {
      data: categories.map(String), type: 'category', boundaryGap: false,
      axisLine: { lineStyle: { color: color('--line') } },
      axisTick: { show: false }, axisLabel: { ...axisLabel, interval: labelInterval(categories.length, width), showMinLabel: true, showMaxLabel: true },
    },
    yAxis: {
      type: 'value', min: 0, splitNumber: gridSplitCount(width),
      splitLine: { lineStyle: { color: color('--border'), type: 'dashed' } },
      axisLabel: { ...axisLabel, formatter: (value: number) => formatMeasure(value, 1) },
    },
    tooltip: makeTooltip(props, width, style),
    series: lineSeries,
  }
}

export default function TrendRenderer(props: TrendChartProps) {
  const host = useRef<HTMLDivElement>(null)
  const chart = useRef<EChartsType | null>(null)
  const latest = useRef(props)
  useEffect(() => {
    latest.current = props
    if (chart.current && host.current) chart.current.setOption(makeOption(props, host.current), { notMerge: true })
  }, [props])
  useEffect(() => {
    const element = host.current
    if (!element) return
    let watching = true
    let fontSettled = false
    const fit = () => {
      if (!fontSettled || !element.clientWidth || !element.clientHeight) return
      if (!chart.current) {
        chart.current = init(element, undefined, { renderer: 'svg' })
        chart.current.setOption(makeOption(latest.current, element))
      } else {
        const style = getComputedStyle(element)
        const width = element.clientWidth
        const typography = chartTypography(style)
        chart.current.dispatchAction({ type: 'hideTip' })
        chart.current.resize()
        chart.current.setOption({
          xAxis: { axisLabel: { ...typography, interval: labelInterval(latest.current.categories.length, width) } },
          yAxis: { splitNumber: gridSplitCount(width), axisLabel: typography },
          tooltip: makeTooltip(latest.current, width, style),
        })
      }
    }
    // zrender caches its first canvas measurements for a font string.
    const { fontFamily, fontSize, fontWeight } = chartTypography(getComputedStyle(element))
    const start = () => {
      if (!watching) return
      fontSettled = true
      fit()
    }
    void document.fonts.load(`${fontWeight} ${fontSize}px ${fontFamily}`, '0123456789.%').then(start, start)
    const observer = new ResizeObserver(fit)
    observer.observe(element)
    return () => {
      watching = false
      observer.disconnect()
      chart.current?.dispose()
      chart.current = null
    }
  }, [])
  return <div ref={host} className="chart-host" role="img" aria-label={props.label} />
}
