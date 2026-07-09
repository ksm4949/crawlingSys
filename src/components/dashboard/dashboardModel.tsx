import AccessTimeIcon from "@mui/icons-material/AccessTime";
import AssessmentIcon from "@mui/icons-material/Assessment";
import BusinessCenterIcon from "@mui/icons-material/BusinessCenter";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import FmdGoodIcon from "@mui/icons-material/FmdGood";
import { extractKeywords, extractRegion } from "../../lib/announcementDisplay";
import type { AnnouncementRecord } from "../../lib/types";
import {
  compactNumber,
  type DashboardSummary,
  fixedRegionLabels,
  isUrgentClosing,
  type KeywordCount,
  type RegionCount,
  type SummaryCardItem
} from "./shared";

export function filterByKeywords(items: readonly AnnouncementRecord[], selectedKeywords: readonly string[]): readonly AnnouncementRecord[] {
  if (selectedKeywords.length === 0) {
    return items;
  }

  return items.filter((item) => {
    const itemKeywords = extractKeywords(item.title, item.organization);
    return selectedKeywords.every((selectedKeyword) => itemKeywords.includes(selectedKeyword));
  });
}

export function filterByRegions(items: readonly AnnouncementRecord[], selectedRegions: readonly string[]): readonly AnnouncementRecord[] {
  if (selectedRegions.length === 0) {
    return items;
  }

  return items.filter((item) => selectedRegions.includes(extractRegion(item.title, item.organization)));
}

export function filterByTitle(items: readonly AnnouncementRecord[], titleSearch: string): readonly AnnouncementRecord[] {
  const search = titleSearch.trim().toLowerCase();
  if (!search) {
    return items;
  }

  return items.filter((item) => item.title.toLowerCase().includes(search));
}

export function filterFavoriteItems(
  items: readonly AnnouncementRecord[],
  favoriteIds: ReadonlySet<string>,
  favoriteSearch: string
): readonly AnnouncementRecord[] {
  const search = favoriteSearch.trim().toLowerCase();
  return items.filter((item) => {
    if (!favoriteIds.has(item.id)) {
      return false;
    }
    if (!search) {
      return true;
    }
    return `${item.title} ${item.organization ?? ""}`.toLowerCase().includes(search);
  });
}

export function buildRegionCounts(items: readonly AnnouncementRecord[]): readonly RegionCount[] {
  const counts = new Map<string, number>();
  items
    .filter((item) => item.normalized_status === "OPEN" || item.normalized_status === "UPCOMING")
    .forEach((item) => {
      const region = extractRegion(item.title, item.organization);
      counts.set(region, (counts.get(region) ?? 0) + 1);
    });
  return fixedRegionLabels.map((region) => ({ region, count: counts.get(region) ?? 0 }));
}

export function buildKeywordCounts(items: readonly AnnouncementRecord[]): readonly KeywordCount[] {
  const counts = new Map<string, number>();
  items
    .filter((item) => item.normalized_status === "OPEN" || item.normalized_status === "UPCOMING")
    .forEach((item) => {
      extractKeywords(item.title, item.organization).forEach((itemKeyword) => {
        counts.set(itemKeyword, (counts.get(itemKeyword) ?? 0) + 1);
      });
    });
  return Array.from(counts.entries())
    .map(([itemKeyword, count]) => ({ itemKeyword, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
}

export function buildSummaryCards(summary: DashboardSummary | null, items: readonly AnnouncementRecord[], today = new Date()): readonly SummaryCardItem[] {
  const urgentCount = items.filter(isUrgentClosing).length;
  const weeklyStartCount = countApplicationStartsThisWeek(items, today);
  return [
    {
      label: "접수중 과제",
      value: compactNumber(summary?.status_summary.open_count ?? 0),
      icon: <BusinessCenterIcon />,
      accent: "#10b981",
      sub: "현재 신청 가능"
    },
    {
      label: "접수예정 과제",
      value: compactNumber(summary?.status_summary.upcoming_count ?? 0),
      icon: <EventAvailableIcon />,
      accent: "#f59e0b",
      sub: "오픈 대기"
    },
    {
      label: "마감임박 과제",
      value: compactNumber(urgentCount),
      icon: <AccessTimeIcon />,
      accent: "#ef4444",
      sub: "D-3 이하"
    },
    {
      label: "이번주 신규 공고",
      value: compactNumber(weeklyStartCount),
      icon: <AssessmentIcon />,
      accent: "#2563eb",
      sub: "접수시작일 기준"
    },
    {
      label: "전체 공고",
      value: compactNumber(items.length),
      icon: <FmdGoodIcon />,
      accent: "#14b8a6",
      sub: "현재 검색 결과"
    }
  ];
}

function countApplicationStartsThisWeek(items: readonly AnnouncementRecord[], today: Date): number {
  const weekStart = startOfWeek(today);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 7);

  return items.filter((item) => {
    if (!item.application_start_date) {
      return false;
    }
    const startDate = new Date(`${item.application_start_date.slice(0, 10)}T00:00:00`);
    return startDate >= weekStart && startDate < weekEnd;
  }).length;
}

function startOfWeek(date: Date): Date {
  const weekStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = weekStart.getDay();
  weekStart.setDate(weekStart.getDate() - ((day + 6) % 7));
  return weekStart;
}
