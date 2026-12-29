// Extends Vitest's `expect` with jest-dom matchers (toBeInTheDocument,
// toBeDisabled, toHaveTextContent, etc.) — imported once here so every
// test file gets them without a per-file import.
import "@testing-library/jest-dom/vitest";
import { configure } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// How long findBy and waitFor keep trying. The default of one second is tight
// for a debounced search on a busy machine.
configure({ asyncUtilTimeout: 5000 });

afterEach(() => {
  vi.unstubAllGlobals();
  // The persisted cart, favorites and theme must not leak between tests.
  // Server tests run in Node, which has no localStorage to clear.
  if (typeof window !== "undefined") window.localStorage.clear();
});

// jsdom doesn't implement modal dialogs. This covers only opening and closing;
// focus trapping and Escape are the browser's job.
if (typeof HTMLDialogElement !== "undefined") {
  HTMLDialogElement.prototype.showModal ??= function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function () {
    this.open = false;
  };
}
