import { useCallback, useEffect, useState } from 'react'
import { access } from '../../database/db'

export type Release = { id: string; latestChapter: string; publicationUrl: string; lastChecked: string }
type Sealed = { salt: string; iv: string; data: string }

const bytes = (text: string) => Uint8Array.from(atob(text), c => c.charCodeAt(0))

async function decrypt(box: Sealed, passphrase: string): Promise<Release[]> {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey'])
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(box.salt), iterations: 600000 },
    base, { name: 'AES-GCM', length: 256 }, false, ['decrypt'])
  const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(box.iv) }, key, bytes(box.data))
  return JSON.parse(new TextDecoder().decode(plain)).manga
}

/** releases.json is encrypted by the monitor; the passphrase stays in this browser. */
export function useReleases() {
  const [releases, setReleases] = useState<Record<string, Release>>({})
  const [missing, setMissing] = useState(false)
  const [locked, setLocked] = useState(false)

  const load = useCallback(async (entered?: string) => {
    let box: Sealed
    try {
      box = await (await fetch('./releases.json', { cache: 'no-store' })).json()
      if (!box.data) return setMissing(true)
    } catch { return setMissing(true) }
    try {
      const passphrase = entered ?? await access('passphrase', '')
      const list = await decrypt(box, passphrase)
      if (entered) await access('passphrase', '', () => entered)
      setReleases(Object.fromEntries(list.filter(r => /^https?:\/\//.test(r.publicationUrl)).map(r => [r.id, r])))
      setLocked(false)
    } catch { setLocked(true) }
  }, [])
  useEffect(() => { load() }, [load])
  return { releases, missing, locked, unlock: load }
}
