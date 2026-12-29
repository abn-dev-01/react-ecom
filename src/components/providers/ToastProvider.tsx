"use client";

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Button } from "@/components/ui/Button";

const TOAST_DURATION_MS = 6000;

interface ToastOptions {
  message: string;
  tone?: "success" | "error";
  action?: { label: string; onClick: () => void };
}

interface ToastEntry extends ToastOptions {
  id: string;
}

type ShowToast = (toast: ToastOptions) => void;

const ToastContext = createContext<ShowToast | null>(null);

export function useToast(): ShowToast {
  const showToast = useContext(ToastContext);
  if (!showToast) throw new Error("useToast must be used inside <ToastProvider>");
  return showToast;
}

// The context value is only the stable `showToast` function, so a new toast
// re-renders the list below and none of the components that call useToast.
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);

  const showToast = useCallback<ShowToast>((toast) => {
    setToasts((prev) => [...prev, { ...toast, id: crypto.randomUUID() }]);
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext value={showToast}>
      {children}
      {/* The live region exists before any toast does: screen readers only
          announce changes inside a region they already know. */}
      <div
        role="status"
        aria-label="Notifications"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-20 flex flex-col items-end gap-2"
      >
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext>
  );
}

function Toast({
  toast,
  onDismiss,
}: {
  toast: ToastEntry;
  onDismiss: (id: string) => void;
}) {
  const [isPaused, setIsPaused] = useState(false);
  const { id, message, tone = "success", action } = toast;

  // Hovering or focusing the toast stops the clock, so nobody has to race it
  // to reach the action button.
  useEffect(() => {
    if (isPaused) return;
    const timeoutId = setTimeout(() => onDismiss(id), TOAST_DURATION_MS);
    return () => clearTimeout(timeoutId);
  }, [id, isPaused, onDismiss]);

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      className={`pointer-events-auto flex w-full max-w-sm animate-enter items-center gap-2 rounded-lg border border-l-4 border-border bg-surface py-2 pl-4 pr-2 text-sm shadow-lg ${
        tone === "error" ? "border-l-danger" : "border-l-brand"
      }`}
    >
      <p className="flex-1">{message}</p>
      {action && (
        <Button
          variant="ghost"
          size="sm"
          className="text-brand-text"
          onClick={() => {
            action.onClick();
            onDismiss(id);
          }}
        >
          {action.label}
        </Button>
      )}
      <Button
        variant="ghost"
        size="sm"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(id)}
      >
        ✕
      </Button>
    </div>
  );
}
