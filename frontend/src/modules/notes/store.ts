import { useStored } from '../../database/useStored'

export type Note = { id: string; title: string; content: string; created: number; modified: number; pinned: boolean }

export const useNotes = () => useStored<Note>('notes')
/** Pinned first, then most recently modified. */
export const sorted = (notes: Note[]) =>
  [...notes].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.modified - a.modified)
export const titleOf = (n: Note) => n.title.trim() || n.content.trim().split('\n')[0] || 'Untitled note'
export const date = (time: number) =>
  new Date(time).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })
