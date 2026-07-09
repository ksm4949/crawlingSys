import { NextRequest, NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { parseAnnouncementQuery } from "@/lib/api";
import { listAnnouncements } from "@/lib/repository";

export async function GET(request: NextRequest) {
  const auth = await requireAuthenticatedUser(request.headers.get("authorization"));
  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  const query = parseAnnouncementQuery(new URL(request.url));
  if (!query.ok) {
    return NextResponse.json({ message: query.message }, { status: query.status });
  }

  const items = await listAnnouncements(query.value);
  return NextResponse.json({ items });
}
