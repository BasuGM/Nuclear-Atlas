import type { Metadata } from 'next'
import { PageIntro } from '@/components/ui'
import { GrowthExplorer } from '@/components/growth-explorer'

export const metadata: Metadata = { title: 'Growth' }

export default function GrowthPage() {
  return (
    <div className="shell route-shell">
      <PageIntro label="Historical atlas" title="The geography of nuclear power">
        Explore how nuclear electricity changed from country to country between 2000 and 2024.
      </PageIntro>
      <GrowthExplorer />
    </div>
  )
}
