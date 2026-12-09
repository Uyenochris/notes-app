import { useContext, useState } from 'react'
import { Routes, Route, Outlet, Link, NavLink, useNavigate, useParams } from 'react-router-dom'
import { NotesContext } from './NotesContext.jsx'
import { ThemeContext } from './ThemeContext.jsx'

function editedTime(timestamp) {
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000))
  if (minutes < 1) return 'Edited just now'
  if (minutes < 60) return `Edited ${minutes} min ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `Edited ${hours} hr ago`
  const days = Math.floor(hours / 24)
  return `Edited ${days} ${days === 1 ? 'day' : 'days'} ago`
}

// Show notes in the sidebar using links to each note.
function NoteList() {
  const { notes, createNote } = useContext(NotesContext)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  // Search titles and content, then sort by most recently edited.
  // This only changes the sidebar, not the open note.
  const filteredNotes = notes.filter(note =>
    `${note.title} ${note.content}`.toLowerCase().includes(search.trim().toLowerCase())
  ).sort((a, b) => b.updatedAt - a.updatedAt)

  // Create a lank note and open its URL.
  function newNote() {
    setSearch('')
    navigate(`/notes/${createNote()}`)
  }

  // Fetch a quote and make a note using its authorand text.
  // Disable the buttonwhile loading and show an error if the request fails.
  async function newQuote() {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('https://dummyjson.com/quotes/random')
      if (!response.ok) throw new Error('Request failed')
      const data = await response.json()
      if (typeof data.author !== 'string' || typeof data.quote !== 'string' || !data.author.trim() || !data.quote.trim()) throw new Error('Invalid quote')
      setSearch('')
      navigate(`/notes/${createNote(data.author, data.quote)}`)
    } catch {
      setError('Could not load a quote. Please try again.')
    } finally {
      setLoading(false)
    }
  }




  return (
    <aside className="flex w-full shrink-0 flex-col rounded-2xl border border-black/5 bg-[#f0f0f3] p-4 dark:border-white/10 dark:bg-[#202020] md:w-[330px]">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notes</h1>
          <p className="muted text-sm">{notes.length} {notes.length === 1 ? 'note' : 'notes'}</p>
        </div>
        <button className="rounded-full bg-[#e9b500] px-4 py-2 text-sm font-semibold text-black hover:bg-yellow-400" onClick={newNote}>+ New Note</button>
      </div>
      <input className="mt-5 w-full rounded-xl bg-black/5 px-3 py-2.5 text-sm focus:ring-2 focus:ring-yellow-500 dark:bg-white/10" type="search" aria-label="Search notes" placeholder="Search notes" value={search} onChange={event => setSearch(event.target.value)} />
      <button className="mt-3 rounded-xl border border-black/10 px-3 py-2 text-sm font-medium hover:bg-black/5 disabled:opacity-50 dark:border-white/10 dark:hover:bg-white/10" disabled={loading} onClick={newQuote}>
        {loading ? 'Loading quote…' : 'New note from quote'}
      </button>
      {error && <p className="mt-2 text-sm text-red-600 dark:text-red-400" role="alert">{error}</p>}
      <h2 className="mb-2 mt-6 text-sm font-semibold">All Notes</h2>
      <nav aria-label="Notes" className="max-h-[35vh] min-h-0 overflow-y-auto rounded-xl md:max-h-none md:flex-1">
        {notes.length === 0 && <p className="muted px-3 py-6 text-center text-sm">No notes yet</p>}
        {notes.length > 0 && filteredNotes.length === 0 && <p className="muted px-3 py-6 text-center text-sm">No notes match your search</p>}
        {/* Each NavLink opens a note and highlights the active one. */}
        {filteredNotes.map(note => (
          <NavLink key={note.id} to={`/notes/${note.id}`} className={({ isActive }) =>
            `block border-b border-black/5 px-4 py-3 last:border-b-0 dark:border-white/5 ${isActive ? 'bg-[#f7df82] dark:bg-[#50451f]' : 'bg-white hover:bg-neutral-100 dark:bg-[#292929] dark:hover:bg-[#353535]'}`
          }>
            <h3 className="truncate font-semibold">{note.title.trim() || 'Untitled'}</h3>
            <p className="muted truncate text-sm">{note.content.trim() || 'No additional text'}</p>
            <p className="muted mt-1 text-xs">{editedTime(note.updatedAt)}</p>
          </NavLink>
        ))}
      </nav>
      <NavLink to="/settings" className={({ isActive }) => `mt-4 rounded-xl px-3 py-2 text-sm font-medium ${isActive ? 'bg-[#f7df82] dark:bg-[#50451f]' : 'hover:bg-black/5 dark:hover:bg-white/10'}`}>
        <span aria-hidden="true">⚙</span> Settings
      </NavLink>
    </aside>
  )
}

// Keep the sidebar visible and show the current page in Outlet.
function Layout() {
  const { saveError } = useContext(NotesContext)
  return (
    <div className="flex min-h-screen flex-col gap-3 p-3 md:h-screen md:flex-row md:overflow-hidden">
      <NoteList />
      <main className="flex min-h-[55vh] min-w-0 flex-1 flex-col rounded-2xl border border-black/5 bg-white dark:border-white/10 dark:bg-[#171717] md:overflow-y-auto">
        {saveError && <p role="alert" className="p-4 text-sm text-red-600 dark:text-red-400">{saveError}</p>}
        <Outlet />
      </main>
    </div>
  )
}

function NoteEditor() {
  // Get the note ID from the URL instead of separate state.
  const { noteId } = useParams()
  const { notes, updateNote, deleteNote } = useContext(NotesContext)
  const navigate = useNavigate()
  // Find the matching note in context.
  const note = notes.find(note => note.id === noteId)

  // Show a message if the note ID does not exist.
  if (!note) return <NotFound message="Note not found" />

  // Delete the open note and go back to the home page.
  function removeNote() {
    deleteNote(note.id)
    navigate('/', { replace: true })
  }

  return (
    <section className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-black/5 px-5 py-3 dark:border-white/10">
        <Link to="/" className="accent text-sm font-medium">‹ All Notes</Link>
        <button onClick={removeNote} className="rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950">Delete</button>
      </header>
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col p-6 md:p-10">
        <p className="muted mb-7 text-center text-xs">{new Date(note.updatedAt).toLocaleString()}</p>
        {/* Save the title and content to context as the user types. */}
        <input aria-label="Note title" placeholder="Untitled" className="w-full bg-transparent text-3xl font-bold placeholder:text-neutral-400" value={note.title} onChange={event => updateNote(note.id, { title: event.target.value })} />
        <textarea aria-label="Note content" placeholder="Start writing…" className="mt-4 min-h-[240px] w-full flex-1 resize-none bg-transparent text-base leading-7 placeholder:text-neutral-400" value={note.content} onChange={event => updateNote(note.id, { content: event.target.value })} />
      </div>
    </section>
  )
}

// Change the theme through context or delete all saved notes.
function Settings() {
  const { theme, setTheme } = useContext(ThemeContext)
  const { notes, deleteAllNotes } = useContext(NotesContext)

  // Ask for confirmation before removing all notes.
  function clearNotes() {
    if (window.confirm('Delete all notes? This cannot be undone.')) deleteAllNotes()
  }

  return (
    <section className="mx-auto w-full max-w-2xl p-6 md:p-10">
      <Link className="accent text-sm" to="/">‹ All Notes</Link>
      <h2 className="mb-6 mt-4 text-3xl font-bold">Settings</h2>
      <div className="rounded-2xl bg-[#f0f0f3] p-5 dark:bg-[#292929]">
        <h3 className="mb-4 font-semibold">Appearance</h3>
        <div className="flex gap-2">
          {['light', 'dark'].map(option => (
            <button key={option} aria-pressed={theme === option} onClick={() => setTheme(option)} className={`flex-1 rounded-xl px-4 py-3 text-sm font-medium capitalize ${theme === option ? 'bg-[#e9b500] text-black' : 'bg-white dark:bg-[#383838]'}`}>
              {option}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 rounded-2xl bg-[#f0f0f3] p-5 dark:bg-[#292929]">
        <h3 className="font-semibold">Storage</h3>
        <p className="muted mt-2 text-sm">{notes.length} notes saved in this browser.</p>
        <button className="mt-4 rounded-xl bg-white px-4 py-2 text-sm font-medium text-red-600 disabled:opacity-40 dark:bg-[#383838] dark:text-red-400" onClick={clearNotes} disabled={!notes.length}>Delete all notes</button>
      </div>

      <a
        href="https://github.com/Uyenochris/notes-app"
        target="_blank"
        rel="noopener noreferrer"
        className="accent mt-6 block text-sm"
      >
        View Source Code on GitHub
      </a>

    </section>


  )
}

function EmptyState() {
  return (
    <div className="empty-state">
      <div aria-hidden="true" className="mb-5 w-12 overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm dark:border-white/10 dark:bg-[#292929]">
        <div className="h-3 bg-[#e9b500]" />
        <div className="space-y-2 p-2.5">
          <div className="h-px bg-neutral-300 dark:bg-neutral-600" />
          <div className="h-px bg-neutral-300 dark:bg-neutral-600" />
          <div className="h-px bg-neutral-300 dark:bg-neutral-600" />
        </div>
      </div>
      <h2 className="text-xl font-semibold">Select a note or create a new one</h2>
    </div>
  )
}

function NotFound({ message = 'Page not found' }) {
  return (
    <div className="empty-state">
      <h2 className="text-xl font-semibold">{message}</h2>
      <Link className="accent mt-3" to="/">Back to notes</Link>
    </div>
  )
}

// React Router shows the correct page based onthe URL.
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<EmptyState />} />
        <Route path="notes/:noteId" element={<NoteEditor />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
