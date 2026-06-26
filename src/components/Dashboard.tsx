"use client";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  FormControl,
  Link,
  MenuItem,
  Paper,
  Select,
  Stack,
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
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import AssessmentIcon from "@mui/icons-material/Assessment";
import BusinessCenterIcon from "@mui/icons-material/BusinessCenter";
import DashboardIcon from "@mui/icons-material/Dashboard";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import FmdGoodIcon from "@mui/icons-material/FmdGood";
import HistoryIcon from "@mui/icons-material/History";
import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import PaidIcon from "@mui/icons-material/Paid";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import SettingsIcon from "@mui/icons-material/Settings";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import TuneIcon from "@mui/icons-material/Tune";
import { useEffect, useMemo, useState } from "react";
import type { AnnouncementRecord, CollectionRun, NormalizedStatus } from "@/lib/types";
import { dDayLabel, isClosingWithinDays } from "@/lib/dateDisplay";
import { paginateItems } from "@/lib/pagination";
import { extractKeywords, extractRegion } from "@/lib/announcementDisplay";

type Summary = {
  status_summary: {
    open_count: number;
    upcoming_count: number;
    closed_count: number;
    new_count: number;
    status_changed_count: number;
  };
  latest_collection_run: CollectionRun | null;
  closing_soon: Array<{
    id: string;
    title: string;
    normalized_status: NormalizedStatus;
    application_end_date: string | null;
    detail_url: string;
  }>;
};

const drawerWidth = 236;

const statusLabel: Record<NormalizedStatus, string> = {
  OPEN: "접수중",
  UPCOMING: "접수예정",
  CLOSED: "마감"
};

const statusColor: Record<NormalizedStatus, "success" | "warning" | "default"> = {
  OPEN: "success",
  UPCOMING: "warning",
  CLOSED: "default"
};

function formatDate(value: string | null) {
  if (!value) {
    return "-";
  }
  return value.slice(0, 10);
}

function isUrgentClosing(item: AnnouncementRecord) {
  return item.normalized_status === "OPEN" && isClosingWithinDays(item.application_end_date);
}

