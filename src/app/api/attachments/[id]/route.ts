import { NextResponse } from "next/server";
import { getAttachment } from "@/lib/tasks/repository";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const file = getAttachment(id);
  if (!file) {
    return NextResponse.json({ error: "Attachment not found." }, { status: 404 });
  }

  return new NextResponse(file.bytes, {
    headers: {
      "Content-Type": file.type,
      "Content-Length": String(file.size),
      // The name is user input: encoding keeps it from injecting headers.
      "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(file.name)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=3600",
    },
  });
}
