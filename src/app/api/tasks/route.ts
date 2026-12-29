import { NextRequest, NextResponse } from "next/server";
import { listTasks } from "@/lib/tasks/repository";
import { parseTaskFilters } from "@/lib/tasks/filters";

export async function GET(request: NextRequest) {
  const filters = parseTaskFilters(Object.fromEntries(request.nextUrl.searchParams));
  return NextResponse.json({ tasks: await listTasks(filters) });
}
