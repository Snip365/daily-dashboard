import { useStored } from '../../database/useStored'

export type Site = { id: string; name: string; url: string; icon?: string }
export type Group = { id: string; name: string; sites: Site[] }

export function useGroups() {
  const { items, error, update } = useStored<Group>('groups')
  return { groups: items, error, update }
}

/** Returns a clean http(s) URL, or null if the text isn't one. */
export function toUrl(text: string) {
  const raw = text.trim()
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(raw) ? raw : `https://${raw}`)
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null
  } catch { return null }
}

export function move<T>(list: T[], index: number, by: number) {
  const to = index + by
  if (index < 0 || to < 0 || to >= list.length) return list
  const next = [...list]
  ;[next[index], next[to]] = [next[to], next[index]]
  return next
}

/** Must run directly inside a click handler. Returns how many tabs Firefox blocked. */
export function openAll(sites: Site[]) {
  let blocked = 0
  for (const site of sites) {
    const tab = window.open(site.url, '_blank')
    if (tab) tab.opener = null
    else blocked++
  }
  return blocked
}
