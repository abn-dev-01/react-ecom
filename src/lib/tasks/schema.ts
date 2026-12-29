import { z } from "zod";
import { TASK_PRIORITIES, TASK_STATUSES } from "@/lib/tasks/constants";
import { ATTACHMENT_TYPES, MAX_ATTACHMENT_BYTES } from "@/lib/tasks/attachments";

export const DESCRIPTION_MAX_LENGTH = 2000;

const attachmentSchema = z
  .instanceof(File)
  .refine((file) => (ATTACHMENT_TYPES as readonly string[]).includes(file.type), {
    error: "Use a PNG, JPEG, WebP or PDF file",
  })
  .refine((file) => file.size <= MAX_ATTACHMENT_BYTES, {
    error: "The file must be 2 MB or smaller",
  });

export const taskStatusSchema = z.enum(TASK_STATUSES, { error: "Select a status" });

// Shared by the form (instant feedback) and the Server Actions (the actual
// trust boundary: an action can be called with any payload).
export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Enter a title of at least 3 characters")
    .max(120, "Keep the title under 120 characters"),
  description: z
    .string()
    .trim()
    .max(DESCRIPTION_MAX_LENGTH, "Shorten the description to 2000 characters"),
  status: taskStatusSchema,
  priority: z.enum(TASK_PRIORITIES, { error: "Select a priority" }),
  assignee: z.string().trim().max(60, "Keep the name under 60 characters"),
  dueDate: z.union([z.literal(""), z.iso.date()], { error: "Enter a valid date" }),
  /** A newly chosen file. An already saved attachment is not part of the form. */
  attachment: attachmentSchema.nullable(),
  removeAttachment: z.boolean(),
});

export type TaskFormValues = z.infer<typeof taskFormSchema>;

export function toTaskFormData(values: TaskFormValues): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(values)) {
    if (value === null) continue;
    formData.set(key, value instanceof File ? value : String(value));
  }
  return formData;
}

/** Reads the raw fields. The result is untrusted until the schema parses it. */
export function fromTaskFormData(
  formData: FormData
): Record<keyof TaskFormValues, unknown> {
  return {
    title: formData.get("title"),
    description: formData.get("description"),
    status: formData.get("status"),
    priority: formData.get("priority"),
    assignee: formData.get("assignee"),
    dueDate: formData.get("dueDate"),
    attachment: formData.get("attachment"),
    removeAttachment: formData.get("removeAttachment") === "true",
  };
}
