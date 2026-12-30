import type { ReactNode } from 'react'
export default function Panel({ title, href, children, className = '' }:
  { title: string; href?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-line bg-panel p-5 ${className}`}>
      <div className="mb-3 flex items-baseline justify-between">
        <h2 className="font-semibold">{title}</h2>
        {href && <a href={href} className="text-sm text-accent hover:underline">Open {title}</a>}
      </div>
      <div className="text-sm text-muted">{children}</div>
    </section>
  )
}
