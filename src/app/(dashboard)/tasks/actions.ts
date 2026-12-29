"use server";

import { revalidatePath } from "next/cache";
import type { TaskStatus } from "@/lib/tasks/constants";
import {
  fromTaskFormData,
  taskFormSchema,
  TaskFormValues,
  taskStatusSchema,
} from "@/lib/tasks/schema";
import { matchesDeclaredType } from "@/lib/tasks/attachments";
import * as repository from "@/lib/tasks/repository";

export type ActionResult<T = undefined> =
  | { ok: true; data: T }
  | {
      ok: false;
      message: string;
      fieldErrors?: Partial<Record<keyof TaskFormValues, string>>;
    };

const NOT_FOUND = { ok: false, message: "This task no longer exists." } as const;

async function readTaskForm(formData: FormData) {
  const result = taskFormSchema.safeParse(fromTaskFormData(formData));

  if (!result.success) {
    const fieldErrors: Partial<Record<keyof TaskFormValues, string>> = {};
    for (const issue of result.error.issues) {
      fieldErrors[issue.path[0] as keyof TaskFormValues] ??= issue.message;
    }
    return { ok: false, message: "Check the highlighted fields.", fieldErrors } as const;
  }

  const { attachment, removeAttachment, ...input } = result.data;
  if (!attachment) return { ok: true, input, file: null, removeAttachment } as const;

  const bytes = new Uint8Array(await attachment.arrayBuffer());
  if (!matchesDeclaredType(attachment.type, bytes)) {
    const message = "The file content doesn't match its type";
    return {
      ok: false,
      message: "Check the highlighted fields.",
      fieldErrors: { attachment: message },
    } as const;
  }

  const { name, type, size } = attachment;
  return {
    ok: true,
    input,
    file: { name, type, size, bytes },
    removeAttachment,
  } as const;
}

export async function createTask(
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  const form = await readTaskForm(formData);
  if (!form.ok) return form;

  const task = await repository.createTask(form.input, form.file);
  revalidatePath("/", "layout");
  return { ok: true, data: { id: task.id } };
}

export async function updateTask(
  id: string,
  formData: FormData
): Promise<ActionResult<{ id: string }>> {
  const form = await readTaskForm(formData);
  if (!form.ok) return form;

  const file = form.file ?? (form.removeAttachment ? null : undefined);
  const task = await repository.updateTask(id, form.input, file);
  if (!task) return NOT_FOUND;

  revalidatePath("/", "layout");
  return { ok: true, data: { id: task.id } };
}

export async function moveTask(id: string, status: TaskStatus): Promise<ActionResult> {
  const parsed = taskStatusSchema.safeParse(status);
  if (!parsed.success) return { ok: false, message: "Unknown status." };

  const task = await repository.setTaskStatus(id, parsed.data);
  if (!task) return NOT_FOUND;

  revalidatePath("/", "layout");
  return { ok: true, data: undefined };
}

// No revalidatePath here: it would re-render the current page, which is the
// deleted task's own page, and flash "not found". The caller navigates to the
// list instead, which is dynamic and therefore always fetched again.
export async function deleteTask(id: string): Promise<ActionResult> {
  const deleted = await repository.deleteTask(id);
  return deleted ? { ok: true, data: undefined } : NOT_FOUND;
}
