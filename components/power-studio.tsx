'use client'

import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { defaultEnergy, energyBalance, type EnergyInputs } from '@/lib/models/energy'
import { formatNumber } from '@/lib/format'
import { RangeControl } from './fields'
import { PanelHeading, Readout, SourceNote } from './ui'
import { EnergyFlow } from './energy-flow'
import { PlantSchematic, stages, type Stage } from './plant-schematic'

const presets: { name: string; input: EnergyInputs }[] = [
  { name: 'Compact', input: { thermalMW: 1000, efficiencyPct: 32, capacityFactorPct: 90 } },
  { name: 'Reference', input: defaultEnergy },
  { name: 'Large', input: { thermalMW: 4500, efficiencyPct: 36, capacityFactorPct: 90 } },
]
const stageNames = Object.keys(stages) as Stage[]

export function PowerStudio() {
  const [input, setInput] = useState(defaultEnergy)
  const [stage, setStage] = useState<Stage>('heat')
  const energy = energyBalance(input)
  function reset() {
    setInput(defaultEnergy)
    setStage('heat')
  }

  return (
    <>
      <div className="split-workbench studio-layout">
        <div className="workbench-main">
          <section className="panel plant-panel" aria-labelledby="plant-title">
            <PanelHeading id="plant-title" title="Inside a nuclear power plant" description="Simplified pressurized-water plant"
              action={<span className="panel-meta">Conceptual · not to scale</span>} />
            <div className="plant-stage">
              <PlantSchematic selected={stage} onSelect={setStage} />
              <PlantSchematic selected={stage} onSelect={setStage} small />
            </div>
            <ul className="pipe-legend" aria-label="Energy circuit legend">
              <li><span className="primary-pipe" />Primary water</li>
              <li><span className="secondary-pipe" />Steam and return water</li>
              <li><span className="cooling-pipe" />Cooling water</li>
              <li><span className="electric-pipe" />Electricity</li>
            </ul>
            <dl className="studio-readouts" aria-live="polite" aria-atomic="true">
              <Readout label="Rated thermal input" value={formatNumber(energy.thermalMW)} unit="MWth" tone="orange" />
              <Readout label="Rated net electricity" value={formatNumber(energy.netMW)} unit="MWe" tone="violet" id="studio-net" />
              <Readout label="Rated rejected heat" value={formatNumber(energy.heatRejectedMW)} unit="MWth" id="studio-rejected" />
              <Readout label="Full-load hours" value={formatNumber(energy.fullLoadHours)} unit="h/year" />
              <Readout label="Annual net generation" value={formatNumber(energy.annualTWh, 2)} unit="TWh" tone="violet" id="studio-annual" />
            </dl>
          </section>
          <section className="panel plant-inspector" aria-labelledby="component-title">
            <PanelHeading id="component-title" title="Plant components" />
            <div className="component-buttons" role="group" aria-label="Select a plant component">
              {stageNames.map((key) => (
                <button type="button" key={key} className="button button-secondary" aria-pressed={stage === key} onClick={() => setStage(key)}>
                  {stages[key].title}
                </button>
              ))}
            </div>
            <div className="plant-description" aria-live="polite">
              <h3>{stages[stage].title}</h3><p>{stages[stage].explanation}</p>
            </div>
          </section>
        </div>

        <section className="panel studio-controls" aria-labelledby="studio-controls-title">
          <PanelHeading id="studio-controls-title" title="Plant parameters"
            action={<button type="button" className="button button-ghost button-icon" aria-label="Reset Power Studio"
              onClick={reset}><RotateCcw size={17} aria-hidden="true" /></button>} />
          <div className="controls-stack">
            <RangeControl label="Thermal input" unit="MWth" min={300} max={5000} step={10} value={input.thermalMW}
              onChange={(thermalMW) => setInput({ ...input, thermalMW })} />
            <RangeControl label="Net efficiency" unit="%" min={25} max={45} value={input.efficiencyPct}
              onChange={(efficiencyPct) => setInput({ ...input, efficiencyPct })} />
            <RangeControl label="Annual capacity factor" unit="%" min={0} max={100} value={input.capacityFactorPct}
              onChange={(capacityFactorPct) => setInput({ ...input, capacityFactorPct })} />
            <SourceNote>Capacity factor changes annual generation and full-load hours. Rated output stays the same.</SourceNote>
          </div>
          <div className="studio-presets">
            <p className="input-label">Illustrative plant sizes</p>
            <div className="action-row">
              {presets.map(({ name, input: values }) => (
                <button className="button button-secondary" key={name} type="button"
                  aria-pressed={input.thermalMW === values.thermalMW && input.efficiencyPct === values.efficiencyPct && input.capacityFactorPct === values.capacityFactorPct}
                  onClick={() => setInput(values)}>{name}</button>
              ))}
            </div>
          </div>
        </section>
      </div>

      <section className="section-space panel studio-flow-panel" aria-labelledby="flow-title">
        <div>
          <PanelHeading id="flow-title" title="Where the thermal energy goes" description="Proportions at rated operation" />
          <dl>
            <Readout label="Net electricity" value={formatNumber(input.efficiencyPct)} unit="%" tone="violet" />
            <Readout label="Rejected heat" value={formatNumber(100 - input.efficiencyPct)} unit="%" />
          </dl>
        </div>
        <EnergyFlow efficiencyPct={input.efficiencyPct} />
      </section>
    </>
  )
}
