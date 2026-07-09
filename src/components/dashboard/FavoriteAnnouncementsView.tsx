import { Box, Paper, Stack, TextField, Typography } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { useMemo, useState } from "react";
import type { AnnouncementRecord } from "@/lib/types";
import { paginateItems } from "@/lib/pagination";
import { AnnouncementTable } from "./AnnouncementTable";

type FavoriteAnnouncementsViewProps = {
  readonly favoriteBusyId: string | null;
  readonly favoriteIds: ReadonlySet<string>;
  readonly favoriteItems: readonly AnnouncementRecord[];
  readonly favoriteMemos: ReadonlyMap<string, string>;
  readonly favoriteSearch: string;
  readonly loading: boolean;
  readonly onFavoriteSearchChange: (value: string) => void;
  readonly onFavoriteMemoSave: (item: AnnouncementRecord, memo: string) => void;
  readonly onToggleFavorite: (item: AnnouncementRecord) => void;
};

export function FavoriteAnnouncementsView({
  favoriteBusyId,
  favoriteIds,
  favoriteItems,
  favoriteMemos,
  favoriteSearch,
  loading,
  onFavoriteSearchChange,
  onFavoriteMemoSave,
  onToggleFavorite
}: FavoriteAnnouncementsViewProps) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const visibleItems = useMemo(() => paginateItems(favoriteItems, page, rowsPerPage), [favoriteItems, page, rowsPerPage]);

  function changeFavoriteSearch(nextSearch: string) {
    onFavoriteSearchChange(nextSearch);
    setPage(0);
  }

  function changeRowsPerPage(nextRowsPerPage: number) {
    setRowsPerPage(nextRowsPerPage);
    setPage(0);
  }

  return (
    <Box sx={{ flex: 1, minHeight: 0, overflow: "auto", pr: 0.5 }}>
      <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2} alignItems={{ xs: "stretch", md: "flex-start" }}>
        <Box>
          <Typography sx={{ color: "#2563eb", fontSize: 13, fontWeight: 900 }}>내 관심 공고 / 즐겨찾기</Typography>
          <Typography component="h1" sx={{ mt: 1, color: "#0f172a", fontSize: 34, lineHeight: 1.1, fontWeight: 900 }}>
            내 관심 공고
          </Typography>
          <Typography sx={{ mt: 1, color: "#64748b", fontSize: 14, fontWeight: 700 }}>
            대시보드에서 즐겨찾기한 공고만 같은 표 양식으로 보여집니다.
          </Typography>
        </Box>
        <Paper variant="outlined" sx={{ width: { xs: "100%", md: 360 }, display: "flex", alignItems: "center", px: 1.5, borderColor: "#d7deea" }}>
          <SearchIcon sx={{ color: "#64748b", mr: 1 }} />
          <TextField
            value={favoriteSearch}
            onChange={(event) => changeFavoriteSearch(event.target.value)}
            placeholder="즐겨찾기 공고 검색"
            variant="standard"
            fullWidth
            InputProps={{ disableUnderline: true }}
          />
        </Paper>
      </Stack>

      <Box sx={{ mt: 3 }}>
        <AnnouncementTable
          favoriteBusyId={favoriteBusyId}
          favoriteIds={favoriteIds}
          filteredItems={favoriteItems}
          favoriteMemos={favoriteMemos}
          loading={loading}
          page={page}
          rowsPerPage={rowsPerPage}
          title="즐겨찾기한 공고"
          visibleItems={visibleItems}
          onFavoriteMemoSave={onFavoriteMemoSave}
          onPageChange={setPage}
          onRowsPerPageChange={changeRowsPerPage}
          onToggleFavorite={onToggleFavorite}
        />
      </Box>
    </Box>
  );
}
