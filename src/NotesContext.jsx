import { createContext, useEffect, useState } from 'react'

// Contextlets components share notes and note functions without passing props.
export const NotesContext = createContext()

export function NotesProvider({ children }) {
  // Load saved notes when the app first opens.
  const [notes, setNotes] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('newmn317.notes.v1'))
      return Array.isArray(saved) ? saved : []
    } catch {
      return []
    }








    
  })
  const [saveError, setSaveError] = useState('')

  // Save notes to localStorage           whenever they change.
  useEffect(() => {
    try {
      localStorage.setItem('newmn317.notes.v1', JSON.stringify(notes))
      setSaveError('')
    } catch {
      setSaveError('Notes could not be saved to this browser.')
    }
  }, [notes])

  // Make a new note with its own ID   and timestam[ppppp.
  function createNote(title = '', content = '') {
    const note = { id: crypto.randomUUID(), title, content, updatedAt: Date.now() }
    setNotes(old => [note, ...old])
    return note.id
  }

  // Changethe matching note and update its last edited time.
  function updateNote(id, changes) {
    setNotes(old => old.map(note =>
      note.id === id ? { ...note, ...changes, updatedAt: Date.now() } : note
    ))
  }

  // Kee every note except the one being deleted.....
  function deleteNote(id) {
    setNotes(old => old.filter(note => note.id !== id))
  }

  function deleteAllNotes() {
    setNotes([])
  }

  return (
    <NotesContext.Provider value={{ notes, createNote, updateNote, deleteNote, deleteAllNotes, saveError }}>
      {children}
    </NotesContext.Provider>
  )
}
