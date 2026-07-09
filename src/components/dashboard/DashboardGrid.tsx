import { Box } from "@mui/material";
import { useMemo, useState } from "react";
import type { AnnouncementRecord } from "@/lib/types";
import { paginateItems } from "@/lib/pagination";
import { AnnouncementTable } from "./AnnouncementTable";
import { DashboardFilterPanel } from "./DashboardFilterPanel";
import { RightInsightsPanel } from "./RightInsightsPanel";
import { filterByTitle } from "./dashboardModel";
import type { DashboardSummary, KeywordCount, RegionCount, StatusFilter } from "./shared";

type DashboardGridProps = {
  readonly favoriteBusyId: string | null;
  readonly favoriteIds: ReadonlySet<string>;
  readonly filteredItems: readonly AnnouncementRecord[];
  readonly keywordCounts: readonly KeywordCount[];
  readonly loading: boolean;
  readonly page: number;
  readonly regionCounts: readonly RegionCount[];
  readonly rowsPerPage: number;
  readonly selectedKeywords: readonly string[];
  readonly selectedRegions: readonly string[];
  readonly source: string | null;
  readonly sourceOptions: readonly string[];
  readonly status: StatusFilter;
  readonly summary: DashboardSummary | null;
  readonly onKeywordClear: () => void;
  readonly onKeywordToggle: (keyword: string) => void;
  readonly onPageChange: (page: number) => void;
  readonly onRegionClear: () => void;
  readonly onRegionToggle: (region: string) => void;
  readonly onRowsPerPageChange: (rowsPerPage: number) => void;
  readonly onSourceChange: (source: string | null) => void;
  readonly onStatusChange: (status: StatusFilter) => void;
  readonly onToggleFavorite: (item: AnnouncementRecord) => void;
};

export function DashboardGrid({
  favoriteBusyId,
  favoriteIds,
  filteredItems,
  keywordCounts,
  loading,
  page,
  regionCounts,
  rowsPerPage,
  selectedKeywords,
  selectedRegions,
  source,
  sourceOptions,
  status,
  summary,
  onKeywordClear,
  onKeywordToggle,
  onPageChange,
  onRegionClear,
  onRegionToggle,
  onRowsPerPageChange,
  onSourceChange,
  onStatusChange,
  onToggleFavorite
}: DashboardGridProps) {
  const [titleSearch, setTitleSearch] = useState("");
  const titleFilteredItems = useMemo(() => filterByTitle(filteredItems, titleSearch), [filteredItems, titleSearch]);
  const visibleItems = useMemo(() => paginateItems(titleFilteredItems, page, rowsPerPage), [titleFilteredItems, page, rowsPerPage]);

  function changeTitleSearch(nextTitleSearch: string) {
    setTitleSearch(nextTitleSearch);
    onPageChange(0);
  }

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", lg: "220px minmax(0, 1fr) 300px" },
        gap: 1.5,
        mt: 1.5,
        alignItems: "stretch",
        flex: 1,
        minHeight: 0
      }}
    >
      <DashboardFilterPanel
        source={source}
        sourceOptions={sourceOptions}
        status={status}
        summary={summary}
        onSourceChange={onSourceChange}
        onStatusChange={onStatusChange}
      />
      <AnnouncementTable
        favoriteBusyId={favoriteBusyId}
        favoriteIds={favoriteIds}
        loading={loading}
        page={page}
        rowsPerPage={rowsPerPage}
        titleSearch={titleSearch}
        filteredItems={titleFilteredItems}
        visibleItems={visibleItems}
        onPageChange={onPageChange}
        onRowsPerPageChange={onRowsPerPageChange}
        onTitleSearchChange={changeTitleSearch}
        onToggleFavorite={onToggleFavorite}
      />
      <RightInsightsPanel
        keywordCounts={keywordCounts}
        regionCounts={regionCounts}
        selectedRegions={selectedRegions}
        selectedKeywords={selectedKeywords}
        onKeywordClear={onKeywordClear}
        onKeywordToggle={onKeywordToggle}
        onRegionClear={onRegionClear}
        onRegionToggle={onRegionToggle}
      />
    </Box>
  );
}
