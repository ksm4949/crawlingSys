"use client";

import { Alert, Box, Dialog, DialogContent, DialogTitle, LinearProgress, Stack, Typography } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import type { AnnouncementRecord, CollectionTarget, FavoriteAnnouncement } from "@/lib/types";
import { useAuthAccount } from "@/components/AuthGate";
import { AdminPage } from "@/components/dashboard/AdminPage";
import { DashboardGrid } from "@/components/dashboard/DashboardGrid";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardTopBar } from "@/components/dashboard/DashboardTopBar";
import { FavoriteAnnouncementsView } from "@/components/dashboard/FavoriteAnnouncementsView";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { buildKeywordCounts, buildRegionCounts, buildSummaryCards, filterByKeywords, filterByRegions, filterFavoriteItems } from "@/components/dashboard/dashboardModel";
import {
  type DashboardSummary,
  type DashboardView,
  isDashboardView,
  type StatusFilter
} from "@/components/dashboard/shared";

const dashboardViewStorageKey = "govbiz-dashboard-view";
const collectionLeaveWarningMessage = "크롤링이 진행 중입니다. 페이지를 이동하면 작업이 중단될 수 있습니다.";

// allow: SIZE_OK - existing dashboard orchestrator; keep this UI fix surgical.
function readStoredDashboardView(): DashboardView {
  if (typeof window === "undefined") {
    return "dashboard";
  }

  const storedView = window.localStorage.getItem(dashboardViewStorageKey);
  return storedView && isDashboardView(storedView) ? storedView : "dashboard";
}

