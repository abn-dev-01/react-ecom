"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useController, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createTask, updateTask } from "@/app/(dashboard)/tasks/actions";
import { usePreferences } from "@/components/providers/PreferencesProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { AttachmentField } from "@/components/tasks/AttachmentField";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { buttonClasses } from "@/components/ui/button-classes";
import { FormField } from "@/components/ui/FormField";
import { Input, Select, Textarea, toOptions } from "@/components/ui/controls";
import { PRIORITY_LABELS, STATUS_LABELS } from "@/lib/tasks/constants";
import {
  DESCRIPTION_MAX_LENGTH,
  taskFormSchema,
  TaskFormValues,
  toTaskFormData,
} from "@/lib/tasks/schema";
import type { Task } from "@/types/task";

const statusOptions = toOptions(STATUS_LABELS);
const priorityOptions = toOptions(PRIORITY_LABELS);

/** Creates a task, or edits the one passed in. */
export function TaskForm({ task }: { task?: Task }) {
  const router = useRouter();
  const showToast = useToast();
  const { name: userName } = usePreferences().preferences;

  const {
    register,
    control: formControl,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    // Validate when a field is left, then on every change until it is fixed.
    mode: "onTouched",
    defaultValues: {
      title: task?.title ?? "",
      description: task?.description ?? "",
      status: task?.status ?? "todo",
      priority: task?.priority ?? "medium",
      assignee: task?.assignee ?? "",
      dueDate: task?.dueDate ?? "",
      attachment: null,
      removeAttachment: false,
    },
  });
  // Controlled, because the counter needs the text on every keystroke. The other
  // fields stay registered and don't re-render the form while typing.
  const { field: description } = useController({
    control: formControl,
    name: "description",
  });
  const attachment = useWatch({ control: formControl, name: "attachment" });
  const removeAttachment = useWatch({
    control: formControl,
    name: "removeAttachment",
  });

  // After a success the form stays locked until the next page is shown.
  const isBusy = isSubmitting || isSubmitSuccessful;

  const onSubmit = async (values: TaskFormValues) => {
    const formData = toTaskFormData(values);
    try {
      const result = task
        ? await updateTask(task.id, formData)
        : await createTask(formData);

      if (!result.ok) {
        for (const [name, message] of Object.entries(result.fieldErrors ?? {})) {
          setError(name as keyof TaskFormValues, { message });
        }
        setError("root", { message: result.message });
        return;
      }

      showToast({ message: task ? "Task updated." : "Task created." });
      router.push(`/tasks/${result.data.id}`);
    } catch {
      setError("root", {
        message: "Couldn't save the task. Check your connection and try again.",
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex max-w-xl flex-col gap-5"
      noValidate
    >
      <FormField label="Title" error={errors.title?.message}>
        {(control) => <Input {...control} {...register("title")} />}
      </FormField>

      <FormField
        label="Description"
        hint={`${description.value.length} of ${DESCRIPTION_MAX_LENGTH} characters`}
        error={errors.description?.message}
      >
        {(control) => <Textarea {...control} rows={4} {...description} />}
      </FormField>

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="Status" error={errors.status?.message}>
          {(control) => (
            <Select {...control} options={statusOptions} {...register("status")} />
          )}
        </FormField>
        <FormField label="Priority" error={errors.priority?.message}>
          {(control) => (
            <Select
              {...control}
              options={priorityOptions}
              {...register("priority")}
            />
          )}
        </FormField>
        <div>
          <FormField label="Assignee" error={errors.assignee?.message}>
            {(control) => <Input {...control} {...register("assignee")} />}
          </FormField>
          {userName !== "" && (
            <Button
              variant="ghost"
              size="sm"
              className="mt-1 text-brand-text"
              onClick={() =>
                setValue("assignee", userName, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            >
              Assign to me
            </Button>
          )}
        </div>
        <FormField label="Due date" error={errors.dueDate?.message}>
          {(control) => (
            <Input {...control} type="date" {...register("dueDate")} />
          )}
        </FormField>
      </div>

      <AttachmentField
        file={attachment}
        saved={removeAttachment ? null : (task?.attachment ?? null)}
        error={errors.attachment?.message}
        onSelect={(file) =>
          setValue("attachment", file, { shouldValidate: true, shouldDirty: true })
        }
        onRemoveSaved={() => setValue("removeAttachment", true)}
      />

      {errors.root && <Alert tone="error">{errors.root.message}</Alert>}

      <div className="flex gap-3">
        <Button type="submit" disabled={isBusy}>
          {isBusy ? "Saving…" : task ? "Save changes" : "Create task"}
        </Button>
        <Link
          href={task ? `/tasks/${task.id}` : "/tasks"}
          className={buttonClasses({ variant: "secondary" })}
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
