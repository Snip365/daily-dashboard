import { useState, type FormEvent } from 'react'
import { toUrl, type Site } from './store'

export default function SiteForm({ site, onSave, onCancel }:
  { site?: Site; onSave: (s: Site) => void; onCancel: () => void }) {
  const [name, setName] = useState(site?.name ?? '')
  const [url, setUrl] = useState(site?.url ?? '')
  const [icon, setIcon] = useState(site?.icon ?? '')
  const [error, setError] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const clean = toUrl(url)
    if (!name.trim() || !clean) return setError('Enter a name and a web address (http or https).')
    onSave({ id: site?.id ?? crypto.randomUUID(), name: name.trim(), url: clean, icon: icon.trim() || undefined })
  }
  return (
    <form onSubmit={submit} className="my-2 flex flex-wrap gap-2">
      <input autoFocus className="field" placeholder="Name" aria-label="Website name" value={name} onChange={e => setName(e.target.value)} />
      <input className="field grow" placeholder="Address" aria-label="Website address" value={url} onChange={e => setUrl(e.target.value)} />
      <input className="field w-44" placeholder="Emoji or image URL" aria-label="Icon (optional)" value={icon} onChange={e => setIcon(e.target.value)} />
      <button className="btn">Save website</button>
      <button type="button" className="btn" onClick={onCancel}>Cancel</button>
      {error && <p role="alert" className="w-full text-red-300">{error}</p>}
    </form>
  )
}
