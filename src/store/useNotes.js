
import { useCallback, useEffect, useMemo, useRef } from "react"
import { useDispatch, useSelector } from "react-redux"

import {
  addNote as addNoteAction,
  updateNote as updateNoteAction,
  deleteNote as deleteNoteAction,
  togglePin as togglePinAction,
  addRecentSearch as addRecentSearchAction,
  setRecentSearches as setRecentSearchesAction,
  setNotes,
  selectNotes,
  selectPinnedIds,
  selectRecentSearches,
  selectNotesStatus,
  selectNotesError,
} from "./notesSlice.js"

import {
  fetchNotes,
  createNote,
  updateNoteApi,
  deleteNoteApi,
} from "../api/notesApi.js"

import { saveFile, removeFile } from "../utils/fileStore.js"

// Only attempt remote API calls when an explicit backend URL is configured.
const HAS_BACKEND = Boolean(import.meta.env.VITE_API_URL)

export function useNotes() {
  const dispatch = useDispatch()
  const backendAvailableRef = useRef(HAS_BACKEND)
  const syncedOnceRef = useRef(false)

  const notes = useSelector(selectNotes)
  const pinnedIds = useSelector(selectPinnedIds)
  const recentSearches = useSelector(selectRecentSearches)
  const notesStatus = useSelector(selectNotesStatus)
  const notesError = useSelector(selectNotesError)

  // Optionally sync notes from backend if VITE_API_URL is configured;
  // otherwise keep the built-in sample library + localStorage notes.
  useEffect(() => {
    if (!HAS_BACKEND || syncedOnceRef.current) return
    syncedOnceRef.current = true

    const loadNotes = async () => {
      try {
        const databaseNotes = await fetchNotes()
        if (Array.isArray(databaseNotes) && databaseNotes.length > 0) {
          dispatch(setNotes(databaseNotes))
        }
      } catch (error) {
        console.warn("Backend unavailable, using local notes:", error.message)
        backendAvailableRef.current = false
      }
    }

    loadNotes()
  }, [dispatch])

  // CREATE a note (backend if available, otherwise local Redux + localStorage)
  const addNote = useCallback(
    async (data, file) => {
      if (backendAvailableRef.current) {
        try {
          const createdNote = await createNote(data)
          if (file) await saveFile(createdNote.id, file)
          dispatch(addNoteAction(createdNote))
          return createdNote
        } catch (error) {
          console.warn("Backend unavailable, saving note locally:", error.message)
          backendAvailableRef.current = false
        }
      }

      const action = dispatch(addNoteAction(data))
      const newNote = action.payload
      if (file) {
        await saveFile(newNote.id, file).catch(console.error)
      }
      return newNote
    },
    [dispatch]
  )

  // UPDATE a note (backend if available, otherwise local Redux + localStorage)
  const updateNote = useCallback(
    async (id, data, fileChange) => {
      const existingNote = notes.find((note) => note.id === id)

      const attachment = fileChange?.remove
        ? null
        : fileChange?.file
          ? {
              name: fileChange.file.name,
              size: fileChange.file.size,
            }
          : data.attachment ?? existingNote?.attachment ?? null

      const nextData = { ...data, attachment }

      if (backendAvailableRef.current) {
        try {
          const updatedNote = await updateNoteApi(id, {
            ...existingNote,
            ...nextData,
          })
          if (fileChange?.file) await saveFile(id, fileChange.file)
          if (fileChange?.remove) await removeFile(id)
          dispatch(updateNoteAction(id, updatedNote))
          return updatedNote
        } catch (error) {
          console.warn("Backend unavailable, updating note locally:", error.message)
          backendAvailableRef.current = false
        }
      }

      if (fileChange?.file) {
        await saveFile(id, fileChange.file).catch(console.error)
      }
      if (fileChange?.remove) {
        await removeFile(id).catch(console.error)
      }

      dispatch(updateNoteAction(id, nextData))
      return { ...existingNote, ...nextData, updated: "Just now" }
    },
    [dispatch, notes]
  )

  // DELETE a note (backend if available, otherwise local Redux + localStorage)
  const deleteNote = useCallback(
    async (id) => {
      if (backendAvailableRef.current) {
        try {
          await deleteNoteApi(id)
        } catch (error) {
          console.warn("Backend unavailable, deleting note locally:", error.message)
          backendAvailableRef.current = false
        }
      }

      dispatch(deleteNoteAction(id))
      await removeFile(id).catch(console.error)
    },
    [dispatch]
  )

  // Pin / unpin stays in Redux
  const togglePin = useCallback(
    (id) => dispatch(togglePinAction(id)),
    [dispatch]
  )

  // Recent searches stay in Redux
  const addRecentSearch = useCallback(
    (term) => dispatch(addRecentSearchAction(term)),
    [dispatch]
  )

  const setRecentSearches = useCallback(
    (list) => dispatch(setRecentSearchesAction(list)),
    [dispatch]
  )

  // Find one note
  const getNoteById = useCallback(
    (id) => notes.find((note) => note.id === id),
    [notes]
  )

  // Find related notes
  const getRelatedNotes = useCallback(
    (note) =>
      (note.related || [])
        .map((title) => notes.find((n) => n.title === title))
        .filter((n) => n !== undefined),
    [notes]
  )

  return useMemo(
    () => ({
      notes,
      pinnedIds,
      recentSearches,
      notesStatus,
      notesError,
      setRecentSearches,
      addNote,
      updateNote,
      deleteNote,
      togglePin,
      addRecentSearch,
      getNoteById,
      getRelatedNotes,
    }),
    [
      notes,
      pinnedIds,
      recentSearches,
      notesStatus,
      notesError,
      setRecentSearches,
      addNote,
      updateNote,
      deleteNote,
      togglePin,
      addRecentSearch,
      getNoteById,
      getRelatedNotes,
    ]
  )
}
