import { useState, type FormEvent } from 'react'
import { toUrl } from '../launcher/store'
import { search, type Match } from './anilist'
import type { Manga } from './store'

const fields = [
  ['title', 'Title'], ['publicationUrl', 'Official publication address'], ['feedUrl', 'RSS or Atom feed address (optional)'],
  ['infoUrl', 'MangaUpdates, MyAnimeList or AniList page (optional)'], ['coverUrl', 'Cover image address (optional)'],
  ['latestChapter', 'Latest chapter, if there is no feed (optional)'],
] as const

export default function MangaForm({ manga, onSave, onCancel }:
  { manga?: Manga; onSave: (m: Manga) => string; onCancel: () => void }) {
  const [draft, setDraft] = useState<Manga>(manga ?? { id: crypto.randomUUID(), title: '', publicationUrl: '', feedUrl: '' })
  const [matches, setMatches] = useState<Match[]>([])
  const [message, setMessage] = useState('')
  const lookup = async () => {
    setMessage('Searching AniList…')
    try {
      const found = await search(draft.title)
      setMatches(found)
      setMessage(found.length ? 'Pick the matching series.' : 'No match on AniList. Add a cover address by hand.')
    } catch (e) {
      setMessage(`Lookup failed. ${e instanceof Error ? e.message : ''} You can still fill the fields by hand.`)
    }
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const clean = { ...draft, title: draft.title.trim() }
    for (const key of ['publicationUrl', 'feedUrl', 'infoUrl', 'coverUrl'] as const) {
      const value = clean[key]?.trim()
      const url = value ? toUrl(value) : ''
      if (url === null) return setMessage('Addresses must start with http or https.')
      clean[key] = url
    }
    if (!clean.title || !clean.publicationUrl) return setMessage('Enter a title and the official publication address.')
    setMessage(onSave(clean))
  }
  return (
    <form onSubmit={submit} className="space-y-2 rounded-xl border border-line bg-panel p-4">
      {fields.map(([key, label]) => (
        <label key={key} className="block text-muted">{label}
          <input className="field mt-1 w-full" value={draft[key] ?? ''} onChange={e => setDraft({ ...draft, [key]: e.target.value })} />
        </label>
      ))}
      <div className="flex flex-wrap gap-2">
        <button className="btn">Save manga</button>
        <button type="button" className="btn" disabled={!draft.title.trim()} onClick={lookup}>Find cover on AniList</button>
        <button type="button" className="btn" onClick={onCancel}>Cancel</button>
      </div>
      {message && <p role="status" className="text-amber-200">{message}</p>}
      <div className="flex flex-wrap gap-3">
        {matches.map(m => (
          <button type="button" key={m.siteUrl} className="btn w-32"
            onClick={() => { setDraft({ ...draft, coverUrl: m.coverImage.large, infoUrl: m.siteUrl }); setMatches([]); setMessage('Cover added. Save to keep it.') }}>
            <img src={m.coverImage.large} alt="" className="mb-1 h-36 w-full object-cover" />{m.title.native ?? m.title.romaji}
          </button>
        ))}
      </div>
    </form>
  )
}
