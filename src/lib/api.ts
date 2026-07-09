import { DEFAULT_SOURCE, type AnnouncementQuery, type FavoriteAnnouncement, type NewCollectionTarget } from "./types";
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
      source: url.searchParams.get("source")?.trim() || null
    }
  };
}

export function parseSourceQuery(url: URL): string {
  return url.searchParams.get("source")?.trim() || DEFAULT_SOURCE;
}

export function parseCollectionTargetInput(value: unknown): ApiSuccess<NewCollectionTarget> | ApiError {
  if (!value || typeof value !== "object") {
    return { ok: false, status: 400, message: "Invalid target" };
  }

  const name = readString(value, "name");
  const listUrl = readString(value, "list_url");
  const maxPages = readNumber(value, "max_pages");
  const enabled = readBoolean(value, "enabled");
  const memo = readString(value, "memo");

  if (!name || !listUrl || !Number.isInteger(maxPages) || maxPages < 1) {
    return { ok: false, status: 400, message: "Invalid target" };
  }

  try {
    new URL(listUrl);
  } catch {
    return { ok: false, status: 400, message: "Invalid URL" };
  }

  return {
    ok: true,
    value: {
      name,
      list_url: listUrl,
      max_pages: maxPages,
      enabled,
      memo
    }
  };
}

export function parseFavoriteInput(value: unknown): ApiSuccess<FavoriteAnnouncement> | ApiError {
  if (!value || typeof value !== "object") {
    return { ok: false, status: 400, message: "Invalid favorite" };
  }

  const announcementId = readString(value, "announcement_id");
  if (!announcementId) {
    return { ok: false, status: 400, message: "Invalid announcement_id" };
  }

  const memo = readOptionalString(value, "memo");
  if (memo === null) {
    return { ok: false, status: 400, message: "Invalid memo" };
  }

  return { ok: true, value: { announcement_id: announcementId, memo } };
}

export function authorizeCollectionRequest(
  authorizationHeader: string | null,
  configuredSecret: string | undefined,
  options: { allowLocalDevelopment?: boolean; requestHost?: string | null } = {}
): ApiSuccess<null> | ApiError {
  if (!configuredSecret) {
    return { ok: true, value: null };
  }

  if (options.allowLocalDevelopment && isLocalHost(options.requestHost)) {
    return { ok: true, value: null };
  }

  const expected = `Bearer ${configuredSecret}`;
  if (authorizationHeader !== expected) {
    return { ok: false, status: 401, message: "Unauthorized" };
  }

  return { ok: true, value: null };
}

function isLocalHost(host: string | null | undefined) {
  const hostname = host?.split(":")[0];
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
}

function readString(value: object, key: string): string {
  const field = Reflect.get(value, key);
  return typeof field === "string" ? field.trim() : "";
}

function readOptionalString(value: object, key: string): string | null {
  const field = Reflect.get(value, key);
  if (field === undefined) {
    return "";
  }
  return typeof field === "string" ? field : null;
}

function readNumber(value: object, key: string): number {
  const field = Reflect.get(value, key);
  return typeof field === "number" ? field : Number.NaN;
}

function readBoolean(value: object, key: string): boolean {
  const field = Reflect.get(value, key);
  return typeof field === "boolean" ? field : true;
}
