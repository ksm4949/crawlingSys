import { NextRequest, NextResponse } from "next/server";
import { parseCollectionTargetInput } from "@/lib/api";
import { requireAdminUser, requireAuthenticatedUser } from "@/lib/auth";
import { createCollectionTarget, listCollectionTargets } from "@/lib/repository";

export async function GET(request: NextRequest) {
  const auth = await requireAuthenticatedUser(request.headers.get("authorization"));
  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  const targets = await listCollectionTargets();
  return NextResponse.json({ items: targets });
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminUser(request.headers.get("authorization"));
  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  const input = parseCollectionTargetInput(await request.json().catch(() => null));
  if (!input.ok) {
    return NextResponse.json({ message: input.message }, { status: input.status });
  }

  const target = await createCollectionTarget(input.value);
  return NextResponse.json({ item: target }, { status: 201 });
}
