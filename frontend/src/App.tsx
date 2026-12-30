import Header from './components/Header'
import Panel from './components/Panel'
import Home from './pages/Home'
import Launcher from './modules/launcher/Launcher'
import Notes from './modules/notes/Notes'
import Tracker from './modules/manga-tracker/Tracker'
import { routes, useRoute } from './routes'

export default function App() {
  const route = useRoute()
  const current = routes.find(r => r.id === route)!
  return (
    <div className="min-h-screen md:flex">
      <nav aria-label="Main" className="flex gap-1 overflow-x-auto border-line p-3 md:w-48 md:shrink-0 md:flex-col md:border-r">
        {routes.map(r => (
          <a key={r.id} href={`#${r.id}`} aria-current={r.id === route ? 'page' : undefined}
             className="whitespace-nowrap rounded-md px-3 py-2 text-muted hover:text-ink aria-[current=page]:bg-panel aria-[current=page]:text-accent">
            {r.label}
          </a>
        ))}
      </nav>
      <main className="mx-auto w-full max-w-6xl space-y-4 p-4 md:p-8">
        <Header />
        {route === 'home' ? <Home /> : route === 'launcher' ? <Launcher /> : route === 'notes' ? <Notes /> : route === 'manga' ? <Tracker /> : <Panel title={current.label}>This section isn’t built yet.</Panel>}
      </main>
    </div>
  )
}
