import { Box, Chip, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from "@mui/material";
import type { CollectionRun } from "@/lib/types";
import { compactNumber, formatDateTime } from "./shared";

export function CollectionRunsPanel({ runs }: { readonly runs: readonly CollectionRun[] }) {
  if (runs.length === 0) {
    return (
      <Box sx={{ p: 3, border: "1px solid #d7deea", borderRadius: 2, bgcolor: "#fff", color: "#64748b", fontWeight: 800 }}>
        아직 표시할 수집 로그가 없습니다.
      </Box>
    );
  }

  return (
    <>
      <Stack spacing={1} sx={{ display: { xs: "flex", md: "none" } }}>
        {runs.map((run) => (
          <MobileRunCard key={run.id} run={run} />
        ))}
      </Stack>
      <TableContainer sx={{ display: { xs: "none", md: "block" }, border: "1px solid #d7deea", borderRadius: 2, bgcolor: "#fff" }}>
        <Table size="small" aria-label="수집 로그 목록">
          <TableHead>
            <TableRow sx={{ bgcolor: "#f8fafc" }}>
              <TableCell>시작</TableCell>
              <TableCell>종료</TableCell>
              <TableCell>상태</TableCell>
              <TableCell align="right">발견</TableCell>
              <TableCell align="right">신규</TableCell>
              <TableCell align="right">변경</TableCell>
              <TableCell>오류</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {runs.map((run) => (
              <TableRow key={run.id} hover>
                <TableCell>{formatDateTime(run.started_at)}</TableCell>
                <TableCell>{formatDateTime(run.finished_at)}</TableCell>
                <TableCell>
                  <RunStatusChip status={run.status} />
                </TableCell>
                <TableCell align="right">{compactNumber(run.found_count)}</TableCell>
                <TableCell align="right">{compactNumber(run.new_count)}</TableCell>
                <TableCell align="right">{compactNumber(run.status_changed_count)}</TableCell>
                <TableCell sx={{ maxWidth: 300 }}>{run.error_message ?? "-"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}

function MobileRunCard({ run }: { readonly run: CollectionRun }) {
  return (
    <Box sx={{ p: 2, border: "1px solid #d7deea", borderRadius: 2, bgcolor: "#fff" }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}>
        <Typography sx={{ color: "#0f172a", fontSize: 13, fontWeight: 900 }}>{formatDateTime(run.started_at)}</Typography>
        <RunStatusChip status={run.status} />
      </Stack>
      <Stack direction="row" spacing={2} useFlexGap flexWrap="wrap" sx={{ mt: 1, color: "#334155", fontSize: 13, fontWeight: 700 }}>
        <span>발견 {compactNumber(run.found_count)}</span>
        <span>신규 {compactNumber(run.new_count)}</span>
        <span>변경 {compactNumber(run.status_changed_count)}</span>
      </Stack>
      <Typography sx={{ mt: 1, color: "#64748b", fontSize: 13, fontWeight: 700 }}>{run.error_message ?? "오류 없음"}</Typography>
    </Box>
  );
}

function RunStatusChip({ status }: { readonly status: CollectionRun["status"] }) {
  return <Chip label={status === "SUCCESS" ? "성공" : "실패"} color={status === "SUCCESS" ? "success" : "error"} size="small" sx={{ fontWeight: 800 }} />;
}
