import type { NormalizedStatus } from "./types";

const STATUS_MAP: Record<string, NormalizedStatus> = {
  "접수중": "OPEN",
  "접수 중": "OPEN",
  "신청가능": "OPEN",
  "접수예정": "UPCOMING",
  "접수 예정": "UPCOMING",
  "예정": "UPCOMING",
  "마감": "CLOSED",
  "접수마감": "CLOSED",
  "접수 마감": "CLOSED"
};

export function normalizeStatus(rawStatus: string): NormalizedStatus | null {
  const compact = rawStatus.replace(/\s+/g, " ").trim();
  if (STATUS_MAP[compact]) {
    return STATUS_MAP[compact];
  }

  const noSpace = compact.replace(/\s/g, "");
  if (noSpace.includes("접수중") || noSpace.includes("신청가능")) {
    return "OPEN";
  }
  if (noSpace.includes("접수예정")) {
    return "UPCOMING";
  }
  if (noSpace.includes("마감")) {
    return "CLOSED";
  }

  return null;
}

export function isNormalizedStatus(value: string): value is NormalizedStatus {
  return value === "OPEN" || value === "UPCOMING" || value === "CLOSED";
}
