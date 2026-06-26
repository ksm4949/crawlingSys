import { NextRequest, NextResponse } from "next/server";
import { authorizeCollectionRequest } from "@/lib/api";
import { DEFAULT_SOURCE } from "@/lib/types";
import { runSmartFactoryCollection } from "@/lib/smartFactoryCollector";

export async function POST(request: NextRequest) {
  const auth = authorizeCollectionRequest(request.headers.get("authorization"), process.env.COLLECTION_SECRET);
  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  try {
    const body = await request.json().catch(() => ({}));
    const collectionRun = await runSmartFactoryCollection(body.source || DEFAULT_SOURCE);
    return NextResponse.json({ collection_run: collectionRun });
  } catch {
    return NextResponse.json({ message: "Collection failed" }, { status: 500 });
  }
}
