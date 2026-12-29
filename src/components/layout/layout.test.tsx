import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Header } from "@/components/layout/Header";
import { useToast, ToastProvider } from "@/components/providers/ToastProvider";

const path = vi.hoisted(() => ({ current: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => path.current }));

const links = [
  { href: "/", label: "Overview" },
  { href: "/tasks", label: "Tasks" },
];

afterEach(() => {
  vi.useRealTimers();
  delete document.documentElement.dataset.theme;
});

describe("Header", () => {
  it("marks the current section, including its nested pages", () => {
    path.current = "/tasks/t1";
    render(<Header brand="Taskboard" links={links} />);
    const nav = within(screen.getByRole("navigation"));
    expect(nav.getByRole("link", { name: "Tasks" })).toHaveAttribute("aria-current", "page");
    expect(nav.getByRole("link", { name: "Overview" })).not.toHaveAttribute("aria-current");
  });

  it("opens and closes the mobile menu", async () => {
    render(<Header brand="Taskboard" links={links} />);
    const toggle = screen.getByRole("button", { name: "Open menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("navigation")).toHaveLength(2);
  });

  it("applies the chosen theme and remembers it", async () => {
    render(<Header brand="Taskboard" links={links} />);
    await userEvent.selectOptions(screen.getByLabelText("Theme"), "Dark");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(localStorage.getItem("theme")).toBe('"dark"');

    await userEvent.selectOptions(screen.getByLabelText("Theme"), "System");
    expect(document.documentElement).not.toHaveAttribute("data-theme");
  });
});

describe("ToastProvider", () => {
  it("dismisses a toast after a while, but not while it is hovered", () => {
    vi.useFakeTimers();
    function Trigger() {
      const showToast = useToast();
      return <button onClick={() => showToast({ message: "Saved." })}>Save</button>;
    }
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>
    );
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    const toast = screen.getByText("Saved.");

    fireEvent.mouseEnter(toast.parentElement!);
    act(() => vi.advanceTimersByTime(20_000));
    expect(toast).toBeInTheDocument();

    fireEvent.mouseLeave(toast.parentElement!);
    act(() => vi.advanceTimersByTime(6_000));
    expect(toast).not.toBeInTheDocument();
  });
});
