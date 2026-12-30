import { useState } from 'react'
import SiteForm from './SiteForm'
import SiteIcon from './SiteIcon'
import { move, openAll, type Group, type Site } from './store'

type Props = {
  group: Group
  editing?: boolean
  onChange?: (change: (g: Group) => Group) => void
  onMove?: (by: number) => void
  onDelete?: () => void
}

export default function GroupCard({ group, editing, onChange, onMove, onDelete }: Props) {
  const [form, setForm] = useState<string | null>(null) // 'new' or a site id
  const [blocked, setBlocked] = useState(0)
  const setSites = (change: (s: Site[]) => Site[]) => onChange?.(g => ({ ...g, sites: change(g.sites) }))
  const moveSite = (id: string, by: number) => setSites(s => move(s, s.findIndex(x => x.id === id), by))
  const save = (site: Site) => {
    setSites(s => s.some(x => x.id === site.id) ? s.map(x => x.id === site.id ? site : x) : [...s, site])
    setForm(null)
  }
  return (
    <section className="rounded-xl border border-line bg-panel p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {editing ? (
          <>
            <input className="field grow" aria-label="Group name" defaultValue={group.name}
              onBlur={e => { const name = e.target.value.trim(); if (name) onChange?.(g => ({ ...g, name })); else e.target.value = group.name }}
              onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }} />
            <button className="btn" onClick={() => onMove?.(-1)} aria-label={`Move ${group.name} up`}>↑</button>
            <button className="btn" onClick={() => onMove?.(1)} aria-label={`Move ${group.name} down`}>↓</button>
            <button className="btn" onClick={() => { if (confirm(`Delete “${group.name}” and its websites?`)) onDelete?.() }}>Delete group</button>
          </>
        ) : (
          <>
            <h3 className="grow font-semibold text-ink">{group.name}</h3>
            <button className="btn" disabled={!group.sites.length} onClick={() => setBlocked(openAll(group.sites))}>Open All</button>
          </>
        )}
      </div>
      {blocked > 0 && <p role="alert" className="mb-2 text-amber-200">
        Firefox blocked {blocked} of {group.sites.length} tabs. Allow pop-ups for this page from the address bar, then try again.</p>}
      <ul className={editing ? 'space-y-1' : 'flex flex-wrap gap-2'}>
        {group.sites.map(site => (
          <li key={site.id}>
            {form === site.id ? <SiteForm site={site} onSave={save} onCancel={() => setForm(null)} /> : (
              <div className="flex items-center gap-2">
                <a href={site.url} rel="noreferrer" className={`flex items-center gap-2 text-ink hover:text-accent ${editing ? 'grow' : 'btn'}`}>
                  <SiteIcon site={site} />{site.name}
                </a>
                {editing && <>
                  <button className="btn" onClick={() => moveSite(site.id, -1)} aria-label={`Move ${site.name} up`}>↑</button>
                  <button className="btn" onClick={() => moveSite(site.id, 1)} aria-label={`Move ${site.name} down`}>↓</button>
                  <button className="btn" onClick={() => setForm(site.id)}>Edit</button>
                  <button className="btn" onClick={() => { if (confirm(`Delete “${site.name}”?`)) setSites(s => s.filter(x => x.id !== site.id)) }}>Delete</button>
                </>}
              </div>
            )}
          </li>
        ))}
      </ul>
      {editing && (form === 'new'
        ? <SiteForm onSave={save} onCancel={() => setForm(null)} />
        : <button className="btn mt-2" onClick={() => setForm('new')}>Add website</button>)}
    </section>
  )
}
