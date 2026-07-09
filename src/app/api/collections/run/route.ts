import { NextRequest, NextResponse } from "next/server";
import { authorizeCollectionRequest } from "@/lib/api";
import { requireAdminUser } from "@/lib/auth";
import { listEnabledCollectionTargets } from "@/lib/repository";
import { runCollectionTarget, runSmartFactoryCollection } from "@/lib/smartFactoryCollector";
import type { CollectionRun } from "@/lib/types";

export async function POST(request: NextRequest) {
  const authorizationHeader = request.headers.get("authorization");
  const collectionSecret = process.env.COLLECTION_SECRET;
  if (collectionSecret) {
    const secretAuth = authorizeCollectionRequest(authorizationHeader, collectionSecret, {
      allowLocalDevelopment: false,
      requestHost: request.headers.get("host")
    });
    if (secretAuth.ok) {
      return runCollection(request);
    }
  }

  const auth = await requireAdminUser(authorizationHeader);
  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  return runCollection(request);
}

async function runCollection(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const source = readSource(body);
    if (source) {
      const collectionRun = await runSmartFactoryCollection(source);
      return NextResponse.json({ collection_run: collectionRun, collection_runs: [collectionRun] });
    }

    const targets = await listEnabledCollectionTargets();
    const results = await Promise.allSettled(targets.map((target) => runCollectionTarget(target)));
    const collectionRuns: CollectionRun[] = [];
    for (const result of results) {
      if (result.status === "fulfilled") {
        collectionRuns.push(result.value);
      }
    }

    return NextResponse.json({ collection_runs: collectionRuns });
  } catch {
    return NextResponse.json({ message: "Collection failed" }, { status: 500 });
  }
}

function readSource(value: unknown): string {
  if (!value || typeof value !== "object") {
    return "";
  }

  const source = Reflect.get(value, "source");
  return typeof source === "string" ? source.trim() : "";
}
