import type { Product } from "@/types/product";
import type { Task } from "@/types/task";

export function buildTask(overrides: Partial<Task> = {}): Task {
  return {
    id: "t1",
    title: "Write the report",
    description: "",
    status: "todo",
    priority: "medium",
    assignee: "",
    dueDate: "",
    attachment: null,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

export function buildProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: "p1",
    name: "Everyday Canvas Tote",
    description: "A durable, minimal tote for daily use.",
    priceInCents: 3200,
    imageUrl: "https://example.com/tote.jpg",
    variants: ["Small", "Large"],
    stock: 8,
    ...overrides,
  };
}

export function jsonResponse(body: unknown, status = 200): Response {
  return { ok: status < 400, status, json: async () => body } as Response;
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

export function buildPng(name = "photo.png") {
  return new File([new Uint8Array(PNG_SIGNATURE)], name, { type: "image/png" });
}
