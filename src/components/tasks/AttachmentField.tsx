"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { AttachmentPreview } from "@/components/tasks/AttachmentPreview";
import { ATTACHMENT_TYPES, isImage } from "@/lib/tasks/attachments";
import type { TaskAttachment } from "@/types/task";

interface AttachmentFieldProps {
  file: File | null;
  /** The attachment already saved on the task, unless it is being removed. */
  saved: TaskAttachment | null;
  error?: string;
  onSelect: (file: File | null) => void;
  onRemoveSaved: () => void;
}

export function AttachmentField({
  file,
  saved,
  error,
  onSelect,
  onRemoveSaved,
}: AttachmentFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrl = useRef<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  function replacePreview(next: File | null) {
    // An object URL keeps its file in memory until it is revoked.
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = next && isImage(next.type) ? URL.createObjectURL(next) : null;
    setPreviewUrl(objectUrl.current);
  }

  useEffect(
    () => () => {
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    },
    []
  );

  function select(next: File | null) {
    replacePreview(next);
    onSelect(next);
  }

  function clear() {
    if (inputRef.current) inputRef.current.value = "";
    select(null);
    inputRef.current?.focus();
  }

  return (
    <div className="flex flex-col gap-3">
      <FormField
        label="Attachment"
        hint="PNG, JPEG, WebP or PDF, up to 2 MB."
        error={error}
      >
        {(control) => (
          <input
            {...control}
            ref={inputRef}
            type="file"
            accept={ATTACHMENT_TYPES.join(",")}
            onChange={(event) => select(event.target.files?.[0] ?? null)}
            className="block w-full rounded-md text-sm file:mr-3 file:rounded-md file:border file:border-solid file:border-control file:bg-surface file:px-3 file:py-2 file:text-sm file:font-medium file:text-foreground hover:file:bg-surface-muted"
          />
        )}
      </FormField>

      {file ? (
        <AttachmentPreview
          name={file.name}
          size={file.size}
          imageUrl={error ? null : previewUrl}
        >
          <Button variant="ghost" size="sm" onClick={clear}>
            Remove file
          </Button>
        </AttachmentPreview>
      ) : (
        saved && (
          <AttachmentPreview
            name={saved.name}
            size={saved.size}
            imageUrl={isImage(saved.type) ? `/api/attachments/${saved.id}` : null}
          >
            <Button variant="ghost" size="sm" onClick={onRemoveSaved}>
              Remove file
            </Button>
          </AttachmentPreview>
        )
      )}
    </div>
  );
}
