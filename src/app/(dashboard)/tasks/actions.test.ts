// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createTask, deleteTask, moveTask, updateTask } from "./actions";
import { GET as getAttachment } from "@/app/api/attachments/[id]/route";
import * as repository from "@/lib/tasks/repository";
import { TaskFormValues, toTaskFormData } from "@/lib/tasks/schema";
import { buildPng } from "@/test/fixtures";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

const values: TaskFormValues = {
  title: "Write the report",
  description: "",
  status: "todo",
  priority: "medium",
  assignee: "",
  dueDate: "",
  attachment: null,
  removeAttachment: false,
};

async function create(overrides: Partial<TaskFormValues> = {}) {
  const result = await createTask(toTaskFormData({ ...values, ...overrides }));
  if (!result.ok) throw new Error(result.message);
  return result.data.id;
}

const fetchAttachment = (id: string) =>
  getAttachment(new Request("http://localhost"), { params: Promise.resolve({ id }) });

// Runs the real repository: only Next.js' cache call is replaced.
describe("task actions", () => {
  beforeEach(() => {
    delete (globalThis as { taskStore?: unknown }).taskStore;
  });

  it("creates a task with trimmed text", async () => {
    const id = await create({ title: "  Write the report  " });
    expect(await repository.getTask(id)).toMatchObject({ title: "Write the report" });
  });

  it("rejects invalid input that skipped the form, and saves nothing", async () => {
    const before = await repository.listTasks();
    const formData = toTaskFormData(values);
    formData.set("title", " ");
    formData.set("status", "archived");

    expect(await createTask(formData)).toMatchObject({
      ok: false,
      fieldErrors: {
        title: "Enter a title of at least 3 characters",
        status: "Select a status",
      },
    });
    expect(await repository.listTasks()).toHaveLength(before.length);
  });

  it("stores an attachment and serves it with safe headers", async () => {
    const id = await create({ attachment: buildPng('a"b.png') });
    const attachment = (await repository.getTask(id))?.attachment;
    const response = await fetchAttachment(attachment!.id);

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/png");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(response.headers.get("content-disposition")).toContain("a%22b.png");
  });

  it("rejects a file whose content doesn't match its declared type", async () => {
    const fake = new File(["<script>"], "photo.png", { type: "image/png" });
    expect(
      await createTask(toTaskFormData({ ...values, attachment: fake }))
    ).toMatchObject({
      ok: false,
      fieldErrors: { attachment: "The file content doesn't match its type" },
    });
  });

  it("keeps the attachment on a normal edit, and deletes the file when asked", async () => {
    const id = await create({ attachment: buildPng() });
    const saved = (await repository.getTask(id))!.attachment!;

    await updateTask(id, toTaskFormData({ ...values, title: "New title" }));
    expect(await repository.getTask(id)).toMatchObject({
      title: "New title",
      attachment: saved,
    });

    await updateTask(id, toTaskFormData({ ...values, removeAttachment: true }));
    expect((await repository.getTask(id))?.attachment).toBeNull();
    expect((await fetchAttachment(saved.id)).status).toBe(404);
  });

  it("moves a task and rejects an unknown status", async () => {
    const id = await create();
    expect(await moveTask(id, "done")).toMatchObject({ ok: true });
    expect(await moveTask(id, "archived" as "done")).toMatchObject({ ok: false });
    expect((await repository.getTask(id))?.status).toBe("done");
  });

  it("deletes a task once, and reports tasks that no longer exist", async () => {
    const id = await create();
    expect(await deleteTask(id)).toMatchObject({ ok: true });

    const missing = { ok: false, message: "This task no longer exists." };
    expect(await deleteTask(id)).toEqual(missing);
    expect(await moveTask(id, "done")).toEqual(missing);
    expect(await updateTask(id, toTaskFormData(values))).toEqual(missing);
  });
});
