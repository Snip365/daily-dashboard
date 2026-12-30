import { useStored } from '../../database/useStored'

export type Manga = {
  id: string; title: string; publicationUrl: string; feedUrl: string
  infoUrl?: string; coverUrl?: string; latestChapter?: string
}

export const useManga = () => useStored<Manga>('manga')

const norm = (s: string) => s.normalize('NFKC').replace(/\s/g, '').toLocaleLowerCase()
export const duplicateOf = (list: Manga[], m: Manga) =>
  list.find(x => x.id !== m.id && (norm(x.title) === norm(m.title) || x.publicationUrl === m.publicationUrl))

/** The full list: a backup, and the value of the SOURCES secret. Never commit it. */
export function exportSources(manga: Manga[]) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify({ manga }, null, 2)], { type: 'application/json' }))
  link.download = 'my-manga.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export async function readSources(file: File): Promise<Manga[]> {
  const { manga } = JSON.parse(await file.text())
  const web = (u: unknown) => typeof u === 'string' && /^https?:\/\//.test(u)
  if (!Array.isArray(manga) || !manga.every(m => m.id && m.title && web(m.publicationUrl))) throw new Error('bad file')
  return manga.map(m => ({ ...m, feedUrl: m.feedUrl ?? '' }))
}
