import {
  Box,
  Chip,
  CircularProgress,
  Divider,
  InputAdornment,
  IconButton,
  Link,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Typography
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import type { AnnouncementRecord } from "@/lib/types";
import { extractRegion } from "@/lib/announcementDisplay";
import { dDayLabel } from "@/lib/dateDisplay";
import { FavoriteMemoCell } from "./FavoriteMemoCell";
import { compactNumber, formatDate, formatSourceName, isUrgentClosing, statusColor, statusLabel } from "./shared";

type AnnouncementTableProps = {
  readonly favoriteBusyId: string | null;
  readonly favoriteIds: ReadonlySet<string>;
  readonly favoriteMemos?: ReadonlyMap<string, string>;
  readonly filteredItems: readonly AnnouncementRecord[];
  readonly loading: boolean;
  readonly page: number;
  readonly rowsPerPage: number;
  readonly title?: string;
  readonly titleSearch?: string;
  readonly visibleItems: readonly AnnouncementRecord[];
  readonly onPageChange: (page: number) => void;
  readonly onFavoriteMemoSave?: (item: AnnouncementRecord, memo: string) => void;
  readonly onRowsPerPageChange: (rowsPerPage: number) => void;
  readonly onTitleSearchChange?: (titleSearch: string) => void;
  readonly onToggleFavorite: (item: AnnouncementRecord) => void;
};

export function AnnouncementTable({
  favoriteBusyId,
  favoriteIds,
  favoriteMemos,
  filteredItems,
  loading,
  page,
  rowsPerPage,
  title = "사업공고 목록",
  titleSearch,
  visibleItems,
  onFavoriteMemoSave,
  onPageChange,
  onRowsPerPageChange,
  onTitleSearchChange,
  onToggleFavorite
}: AnnouncementTableProps) {
  const showsMemo = Boolean(onFavoriteMemoSave);
  const sourceColumnWidth = showsMemo ? 104 : 120, organizationColumnWidth = showsMemo ? 138 : 170;

  return (
    <Paper
      sx={{
        border: "1px solid #e7ebf3",
        boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        minHeight: 0
      }}
    >
      <Box sx={{ px: 2, py: 1.1, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, flexShrink: 0, flexWrap: "wrap" }}>
        <Typography sx={{ fontWeight: 900 }}>
          {title}{" "}
          <Box component="span" sx={{ color: "#64748b", fontSize: 13 }}>
            총 {compactNumber(filteredItems.length)}건
          </Box>
        </Typography>
        {onTitleSearchChange ? (
          <TextField
            aria-label="공고명 검색"
            size="small"
            value={titleSearch ?? ""}
            onChange={(event) => onTitleSearchChange(event.target.value)}
            placeholder="공고명 검색"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: "#64748b", fontSize: 20 }} />
                  </InputAdornment>
                )
              }
            }}
            sx={{ width: { xs: "100%", sm: 280 } }}
          />
        ) : null}
      </Box>
      <Divider />
      <TableContainer sx={{ flex: 1, minHeight: 0, overflow: "auto" }}>
        <Table
          size="small"
          stickyHeader
          sx={{
            minWidth: showsMemo ? 1240 : 970,
            tableLayout: "fixed",
            "& .MuiTableCell-root": { px: 1.5, py: 0.85 },
            "& .MuiTableCell-head": { py: 1.1 }
          }}
        >
          <TableHead>
            <TableRow sx={{ bgcolor: "#f8fafc" }}>
              <TableCell sx={{ width: 106 }}>상태</TableCell>
              <TableCell sx={{ width: sourceColumnWidth }}>수집처</TableCell>
              <TableCell>공고명</TableCell>
              <TableCell sx={{ width: 74, whiteSpace: "nowrap" }}>지역</TableCell>
              <TableCell sx={{ width: organizationColumnWidth }}>분야</TableCell>
              <TableCell sx={{ width: 128 }}>접수 기간</TableCell>
              <TableCell sx={{ width: 80, whiteSpace: "nowrap" }}>D-Day</TableCell>
              {showsMemo ? <TableCell sx={{ width: 320 }}>메모</TableCell> : null}
              <TableCell sx={{ width: 66, whiteSpace: "nowrap" }}>관심</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={showsMemo ? 9 : 8} align="center" sx={{ py: 6 }}>
                  <CircularProgress size={28} />
                </TableCell>
              </TableRow>
            ) : filteredItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={showsMemo ? 9 : 8} align="center" sx={{ py: 6, color: "text.secondary" }}>
                  표시할 공고가 없습니다.
                </TableCell>
              </TableRow>
            ) : (
              visibleItems.map((item) => (
                <AnnouncementRow
                  key={item.id}
                  favoriteBusyId={favoriteBusyId}
                  favoriteIds={favoriteIds}
                  memo={favoriteMemos?.get(item.id) ?? ""}
                  item={item}
                  onFavoriteMemoSave={onFavoriteMemoSave}
                  onToggleFavorite={onToggleFavorite}
                />
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={filteredItems.length}
        page={Math.min(page, Math.max(0, Math.ceil(filteredItems.length / rowsPerPage) - 1))}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[10, 20, 50]}
        labelRowsPerPage="표시 개수"
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} / ${count}`}
        onPageChange={(_, nextPage) => onPageChange(nextPage)}
        onRowsPerPageChange={(event) => onRowsPerPageChange(Number(event.target.value))}
        sx={{ flexShrink: 0 }}
      />
    </Paper>
  );
}

function AnnouncementRow({
  favoriteBusyId,
  favoriteIds,
  item,
  memo,
  onFavoriteMemoSave,
  onToggleFavorite
}: {
  readonly favoriteBusyId: string | null;
  readonly favoriteIds: ReadonlySet<string>;
  readonly item: AnnouncementRecord;
  readonly memo: string;
  readonly onFavoriteMemoSave?: (item: AnnouncementRecord, memo: string) => void;
  readonly onToggleFavorite: (item: AnnouncementRecord) => void;
}) {
  const favorite = favoriteIds.has(item.id);

  return (
    <TableRow hover>
      <TableCell>
        <Chip
          size="small"
          color={statusColor[item.normalized_status]}
          label={statusLabel[item.normalized_status]}
          sx={{ minWidth: 78, fontWeight: 800, "& .MuiChip-label": { overflow: "visible", textOverflow: "clip" } }}
        />
      </TableCell>
      <TableCell sx={{ color: "#334155", fontSize: 13, fontWeight: 700 }}>{formatSourceName(item.source)}</TableCell>
      <TableCell>
        <Link
          href={item.detail_url}
          target="_blank"
          rel="noreferrer"
          underline="hover"
          sx={{ color: "#0f172a", display: "inline-flex", alignItems: "center", fontSize: 13.5, fontWeight: 800, lineHeight: 1.25 }}
        >
          {item.title}
        </Link>
      </TableCell>
      <TableCell sx={{ whiteSpace: "nowrap", fontWeight: 700 }}>{extractRegion(item.title, item.organization)}</TableCell>
      <TableCell sx={{ color: "#334155", fontSize: 13 }}>{item.organization ?? item.source}</TableCell>
      <TableCell sx={{ whiteSpace: "nowrap" }}>
        <Typography sx={{ fontSize: 12, lineHeight: 1.35 }}>{formatDate(item.application_start_date)} ~</Typography>
        <Typography sx={{ color: isUrgentClosing(item) ? "error.main" : "#0f172a", fontSize: 12, lineHeight: 1.35, fontWeight: isUrgentClosing(item) ? 900 : 500 }}>
          {formatDate(item.application_end_date)}
        </Typography>
      </TableCell>
      <TableCell>
        <Chip
          size="small"
          color={isUrgentClosing(item) ? "error" : "default"}
          variant={isUrgentClosing(item) ? "filled" : "outlined"}
          label={dDayLabel(item.application_end_date)}
          sx={{ minWidth: 58, fontWeight: 900 }}
        />
      </TableCell>
      {onFavoriteMemoSave ? (
        <TableCell>
          <FavoriteMemoCell
            key={`${item.id}:${memo}`}
            favoriteBusyId={favoriteBusyId}
            item={item}
            memo={memo}
            onFavoriteMemoSave={onFavoriteMemoSave}
          />
        </TableCell>
      ) : null}
      <TableCell align="center">
        <IconButton
          aria-label={favorite ? "관심 공고 해제" : "관심 공고 저장"}
          disabled={favoriteBusyId === item.id}
          onClick={() => onToggleFavorite(item)}
          size="small"
          sx={{ color: favorite ? "#2563eb" : "#94a3b8" }}
        >
          {favorite ? <StarIcon fontSize="small" /> : <StarBorderIcon fontSize="small" />}
        </IconButton>
      </TableCell>
    </TableRow>
  );
}
