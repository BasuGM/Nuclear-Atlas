import type { Metadata } from 'next'
import { Download, FileCode2, FileSpreadsheet } from 'lucide-react'
import Link from 'next/link'
import { PageIntro, SourceNote } from '@/components/ui'
import manifest from '@/data/manifest.json'
import { metrics } from '@/lib/data/explorer'
import { sitePath } from '@/lib/paths'

export const metadata: Metadata = { title: 'Data and methodology' }
const { firstYear, lastYear, countries, joined } = manifest.coverage

export default function DataPage() {
  return (
    <div className="shell route-shell">
      <PageIntro label="Sources and methods" title="Data & methodology">
        Download the data behind NuclearAtlas and see which values come from published records, derived metrics, and educational models.
      </PageIntro>

      <section className="data-release panel" aria-labelledby="release-title">
        <div className="release-cover">
          <p className="eyebrow"><span />Annual electricity dataset</p>
          <h2 id="release-title">Nuclear electricity</h2>
          <p className="release-years">{firstYear}–{lastYear}</p>
          <p>{countries} countries and economies plus Ember’s published World series.</p>
          <SourceNote>Ember and World Bank · CC BY 4.0</SourceNote>
        </div>
        <div className="release-downloads">
          <a className="download-row" href={sitePath('/data/nuclear-electricity.csv')} download>
            <FileSpreadsheet size={23} aria-hidden="true" />
            <span><strong>Download nuclear electricity data</strong><small>CSV · includes World, country and economy rows</small></span>
            <Download size={18} aria-hidden="true" />
          </a>
          <a className="download-row" href={sitePath('/data/nuclear-metadata.json')} download>
            <FileCode2 size={23} aria-hidden="true" />
            <span><strong>Download source metadata</strong><small>JSON · release checksums, licenses and coverage</small></span>
            <Download size={18} aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className="section-space" aria-labelledby="coverage-title">
        <div className="section-heading"><div><h2 id="coverage-title">Measures and coverage</h2>
          <p>Country and economy counts below refer to the most recent included year for each measure. Coverage varies by place and year.</p></div></div>
        <div className="panel table-scroll" role="region" tabIndex={0} aria-label="Historical data coverage">
          <table className="data-table coverage-table">
            <thead><tr><th scope="col">Measure</th><th scope="col">Unit</th><th scope="col">Years</th><th scope="col" className="numeric"><span className="coverage-long-label">Geographies in latest year</span><span className="coverage-short-label">Areas</span></th></tr></thead>
            <tbody>{metrics.map((metric) => {
              const scope = manifest.coverage.metrics[metric.id]
              return <tr key={metric.id}><th scope="row">{metric.label}<span className="coverage-inline-unit">{metric.unit}</span></th><td>{metric.unit}</td><td>{scope.first}–{scope.last}</td><td className="numeric">{scope.count}</td></tr>
            })}</tbody>
          </table>
        </div>
        <div className="data-method-grid">
          <article>
            <h3>Reported power and energy</h3>
            <p>Generation measures electricity produced, generally on a gross basis. Share divides nuclear generation by electricity generated from all sources and excludes net imports. Capacity uses Ember’s published installed GW figures. It is a rate of production, so it cannot be read as annual generation or as a harmonized series of reactor net ratings.</p>
          </article>
          <article>
            <h3>Generation per person</h3>
            <p>Divide annual TWh multiplied by one billion by World Bank midyear population. Only matching geography codes and years with a positive population produce a value. For example, Taiwan has Ember observations but lacks a matching World Bank population series in this release.</p>
          </article>
          <article>
            <h3>Missing observations and boundaries</h3>
            <p>Blank values remain missing. Zero means the publisher reports zero. The map matches {joined} geography codes to Natural Earth outlines. Small areas with data remain searchable. Boundaries follow the map source’s convention.</p>
          </article>
          <article>
            <h3>World estimates and revisions</h3>
            <p>World values use Ember’s published aggregate. Ember estimates missing country contributions to the 2024 World generation and share figures. We exclude 2025 annual values because the snapshot does not mark estimates row by row. Published figures can be revised.</p>
          </article>
        </div>
      </section>

      <section className="section-space data-source-list" aria-labelledby="sources-title">
        <div className="section-heading"><div><h2 id="sources-title">Source records</h2></div></div>
        {manifest.sources.map((source) => (
          <article key={source.id} className="data-source-row">
            <div><h3>{source.publisher}</h3><p className="source-note">{source.version}</p></div>
            <div>
              <p>{source.name}</p>
              <p className="source-note">{source.upstream}</p>
              <p className="source-note">Snapshot retrieved {source.retrieved}. <a href={source.page}>Source details</a> · <a href={source.licenseUrl}>{source.license}</a></p>
            </div>
          </article>
        ))}
      </section>

      <section className="section-space" aria-labelledby="model-method-title">
        <div className="section-heading"><div><h2 id="model-method-title">Illustrative models</h2><p>Studio, Cost, and Compare use editable assumptions and a standard 8,760-hour year. In the equations, enter percentages as fractions. For example, 90% is 0.9.</p></div></div>
        <div className="data-formulas">
          <article><h3><Link href="/studio/">Plant energy balance</Link></h3>
            <p>Rated electricity = thermal input × net efficiency. Rejected heat is the remaining rated energy. Annual TWh = rated MWe × 8,760 × capacity factor ÷ 1,000,000.</p>
            <p className="source-note">Efficiency and capacity factor are different parameters. The simplified plant diagram follows the high-level heat-transfer stages of a <a href="https://www.nrc.gov/reactors/power/pwrs">civilian pressurized-water reactor</a>.</p>
          </article>
          <article><h3><Link href="/cost/">Levelized cost of electricity</Link></h3>
            <p>Capitalize equal overnight spending at each year’s midpoint. Multiply financed capital by the capital recovery factor, add fixed operating costs, divide by annual generation, then add variable O&amp;M and fuel. The calculator uses an illustrative constant 2025 USD basis.</p>
            <p>For real annual discount rate <i>r</i> and operating life <i>n</i>, the capital recovery factor is <code>r ÷ [1 − (1 + r)<sup>−n</sup>]</code>. At a zero rate it is <code>1 ÷ n</code>.</p>
            <p className="source-note">No comparable historical project cost series is bundled. See the <a href="https://www.oecd-nea.org/jcms/pl_51110/projected-costs-of-generating-electricity-2020-edition">IEA/NEA forward-looking study</a> for published estimates and underlying assumptions.</p>
          </article>
          <article><h3><Link href="/compare/">Equal-capacity comparison</Link></h3>
            <p>Annual TWh = capacity in GW × 8.76 × capacity factor. Capacity required for a positive output target uses the same equation rearranged and requires a positive capacity factor.</p>
            <p className="source-note">The illustrative factors and annual generation comparisons do not establish grid reliability.</p>
          </article>
        </div>
      </section>
    </div>
  )
}
