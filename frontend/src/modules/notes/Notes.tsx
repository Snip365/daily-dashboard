import { useState } from 'react'
import Editor from './Editor'
import { date, sorted, titleOf, useNotes } from './store'

export default function Notes() {
  const { items, error, update } = useNotes()
  const [selected, setSelected] = useState(() => location.hash.split('/')[1] ?? '')
  const [query, setQuery] = useState('')
  if (!items) return <p className="text-sm text-muted">{error || 'Loading…'}</p>

  const q = query.trim().toLocaleLowerCase()
  const list = sorted(items).filter(n => `${n.title}\n${n.content}`.toLocaleLowerCase().includes(q))
  const note = items.find(n => n.id === selected)
  const add = () => {
    const now = Date.now()
    const id = crypto.randomUUID()
    update(all => [...all, { id, title: '', content: '', created: now, modified: now, pinned: false }])
    setSelected(id)
    setQuery('')
  }
  return (
    <div className="grid gap-4 text-sm md:grid-cols-[16rem_1fr]">
      {error && <p role="alert" className="text-red-300 md:col-span-2">{error}</p>}
      <div className="space-y-2">
        <button className="btn w-full" onClick={add}>New note</button>
        <input type="search" className="field w-full" placeholder="Search notes" aria-label="Search notes"
          value={query} onChange={e => setQuery(e.target.value)} />
        {!list.length && <p className="text-muted">{items.length ? 'No notes match your search.' : 'No notes yet.'}</p>}
        <ul className="space-y-1">
          {list.map(n => (
            <li key={n.id}>
              <button onClick={() => setSelected(n.id)} aria-current={n.id === selected}
                className="w-full cursor-pointer rounded-md px-3 py-2 text-left aria-[current=true]:bg-panel aria-[current=true]:text-accent">
                <span className="block truncate">{titleOf(n)}</span>
                <span className="text-muted">{n.pinned && 'Pinned, '}{date(n.modified)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {note ? (
        <Editor key={note.id} note={note}
          onChange={patch => update(all => all.map(n => n.id === note.id ? { ...n, ...patch } : n))}
          onDelete={() => update(all => all.filter(n => n.id !== note.id))} />
      ) : <p className="text-muted">Choose a note, or start a new one.</p>}
    </div>
  )
}
