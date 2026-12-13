
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, act, cleanup } from "@testing-library/react";
import NoteEditor from "../NoteEditor";

describe("NoteEditor", () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const note = {
    id: 1,
    content: "Original note content",
  };

  it("should display the existing note content", () => {
    render(<NoteEditor note={note} onSave={vi.fn()} />);

    expect(
      screen.getByPlaceholderText(/Start writing your notes here/)
    ).toHaveValue("Original note content");
  });

  it("should display the correct word count", () => {
    render(<NoteEditor note={note} onSave={vi.fn()} />);

    expect(screen.getByText(/3 words/)).toBeInTheDocument();
  });

  it("should automatically save after 700 milliseconds", async () => {
    vi.useFakeTimers();

    const onSave = vi.fn().mockResolvedValue(undefined);

    render(<NoteEditor note={note} onSave={onSave} />);

    const editor = screen.getByPlaceholderText(
      /Start writing your notes here/
    );

    fireEvent.change(editor, {
      target: { value: "Updated Java notes" },
    });

    expect(onSave).not.toHaveBeenCalled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });

    expect(onSave).toHaveBeenCalledWith("Updated Java notes");
    expect(screen.getByText(/Saved ✓/)).toBeInTheDocument();
  });

  it("should not save before 700 milliseconds", async () => {
    vi.useFakeTimers();

    const onSave = vi.fn().mockResolvedValue(undefined);

    render(<NoteEditor note={note} onSave={onSave} />);

    fireEvent.change(
      screen.getByPlaceholderText(/Start writing your notes here/),
      { target: { value: "New content" } }
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(699);
    });

    expect(onSave).not.toHaveBeenCalled();
  });

  it("should show Save failed when saving throws an error", async () => {
    vi.useFakeTimers();

    const onSave = vi.fn().mockRejectedValue(new Error("Database error"));

    vi.spyOn(console, "error").mockImplementation(() => {});

    render(<NoteEditor note={note} onSave={onSave} />);

    fireEvent.change(
      screen.getByPlaceholderText(/Start writing your notes here/),
      { target: { value: "Updated content" } }
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(700);
    });

    expect(onSave).toHaveBeenCalledWith("Updated content");
    expect(screen.getByText(/Save failed/)).toBeInTheDocument();
  });
});
