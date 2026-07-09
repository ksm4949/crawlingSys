import type { ReactNode } from "react";
import { isClosingWithinDays } from "../../lib/dateDisplay";
import type { AnnouncementRecord, CollectionRun, NormalizedStatus } from "../../lib/types";

export type DashboardView = "dashboard" | "favorites" | "admin";
export type StatusFilter = "ALL" | NormalizedStatus;

export type DashboardSummary = {
  readonly status_summary: {
    readonly open_count: number;
    readonly upcoming_count: number;
    readonly closed_count: number;
    readonly new_count: number;
    readonly status_changed_count: number;
  };
  readonly latest_collection_run: CollectionRun | null;
  readonly closing_soon: readonly {
    readonly id: string;
    readonly title: string;
    readonly normalized_status: NormalizedStatus;
    readonly application_end_date: string | null;
    readonly detail_url: string;
  }[];
};

export type SummaryCardItem = {
  readonly label: string;
  readonly value: string;
  readonly icon: ReactNode;
  readonly accent: string;
  readonly sub: string;
};

export type RegionCount = {
  readonly region: string;
  readonly count: number;
};

export type KeywordCount = {
  readonly itemKeyword: string;
  readonly count: number;
};

export const drawerWidth = 236;

export function isDashboardView(value: string): value is DashboardView {
  return value === "dashboard" || value === "favorites" || value === "admin";
}

export const fixedRegionLabels = [
  "전국",
  "서울",
  "부산",
  "대구",
  "인천",
  "광주",
  "대전",
  "울산",
  "경기",
  "강원",
  "충북",
  "충남",
  "전북",
  "전남",
  "경북",
  "경남",
  "제주"
] as const;

export const keywordChipColors = [
  { bg: "#eff6ff", color: "#2563eb" },
  { bg: "#ecfdf5", color: "#059669" },
  { bg: "#fff7ed", color: "#ea580c" },
  { bg: "#f5f3ff", color: "#7c3aed" },
  { bg: "#f0fdfa", color: "#0f766e" }
] as const;

export const statusLabel: Record<NormalizedStatus, string> = {
  OPEN: "접수중",
  UPCOMING: "접수예정",
  CLOSED: "마감"
};

export const statusColor: Record<NormalizedStatus, "success" | "warning" | "default"> = {
  OPEN: "success",
  UPCOMING: "warning",
  CLOSED: "default"
};

const sourceLabels: Record<string, string> = {
  SMART_FACTORY: "스마트공장"
};

export function formatSourceName(source: string): string {
  return sourceLabels[source] ?? source;
}

export function formatDate(value: string | null): string {
  if (!value) {
    return "-";
  }
  return value.slice(0, 10);
}

export function formatDateTime(value: string | null): string {
  if (!value) {
    return "-";
  }
  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export function compactNumber(value: number): string {
  return new Intl.NumberFormat("ko-KR").format(value);
}

export function isUrgentClosing(item: AnnouncementRecord): boolean {
  return item.normalized_status === "OPEN" && isClosingWithinDays(item.application_end_date);
}
