import { NextRequest, NextResponse } from "next/server";
import { parseAnnouncementQuery } from "@/lib/api";
import { listAnnouncements } from "@/lib/repository";

export async function GET(request: NextRequest) {
  const query = parseAnnouncementQuery(new URL(request.url));
  if (!query.ok) {
    return NextResponse.json({ message: query.message }, { status: query.status });
  }

  const items = await listAnnouncements(query.value);
  return NextResponse.json({ items });
}
