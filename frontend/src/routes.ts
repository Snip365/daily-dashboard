import { useEffect, useState } from 'react'
export const routes = [
  { id: 'home', label: 'Home' },
  { id: 'launcher', label: 'Launcher' },
  { id: 'manga', label: 'Manga Tracker' },
  { id: 'notes', label: 'Notes' },
  { id: 'settings', label: 'Settings' },
] as const
export type RouteId = (typeof routes)[number]['id']

const read = (): RouteId => routes.find(r => `#${r.id}` === location.hash.split('/')[0])?.id ?? 'home'

/** Hash routing: no router dependency and no 404s on GitHub Pages. */
export function useRoute() {
  const [route, setRoute] = useState<RouteId>(read)
  useEffect(() => {
    const onChange = () => setRoute(read())
    addEventListener('hashchange', onChange)
    return () => removeEventListener('hashchange', onChange)
  }, [])
  return route
}
