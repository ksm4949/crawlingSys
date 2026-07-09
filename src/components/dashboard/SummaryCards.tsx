import { Box, Paper, Stack, Typography } from "@mui/material";
import type { SummaryCardItem } from "./shared";

type SummaryCardsProps = {
  readonly cards: readonly SummaryCardItem[];
};

export function SummaryCards({ cards }: SummaryCardsProps) {
  return (
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(6, 1fr)" }, gap: 1.5 }}>
      {cards.map((card) => (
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
              <Typography sx={{ mt: 0.2, fontSize: 22, lineHeight: 1, fontWeight: 900, color: "#0f172a" }}>{card.value}</Typography>
              <Typography sx={{ mt: 0.4, fontSize: 11, color: card.accent }}>{card.sub}</Typography>
            </Box>
          </Stack>
        </Paper>
      ))}
    </Box>
  );
}
