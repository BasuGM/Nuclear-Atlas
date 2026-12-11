import type { Metadata } from 'next'
import { CostCalculator } from '@/components/cost-calculator'
import { PageIntro } from '@/components/ui'

export const metadata: Metadata = { title: 'Cost' }

export default function CostPage() {
  return (
    <div className="shell route-shell">
      <PageIntro title="What shapes nuclear costs?" label="Plant economics">
        See how financing and plant operation change the cost per megawatt-hour.
      </PageIntro>
      <CostCalculator />
      <section className="section-space note-block" aria-labelledby="cost-reading">
        <h2 id="cost-reading">From construction budget to electricity cost</h2>
        <p>Overnight capital reflects the cost of building a plant before construction financing. This model spreads that capital evenly across construction years and accrues each year’s spending from its midpoint to commissioning. Once the plant opens, the capital recovery factor spreads financed capital over its operating lifetime.</p>
        <p>Fixed operations and maintenance (O&amp;M) costs are paid each year. Variable O&amp;M and fuel scale with generation. Higher capacity factors spread capital and fixed costs over more megawatt-hours. Total annualized cost combines these components at the modeled annual output.</p>
        <p>The inputs and outputs share an illustrative constant 2025 USD basis. The model excludes taxes, inflation, subsidies, financing structure, and separate decommissioning and waste-management charges. Different sites, schedules, and accounting definitions can produce very different estimates.</p>
        <p>For a forward-looking benchmark and comparable costing method, see the <a href="https://www.oecd-nea.org/jcms/pl_51110/projected-costs-of-generating-electricity-2020-edition">IEA and NEA study on projected generating costs</a>.</p>
      </section>
    </div>
  )
}
