
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import NoteFormModal from "../NoteFormModal";
import { SUBJECTS, SEMESTERS } from "../../../data/noteLibrary";

describe("NoteFormModal Integration Tests", () => {

  it("should display the Add Note modal", () => {
    render(
      <NoteFormModal
        note={null}
        onSave={vi.fn()}
        onClose={vi.fn()}
      />
    );

    expect(
      screen.getByRole("dialog", { name: "Add a new note" })
    ).toBeInTheDocument();

    expect(screen.getByLabelText("Title")).toBeInTheDocument();
  });

  it("should show error when title is empty", async () => {
    const user = userEvent.setup();

    render(
      <NoteFormModal
        note={null}
        onSave={vi.fn()}
        onClose={vi.fn()}
      />
    );

    await user.click(screen.getByRole("button", { name: "Add note" }));

    expect(
      await screen.findByText("This field is required.")
    ).toBeInTheDocument();
  });

  it("should reject a title shorter than 3 characters", async () => {
    const user = userEvent.setup();

    render(
      <NoteFormModal
        note={null}
        onSave={vi.fn()}
        onClose={vi.fn()}
      />
    );

    await user.type(screen.getByLabelText("Title"), "Hi");

    await user.click(screen.getByRole("button", { name: "Add note" }));

    expect(
      await screen.findByText("Minimum 3 characters required.")
    ).toBeInTheDocument();
  });

  it("should validate missing subject and semester", async () => {
    const user = userEvent.setup();

    render(
      <NoteFormModal
        note={null}
        onSave={vi.fn()}
        onClose={vi.fn()}
      />
    );

    await user.type(screen.getByLabelText("Title"), "Java Notes");
    await user.type(
      screen.getByLabelText("Short summary"),
      "Important Java concepts"
    );

    await user.click(screen.getByRole("button", { name: "Add note" }));

    expect(
      await screen.findByText("Please choose a subject")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Please choose a semester")
    ).toBeInTheDocument();
  });

  it("should reject a summary shorter than 10 characters", async () => {
  const user = userEvent.setup();

  render(
    <NoteFormModal
      note={null}
      onSave={vi.fn()}
      onClose={vi.fn()}
    />
  );

  await user.type(screen.getByLabelText("Title"), "Java Notes");
  await user.type(screen.getByLabelText("Short summary"), "Too short");
  await user.click(screen.getByRole("button", { name: "Add note" }));

  expect(
    await screen.findByText("Write a short summary (at least 10 characters)")
  ).toBeInTheDocument();
});
  it("should reject more than 5 tags", async () => {
    const user = userEvent.setup();

    render(
      <NoteFormModal
        note={null}
        onSave={vi.fn()}
        onClose={vi.fn()}
      />
    );

    await user.type(screen.getByLabelText("Title"), "Java Notes");

    await user.type(
      screen.getByLabelText("Tags (comma separated)"),
      "java, sql, react, html, css, python"
    );

    await user.type(
      screen.getByLabelText("Short summary"),
      "Important programming concepts"
    );

    await user.click(screen.getByRole("button", { name: "Add note" }));

    expect(
      await screen.findByText("You can add a maximum of 5 tags")
    ).toBeInTheDocument();
  });

  it("should save a valid new note", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();

    render(
      <NoteFormModal
        note={null}
        onSave={onSave}
        onClose={vi.fn()}
      />
    );

    await user.type(
      screen.getByLabelText("Title"),
      "Java Collections"
    );

    await user.selectOptions(
      screen.getByLabelText("Subject"),
      SUBJECTS.filter((s) => s !== "All")[0]
    );

    await user.selectOptions(
      screen.getByLabelText("Semester"),
      String(SEMESTERS.filter((s) => s !== "All")[0])
    );

    await user.type(
      screen.getByLabelText("Tags (comma separated)"),
      "java, collections"
    );

    await user.type(
      screen.getByLabelText("Short summary"),
      "Important Java collection concepts"
    );

    await user.click(screen.getByRole("button", { name: "Add note" }));

    expect(onSave).toHaveBeenCalledTimes(1);

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Java Collections",
        tags: ["java", "collections"],
        preview: "Important Java collection concepts"
      }),
      undefined
    );
  });

  it("should call onClose when Cancel is clicked", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <NoteFormModal
        note={null}
        onSave={vi.fn()}
        onClose={onClose}
      />
    );

    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

});
