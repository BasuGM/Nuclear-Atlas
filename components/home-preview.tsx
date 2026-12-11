'use client'

import { useState } from 'react'
import { Activity } from 'lucide-react'
import { EnergyFlow } from './energy-flow'
import { RangeControl } from './fields'
import { PanelHeading, Readout } from './ui'
import { defaultEnergy, energyBalance } from '@/lib/models/energy'
import { formatNumber } from '@/lib/format'

export function HomePreview() {
  const [values, setValues] = useState(defaultEnergy)
  const energy = energyBalance(values)
  return (
    <section className="panel home-preview" aria-labelledby="preview-title">
      <PanelHeading id="preview-title" title="Plant energy balance" description="Rated power and annual net generation"
        action={<span className="panel-meta"><Activity size={14} aria-hidden="true" /> Interactive model</span>} />
      <div className="preview-body">
        <div className="preview-visual"><EnergyFlow efficiencyPct={values.efficiencyPct} /></div>
        <div className="preview-instrument">
          <dl className="preview-readouts" aria-live="polite" aria-atomic="true">
            <Readout label="Net electricity" value={formatNumber(energy.netMW)} unit="MWe" tone="violet" id="home-net" />
            <Readout label="Rejected heat" value={formatNumber(energy.heatRejectedMW)} unit="MWth" id="home-rejected" />
            <Readout label="Annual output" value={formatNumber(energy.annualTWh, 2)} unit="TWh" id="home-annual" />
          </dl>
          <div className="preview-controls">
            <RangeControl label="Thermal input" min={300} max={5000} step={10} value={values.thermalMW} unit="MWth"
              onChange={(thermalMW) => setValues({ ...values, thermalMW })} />
            <RangeControl label="Net efficiency" min={25} max={45} value={values.efficiencyPct} unit="%"
              onChange={(efficiencyPct) => setValues({ ...values, efficiencyPct })} />
          </div>
        </div>
      </div>
      <p className="preview-note">Annual output assumes a 90% capacity factor.</p>
    </section>
  )
}
