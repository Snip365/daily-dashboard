import { useState } from 'react'
export default function Cover({ url, title }: { url?: string; title: string }) {
  const [failed, setFailed] = useState('')
  return url && failed !== url
    ? <img src={url} alt="" referrerPolicy="no-referrer" onError={() => setFailed(url)} className="h-20 w-14 shrink-0 rounded object-cover" />
    : <span aria-hidden className="grid h-20 w-14 shrink-0 place-items-center rounded border border-line text-xl text-accent">{title.charAt(0)}</span>
}
