import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { moveTask } from "@/app/(dashboard)/tasks/actions";
import { TaskBoard } from "@/components/tasks/TaskBoard";
import { buildTask } from "@/test/fixtures";
import { renderWithProviders } from "@/test/render";

vi.mock("@/app/(dashboard)/tasks/actions", () => ({ moveTask: vi.fn() }));

const task = buildTask();
const column = (name: string) => within(screen.getByRole("region", { name }));
const renderBoard = () =>
  renderWithProviders(<TaskBoard tasks={[task]} today="2026-03-10" />);

type MoveResult = Awaited<ReturnType<typeof moveTask>>;

function holdMove() {
  let finish!: (value: MoveResult) => void;
  vi.mocked(moveTask).mockReturnValueOnce(new Promise((resolve) => (finish = resolve)));
  return (value: MoveResult) => finish(value);
}

describe("TaskBoard", () => {
  beforeEach(() => vi.clearAllMocks());

  it("moves a task at once, and returns it when the server refuses", async () => {
    const finish = holdMove();
    const user = userEvent.setup();
    renderBoard();

    await user.selectOptions(
      screen.getByLabelText("Status of Write the report"),
      "Done"
    );
    // The action is still pending: this is the optimistic state.
    expect(await column("Done").findByText(task.title)).toBeInTheDocument();
    expect(moveTask).toHaveBeenCalledWith("t1", "done");

    finish({ ok: false, message: "This task no longer exists." });
    expect(await screen.findByText("This task no longer exists.")).toBeInTheDocument();
    expect(await column("To do").findByText(task.title)).toBeInTheDocument();
  });

  it("returns the task and explains it when the network fails", async () => {
    vi.mocked(moveTask).mockRejectedValue(new TypeError("Failed to fetch"));
    const user = userEvent.setup();
    renderBoard();
    await user.selectOptions(
      screen.getByLabelText("Status of Write the report"),
      "Done"
    );

    expect(await screen.findByText(/Couldn't move "Write the report"/)).toBeInTheDocument();
    expect(await column("To do").findByText(task.title)).toBeInTheDocument();
  });

  it("offers an undo that moves the task back", async () => {
    vi.mocked(moveTask).mockResolvedValue({ ok: true, data: undefined });
    const user = userEvent.setup();
    renderBoard();
    await user.selectOptions(
      screen.getByLabelText("Status of Write the report"),
      "In review"
    );

    await user.click(await screen.findByRole("button", { name: "Undo" }));
    await waitFor(() => expect(moveTask).toHaveBeenLastCalledWith("t1", "todo"));
  });

  it("moves a task dropped on another column, and ignores its own column", async () => {
    vi.mocked(moveTask).mockResolvedValue({ ok: true, data: undefined });
    renderBoard();
    const dataTransfer = { getData: () => "t1" };

    fireEvent.drop(screen.getByRole("region", { name: "To do" }), { dataTransfer });
    expect(moveTask).not.toHaveBeenCalled();

    fireEvent.drop(screen.getByRole("region", { name: "In progress" }), { dataTransfer });
    await waitFor(() => expect(moveTask).toHaveBeenCalledWith("t1", "in_progress"));
    expect(await screen.findByText(/to In progress/)).toBeInTheDocument();
  });
});
