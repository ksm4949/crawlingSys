import { NextRequest, NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { getDashboardSummary } from "@/lib/repository";

export async function GET(request: NextRequest) {
  const auth = await requireAuthenticatedUser(request.headers.get("authorization"));
  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  const source = new URL(request.url).searchParams.get("source")?.trim() || null;
  const summary = await getDashboardSummary(source);
  return NextResponse.json(summary);
}
