import { useEffect, useState } from 'react'

function greeting(hour: number) {
  if (hour < 5) return 'Good night'
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function Header() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])
  return (
    <header className="flex flex-wrap items-end justify-between gap-2 border-b border-line pb-4">
      <div>
        <p className="text-2xl font-semibold">{greeting(now.getHours())}</p>
        <p className="text-muted">{now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
      </div>
      <time dateTime={now.toISOString()} className="text-4xl font-light tabular-nums">
        {now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
      </time>
    </header>
  )
}
