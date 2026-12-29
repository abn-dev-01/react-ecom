// Thin wrapper around fetch so every component doesn't re-implement the
// same "parse JSON, check response.ok, throw something useful" dance.

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

async function parseJsonSafely(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

async function requestJson<TResponse>(
  url: string,
  init?: RequestInit
): Promise<TResponse> {
  const response = await fetch(url, init);
  const data = await parseJsonSafely(response);

  if (!response.ok) {
    const message =
      (data as { error?: string } | null)?.error ?? "Request failed.";
    throw new ApiError(message, response.status, data);
  }

  return data as TResponse;
}

export function getJson<TResponse>(url: string, signal?: AbortSignal) {
  return requestJson<TResponse>(url, { signal });
}

export function postJson<TResponse>(url: string, body: unknown) {
  return requestJson<TResponse>(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
