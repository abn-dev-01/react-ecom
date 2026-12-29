import { act, fireEvent, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { deleteTask } from "@/app/(dashboard)/tasks/actions";
import TasksError from "@/app/(dashboard)/tasks/error";
import { DeleteTaskButton } from "@/components/tasks/DeleteTaskButton";
import { TaskFilters } from "@/components/tasks/TaskFilters";
import { TaskQuickSearch } from "@/components/tasks/TaskQuickSearch";
import { TaskTable } from "@/components/tasks/TaskTable";
import { DEFAULT_FILTERS } from "@/lib/tasks/filters";
import { buildTask, jsonResponse } from "@/test/fixtures";
import { renderWithProviders } from "@/test/render";

const router = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => router,
  usePathname: () => "/tasks",
}));
vi.mock("@/app/(dashboard)/tasks/actions", () => ({ deleteTask: vi.fn() }));

beforeEach(() => vi.clearAllMocks());

describe("TaskTable", () => {
  it("links each task and marks the overdue ones in words", () => {
    renderWithProviders(
      <TaskTable tasks={[buildTask({ dueDate: "2026-03-01" })]} today="2026-03-10" />
    );
    const row = within(screen.getByRole("row", { name: /Write the report/ }));
    expect(row.getByRole("link")).toHaveAttribute("href", "/tasks/t1");
    expect(row.getByText(/overdue/)).toBeInTheDocument();
    expect(row.getByText("Unassigned")).toBeInTheDocument();
  });
});

describe("TaskFilters", () => {
  const filters = { ...DEFAULT_FILTERS, priority: "high" as const };

  it("puts one search in the URL after a pause, and keeps the other filters", async () => {
    renderWithProviders(<TaskFilters filters={filters}>results</TaskFilters>);
    // Three immediate changes, so they always fall inside one debounce window.
    for (const value of ["r", "rep", "report"]) {
      fireEvent.change(screen.getByLabelText("Search"), { target: { value } });
    }

    await waitFor(() => expect(router.replace).toHaveBeenCalled());
    expect(router.replace).toHaveBeenCalledTimes(1);
    expect(router.replace).toHaveBeenCalledWith("/tasks?q=report&priority=high", {
      scroll: false,
    });
  });

  it("clears the filters but keeps the view", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <TaskFilters filters={{ ...filters, view: "board" }}>results</TaskFilters>
    );
    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(router.replace).toHaveBeenCalledWith("/tasks?view=board", { scroll: false });
  });
});

describe("DeleteTaskButton", () => {
  it("deletes only after the confirmation", async () => {
    vi.mocked(deleteTask).mockResolvedValue({ ok: true, data: undefined });
    const user = userEvent.setup();
    renderWithProviders(<DeleteTaskButton id="t1" title="Write the report" />);

    await user.click(screen.getByRole("button", { name: "Delete" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(deleteTask).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Delete" }));
    const dialog = within(screen.getByRole("dialog", { name: "Delete this task?" }));
    await user.click(dialog.getByRole("button", { name: "Delete task" }));

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/tasks"));
    expect(deleteTask).toHaveBeenCalledExactlyOnceWith("t1");
    expect(await screen.findByText('Deleted "Write the report".')).toBeInTheDocument();
  });
});

describe("TaskQuickSearch", () => {
  it("lists the tasks found by the API", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ tasks: [buildTask()] }));
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    renderWithProviders(<TaskQuickSearch />);
    await user.click(screen.getByLabelText("Find a task"));
    await user.paste("report");

    expect(await screen.findByRole("link", { name: "Write the report" })).toHaveAttribute(
      "href",
      "/tasks/t1"
    );
    expect(screen.getByText("1 task found")).toBeInTheDocument();
    expect(fetchMock.mock.calls[0][0]).toBe("/api/tasks?q=report");
  });

  it("shows that it is searching, and ignores an answer that arrives too late", async () => {
    // Each request stays open until the test answers it, in reverse order.
    const respond: Record<string, (title: string) => void> = {};
    const fetchMock = vi.fn(
      (url: string) =>
        new Promise<Response>((resolve) => {
          respond[url] = (title) =>
            resolve(jsonResponse({ tasks: [buildTask({ title })] }));
        })
    );
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    renderWithProviders(<TaskQuickSearch />);

    // Pasting is one change. Typing on a slow machine can outlast the debounce.
    await user.click(screen.getByLabelText("Find a task"));
    await user.paste("re");
    expect(await screen.findByText("Searching…")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await user.paste("port");
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));

    await act(async () => respond["/api/tasks?q=report"]("Newer result"));
    expect(screen.getByRole("link", { name: "Newer result" })).toBeInTheDocument();
    expect(screen.queryByText("Searching…")).not.toBeInTheDocument();
    await act(async () => respond["/api/tasks?q=re"]("Stale result"));
    expect(screen.queryByText("Stale result")).not.toBeInTheDocument();
  });

  it("explains a network failure", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));
    const user = userEvent.setup();
    renderWithProviders(<TaskQuickSearch />);
    await user.type(screen.getByLabelText("Find a task"), "report");
    expect(await screen.findByRole("alert")).toHaveTextContent("Search failed. Try again.");
  });
});

describe("tasks error page", () => {
  it("lets the user retry", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const retry = vi.fn();
    renderWithProviders(<TasksError error={new Error("boom")} retry={retry} />);

    expect(screen.getByRole("alert")).toHaveTextContent("We couldn't load your tasks");
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledOnce();
  });
});
