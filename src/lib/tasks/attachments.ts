export const ATTACHMENT_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
] as const;

export const MAX_ATTACHMENT_BYTES = 2 * 1024 * 1024;

const SIGNATURES: Record<string, (bytes: Uint8Array) => boolean> = {
  "image/png": (b) => startsWith(b, [0x89, 0x50, 0x4e, 0x47]),
  "image/jpeg": (b) => startsWith(b, [0xff, 0xd8, 0xff]),
  "image/webp": (b) =>
    startsWith(b, [0x52, 0x49, 0x46, 0x46]) &&
    startsWith(b.subarray(8), [0x57, 0x45, 0x42, 0x50]),
  "application/pdf": (b) => startsWith(b, [0x25, 0x50, 0x44, 0x46]),
};

function startsWith(bytes: Uint8Array, signature: number[]) {
  return signature.every((byte, index) => bytes[index] === byte);
}

/** `file.type` comes from the client, so the server checks the content too. */
export function matchesDeclaredType(type: string, bytes: Uint8Array) {
  return SIGNATURES[type]?.(bytes) ?? false;
}

export function isImage(type: string) {
  return type.startsWith("image/");
}
