import type { Metadata } from 'next'
import { PageIntro } from '@/components/ui'
import { PowerStudio } from '@/components/power-studio'

export const metadata: Metadata = { title: 'Power Studio' }

export default function StudioPage() {
  return (
    <div className="shell route-shell">
      <PageIntro title="Power Studio" label="Plant energy balance">
        Follow heat through a civilian power plant and see how much electricity it produces.
      </PageIntro>
      <PowerStudio />
      <section className="section-space note-block" aria-labelledby="annual-model-title">
        <h2 id="annual-model-title">From rated power to a year of electricity</h2>
        <p>Net efficiency gives the fraction of thermal input available as electricity at rated output. The remaining energy is rejected as heat. The diagram follows a separate cooling path at the condenser. Plants can reject heat through other paths as well.</p>
        <p>Capacity factor measures annual output relative to running at rated net electrical output for the full year. Multiplying it by 8,760 gives equivalent full-load hours. A specific pattern of outages or part-load operation can produce the same annual capacity factor.</p>
        <p>The adjustable values illustrate that energy balance. See the <a href="https://www.nrc.gov/reactors/power/pwrs">NRC overview of civilian pressurized-water reactors</a> for the plant stages pictured here.</p>
      </section>
    </div>
  )
}
