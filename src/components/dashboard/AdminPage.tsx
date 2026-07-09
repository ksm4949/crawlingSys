"use client";

import { Alert, Box, Dialog, DialogContent, DialogTitle, LinearProgress, Stack, Typography } from "@mui/material";
import LinkIcon from "@mui/icons-material/Link";
import ListAltIcon from "@mui/icons-material/ListAlt";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CollectionRun, CollectionTarget } from "@/lib/types";
import { AdminSection, LoadingRow } from "./AdminSection";
import { CollectionRunsPanel } from "./CollectionRunsPanel";
import { CollectionTargetsPanel } from "./CollectionTargetsPanel";

type AdminPageProps = {
  readonly accessToken: string;
};

type TargetsResponse = {
  readonly items: readonly CollectionTarget[];
};

type RunsResponse = {
  readonly items: readonly CollectionRun[];
};

const leaveWarningMessage = "크롤링이 진행 중입니다. 페이지를 이동하면 작업이 중단될 수 있습니다.";

export function AdminPage({ accessToken }: AdminPageProps) {
  const [targets, setTargets] = useState<readonly CollectionTarget[]>([]);
  const [runs, setRuns] = useState<readonly CollectionRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningSources, setRunningSources] = useState<readonly string[]>([]);
  const [completedSources, setCompletedSources] = useState<readonly string[]>([]);
  const [completeMessage, setCompleteMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const runningTargets = useMemo(() => targets.filter((target) => runningSources.includes(target.source)), [runningSources, targets]);
  const progressTotal = runningSources.length + completedSources.length;
  const progressValue = progressTotal === 0 ? 0 : Math.round((completedSources.length / progressTotal) * 100);

  useEffect(() => {
    let active = true;

    async function loadAdminData() {
      setLoading(true);
      setError(null);
      try {
        const headers = { authorization: `Bearer ${accessToken}` };
        const [targetsResponse, runsResponse] = await Promise.all([
          fetch("/api/collections/targets", { headers }),
          fetch("/api/collections/runs", { headers })
        ]);

        if (!targetsResponse.ok || !runsResponse.ok) {
          throw new Error("관리자 데이터를 불러오지 못했습니다.");
        }

        const targetsJson = (await targetsResponse.json()) as TargetsResponse;
        const runsJson = (await runsResponse.json()) as RunsResponse;
        if (active) {
          setTargets(targetsJson.items);
          setRuns(runsJson.items);
        }
      } catch (adminError) {
        if (active) {
          setError(adminError instanceof Error ? adminError.message : "알 수 없는 오류가 발생했습니다.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadAdminData();
    return () => {
      active = false;
    };
  }, [accessToken]);

  useEffect(() => {
    if (runningSources.length === 0) {
      return;
    }

    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = leaveWarningMessage;
    };

    window.addEventListener("beforeunload", warnBeforeUnload);
    return () => window.removeEventListener("beforeunload", warnBeforeUnload);
  }, [runningSources.length]);

  return (
    <Box sx={{ overflow: "auto", pr: { lg: 0.5 } }}>
      <Stack direction={{ xs: "column", sm: "row" }} alignItems={{ sm: "center" }} justifyContent="space-between" gap={2} sx={{ mb: 3 }}>
        <Box>
          <Typography component="h1" sx={{ color: "#0f172a", fontSize: { xs: 26, md: 32 }, fontWeight: 900 }}>
            관리자 페이지
          </Typography>
          <Typography sx={{ mt: 0.75, color: "#64748b", fontSize: 15, fontWeight: 700 }}>
            수집 대상과 최근 수집 로그를 관리합니다.
          </Typography>
        </Box>
      </Stack>

      {error ? (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      <Stack spacing={2}>
        <Box ref={progressRef}>
          <CollectionProgressPanel
            runningTargets={runningTargets}
            completedCount={completedSources.length}
            totalCount={progressTotal}
            progressValue={progressValue}
          />
        </Box>

        <AdminSection
          icon={<LinkIcon />}
          title="수집 대상"
          subtitle="현재 수집 대상과 URL 확인"
        >
          {loading ? (
            <LoadingRow />
          ) : (
            <CollectionTargetsPanel
              targets={targets}
              runningSources={runningSources}
              onRunTarget={runTargetCollection}
            />
          )}
        </AdminSection>

        <AdminSection icon={<ListAltIcon />} title="수집 로그 확인" subtitle="최신 수집 로그 10개의 실행 시각, 성공 여부, 신규/변경 건수와 오류 메시지를 확인합니다.">
          {loading ? <LoadingRow /> : <CollectionRunsPanel runs={runs} />}
        </AdminSection>
      </Stack>
      <Dialog open={Boolean(completeMessage)} onClose={() => setCompleteMessage(null)}>
        <DialogTitle sx={{ color: "#0f172a", fontWeight: 900 }}>크롤링 완료</DialogTitle>
        <DialogContent sx={{ color: "#334155", fontSize: 15, fontWeight: 700 }}>{completeMessage}</DialogContent>
      </Dialog>
    </Box>
  );

  async function runTargetCollection(target: CollectionTarget) {
    if (runningSources.includes(target.source)) {
      return;
    }

    if (!window.confirm(`${target.name} 크롤링을 시작합니다.\n\n${leaveWarningMessage}`)) {
      return;
    }

    if (runningSources.length === 0) {
      setCompletedSources([]);
    }
    setRunningSources((current) => (current.includes(target.source) ? current : [...current, target.source]));
    setCompletedSources((current) => current.filter((source) => source !== target.source));
    window.setTimeout(() => progressRef.current?.scrollIntoView({ block: "start" }), 0);
    setError(null);
    try {
      const response = await fetch("/api/collections/run", {
        method: "POST",
        headers: { authorization: `Bearer ${accessToken}`, "content-type": "application/json" },
        body: JSON.stringify({ source: target.source })
      });

      if (!response.ok) {
        throw new Error("개별 수동 크롤링을 실행하지 못했습니다.");
      }

      const json = (await response.json()) as { collection_run: CollectionRun };
      setRuns((current) => [json.collection_run, ...current]);
      setCompletedSources((current) => (current.includes(target.source) ? current : [...current, target.source]));
      setCompleteMessage(`${target.name} 크롤링이 완료되었습니다.`);
    } catch (collectionError) {
      setError(collectionError instanceof Error ? collectionError.message : "개별 수동 크롤링 중 오류가 발생했습니다.");
    } finally {
      setRunningSources((current) => current.filter((source) => source !== target.source));
    }
  }
}

function CollectionProgressPanel({
  runningTargets,
  completedCount,
  totalCount,
  progressValue
}: {
  readonly runningTargets: readonly CollectionTarget[];
  readonly completedCount: number;
  readonly totalCount: number;
  readonly progressValue: number;
}) {
  if (runningTargets.length === 0) {
    return null;
  }

  return (
    <Box sx={{ p: 2, border: "1px solid #d7deea", borderRadius: 2, bgcolor: "#fff" }}>
      <Stack spacing={1.5}>
        <Alert severity="warning">{leaveWarningMessage}</Alert>
        <Typography sx={{ color: "#334155", fontSize: 13, fontWeight: 800 }}>
          {completedCount} / {totalCount}개 대상 완료
        </Typography>
        <LinearProgress variant="determinate" value={progressValue} />
        <Stack spacing={0.75}>
          {runningTargets.map((target) => (
            <Typography key={target.source} sx={{ color: "#64748b", fontSize: 13, fontWeight: 700 }}>
              {target.name} 실행 중
            </Typography>
          ))}
        </Stack>
      </Stack>
    </Box>
  );
}
