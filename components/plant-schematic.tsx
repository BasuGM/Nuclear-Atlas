'use client'

import { useId } from 'react'

export const stages = {
  heat: { title: 'Heat source', explanation: 'The heat source supplies thermal energy. Water in the closed primary circuit carries that heat to the steam generator.' },
  steam: { title: 'Steam generator', explanation: 'Heat crosses a surface from primary water to secondary water, making steam on the secondary side. The two circuits keep their water separate.' },
  turbine: { title: 'Turbine', explanation: 'Secondary steam expands through the turbine and turns a shaft. Steam leaving the turbine flows to the condenser.' },
  generator: { title: 'Generator', explanation: 'The generator turns the shaft’s mechanical energy into electricity. Net output accounts for the electricity the plant uses itself.' },
  condenser: { title: 'Condenser', explanation: 'The condenser transfers heat from exhaust steam to the cooling circuit. The steam condenses, and the secondary water returns to the steam generator.' },
  cooling: { title: 'Heat rejection', explanation: 'Cooling water carries heat away from the condenser to a heat sink. Cooling towers are one option. Other plants transfer heat to a body of water.' },
}
export type Stage = keyof typeof stages

const desktop: Record<Stage, [number, number]> = {
  heat: [88, 103], steam: [244, 103], turbine: [399, 103], generator: [556, 103],
  condenser: [399, 224], cooling: [612, 224],
}
const compact: Record<Stage, [number, number]> = {
  heat: [54, 62], steam: [176, 62], turbine: [298, 62], generator: [298, 190],
  condenser: [166, 193], cooling: [54, 249],
}

const desktopLines = {
  primary: 'M113 88 H216 M216 117 H113',
  secondary: 'M272 88 H370 M399 127 V195 M367 225 H290 Q272 225 272 208 V116',
  cooling: 'M431 213 H582 M582 239 H431',
  shaft: 'M428 103 H525',
  electrical: 'M585 103 H698',
}
const compactLines = {
  primary: 'M78 47 H149 M149 75 H78',
  secondary: 'M203 47 H271 M271 76 H252 Q238 76 238 90 V166 Q238 181 223 181 H197 M138 193 H128 Q117 193 117 181 V126 Q117 116 127 116 H183 Q195 116 195 104 V89',
  cooling: 'M166 217 V249 H79 M79 266 H184 V217',
  shaft: 'M298 87 V164',
  electrical: 'M325 190 H347 V241',
}

export function PlantSchematic({ selected, onSelect, small }: { selected: Stage; onSelect: (stage: Stage) => void; small?: boolean }) {
  const id = useId()
  const positions = small ? compact : desktop
  const paths = small ? compactLines : desktopLines
  return (
    <svg className={small ? 'plant-map plant-map-small' : 'plant-map plant-map-wide'}
      viewBox={small ? '0 0 360 303' : '0 0 760 281'} role="img"
      aria-label="Conceptual plant diagram. A closed primary loop transfers heat to a separate steam and water circuit. A third cooling circuit carries heat away from the condenser. The turbine turns the electric generator. Use the component buttons for descriptions.">
      <defs>
        <pattern id={`${id}-grid`} width="25" height="25" patternUnits="userSpaceOnUse">
          <path d="M25 0H0V25" stroke="var(--grid)" fill="none" />
        </pattern>
        <marker id={`${id}-power`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M1 1L8 5L1 9" fill="none" stroke="var(--link)" strokeWidth="1.5" />
        </marker>
        <g id={`${id}-heat`} fill="none">
          <path d="M-12-17Q0-23 12-17V15Q0 22-12 15Z M-12-15Q0-9 12-15 M-12 13Q0 7 12 13" />
          <path d="M-5 7C-11 1 0 0-5-7 M2 7C-4 1 7 0 2-7 M8 7C2 1 13 0 8-7" />
        </g>
        <g id={`${id}-steam`} fill="none">
          <rect x="-17" y="-19" width="34" height="38" rx="5" />
          <path d="M0-13V13 M-12 9Q-3 5-8 0T-7-9 M7 9Q15 5 9 0T10-9" />
        </g>
        <g id={`${id}-turbine`} fill="none">
          <path d="M-18-10L18-18V18L-18 10Z M-24 0H24 M-10-11V11 M-2-13V13 M7-15V15" />
        </g>
        <g id={`${id}-generator`} fill="none">
          <circle r="17" /><path d="M3-11L-7 2H1L-3 12L8-2H0Z" />
        </g>
        <g id={`${id}-condenser`} fill="none">
          <rect x="-22" y="-13" width="44" height="26" rx="4" /><path d="M-17-3H-9L-5 3L0-3L5 3L10-3H17 M-17 7H17" />
        </g>
        <g id={`${id}-cooling`} fill="none">
          <path d="M-9-18H9C8-6 12 4 17 16H-17C-12 4-8-6-9-18Z M-14 11H14 M-8-22Q-2-25-6-28 M4-22Q12-25 8-29" />
        </g>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id}-grid)`} />
      <g className="plant-pipes" fill="none">
        <path className="primary-pipe" d={paths.primary} />
        <path className="secondary-pipe" d={paths.secondary} />
        <path className="cooling-pipe" d={paths.cooling} />
        <path className="shaft-pipe" d={paths.shaft} />
        <path className="electric-pipe" d={paths.electrical} markerEnd={`url(#${id}-power)`} />
      </g>
      {!small && <text x="698" y="89" textAnchor="end" className="power-line-label">To grid</text>}
      {small && <text x="348" y="258" textAnchor="end" className="power-line-label">To grid</text>}
      {(Object.keys(positions) as Stage[]).map((stage) => {
        const [x, y] = positions[stage]
        return (
          <g key={stage} className="plant-node" data-stage={stage} data-selected={selected === stage} role="presentation"
            transform={`translate(${x},${y})`} onClick={() => onSelect(stage)}>
            <rect className="plant-node-plate" x="-28" y="-26" width="56" height="52" rx="8" />
            <use href={`#${id}-${stage}`} className="plant-node-icon" />
            <text x={small && stage === 'cooling' ? 8 : 0}
              y={small && stage === 'steam' ? -36 : small && stage === 'condenser' ? -40 : 43}
              textAnchor="middle">{stages[stage].title}</text>
          </g>
        )
      })}
    </svg>
  )
}
