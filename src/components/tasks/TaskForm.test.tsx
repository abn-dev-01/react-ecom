import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createTask, updateTask } from "@/app/(dashboard)/tasks/actions";
import { TaskForm } from "@/components/tasks/TaskForm";
import { buildPng, buildTask } from "@/test/fixtures";
import { renderWithProviders } from "@/test/render";

const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
// The Server Action is this form's network boundary.
vi.mock("@/app/(dashboard)/tasks/actions", () => ({
  createTask: vi.fn(),
  updateTask: vi.fn(),
}));

const title = () => screen.getByLabelText("Title");
const submit = () => screen.getByRole("button", { name: "Create task" });

describe("TaskForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // jsdom has no object URLs.
    URL.createObjectURL = vi.fn(() => "blob:preview");
    URL.revokeObjectURL = vi.fn();
  });

  it("validates a field when it is left, and ties the message to the control", async () => {
    const user = userEvent.setup();
    renderWithProviders(<TaskForm />);
    expect(title()).toHaveAttribute("aria-invalid", "false");

    await user.type(title(), "ab");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await user.tab();

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(title()).toBeInvalid();
    expect(title()).toHaveAccessibleDescription(
      "Enter a title of at least 3 characters"
    );

    await user.type(title(), "c");
    await waitFor(() => expect(title()).toBeValid());
  });

  it("counts the description as it is typed and rejects one that is too long", async () => {
    const user = userEvent.setup();
    renderWithProviders(<TaskForm />);
    const description = screen.getByLabelText("Description");

    await user.type(description, "Hello");
    expect(description).toHaveAccessibleDescription("5 of 2000 characters");

    await user.click(description);
    await user.paste("x".repeat(1996));
    await user.tab();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Shorten the description to 2000 characters"
    );
  });

  it("doesn't call the server while the form is invalid", async () => {
    const user = userEvent.setup();
    renderWithProviders(<TaskForm />);
    await user.click(submit());

    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(createTask).not.toHaveBeenCalled();
  });

  it("creates the task, confirms it and opens it", async () => {
    let finish!: (value: { ok: true; data: { id: string } }) => void;
    vi.mocked(createTask).mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const user = userEvent.setup();
    renderWithProviders(<TaskForm />);

    await user.type(title(), "Write the report");
    await user.selectOptions(screen.getByLabelText("Priority"), "High");
    await user.click(submit());
    expect(await screen.findByRole("button", { name: "Saving…" })).toBeDisabled();

    finish({ ok: true, data: { id: "t9" } });
    expect(await screen.findByText("Task created.")).toBeInTheDocument();
    expect(push).toHaveBeenCalledWith("/tasks/t9");

    const formData = vi.mocked(createTask).mock.calls[0][0];
    expect(formData.get("title")).toBe("Write the report");
    expect(formData.get("priority")).toBe("high");
  });

  it("shows the errors the server finds and keeps the input", async () => {
    vi.mocked(createTask).mockResolvedValue({
      ok: false,
      message: "Check the highlighted fields.",
      fieldErrors: { title: "This title is taken" },
    });
    const user = userEvent.setup();
    renderWithProviders(<TaskForm />);
    await user.type(title(), "Write the report");
    await user.click(submit());

    expect(await screen.findByText("Check the highlighted fields.")).toBeInTheDocument();
    expect(title()).toHaveAccessibleDescription("This title is taken");
    expect(title()).toHaveValue("Write the report");
    await waitFor(() => expect(submit()).toBeEnabled());
  });

  it("recovers from a network failure", async () => {
    vi.mocked(createTask).mockRejectedValue(new TypeError("Failed to fetch"));
    const user = userEvent.setup();
    renderWithProviders(<TaskForm />);
    await user.type(title(), "Write the report");
    await user.click(submit());

    expect(await screen.findByText(/Couldn't save the task/)).toBeInTheDocument();
    await waitFor(() => expect(submit()).toBeEnabled());
    expect(push).not.toHaveBeenCalled();
  });

  it("previews a chosen image and lets the user remove it", async () => {
    const user = userEvent.setup();
    renderWithProviders(<TaskForm />);
    await user.upload(screen.getByLabelText("Attachment"), buildPng());

    expect(
      await screen.findByRole("img", { name: "Preview of photo.png" })
    ).toHaveAttribute("src", "blob:preview");

    await user.click(screen.getByRole("button", { name: "Remove file" }));
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:preview");
  });

  it.each([
    ["type", new File(["x"], "notes.txt", { type: "text/plain" }), /PNG, JPEG, WebP or PDF file/],
    [
      "size",
      new File([new Uint8Array(2 * 1024 * 1024 + 1)], "big.png", { type: "image/png" }),
      /must be 2 MB or smaller/,
    ],
  ])("rejects a file with the wrong %s at once", async (_name, file, message) => {
    // applyAccept is off because drag and drop can bypass the accept attribute.
    const user = userEvent.setup({ applyAccept: false });
    renderWithProviders(<TaskForm />);
    await user.upload(screen.getByLabelText("Attachment"), file);

    expect(await screen.findByText(message)).toBeInTheDocument();
    expect(screen.getByLabelText("Attachment")).toBeInvalid();
  });

  it("assigns the task to the user, once their name is known", async () => {
    localStorage.setItem(
      "preferences",
      JSON.stringify({ name: "Ada Lovelace", theme: "system" })
    );
    const user = userEvent.setup();
    renderWithProviders(<TaskForm />);
    await user.click(screen.getByRole("button", { name: "Assign to me" }));
    expect(screen.getByLabelText("Assignee")).toHaveValue("Ada Lovelace");
  });

  it("edits a task and can remove its saved attachment", async () => {
    vi.mocked(updateTask).mockResolvedValue({ ok: true, data: { id: "t1" } });
    const user = userEvent.setup();
    renderWithProviders(
      <TaskForm
        task={buildTask({
          attachment: { id: "f1", name: "brief.pdf", type: "application/pdf", size: 10 },
        })}
      />
    );
    expect(title()).toHaveValue("Write the report");

    await user.click(screen.getByRole("button", { name: "Remove file" }));
    expect(screen.queryByText("brief.pdf")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(await screen.findByText("Task updated.")).toBeInTheDocument();
    const [id, formData] = vi.mocked(updateTask).mock.calls[0];
    expect(id).toBe("t1");
    expect(formData.get("removeAttachment")).toBe("true");
  });
});
