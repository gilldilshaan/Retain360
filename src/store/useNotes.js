
import { useCallback, useEffect, useMemo } from "react"
import { useDispatch, useSelector } from "react-redux"

import {
  addNote as addNoteAction,
  updateNote as updateNoteAction,
  deleteNote as deleteNoteAction,
  togglePin as togglePinAction,
  addRecentSearch as addRecentSearchAction,
  setRecentSearches as setRecentSearchesAction,
  setNotes,
  setNotesLoading,
  setNotesError,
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

export function useNotes() {
  const dispatch = useDispatch()

  const notes = useSelector(selectNotes)
  const pinnedIds = useSelector(selectPinnedIds)
  const recentSearches = useSelector(selectRecentSearches)
  const notesStatus = useSelector(selectNotesStatus)
  const notesError = useSelector(selectNotesError)

  // Fetch notes from MySQL when the hook is first used.
  useEffect(() => {
    if (notesStatus !== "idle") return

    const loadNotes = async () => {
      try {
        dispatch(setNotesLoading())

        const databaseNotes = await fetchNotes()

        dispatch(setNotes(databaseNotes))
      } catch (error) {
        console.error("Could not load notes:", error)
        dispatch(setNotesError(error.message))
      }
    }

    loadNotes()
  }, [dispatch, notesStatus])

  // CREATE a note in MySQL
  const addNote = useCallback(
    async (data, file) => {
      const createdNote = await createNote(data)

      if (file) {
        await saveFile(createdNote.id, file)
      }

      dispatch(addNoteAction(createdNote))

      return createdNote
    },
    [dispatch]
  )

  // UPDATE a note in MySQL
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
const updatedNote = await updateNoteApi(id, {
  ...existingNote,
  ...data,
  attachment,
})

      if (fileChange?.file) {
        await saveFile(id, fileChange.file)
      }

      if (fileChange?.remove) {
        await removeFile(id)
      }

      dispatch(updateNoteAction(id, updatedNote))

      return updatedNote
    },
    [dispatch, notes]
  )

  // DELETE a note from MySQL
  const deleteNote = useCallback(
    async (id) => {
      await deleteNoteApi(id)

      dispatch(deleteNoteAction(id))

      await removeFile(id)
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
      note.related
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
