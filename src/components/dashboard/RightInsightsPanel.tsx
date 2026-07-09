import CloseIcon from "@mui/icons-material/Close";
import { Box, Chip, IconButton, Paper, Stack, Typography } from "@mui/material";
import { keywordChipColors, type KeywordCount, type RegionCount } from "./shared";

type RightInsightsPanelProps = {
  readonly keywordCounts: readonly KeywordCount[];
  readonly regionCounts: readonly RegionCount[];
  readonly selectedKeywords: readonly string[];
  readonly selectedRegions: readonly string[];
  readonly onKeywordClear: () => void;
  readonly onKeywordToggle: (keyword: string) => void;
  readonly onRegionClear: () => void;
  readonly onRegionToggle: (region: string) => void;
};

export function RightInsightsPanel({
  keywordCounts,
  regionCounts,
  selectedKeywords,
  selectedRegions,
  onKeywordClear,
  onKeywordToggle,
  onRegionClear,
  onRegionToggle
}: RightInsightsPanelProps) {
  return (
    <Stack spacing={1.5} sx={{ height: "100%", minHeight: 0, overflow: "hidden" }}>
      <RegionStatusPanel
        regionCounts={regionCounts}
        selectedRegions={selectedRegions}
        onRegionClear={onRegionClear}
        onRegionToggle={onRegionToggle}
      />
      <KeywordPanel
        keywordCounts={keywordCounts}
        selectedKeywords={selectedKeywords}
        onKeywordClear={onKeywordClear}
        onKeywordToggle={onKeywordToggle}
      />
    </Stack>
  );
}

function RegionStatusPanel({
  regionCounts,
  selectedRegions,
  onRegionClear,
  onRegionToggle
}: {
  readonly regionCounts: readonly RegionCount[];
  readonly selectedRegions: readonly string[];
  readonly onRegionClear: () => void;
  readonly onRegionToggle: (region: string) => void;
}) {
  return (
    <Paper
      sx={{
        p: 1.5,
        border: "1px solid #e7ebf3",
        boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)",
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden"
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ flexShrink: 0 }}>
        <Typography sx={{ fontWeight: 900 }}>지역별 공고 현황</Typography>
        {selectedRegions.length > 0 ? (
          <IconButton
            aria-label="지역 필터 전체 해제"
            size="small"
            onClick={onRegionClear}
            sx={{
              width: 24,
              height: 24,
              color: "#2563eb",
              bgcolor: "#eff6ff",
              border: "1px solid #bfdbfe",
              "&:hover": { bgcolor: "#dbeafe" }
            }}
          >
            <CloseIcon sx={{ fontSize: 16 }} />
          </IconButton>
        ) : null}
      </Stack>
      <Box
        sx={{
          mt: 1.2,
          display: "grid",
          gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
          gridAutoRows: "38px",
          gap: 0.65,
          minHeight: 0
        }}
      >
        {regionCounts.map((item) => {
          const selected = selectedRegions.includes(item.region);
          return (
            <Box
              component="button"
              key={item.region}
              type="button"
              onClick={() => onRegionToggle(item.region)}
              sx={{
                width: "100%",
                minHeight: 0,
                p: 0.85,
                border: "1px solid",
                borderColor: selected ? "#60a5fa" : "#dbeafe",
                borderRadius: 1,
                bgcolor: selected ? "#dbeafe" : "#f8fbff",
                cursor: "pointer",
                font: "inherit",
                textAlign: "left",
                boxShadow: selected ? "0 4px 12px rgba(37, 99, 235, 0.12)" : "0 2px 8px rgba(15, 23, 42, 0.03)"
              }}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={0.6}>
                <Typography sx={{ fontSize: 12.5, fontWeight: 900, color: selected ? "#2563eb" : "#0f172a" }}>{item.region}</Typography>
                <Typography sx={{ fontSize: 16, lineHeight: 1, color: selected ? "#1d4ed8" : "#334155", fontWeight: 900 }}>
                  {item.count}
                </Typography>
              </Stack>
            </Box>
          );
        })}
      </Box>
    </Paper>
  );
}

function KeywordPanel({
  keywordCounts,
  selectedKeywords,
  onKeywordClear,
  onKeywordToggle
}: {
  readonly keywordCounts: readonly KeywordCount[];
  readonly selectedKeywords: readonly string[];
  readonly onKeywordClear: () => void;
  readonly onKeywordToggle: (keyword: string) => void;
}) {
  return (
    <Paper
      sx={{
        p: 1.5,
        border: "1px solid #e7ebf3",
        boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)",
        flex: 1,
        minHeight: 132,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden"
      }}
    >
      <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ flexShrink: 0 }}>
        <Typography sx={{ fontWeight: 900 }}>공고 키워드</Typography>
        {selectedKeywords.length > 0 ? (
          <IconButton
            aria-label="키워드 필터 전체 해제"
            size="small"
            onClick={onKeywordClear}
            sx={{
              width: 24,
              height: 24,
              color: "#2563eb",
              bgcolor: "#eff6ff",
              border: "1px solid #bfdbfe",
              "&:hover": { bgcolor: "#dbeafe" }
            }}
          >
            <CloseIcon sx={{ fontSize: 16 }} />
          </IconButton>
        ) : null}
      </Stack>
      <Stack direction="row" flexWrap="wrap" gap={0.6} sx={{ mt: 1.2, pr: 0.5, overflowY: "auto", minHeight: 0 }}>
        {keywordCounts.length === 0 ? (
          <Typography sx={{ color: "#64748b", fontSize: 13 }}>매칭된 키워드가 없습니다.</Typography>
        ) : (
          keywordCounts.map((item, index) => {
            const selected = selectedKeywords.includes(item.itemKeyword);
            const chipColor = keywordChipColors[index % keywordChipColors.length];
            return (
              <Chip
                key={item.itemKeyword}
                size="small"
                label={`${item.itemKeyword} ${item.count}`}
                variant={selected ? "filled" : "outlined"}
                onClick={() => onKeywordToggle(item.itemKeyword)}
                sx={{
                  bgcolor: selected ? chipColor.bg : "#fff",
                  borderColor: selected ? chipColor.color : "#d7deea",
                  color: chipColor.color,
                  fontWeight: 800
                }}
              />
            );
          })
        )}
      </Stack>
    </Paper>
  );
}
