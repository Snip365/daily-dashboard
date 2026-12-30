import { useState } from 'react'
import Cover from './Cover'
import MangaForm from './MangaForm'
import { useReleases } from './releases'
import { duplicateOf, exportSources, readSources, useManga, type Manga } from './store'

export default function Tracker({ compact }: { compact?: boolean }) {
  const { items, error, update } = useManga()
  const [form, setForm] = useState<Manga | 'new' | null>(null)
  const { releases, missing, locked, unlock } = useReleases()
  if (!items) return <p className="text-sm text-muted">{error || 'Loading…'}</p>

  const save = (manga: Manga) => {
    const twin = duplicateOf(items, manga)
    if (twin) return `Already tracked as “${twin.title}”.`
    update(all => all.some(m => m.id === manga.id) ? all.map(m => m.id === manga.id ? manga : m) : [...all, manga])
    setForm(null)
    return ''
  }
  return (
    <div className="space-y-3 text-sm">
      {error && <p role="alert" className="text-red-300">{error}</p>}
      {!compact && (
        <div className="flex flex-wrap gap-2">
          <button className="btn" onClick={() => setForm('new')}>Add manga</button>
          <button className="btn" onClick={() => exportSources(items)}>Export list</button>
          <label className="btn">Import list
            <input type="file" accept=".json" className="sr-only" onChange={async e => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (!file) return
              try {
                const list = await readSources(file)
                if (confirm(`Replace your list with ${list.length} series from this file?`)) update(() => list)
              } catch { alert('That file is not a manga list.') }
            }} />
          </label>
        </div>
      )}
      {locked && !compact && (
        <form className="flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); unlock(String(new FormData(e.currentTarget).get('pass'))) }}>
          <input name="pass" type="password" required className="field" aria-label="Monitor passphrase" placeholder="Monitor passphrase" />
          <button className="btn">Unlock chapters</button>
          <p className="w-full text-muted">Enter the same text as your PASSPHRASE secret.</p>
        </form>
      )}
      {form && <MangaForm key={form === 'new' ? 'new' : form.id} manga={form === 'new' ? undefined : form} onSave={save} onCancel={() => setForm(null)} />}
      {missing && !compact && <p className="text-muted">No release data found. It appears once the site is deployed and the monitor has run.</p>}
      {!items.length && <p className="text-muted">No manga tracked yet.</p>}
      <ul className={`grid gap-3 ${compact ? 'sm:grid-cols-2' : 'md:grid-cols-2'}`}>
        {items.map(m => (
          <li key={m.id} className="flex gap-3 rounded-lg border border-line bg-panel p-3">
            <Cover url={m.coverUrl} title={m.title} />
            <div className="min-w-0 space-y-1">
              <p lang="ja" className="font-semibold text-ink">{m.title}</p>
              {m.feedUrl && releases[m.id] ? (
                <p className="text-muted">
                  Latest chapter: <a href={releases[m.id].publicationUrl} target="_blank" rel="noreferrer" className="text-ink underline">{releases[m.id].latestChapter}</a>
                  <span className="block">Checked {new Date(releases[m.id].lastChecked).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                </p>
              ) : <p className="text-muted">Latest chapter: {m.latestChapter || 'not checked yet'}</p>}
              <a href={m.publicationUrl} target="_blank" rel="noreferrer" className="text-accent hover:underline">Open official publication</a>
              {!compact && (
                <div className="flex gap-2 pt-1">
                  <button className="btn" onClick={() => setForm(m)}>Edit</button>
                  <button className="btn" onClick={() => { if (confirm(`Remove “${m.title}”?`)) update(all => all.filter(x => x.id !== m.id)) }}>Remove</button>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
