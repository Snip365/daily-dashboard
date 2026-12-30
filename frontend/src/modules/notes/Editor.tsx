import { useEffect, useRef, useState } from 'react'
import { date, type Note } from './store'

export default function Editor({ note, onChange, onDelete }:
  { note: Note; onChange: (patch: Partial<Note>) => void; onDelete: () => void }) {
  const [draft, setDraft] = useState({ title: note.title, content: note.content })
  const box = useRef<HTMLDivElement>(null)

  // Pick up edits made in another tab, without disturbing the text being typed here.
  useEffect(() => {
    if (!document.hasFocus() || !box.current?.contains(document.activeElement))
      setDraft({ title: note.title, content: note.content })
  }, [note.title, note.content])

  const edit = (patch: Partial<typeof draft>) => {
    setDraft(d => ({ ...d, ...patch }))
    onChange({ ...patch, modified: Date.now() })
  }
  return (
    <div ref={box} className="space-y-2">
      <input className="field w-full text-base font-semibold" placeholder="Title" aria-label="Note title"
        value={draft.title} onChange={e => edit({ title: e.target.value })} />
      <textarea className="field h-96 w-full resize-y leading-relaxed" placeholder="Write here" aria-label="Note content"
        value={draft.content} onChange={e => edit({ content: e.target.value })} />
      <p className="text-muted">Saves as you type. Created {date(note.created)}, modified {date(note.modified)}.</p>
      <div className="flex gap-2">
        <button className="btn" onClick={() => onChange({ pinned: !note.pinned })}>{note.pinned ? 'Unpin' : 'Pin'}</button>
        <button className="btn" onClick={() => { if (confirm('Delete this note? This can’t be undone.')) onDelete() }}>Delete</button>
      </div>
    </div>
  )
}