export function Dashboard() {
  const { session, account, signOut } = useAuthAccount();
  const [view, setView] = useState<DashboardView>(readStoredDashboardView);
  const [selectedKeywords, setSelectedKeywords] = useState<readonly string[]>([]);
  const [selectedRegions, setSelectedRegions] = useState<readonly string[]>([]);
  const [favoriteSearch, setFavoriteSearch] = useState("");
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [favoriteMemos, setFavoriteMemos] = useState<ReadonlyMap<string, string>>(new Map());
  const [favoriteBusyId, setFavoriteBusyId] = useState<string | null>(null);
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [source, setSource] = useState<string | null>(null);
  const [items, setItems] = useState<AnnouncementRecord[]>([]);
  const [allItems, setAllItems] = useState<AnnouncementRecord[]>([]);
  const [collectionTargets, setCollectionTargets] = useState<readonly CollectionTarget[]>([]);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [collecting, setCollecting] = useState(false);
  const [collectionCompleteMessage, setCollectionCompleteMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (status !== "ALL") {
      params.set("status", status);
    }
    if (source) {
      params.set("source", source);
    }
    return params.toString();
  }, [source, status]);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [announcementsResponse, allAnnouncementsResponse, summaryResponse, favoritesResponse, targetsResponse] = await Promise.all([
          fetch(`/api/announcements${queryString ? `?${queryString}` : ""}`, {
            headers: { authorization: `Bearer ${session.access_token}` }
          }),
          fetch("/api/announcements", {
            headers: { authorization: `Bearer ${session.access_token}` }
          }),
          fetch(`/api/dashboard/summary${queryString ? `?${queryString}` : ""}`, {
            headers: { authorization: `Bearer ${session.access_token}` }
          }),
          fetch("/api/favorites", {
            headers: { authorization: `Bearer ${session.access_token}` }
          }),
          fetch("/api/collections/targets", {
            headers: { authorization: `Bearer ${session.access_token}` }
          })
        ]);

        if (!announcementsResponse.ok || !allAnnouncementsResponse.ok || !summaryResponse.ok || !favoritesResponse.ok || !targetsResponse.ok) {
          throw new Error("대시보드 데이터를 불러오지 못했습니다.");
        }

        const announcementsJson = (await announcementsResponse.json()) as { items: AnnouncementRecord[] };
        const allAnnouncementsJson = (await allAnnouncementsResponse.json()) as { items: AnnouncementRecord[] };
        const summaryJson = (await summaryResponse.json()) as DashboardSummary;
        const favoritesJson = (await favoritesResponse.json()) as { announcement_ids: string[]; favorites?: FavoriteAnnouncement[] };
        const targetsJson = (await targetsResponse.json()) as { items: CollectionTarget[] };
        if (active) {
          setItems(announcementsJson.items);
          setAllItems(allAnnouncementsJson.items);
          setSummary(summaryJson);
          setFavoriteIds(new Set(favoritesJson.announcement_ids));
          setFavoriteMemos(new Map((favoritesJson.favorites ?? []).map((favorite) => [favorite.announcement_id, favorite.memo])));
          setCollectionTargets(targetsJson.items);
        }
      } catch (loadError) {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "알 수 없는 오류가 발생했습니다.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [queryString, session.access_token]);

  const activeView = account.role === "admin" || view !== "admin" ? view : "dashboard";

  useEffect(() => {
    window.localStorage.setItem(dashboardViewStorageKey, activeView);
  }, [activeView]);

  useEffect(() => {
    if (!collecting) {
      return;
    }

    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = collectionLeaveWarningMessage;
    };

    window.addEventListener("beforeunload", warnBeforeUnload);
    return () => window.removeEventListener("beforeunload", warnBeforeUnload);
  }, [collecting]);

  const filteredItems = useMemo(
    () => filterByRegions(filterByKeywords(items, selectedKeywords), selectedRegions),
    [items, selectedKeywords, selectedRegions]
  );
  const favoriteItems = useMemo(() => filterFavoriteItems(allItems, favoriteIds, favoriteSearch), [allItems, favoriteIds, favoriteSearch]);
  const regionCounts = useMemo(() => buildRegionCounts(allItems), [allItems]);
  const keywordCounts = useMemo(() => buildKeywordCounts(allItems), [allItems]);
  const summaryCards = useMemo(() => buildSummaryCards(summary, allItems), [allItems, summary]);

  async function runCollection() {
    if (!window.confirm(`등록된 수집링크 전체 크롤링을 시작합니다.\n\n${collectionLeaveWarningMessage}`)) {
      return;
    }

    setCollecting(true);
    setError(null);
    try {
      const response = await fetch("/api/collections/run", {
        method: "POST",
        headers: { authorization: `Bearer ${session.access_token}`, "content-type": "application/json" },
        body: "{}"
      });
      if (!response.ok) {
        throw new Error("수동 크롤링을 실행하지 못했습니다.");
      }
      setCollectionCompleteMessage("일괄 수동 크롤링이 완료되었습니다.");
    } catch (collectionError) {
      setError(collectionError instanceof Error ? collectionError.message : "수동 크롤링 중 오류가 발생했습니다.");
    } finally {
      setCollecting(false);
    }
  }

  async function toggleFavorite(item: AnnouncementRecord) {
    const willFavorite = !favoriteIds.has(item.id);
    setFavoriteBusyId(item.id);
    setError(null);
    try {
      const response = await fetch("/api/favorites", {
        method: willFavorite ? "POST" : "DELETE",
        headers: { authorization: `Bearer ${session.access_token}`, "content-type": "application/json" },
        body: JSON.stringify({ announcement_id: item.id })
      });
      if (!response.ok) {
        throw new Error("관심 공고를 저장하지 못했습니다.");
      }
      setFavoriteIds((current) => {
        const next = new Set(current);
        if (willFavorite) {
          next.add(item.id);
        } else {
          next.delete(item.id);
        }
        return next;
      });
      if (!willFavorite) {
        setFavoriteMemos((current) => {
          const next = new Map(current);
          next.delete(item.id);
          return next;
        });
      }
    } catch (favoriteError) {
      setError(favoriteError instanceof Error ? favoriteError.message : "관심 공고 저장 중 오류가 발생했습니다.");
    } finally {
      setFavoriteBusyId(null);
    }
  }

  async function saveFavoriteMemo(item: AnnouncementRecord, memo: string) {
    setFavoriteBusyId(item.id);
    setError(null);
    try {
      const response = await fetch("/api/favorites", {
        method: "POST",
        headers: { authorization: `Bearer ${session.access_token}`, "content-type": "application/json" },
        body: JSON.stringify({ announcement_id: item.id, memo })
      });
      if (!response.ok) {
        throw new Error("관심 공고 메모를 저장하지 못했습니다.");
      }
      setFavoriteMemos((current) => {
        const next = new Map(current);
        next.set(item.id, memo);
        return next;
      });
    } catch (memoError) {
      setError(memoError instanceof Error ? memoError.message : "관심 공고 메모 저장 중 오류가 발생했습니다.");
    } finally {
      setFavoriteBusyId(null);
    }
  }

  function changeStatus(nextStatus: StatusFilter) {
    setStatus(nextStatus);
    setPage(0);
  }

  function changeSource(nextSource: string | null) {
    setSource(nextSource);
    setPage(0);
  }

  function changeRowsPerPage(nextRowsPerPage: number) {
    setRowsPerPage(nextRowsPerPage);
    setPage(0);
  }

  function toggleKeywordFilter(nextKeyword: string) {
    setSelectedKeywords((currentKeywords) =>
      currentKeywords.includes(nextKeyword)
        ? currentKeywords.filter((currentKeyword) => currentKeyword !== nextKeyword)
        : [...currentKeywords, nextKeyword]
    );
    setPage(0);
  }

  function clearKeywordFilters() {
    setSelectedKeywords([]);
    setPage(0);
  }

  function toggleRegionFilter(nextRegion: string) {
    setSelectedRegions((currentRegions) =>
      currentRegions.includes(nextRegion)
        ? currentRegions.filter((currentRegion) => currentRegion !== nextRegion)
        : [...currentRegions, nextRegion]
    );
    setPage(0);
  }

  function clearRegionFilters() {
    setSelectedRegions([]);
    setPage(0);
  }

  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: "hidden", bgcolor: "#f4f7fb" }}>
      <DashboardSidebar role={account.role} view={activeView} onViewChange={setView} />
      <Box component="main" sx={{ flex: 1, minWidth: 0, height: "100vh", overflow: "hidden" }}>
        <DashboardTopBar collecting={collecting} name={account.name} role={account.role} onRunCollection={runCollection} onSignOut={signOut} />
        <Box sx={{ height: "calc(100vh - 64px)", overflow: "hidden", p: { xs: 1.5, lg: 2 }, display: "flex", flexDirection: "column" }}>
          {activeView === "admin" && account.role === "admin" ? (
            <AdminPage accessToken={session.access_token} />
          ) : activeView === "favorites" ? (
            <FavoriteAnnouncementsView
              favoriteBusyId={favoriteBusyId}
              favoriteIds={favoriteIds}
              favoriteItems={favoriteItems}
              favoriteMemos={favoriteMemos}
              favoriteSearch={favoriteSearch}
              loading={loading}
              onFavoriteSearchChange={setFavoriteSearch}
              onFavoriteMemoSave={saveFavoriteMemo}
              onToggleFavorite={toggleFavorite}
            />
          ) : (
            <>
              <SummaryCards cards={summaryCards} />
              {error ? (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  {error}
                </Alert>
              ) : null}
              <DashboardGrid
                favoriteBusyId={favoriteBusyId}
                favoriteIds={favoriteIds}
                filteredItems={filteredItems}
                keywordCounts={keywordCounts}
                loading={loading}
                page={page}
                regionCounts={regionCounts}
                rowsPerPage={rowsPerPage}
                selectedKeywords={selectedKeywords}
                selectedRegions={selectedRegions}
                source={source}
                sourceOptions={collectionTargets.map((target) => target.name)}
                status={status}
                summary={summary}
                onKeywordClear={clearKeywordFilters}
                onKeywordToggle={toggleKeywordFilter}
                onPageChange={setPage}
                onRegionClear={clearRegionFilters}
                onRegionToggle={toggleRegionFilter}
                onRowsPerPageChange={changeRowsPerPage}
                onSourceChange={changeSource}
                onStatusChange={changeStatus}
                onToggleFavorite={toggleFavorite}
              />
            </>
          )}
        </Box>
      </Box>
      <Dialog open={collecting}>
        <DialogTitle sx={{ color: "#0f172a", fontWeight: 900 }}>수동 크롤링 진행 중</DialogTitle>
        <DialogContent>
          <Stack spacing={1.5} sx={{ minWidth: { xs: 280, sm: 420 } }}>
            <Alert severity="warning">{collectionLeaveWarningMessage}</Alert>
            <Typography sx={{ color: "#334155", fontSize: 13, fontWeight: 800 }}>등록된 수집링크를 일괄 크롤링하고 있습니다.</Typography>
            <LinearProgress />
          </Stack>
        </DialogContent>
      </Dialog>
      <Dialog open={Boolean(collectionCompleteMessage)} onClose={() => window.location.reload()}>
        <DialogTitle sx={{ color: "#0f172a", fontWeight: 900 }}>크롤링 완료</DialogTitle>
        <DialogContent sx={{ color: "#334155", fontSize: 15, fontWeight: 700 }}>{collectionCompleteMessage}</DialogContent>
      </Dialog>
    </Box>
  );
}
