import type { Site } from './store'
export default function SiteIcon({ site }: { site: Site }) {
  if (site.icon && /^https?:\/\//.test(site.icon)) return <img src={site.icon} alt="" className="size-5 rounded" />
  return <span aria-hidden className="grid size-5 place-items-center text-accent">{site.icon || site.name.charAt(0).toUpperCase()}</span>
}
