import Link from 'next/link'
import { ArrowRight, BarChart3, CircleDollarSign, Globe2, Workflow } from 'lucide-react'
import { HomePreview } from '@/components/home-preview'
import { TrendChart } from '@/components/trend-chart'
import { PanelHeading, Readout, SourceNote } from '@/components/ui'
import worldSnapshot from '@/data/processed/world.json'
import { formatMeasure } from '@/lib/format'

const features = [
  { title: 'Growth', href: '/growth/', icon: Globe2, copy: 'Follow where nuclear electricity grew, plateaued, or disappeared from the power mix.' },
  { title: 'Cost', href: '/cost/', icon: CircleDollarSign, copy: 'Explore how construction time, financing, and plant utilization change the cost of a megawatt-hour.' },
  { title: 'Power Studio', href: '/studio/', icon: Workflow, copy: 'Trace heat through a civilian power plant and find out how much reaches the grid.' },
  { title: 'Compare', href: '/compare/', icon: BarChart3, copy: 'Start with one gigawatt for each technology and compare the electricity they generate in a year.' },
]

export default function HomePage() {
  const { years, world } = worldSnapshot
  const year = years.at(-1)
  const [generation, share, capacity] = world.values.at(-1)!
  const trends = [
    { title: 'Electricity generated', description: 'Energy produced over the calendar year', index: 0, unit: 'TWh', color: '--link' },
    { title: 'Installed electrical capacity', description: 'Published nameplate power capacity', index: 2, unit: 'GW', color: '--teal' },
  ]

  return (
    <>
      <section className="shell home-hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <h1 id="home-title">Small atoms.<br />Extraordinary energy.</h1>
          <p className="intro-description">Explore civilian nuclear electricity, from plant physics to costs.</p>
          <div className="action-row hero-actions">
            <Link className="button button-primary" href="/growth/">Explore global growth</Link>
            <Link className="button button-secondary" href="/studio/">Power Studio</Link>
          </div>
        </div>
        <HomePreview />
      </section>

      <div className="shell route-shell">
        <section aria-labelledby="world-title" className="world-section">
          <div className="section-heading"><div>
            <p className="eyebrow">World · {year}</p>
            <h2 id="world-title">Nuclear electricity in numbers</h2>
          </div><Link className="button button-ghost section-link" href="/data/">Sources and methods <ArrowRight size={15} aria-hidden="true" /></Link></div>
          <dl className="world-readouts">
            <Readout label="Nuclear generation" value={formatMeasure(generation, 0)} unit="TWh" detail="Ember world estimate" tone="violet" />
            <Readout label="Share of world generation" value={formatMeasure(share, 1)} unit="%" detail="Ember world estimate" />
            <Readout label="Installed electrical capacity" value={formatMeasure(capacity, 1)} unit="GW" detail="Ember published capacity" />
          </dl>
          <div className="panel home-trends">
            {trends.map(({ title, description, unit, index, color }) => (
              <section className="history-panel" key={index} aria-labelledby={`world-trend-${index}`}>
                <PanelHeading level={3} id={`world-trend-${index}`} title={title} description={description} action={<span className="panel-meta">{unit}</span>} />
                <TrendChart label={`World nuclear ${title.toLowerCase()}, ${years[0]} to ${year}, in ${unit}`}
                  unit={unit} categories={years} series={[{ name: 'World', values: world.values.map((row) => row[index]), color }]} />
                <details className="history-data"><summary>View annual figures</summary>
                  <table className="data-table"><thead><tr><th scope="col">Year</th><th scope="col" className="numeric">{unit}</th></tr></thead>
                    <tbody>{years.map((current, offset) => <tr key={current}><th scope="row">{current}</th><td className="numeric">{formatMeasure(world.values[offset][index], 3)}</td></tr>)}</tbody>
                  </table>
                </details>
              </section>
            ))}
          </div>
          <SourceNote>Source <a href="https://ember-energy.org/data/yearly-electricity-data/">Ember Yearly Electricity Data</a>. GW measures the rate at which plants can produce electricity. TWh measures how much electricity they generate over time.</SourceNote>
        </section>

        <section className="section-space feature-section" aria-labelledby="workbenches-title">
          <div className="note-block">
            <h2 id="workbenches-title">Explore the workbenches</h2>
            <p>Use published data to study the past, then change a model assumption to see what moves.</p>
          </div>
          <ul className="feature-list" role="list">
            {features.map(({ title, href, copy, icon: Icon }) => (
              <li key={href}>
                <Link href={href} className="feature-row">
                  <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
                  <div><h3>{title}</h3><p>{copy}</p></div>
                  <ArrowRight className="feature-arrow" size={17} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="section-space story-section" aria-labelledby="story-title">
          <div className="note-block"><h2 id="story-title">From first light to different paths</h2><p>The first grid connections were milestones. The fleets that followed took different paths as countries built new plants, kept older ones running, or retired them.</p></div>
          <ol className="timeline">
            <li><time>1954</time><div><h3>Obninsk connects to the grid</h3><p>The Soviet power plant supplies nuclear-generated electricity to the grid.</p></div></li>
            <li><time>1956</time><div><h3>Calder Hall opens</h3><p>The United Kingdom connects its first commercial nuclear power station to the national grid.</p></div></li>
            <li><time>{years[0]}–{year}</time><div><h3>Country trajectories diverge</h3><p>Explore how annual nuclear generation rose in China, fell to zero in Germany, and changed over time in Japan.</p></div></li>
          </ol>
          <SourceNote>Sources <a href="https://www.iaea.org/sites/default/files/gc/gc48inf-4-att3_en.pdf">IAEA historical review</a> and <Link href="/growth/">Ember annual series in Growth</Link>.</SourceNote>
        </section>

        <section className="section-space note-block" aria-labelledby="tradeoffs-title">
          <h2 id="tradeoffs-title">Electricity is one part of the decision</h2>
          <p>Nuclear plants can supply large amounts of low-carbon electricity. Building them can require years of financing, and operating a fleet requires managing safety, cooling needs, and long-lived waste. The comparison depends on the power system and what it needs.</p>
          <p><Link href="/data/">Read the methodology and assumptions</Link></p>
        </section>
      </div>
    </>
  )
}
