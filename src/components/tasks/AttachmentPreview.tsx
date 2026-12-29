import { ReactNode } from "react";

interface AttachmentPreviewProps {
  name: string;
  size: number;
  /** Null for files that can't be shown as an image. */
  imageUrl: string | null;
  children?: ReactNode;
}

function formatSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function AttachmentPreview({
  name,
  size,
  imageUrl,
  children,
}: AttachmentPreviewProps) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-border p-3">
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- next/image can't optimize blob: URLs
        <img
          src={imageUrl}
          alt={`Preview of ${name}`}
          className="h-16 w-16 rounded object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex h-16 w-16 items-center justify-center rounded bg-surface-muted text-xs text-muted"
        >
          {name.split(".").pop()?.slice(0, 4).toUpperCase()}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{name}</p>
        <p className="text-xs text-muted">{formatSize(size)}</p>
      </div>
      {children}
    </div>
  );
}