function formatDateTime(value: string | null) {
  if (!value) {
    return "-";
  }
  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function compactNumber(value: number) {
  return new Intl.NumberFormat("ko-KR").format(value);
}

export function Dashboard() {
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState<"ALL" | NormalizedStatus>("ALL");
  const [items, setItems] = useState<AnnouncementRecord[]>([]);
  const [allItems, setAllItems] = useState<AnnouncementRecord[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    if (keyword.trim()) {
      params.set("keyword", keyword.trim());
    }
    if (status !== "ALL") {
      params.set("status", status);
    }
    return params.toString();
  }, [keyword, status]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [announcementsResponse, allAnnouncementsResponse, summaryResponse] = await Promise.all([
          fetch(`/api/announcements${queryString ? `?${queryString}` : ""}`),
          fetch("/api/announcements"),
          fetch("/api/dashboard/summary")
        ]);

        if (!announcementsResponse.ok || !allAnnouncementsResponse.ok || !summaryResponse.ok) {
          throw new Error("대시보드 데이터를 불러오지 못했습니다.");
        }

        const announcementsJson = (await announcementsResponse.json()) as { items: AnnouncementRecord[] };
        const allAnnouncementsJson = (await allAnnouncementsResponse.json()) as { items: AnnouncementRecord[] };
        const summaryJson = (await summaryResponse.json()) as Summary;
        if (active) {
          setItems(announcementsJson.items);
          setAllItems(allAnnouncementsJson.items);
          setSummary(summaryJson);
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
  }, [queryString]);

  const visibleItems = useMemo(() => paginateItems(items, page, rowsPerPage), [items, page, rowsPerPage]);

  const urgentCount = useMemo(() => items.filter(isUrgentClosing).length, [items]);

  const supportKnownCount = useMemo(
    () =>
      items.filter(
        (item) =>
          item.support_amount_text &&
          item.support_amount_text !== "본문 정보 없음" &&
          item.support_amount_text !== "첨부 확인 필요"
      ).length,
    [items]
  );

  const regionCounts = useMemo(() => {
    const counts = new Map<string, number>();
    items.forEach((item) => {
      const region = extractRegion(item.title, item.organization);
      counts.set(region, (counts.get(region) ?? 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([region, count]) => ({ region, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);
  }, [items]);

  const keywordCounts = useMemo(() => {
    const counts = new Map<string, number>();
    allItems.forEach((item) => {
      extractKeywords(item.title, item.organization).forEach((itemKeyword) => {
        counts.set(itemKeyword, (counts.get(itemKeyword) ?? 0) + 1);
      });
    });
    return Array.from(counts.entries())
      .map(([itemKeyword, count]) => ({ itemKeyword, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [allItems]);

  const summaryCards = [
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
      value: compactNumber(summary?.status_summary.new_count ?? 0),
      icon: <AssessmentIcon />,
      accent: "#2563eb",
      sub: "최근 수집 기준"
    },
    {
      label: "지원금 확인",
      value: compactNumber(supportKnownCount),
      icon: <PaidIcon />,
      accent: "#7c3aed",
      sub: "본문 추출 성공"
    },
    {
      label: "전체 공고",
      value: compactNumber(items.length),
      icon: <FmdGoodIcon />,
      accent: "#14b8a6",
      sub: "현재 검색 결과"
    }
  ];

  return (
    <Box sx={{ display: "flex", height: "100vh", overflow: "hidden", bgcolor: "#f4f7fb" }}>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", md: "block" },
          width: drawerWidth,
          flexShrink: 0,
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            border: 0,
            bgcolor: "#061a36",
            backgroundImage: "linear-gradient(180deg, #061a36 0%, #082852 58%, #061a36 100%)",
            color: "#dbeafe",
            p: 2
          }
        }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center" sx={{ px: 1, py: 1.5 }}>
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: 1,
              bgcolor: "#1d4ed8",
              color: "#e0f2fe",
              display: "grid",
              placeItems: "center",
              fontSize: 22,
              fontWeight: 900
            }}
          >
            F
          </Box>
          <Box>
            <Typography sx={{ color: "#fff", fontSize: 18, fontWeight: 900 }}>GovBiz Finder</Typography>
            <Typography sx={{ color: "#9fb4d7", fontSize: 11 }}>국책과제·R&D 통합 검색 플랫폼</Typography>
          </Box>
        </Stack>

        <Stack spacing={0.75} sx={{ mt: 3 }}>
          {[
            { label: "대시보드", icon: <DashboardIcon />, active: true },
            { label: "사업공고 검색", icon: <SearchIcon /> },
            { label: "관심 키워드", icon: <StarBorderIcon /> },
            { label: "알림 센터", icon: <NotificationsNoneIcon /> },
            { label: "분석 리포트", icon: <AssessmentIcon /> },
            { label: "수집 이력", icon: <HistoryIcon /> }
          ].map((item) => (
            <Button
              key={item.label}
              startIcon={item.icon}
              fullWidth
              sx={{
                justifyContent: "flex-start",
                px: 1.5,
                py: 1.25,
                color: item.active ? "#fff" : "#c7d2fe",
                bgcolor: item.active ? "#2563eb" : "transparent",
                boxShadow: item.active ? "0 12px 24px rgba(37, 99, 235, 0.28)" : "none",
                "&:hover": { bgcolor: item.active ? "#2563eb" : "rgba(255,255,255,0.08)" }
              }}
            >
              {item.label}
            </Button>
          ))}
        </Stack>

        <Divider sx={{ borderColor: "rgba(255,255,255,0.14)", my: 3 }} />

        <Stack spacing={0.75}>
          {["관리자 페이지", "기관 관리", "시스템 설정"].map((label) => (
            <Button
              key={label}
              startIcon={<SettingsIcon />}
              fullWidth
              sx={{
                justifyContent: "flex-start",
                px: 1.5,
                py: 1.15,
                color: "#c7d2fe",
                "&:hover": { bgcolor: "rgba(255,255,255,0.08)" }
              }}
            >
              {label}
            </Button>
          ))}
        </Stack>
      </Drawer>

      <Box component="main" sx={{ flex: 1, minWidth: 0, height: "100vh", overflow: "hidden" }}>
        <Box
          sx={{
            height: 64,
            px: { xs: 2, lg: 3 },
            display: "flex",
            alignItems: "center",
            gap: 2,
            bgcolor: "#fff",
            borderBottom: "1px solid #e5eaf3"
          }}
        >
          <Paper
            variant="outlined"
            sx={{
              flex: 1,
              maxWidth: 850,
              display: "flex",
              alignItems: "center",
              overflow: "hidden",
              borderColor: "#d7deea"
            }}
          >
            <Box sx={{ px: 2, py: 1.5, fontWeight: 800, whiteSpace: "nowrap", borderRight: "1px solid #e5eaf3" }}>
              키워드 검색
            </Box>
            <TextField
              value={keywordInput}
              onChange={(event) => setKeywordInput(event.target.value)}
              placeholder="검색어를 입력하세요. 예: 스마트공장, 제조AI, 경남 R&D"
              variant="standard"
              fullWidth
              InputProps={{ disableUnderline: true }}
              sx={{ px: 2 }}
            />
            <Button
              aria-label="검색"
              onClick={() => {
                setKeyword(keywordInput.trim());
                setPage(0);
              }}
              sx={{
                alignSelf: "stretch",
                minWidth: 72,
                borderRadius: 0,
                bgcolor: "#2563eb",
                color: "#fff",
                "&:hover": { bgcolor: "#1d4ed8" }
              }}
            >
              <SearchIcon />
            </Button>
          </Paper>
          <Button
            startIcon={<RefreshIcon />}
            variant="outlined"
            onClick={() => window.location.reload()}
            sx={{ display: { xs: "none", sm: "inline-flex" }, borderColor: "#d7deea" }}
          >
            새로고침
          </Button>
        </Box>

        <Box
          sx={{
            height: "calc(100vh - 64px)",
            overflow: "hidden",
            p: { xs: 1.5, lg: 2 },
            display: "flex",
            flexDirection: "column"
          }}
        >
          <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(6, 1fr)" }, gap: 1.5 }}>
            {summaryCards.map((card) => (
              <Paper key={card.label} sx={{ p: 1.5, border: "1px solid #e7ebf3", boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)" }}>
                <Stack direction="row" spacing={1.25} alignItems="center">
                  <Box
                    sx={{
                      width: 42,
                      height: 42,
                      borderRadius: "50%",
                      bgcolor: `${card.accent}18`,
                      color: card.accent,
                      display: "grid",
                      placeItems: "center"
                    }}
                  >
                    {card.icon}
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontSize: 13, color: "#475569", fontWeight: 700 }}>{card.label}</Typography>
                    <Typography sx={{ mt: 0.2, fontSize: 22, lineHeight: 1, fontWeight: 900, color: "#0f172a" }}>
                      {card.value}
                    </Typography>
                    <Typography sx={{ mt: 0.4, fontSize: 11, color: card.accent }}>{card.sub}</Typography>
                  </Box>
                </Stack>
              </Paper>
            ))}
          </Box>

          {error ? (
            <Alert severity="warning" sx={{ mt: 2 }}>
              {error}
            </Alert>
          ) : null}

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", lg: "220px minmax(0, 1fr)", xl: "220px minmax(0, 1fr) 300px" },
              gap: 1.5,
              mt: 1.5,
              alignItems: "stretch",
              flex: 1,
              minHeight: 0
            }}
          >
            <Paper sx={{ p: 1.5, border: "1px solid #e7ebf3", boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)", overflow: "hidden" }}>
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Typography sx={{ fontWeight: 900 }}>검색 필터</Typography>
                <TuneIcon sx={{ color: "#64748b", fontSize: 20 }} />
              </Stack>
              <Divider sx={{ my: 1.5 }} />
              <Typography sx={{ mb: 1, color: "#475569", fontSize: 13, fontWeight: 800 }}>접수상태</Typography>
              <Stack spacing={0.75}>
                {[
                  { value: "ALL", label: "전체" },
                  { value: "OPEN", label: "접수중" },
                  { value: "UPCOMING", label: "접수예정" },
                  { value: "CLOSED", label: "마감" }
                ].map((option) => (
                  <Button
                    key={option.value}
                    fullWidth
                    onClick={() => {
                      setStatus(option.value as "ALL" | NormalizedStatus);
                      setPage(0);
                    }}
                    sx={{
                      justifyContent: "space-between",
                      px: 1.25,
                      color: status === option.value ? "#2563eb" : "#334155",
                      bgcolor: status === option.value ? "#eff6ff" : "transparent",
                      border: "1px solid",
                      borderColor: status === option.value ? "#bfdbfe" : "transparent",
                      "&:hover": { bgcolor: "#f8fafc" }
                    }}
                  >
                    {option.label}
                  </Button>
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
                발견 {summary?.latest_collection_run?.found_count ?? 0}건 · 신규{" "}
                {summary?.latest_collection_run?.new_count ?? 0}건
              </Typography>
            </Paper>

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
              <Box sx={{ px: 2, py: 1.1, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, flexShrink: 0 }}>
                <Typography sx={{ fontWeight: 900 }}>
                  사업공고 목록{" "}
                  <Box component="span" sx={{ color: "#64748b", fontSize: 13 }}>
                    총 {compactNumber(items.length)}건
                  </Box>
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center">
                  <FormControl size="small" sx={{ minWidth: 124 }}>
                    <Select
                      value={rowsPerPage}
                      onChange={(event) => {
                        setRowsPerPage(Number(event.target.value));
                        setPage(0);
                      }}
                    >
                      {[10, 20, 50].map((count) => (
                        <MenuItem key={count} value={count}>
                          {count}개씩 보기
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Stack>
              </Box>
              <Divider />
              <TableContainer sx={{ flex: 1, minHeight: 0, overflow: "auto" }}>
                <Table
                  size="small"
                  stickyHeader
                  sx={{
                    minWidth: 900,
                    tableLayout: "fixed",
                    "& .MuiTableCell-root": { px: 1.5, py: 0.85 },
                    "& .MuiTableCell-head": { py: 1.1 }
                  }}
                >
                  <TableHead>
                    <TableRow sx={{ bgcolor: "#f8fafc" }}>
                      <TableCell sx={{ width: 106 }}>상태</TableCell>
                      <TableCell>공고명</TableCell>
                      <TableCell sx={{ width: 74, whiteSpace: "nowrap" }}>지역</TableCell>
                      <TableCell sx={{ width: 170 }}>분야</TableCell>
                      <TableCell sx={{ width: 145 }}>지원금</TableCell>
                      <TableCell sx={{ width: 128 }}>접수 기간</TableCell>
                      <TableCell sx={{ width: 80, whiteSpace: "nowrap" }}>D-Day</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ py: 6 }}>
                          <CircularProgress size={28} />
                        </TableCell>
                      </TableRow>
                    ) : items.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center" sx={{ py: 6, color: "text.secondary" }}>
                          표시할 공고가 없습니다.
                        </TableCell>
                      </TableRow>
                    ) : (
                      visibleItems.map((item) => (
                        <TableRow key={item.id} hover>
                          <TableCell>
                            <Chip
                              size="small"
                              color={statusColor[item.normalized_status]}
                              label={statusLabel[item.normalized_status]}
                              sx={{
                                minWidth: 78,
                                fontWeight: 800,
                                "& .MuiChip-label": {
                                  overflow: "visible",
                                  textOverflow: "clip"
                                }
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Link
                              href={item.detail_url}
                              target="_blank"
                              rel="noreferrer"
                              underline="hover"
                              sx={{
                                color: "#0f172a",
                                display: "inline-flex",
                                alignItems: "center",
                                fontSize: 13.5,
                                fontWeight: 800,
                                lineHeight: 1.25
                              }}
                            >
                              {item.title}
                            </Link>
                          </TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap", fontWeight: 700 }}>
                            {extractRegion(item.title, item.organization)}
                          </TableCell>
                          <TableCell sx={{ color: "#334155", fontSize: 13 }}>{item.organization ?? item.source}</TableCell>
                          <TableCell
                            sx={{
                              color: item.support_amount_text === "본문 정보 없음" ? "#64748b" : "#0f172a",
                              fontSize: 13,
                              fontWeight: item.support_amount_text === "본문 정보 없음" ? 400 : 700
                            }}
                          >
                            {item.support_amount_text ?? "본문 정보 없음"}
                          </TableCell>
                          <TableCell sx={{ whiteSpace: "nowrap" }}>
                            <Typography sx={{ fontSize: 12, lineHeight: 1.35 }}>
                              {formatDate(item.application_start_date)} ~
                            </Typography>
                            <Typography
                              sx={{
                                color: isUrgentClosing(item) ? "error.main" : "#0f172a",
                                fontSize: 12,
                                lineHeight: 1.35,
                                fontWeight: isUrgentClosing(item) ? 900 : 500
                              }}
                            >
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
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
              <TablePagination
                component="div"
                count={items.length}
                page={Math.min(page, Math.max(0, Math.ceil(items.length / rowsPerPage) - 1))}
                rowsPerPage={rowsPerPage}
                rowsPerPageOptions={[10, 20, 50]}
                labelRowsPerPage="표시 개수"
                labelDisplayedRows={({ from, to, count }) => `${from}-${to} / ${count}`}
                onPageChange={(_, nextPage) => setPage(nextPage)}
                onRowsPerPageChange={(event) => {
                  setRowsPerPage(Number(event.target.value));
                  setPage(0);
                }}
                sx={{ flexShrink: 0 }}
              />
            </Paper>

            <Stack spacing={1.5} sx={{ height: "100%", minHeight: 0, overflow: "hidden" }}>
              <Paper sx={{ p: 1.5, border: "1px solid #e7ebf3", boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)", flexShrink: 0 }}>
                <Typography sx={{ fontWeight: 900 }}>마감 임박 TOP 3</Typography>
                <Stack spacing={0.8} sx={{ mt: 1.2 }}>
                  {(summary?.closing_soon ?? []).length === 0 ? (
                    <Typography sx={{ color: "#64748b", fontSize: 13 }}>마감 임박 공고가 없습니다.</Typography>
                  ) : (
                    summary?.closing_soon.slice(0, 3).map((item, index) => (
                      <Stack key={item.id} direction="row" spacing={1} alignItems="flex-start">
                        <Box
                          sx={{
                            width: 18,
                            height: 18,
                            borderRadius: "50%",
                            bgcolor: "#2563eb",
                            color: "#fff",
                            display: "grid",
                            placeItems: "center",
                            fontSize: 11,
                            fontWeight: 900,
                            flexShrink: 0
                          }}
                        >
                          {index + 1}
                        </Box>
                        <Box sx={{ minWidth: 0 }}>
                          <Link
                            href={item.detail_url}
                            target="_blank"
                            rel="noreferrer"
                            underline="hover"
                            sx={{
                              color: "#0f172a",
                              display: "block",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                              fontSize: 13,
                              fontWeight: 800,
                              lineHeight: 1.35
                            }}
                          >
                            {item.title}
                          </Link>
                          <Typography sx={{ mt: 0.25, color: "#ef4444", fontSize: 12, fontWeight: 800 }}>
                            {dDayLabel(item.application_end_date)}
                          </Typography>
                        </Box>
                      </Stack>
                    ))
                  )}
                </Stack>
              </Paper>

              <Paper
                sx={{
                  p: 1.5,
                  border: "1px solid #e7ebf3",
                  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)",
                  flex: 1,
                  minHeight: 0,
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden"
                }}
              >
                <Typography sx={{ fontWeight: 900, flexShrink: 0 }}>지역별 공고 현황</Typography>
                <Stack spacing={0.8} sx={{ mt: 1.2, pr: 0.5, overflowY: "auto", minHeight: 0 }}>
                  {regionCounts.length === 0 ? (
                    <Typography sx={{ color: "#64748b", fontSize: 13 }}>표시할 지역 정보가 없습니다.</Typography>
                  ) : (
                    regionCounts.map((item) => (
                      <Box key={item.region}>
                        <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.4 }}>
                          <Typography sx={{ fontSize: 13, fontWeight: 800 }}>{item.region}</Typography>
                          <Typography sx={{ fontSize: 13, color: "#2563eb", fontWeight: 900 }}>{item.count}</Typography>
                        </Stack>
                        <Box sx={{ height: 7, borderRadius: 999, bgcolor: "#e8eef7", overflow: "hidden" }}>
                          <Box
                            sx={{
                              width: `${Math.max(8, (item.count / Math.max(1, items.length)) * 100)}%`,
                              height: "100%",
                              bgcolor: "#60a5fa"
                            }}
                          />
                        </Box>
                      </Box>
                    ))
                  )}
                </Stack>
              </Paper>

              <Paper
                sx={{
                  p: 1.5,
                  border: "1px solid #e7ebf3",
                  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)",
                  flexShrink: 0,
                  maxHeight: 150,
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden"
                }}
              >
                <Typography sx={{ fontWeight: 900, flexShrink: 0 }}>관심 키워드</Typography>
                <Stack direction="row" flexWrap="wrap" gap={0.6} sx={{ mt: 1.2, pr: 0.5, overflowY: "auto", minHeight: 0 }}>
                  {keywordCounts.length === 0 ? (
                    <Typography sx={{ color: "#64748b", fontSize: 13 }}>매칭된 키워드가 없습니다.</Typography>
                  ) : (
                    keywordCounts.map((item) => (
                      <Chip
                        key={item.itemKeyword}
                        size="small"
                        label={`${item.itemKeyword} ${item.count}`}
                        onClick={() => {
                          setKeywordInput(item.itemKeyword);
                          setKeyword(item.itemKeyword);
                          setPage(0);
                        }}
                        sx={{ bgcolor: "#eff6ff", color: "#2563eb", fontWeight: 800 }}
                      />
                    ))
                  )}
                </Stack>
              </Paper>
            </Stack>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
