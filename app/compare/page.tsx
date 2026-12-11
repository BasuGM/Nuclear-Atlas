import type { Metadata } from 'next'
import { GenerationComparison } from '@/components/generation-comparison'
import { PageIntro } from '@/components/ui'

export const metadata: Metadata = { title: 'Compare' }

export default function ComparePage() {
  return (
    <div className="shell route-shell">
      <PageIntro label="Generation comparison" title="Same capacity. Different output.">
        Give five technologies the same capacity and compare how much electricity they generate over a year.
      </PageIntro>
      <GenerationComparison />
      <section className="section-space" aria-labelledby="comparison-concepts">
        <div className="section-heading"><div><h2 id="comparison-concepts">What capacity factor can tell you</h2>
          <p>Annual energy is useful for comparing output over time. A power system also has to meet demand in specific hours and locations.</p></div></div>
        <dl className="comparison-definitions">
          <div><dt>Capacity factor</dt><dd>Actual generation as a fraction of the energy possible at full rated output over the same period.</dd></div>
          <div><dt>Availability</dt><dd>The fraction of time or capacity technically ready to generate, whether or not the plant is called to run.</dd></div>
          <div><dt>Dispatchability</dt><dd>The ability to schedule or adjust output when needed, subject to the plant’s operating limits and available resources.</dd></div>
          <div><dt>System reliability</dt><dd>The ability of the grid as a whole to meet demand and withstand disruptions. Timing, networks, storage, and the mix of generators all matter.</dd></div>
        </dl>
      </section>
    </div>
  )
}
