import Tracker from '../modules/manga-tracker/Tracker'
import RecentNotes from '../modules/notes/RecentNotes'
import Launcher from '../modules/launcher/Launcher'
import Panel from '../components/Panel'
export default function Home() {
  return (
    <div className="grid gap-4 lg:grid-cols-5">
      <div className="lg:col-span-5"><Launcher compact /></div>
      <Panel title="Manga Tracker" href="#manga" className="lg:col-span-3"><Tracker compact /></Panel>
      <Panel title="Notes" href="#notes" className="lg:col-span-2"><RecentNotes /></Panel>
    </div>
  )
}
