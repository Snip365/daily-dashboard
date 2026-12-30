import { useState, type FormEvent } from 'react'
import GroupCard from './GroupCard'
import { move, useGroups } from './store'

export default function Launcher({ compact }: { compact?: boolean }) {
  const { groups, error, update } = useGroups()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const add = (e: FormEvent) => {
    e.preventDefault()
    const clean = name.trim()
    if (!clean) return
    update(g => [...g, { id: crypto.randomUUID(), name: clean, sites: [] }])
    setName('')
    setEditing(true)
  }
  return (
    <div className="space-y-3 text-sm">
      {error && <p role="alert" className="text-red-300">{error}</p>}
      {!groups ? !error && <p className="text-muted">Loading…</p> : <>
        {!compact && (
          <div className="flex flex-wrap justify-between gap-2">
            <form onSubmit={add} className="flex gap-2">
              <input className="field" placeholder="Group name" aria-label="New group name" value={name} onChange={e => setName(e.target.value)} />
              <button className="btn">Add group</button>
            </form>
            {groups.length > 0 && <button className="btn" onClick={() => setEditing(!editing)}>{editing ? 'Done editing' : 'Edit'}</button>}
          </div>
        )}
        {!groups.length && <p className="text-muted">No groups yet. {compact
          ? <a href="#launcher" className="text-accent underline">Create one in Launcher</a> : 'Name one above, such as Daily Routine.'}</p>}
        <div className={editing ? 'space-y-3' : 'grid gap-3 md:grid-cols-2'}>
          {groups.map(group => (
            <GroupCard key={`${group.id}:${group.name}`} group={group} editing={editing}
              onChange={change => update(all => all.map(g => g.id === group.id ? change(g) : g))}
              onMove={by => update(all => move(all, all.findIndex(g => g.id === group.id), by))}
              onDelete={() => update(all => all.filter(g => g.id !== group.id))} />
          ))}
        </div>
      </>}
    </div>
  )
}
