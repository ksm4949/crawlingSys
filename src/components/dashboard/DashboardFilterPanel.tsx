import { Button, Divider, Paper, Stack, Typography } from "@mui/material";
import TuneIcon from "@mui/icons-material/Tune";
import { formatDateTime, type DashboardSummary, type StatusFilter } from "./shared";

const statusOptions: readonly { readonly value: StatusFilter; readonly label: string }[] = [
  { value: "ALL", label: "전체" },
  { value: "OPEN", label: "접수중" },
  { value: "UPCOMING", label: "접수예정" },
  { value: "CLOSED", label: "마감" }
];

type DashboardFilterPanelProps = {
  readonly status: StatusFilter;
  readonly source: string | null;
  readonly sourceOptions: readonly string[];
  readonly summary: DashboardSummary | null;
  readonly onSourceChange: (source: string | null) => void;
  readonly onStatusChange: (status: StatusFilter) => void;
};

export function DashboardFilterPanel({ status, source, sourceOptions, summary, onSourceChange, onStatusChange }: DashboardFilterPanelProps) {
  return (
    <Paper sx={{ p: 1.5, border: "1px solid #e7ebf3", boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)", overflow: "hidden" }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography sx={{ fontWeight: 900 }}>검색 필터</Typography>
        <TuneIcon sx={{ color: "#64748b", fontSize: 20 }} />
      </Stack>
      <Divider sx={{ my: 1.5 }} />
      <Typography sx={{ mb: 1, color: "#475569", fontSize: 13, fontWeight: 800 }}>접수상태</Typography>
      <Stack spacing={0.75}>
        {statusOptions.map((option) => (
          <FilterButton key={option.value} selected={status === option.value} onClick={() => onStatusChange(option.value)}>
            {option.label}
          </FilterButton>
        ))}
      </Stack>

      <Divider sx={{ my: 2 }} />
      <Typography sx={{ mb: 1, color: "#475569", fontSize: 13, fontWeight: 800 }}>수집처</Typography>
      <Stack spacing={0.75}>
        <FilterButton selected={source === null} onClick={() => onSourceChange(null)}>
          전체
        </FilterButton>
        {sourceOptions.map((option) => (
          <FilterButton key={option} selected={source === option} onClick={() => onSourceChange(option)}>
            {option}
          </FilterButton>
        ))}
      </Stack>

      <Divider sx={{ my: 2 }} />
      <Typography sx={{ mb: 1, color: "#475569", fontSize: 13, fontWeight: 800 }}>수집 정보</Typography>
      <Typography sx={{ color: "#64748b", fontSize: 12 }}>최근 수집</Typography>
      <Typography sx={{ mt: 0.25, fontSize: 13, fontWeight: 800 }}>
        {formatDateTime(summary?.latest_collection_run?.finished_at ?? null)}
      </Typography>
      <Typography sx={{ mt: 1.25, color: "#64748b", fontSize: 12 }}>수집 결과</Typography>
      <Typography sx={{ mt: 0.25, fontSize: 13 }}>
        발견 {summary?.latest_collection_run?.found_count ?? 0}건 · 신규 {summary?.latest_collection_run?.new_count ?? 0}건
      </Typography>
    </Paper>
  );
}

function FilterButton({ children, selected, onClick }: { readonly children: string; readonly selected: boolean; readonly onClick: () => void }) {
  return (
    <Button
      fullWidth
      onClick={onClick}
      sx={{
        justifyContent: "space-between",
        px: 1.25,
        color: selected ? "#2563eb" : "#334155",
        bgcolor: selected ? "#eff6ff" : "transparent",
        border: "1px solid",
        borderColor: selected ? "#bfdbfe" : "transparent",
        "&:hover": { bgcolor: "#f8fafc" }
      }}
    >
      {children}
    </Button>
  );
}
