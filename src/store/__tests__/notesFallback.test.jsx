import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { configureStore } from "@reduxjs/toolkit";

import notesReducer, { loadNotesState, STORAGE_KEYS } from "../notesSlice.js";
import conceptsReducer from "../conceptsSlice.js";
import { useNotes } from "../useNotes.js";
import { ToastProvider } from "../../context/ToastContext.jsx";
import NotesPage from "../../components/NotesPage.jsx";
import { NOTES } from "../../data/noteLibrary.js";

function createTestStore() {
  return configureStore({
    reducer: {
      notes: notesReducer,
      concepts: conceptsReducer,
    },
    preloadedState: {
      notes: loadNotesState(),
    },
  });
}

describe("Notes local mode (no backend)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("loads all sample notes when localStorage is empty or has an empty array", () => {
    const fresh = loadNotesState();
    expect(fresh.notes).toHaveLength(NOTES.length);
    expect(fresh.notesStatus).toBe("succeeded");

    localStorage.setItem(STORAGE_KEYS.notes, "[]");
    const recovered = loadNotesState();
    expect(recovered.notes).toHaveLength(NOTES.length);
  });

  it("renders all sample notes in NotesPage without a backend", () => {
    const store = createTestStore();

    render(
      <Provider store={store}>
        <MemoryRouter>
          <ToastProvider>
            <NotesPage />
          </ToastProvider>
        </MemoryRouter>
      </Provider>
    );

    expect(screen.queryByText("Couldn't load notes")).not.toBeInTheDocument();
    expect(screen.getByText(`${NOTES.length} of ${NOTES.length} notes`)).toBeInTheDocument();
    expect(screen.getByText("Matrix Multiplication")).toBeInTheDocument();
  });

  it("supports creating, updating, and deleting notes locally", async () => {
    const store = createTestStore();
    let api;

    function Harness() {
      api = useNotes();
      return null;
    }

    render(
      <Provider store={store}>
        <Harness />
      </Provider>
    );

    let created;
    await act(async () => {
      created = await api.addNote({
        title: "Local Test Note",
        subject: "Physics",
        semester: 2,
        tags: ["test"],
        preview: "A note created locally without a backend.",
        content: "Initial body",
      });
    });

    expect(created.id).toBeDefined();
    expect(store.getState().notes.notes).toHaveLength(NOTES.length + 1);

    await act(async () => {
      await api.updateNote(created.id, { content: "Updated body" });
    });

    expect(
      store.getState().notes.notes.find((n) => n.id === created.id).content
    ).toBe("Updated body");

    await act(async () => {
      await api.deleteNote(created.id);
    });

    expect(store.getState().notes.notes).toHaveLength(NOTES.length);
  });
});
