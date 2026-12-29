"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteTask } from "@/app/(dashboard)/tasks/actions";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export function DeleteTaskButton({ id, title }: { id: string; title: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const showToast = useToast();

  function handleConfirm() {
    startTransition(async () => {
      try {
        const result = await deleteTask(id);
        if (!result.ok) {
          showToast({ message: result.message, tone: "error" });
          return;
        }
        showToast({ message: `Deleted "${title}".` });
        router.replace("/tasks");
      } catch {
        showToast({ message: "Couldn't delete the task. Try again.", tone: "error" });
      }
    });
  }

  return (
    <>
      <Button variant="danger" onClick={() => setIsOpen(true)}>
        Delete
      </Button>
      <ConfirmDialog
        isOpen={isOpen}
        title="Delete this task?"
        confirmLabel={isPending ? "Deleting…" : "Delete task"}
        isPending={isPending}
        onConfirm={handleConfirm}
        onClose={() => setIsOpen(false)}
      >
        &ldquo;{title}&rdquo; and its attachment will be removed. This can&apos;t be
        undone.
      </ConfirmDialog>
    </>
  );
}
