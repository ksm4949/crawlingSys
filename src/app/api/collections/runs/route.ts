import { NextRequest, NextResponse } from "next/server";
import { parseSourceQuery } from "@/lib/api";
import { requireAdminUser } from "@/lib/auth";
import { listCollectionRuns } from "@/lib/repository";

export async function GET(request: NextRequest) {
  const auth = await requireAdminUser(request.headers.get("authorization"));
  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  const source = parseSourceQuery(new URL(request.url));
  const items = await listCollectionRuns(source);
  return NextResponse.json({ items });
}
