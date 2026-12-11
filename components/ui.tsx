import type { ReactNode } from 'react'

export function PageIntro({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  return (
    <header className="page-intro">
      <p className="eyebrow">{label}</p>
      <h1>{title}</h1>
      <p className="intro-description">{children}</p>
    </header>
  )
}

export function PanelHeading({ id, title, description, action, level = 2 }: {
  id?: string; title: string; description?: ReactNode; action?: ReactNode; level?: 2 | 3
}) {
  const Heading = level === 3 ? 'h3' : 'h2'
  return (
    <div className="panel-heading">
      <div><Heading id={id}>{title}</Heading>{description && <p>{description}</p>}</div>
      {action}
    </div>
  )
}

export function Readout({ label, value, unit, detail, tone, id }: {
  label: string; value: string; unit?: string; detail?: string; tone?: string; id?: string
}) {
  return (
    <div className="readout" data-tone={tone}>
      <dt>{label}</dt>
      <dd id={id}><span className="readout-value">{value}</span>{unit && <span className="readout-unit">{unit}</span>}</dd>
      {detail && <dd className="readout-detail">{detail}</dd>}
    </div>
  )
}

export function SourceNote({ children }: { children: ReactNode }) {
  return <p className="source-note">{children}</p>
}

export function EmptyState({ title, children }: { title: string; children: ReactNode }) {
  return <div className="empty-state"><strong>{title}</strong><p>{children}</p></div>
}
