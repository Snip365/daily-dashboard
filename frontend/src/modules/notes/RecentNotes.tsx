import { sorted, titleOf, useNotes } from './store'

export default function RecentNotes() {
  const { items, error } = useNotes()
  if (!items) return <p>{error || 'Loading…'}</p>
  if (!items.length) return <p>No notes yet.</p>
  return (
    <ul className="space-y-1">
      {sorted(items).slice(0, 5).map(n => (
        <li key={n.id}>
          <a href={`#notes/${n.id}`} className="block truncate text-ink hover:text-accent">
            {titleOf(n)}{n.pinned && <span className="text-muted"> (pinned)</span>}
          </a>
        </li>
      ))}
    </ul>
  )
}
