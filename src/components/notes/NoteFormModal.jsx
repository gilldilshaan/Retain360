
import React, { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";
import Modal from "./Modal.jsx";
import Input from "../form/Input.jsx";
import Select from "../form/Select.jsx";
import TextArea from "../form/TextArea.jsx";
import { SUBJECTS, SEMESTERS } from "../../data/noteLibrary.js";
import {
  ACCEPT,
  detectType,
  validateFile,
  formatSize
} from "../../utils/fileStore.js";

import { required, minLength } from "../form/validation.js";

// Remove "All" from form options
const subjectOptions = SUBJECTS
  .filter((s) => s !== "All")
  .map((s) => ({ value: s, label: s }));

const semesterOptions = SEMESTERS
  .filter((s) => s !== "All")
  .map((s) => ({ value: s, label: `Semester ${s}` }));

const EMPTY_FORM = {
  title: "",
  subject: "",
  semester: "",
  tags: "",
  preview: "",
  content: ""
};

// Convert comma-separated tags into an array
function splitTags(text) {
  return text
    .split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag !== "");
}

// Handle both adding and editing notes
export default function NoteFormModal({ note, onSave, onClose }) {

  const [form, setForm] = useState(
    note
      ? {
          title: note.title || "",
          subject: note.subject || "",
          semester: note.semester != null ? String(note.semester) : "",
          tags: Array.isArray(note.tags)
            ? note.tags.join(", ")
            : "",
          preview: note.preview || "",
          content: note.content || ""
        }
      : { ...EMPTY_FORM }
  );

  const [errors, setErrors] = useState({});

  // File upload state
  const [file, setFile] = useState(null);
  const [removeOld, setRemoveOld] = useState(false);
  const [dragging, setDragging] = useState(false);

  const fileInputRef = useRef(null);
  const titleRef = useRef(null);

  // Show newly selected file or existing attachment
  const shownFile = file
    ? { name: file.name, size: file.size }
    : note?.attachment && !removeOld
      ? note.attachment
      : null;

  // Focus title field when modal opens
  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  // Choose and validate a file
  const chooseFile = (chosen) => {
    if (!chosen) return;

    const problem = validateFile(chosen);

    setErrors((prev) => ({
      ...prev,
      file: problem || ""
    }));

    if (!problem) {
      setFile(chosen);
      setRemoveOld(false);
    }
  };

  // Remove selected or existing file
  const clearFile = () => {
    if (file) {
      setFile(null);
    } else {
      setRemoveOld(true);
    }

    setErrors((prev) => ({
      ...prev,
      file: ""
    }));
  };

  // Handle all form fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: ""
    }));
  };

  // Validate form
  const validate = () => {
    const newErrors = {};

    const titleError =
      required(form.title) ||
      minLength(3)(form.title);

    if (titleError) {
      newErrors.title = titleError;
    }

    if (!form.subject) {
      newErrors.subject = "Please choose a subject";
    }

    if (!form.semester) {
      newErrors.semester = "Please choose a semester";
    }

    if (form.preview.trim().length < 10) {
      newErrors.preview =
        "Write a short summary (at least 10 characters)";
    }

    if (splitTags(form.tags).length > 5) {
      newErrors.tags =
        "You can add a maximum of 5 tags";
    }

    return newErrors;
  };

  // Submit form
  const handleSubmit = (e) => {
    e.preventDefault();

    const foundErrors = validate();

    setErrors(foundErrors);

    if (Object.keys(foundErrors).length > 0) {
      return;
    }

    const data = {
      title: form.title.trim(),
      subject: form.subject,
      semester: Number(form.semester),
      tags: splitTags(form.tags),
      preview: form.preview.trim()
    };

    let fileChange;

    // New file selected
    if (file) {
      data.type = detectType(file);

      data.attachment = {
        name: file.name,
        size: file.size
      };

      fileChange = { file };
    }

    // Existing file removed
    else if (removeOld) {
      data.type = "NOTE";
      data.attachment = null;

      fileChange = { remove: true };
    }

    // Only send content while creating a new note.
    // During editing, preserve the existing content.
    if (!note) {
      data.content = form.content.trim();
    }

    onSave(data, fileChange);
  };

  return (
    <Modal
      title={note ? "Edit note" : "Add a new note"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate>

        <Input
          label="Title"
          name="title"
          value={form.title}
          onChange={handleChange}
          error={errors.title}
          placeholder="e.g. Matrix Multiplication"
          inputRef={titleRef}
        />

        <div className="nf-row">

          <Select
            label="Subject"
            name="subject"
            value={form.subject}
            onChange={handleChange}
            options={subjectOptions}
            error={errors.subject}
            placeholder="Choose subject"
          />

          <Select
            label="Semester"
            name="semester"
            value={form.semester}
            onChange={handleChange}
            options={semesterOptions}
            error={errors.semester}
            placeholder="Choose semester"
          />

        </div>

        <div className="nf-row">

          <Input
            label="Tags (comma separated)"
            name="tags"
            value={form.tags}
            onChange={handleChange}
            error={errors.tags}
            placeholder="matrices, algebra"
          />

        </div>

        {/* File upload */}
        <div className="nf-field">

          <label className="nf-label">
            Attach a file (optional)
          </label>

          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPT}
            className="nf-file-input"
            onChange={(e) => {
              chooseFile(e.target.files[0]);
              e.target.value = "";
            }}
          />

          {shownFile ? (

            <div className="nf-file-chip">

              <span>
                {shownFile.name}
                {" "}
                <em>· {formatSize(shownFile.size)}</em>
              </span>

              <div className="nf-file-actions">

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Replace
                </button>

                <button
                  type="button"
                  aria-label="Remove file"
                  onClick={clearFile}
                >
                  <X size={14} />
                </button>

              </div>

            </div>

          ) : (

            <div
              className={`nf-drop ${dragging ? "dragging" : ""} ${
                errors.file ? "has-error" : ""
              }`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                chooseFile(e.dataTransfer.files[0]);
              }}
            >

              <strong>
                Choose a file or drag it here
              </strong>

              <small>
                PDF, PPT, DOCX or image · max 10 MB
              </small>

            </div>

          )}

          {errors.file && (
            <p className="nf-error">{errors.file}</p>
          )}

        </div>

        <TextArea
          label="Short summary"
          name="preview"
          value={form.preview}
          onChange={handleChange}
          error={errors.preview}
          placeholder="What is this note about?"
          rows={3}
        />

        {/* Note content only shown while adding */}
        {!note && (
          <TextArea
            label="Note content (optional, you can also write it later)"
            name="content"
            value={form.content}
            onChange={handleChange}
            placeholder="Write your notes here…"
            rows={7}
          />
        )}

        <div className="nf-actions">

          <button
            type="button"
            className="nl-btn"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="nl-btn primary"
          >
            {note ? "Save changes" : "Add note"}
          </button>

        </div>

      </form>
    </Modal>
  );
}
