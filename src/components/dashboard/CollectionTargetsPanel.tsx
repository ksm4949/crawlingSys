import { Box, Button, Chip, Stack, Typography } from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import type { CollectionTarget } from "@/lib/types";

type CollectionTargetsPanelProps = {
  readonly targets: readonly CollectionTarget[];
  readonly runningSources: readonly string[];
  readonly onRunTarget: (target: CollectionTarget) => void;
};

export function CollectionTargetsPanel({
  targets,
  runningSources,
  onRunTarget
}: CollectionTargetsPanelProps) {
  return (
    <Stack spacing={2}>
      {targets.map((target) => (
        <TargetRow key={target.source} target={target} running={runningSources.includes(target.source)} onRun={() => onRunTarget(target)} />
      ))}
    </Stack>
  );
}

type TargetRowProps = {
  readonly target: CollectionTarget;
  readonly running: boolean;
  readonly onRun: () => void;
};

function TargetRow({ target, running, onRun }: TargetRowProps) {
  return (
    <Box sx={targetBoxSx}>
      <ReadOnlyField label="대상 이름" value={target.name} />
      <ReadOnlyField label="목록 URL" value={target.list_url} href={target.list_url} />
      <ReadOnlyField label="최대 페이지" value={String(target.max_pages)} />
      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" alignItems="center" sx={{ gridColumn: { lg: "1 / -1" } }}>
        <Chip label={target.name} size="small" sx={{ fontWeight: 800 }} />
        <Typography sx={{ color: "#64748b", fontSize: 13, fontWeight: 700 }}>{target.memo}</Typography>
        <Button
          startIcon={<PlayArrowIcon />}
          variant="outlined"
          size="small"
          disabled={running}
          onClick={onRun}
          sx={{ ml: { sm: "auto" }, borderColor: "#2563eb", fontWeight: 900 }}
        >
          {running ? "크롤링 중" : "크롤링 시작"}
        </Button>
      </Stack>
    </Box>
  );
}

type ReadOnlyFieldProps = {
  readonly label: string;
  readonly value: string;
  readonly href?: string;
};

function ReadOnlyField({ label, value, href }: ReadOnlyFieldProps) {
  return (
    <Box>
      <Typography component="span" sx={{ display: "block", mb: 0.5, color: "#64748b", fontSize: 12, fontWeight: 700 }}>
        {label}
      </Typography>
      <Box
        component={href ? "a" : "div"}
        href={href}
        target={href ? "_blank" : undefined}
        rel={href ? "noopener noreferrer" : undefined}
        sx={{
          display: "block",
          minHeight: 40,
          px: 1.5,
          py: 1,
          border: "1px solid #d7deea",
          borderRadius: 1,
          bgcolor: "#f8fafc",
          color: href ? "#2563eb" : "#64748b",
          fontSize: 14,
          fontWeight: 700,
          overflow: "hidden",
          textDecoration: href ? "underline" : "none",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          cursor: href ? "pointer" : "default",
          "&:hover": href ? { color: "#1d4ed8", borderColor: "#2563eb" } : undefined
        }}
      >
        {value}
      </Box>
    </Box>
  );
}

const targetBoxSx = {
  display: "grid",
  gridTemplateColumns: { xs: "1fr", lg: "1.1fr 1.8fr 0.7fr" },
  gap: 2,
  p: 2,
  border: "1px solid #d7deea",
  borderRadius: 2,
  bgcolor: "#fff"
} as const;
