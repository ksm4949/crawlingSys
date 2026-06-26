import { DEFAULT_SOURCE, type AnnouncementQuery } from "./types";
import { isNormalizedStatus } from "./status";

type ApiError = {
  ok: false;
  status: number;
  message: string;
};

type ApiSuccess<T> = {
  ok: true;
  value: T;
};

export function parseAnnouncementQuery(url: URL): ApiSuccess<AnnouncementQuery> | ApiError {
  const status = url.searchParams.get("status");
  if (status && !isNormalizedStatus(status)) {
    return { ok: false, status: 400, message: "Invalid status" };
  }
  const normalizedStatus = status && isNormalizedStatus(status) ? status : null;

  return {
    ok: true,
    value: {
      keyword: url.searchParams.get("keyword")?.trim() ?? "",
      status: normalizedStatus,
      source: url.searchParams.get("source")?.trim() || DEFAULT_SOURCE
    }
  };
}

export function authorizeCollectionRequest(
  authorizationHeader: string | null,
  configuredSecret: string | undefined
): ApiSuccess<null> | ApiError {
  if (!configuredSecret) {
    return { ok: true, value: null };
  }

  const expected = `Bearer ${configuredSecret}`;
  if (authorizationHeader !== expected) {
    return { ok: false, status: 401, message: "Unauthorized" };
  }

  return { ok: true, value: null };
}
