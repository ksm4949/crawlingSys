import { NextRequest, NextResponse } from "next/server";
import { DEFAULT_SOURCE } from "@/lib/types";
import { getDashboardSummary } from "@/lib/repository";

export async function GET(request: NextRequest) {
  const source = new URL(request.url).searchParams.get("source") || DEFAULT_SOURCE;
  const summary = await getDashboardSummary(source);
  return NextResponse.json(summary);
}
