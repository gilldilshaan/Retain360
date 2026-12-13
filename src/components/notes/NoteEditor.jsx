
import React, { useState, useEffect, useRef } from "react"

// Automatically saves note content after the user stops typing.
export default function NoteEditor({ note, onSave }) {
  const [text, setText] = useState(note.content || "")
  const [saved, setSaved] = useState(false)
  const [saveError, setSaveError] = useState(false)

  const onSaveRef = useRef(onSave)
  const initialText = useRef(note.content || "")

  // Keep the latest save function without restarting the timer.
  useEffect(() => {
    onSaveRef.current = onSave
  }, [onSave])

  useEffect(() => {
    // Don't save immediately when the editor first opens.
    if (text === initialText.current) return

    setSaved(false)
    setSaveError(false)

    const timer = setTimeout(async () => {
      try {
        await onSaveRef.current(text)
        setSaved(true)
        initialText.current = text
      } catch (error) {
        console.error("Could not save note content:", error)
        setSaveError(true)
      }
    }, 700)

    return () => clearTimeout(timer)
  }, [text, note.id])

  const handleChange = (e) => {
    setText(e.target.value)
  }

  const wordCount = text.trim() === "" ? 0 : text.trim().split(/\s+/).length

  const status = saveError
    ? "Save failed"
    : saved
      ? "Saved ✓"
      : text !== initialText.current
        ? "Saving..."
        : ""

  return (
    <div className="nd-editor">
      <div className="nd-editor-head">
        <span className="nd-editor-title">Your notes</span>
        <span className="nd-editor-info">
          {wordCount} words {status && `· ${status}`}
        </span>
      </div>

      <textarea
        className="nd-editor-area"
        value={text}
        onChange={handleChange}
        placeholder="Start writing your notes here… (it saves automatically)"
      />
    </div>
  )
}
