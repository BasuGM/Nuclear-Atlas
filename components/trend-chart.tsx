'use client'

import dynamic from 'next/dynamic'
import { memo } from 'react'
import type { TrendChartProps } from './trend-renderer'

const TrendRenderer = dynamic(() => import('./trend-renderer'), { ssr: false })

export const TrendChart = memo(function TrendChart(props: TrendChartProps) {
  return <div className="chart-slot"><TrendRenderer {...props} /></div>
})
