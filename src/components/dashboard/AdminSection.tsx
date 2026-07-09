import { Box, CircularProgress, Stack, Typography } from "@mui/material";
import type { ReactNode } from "react";

type AdminSectionProps = {
  readonly icon: ReactNode;
  readonly title: string;
  readonly subtitle: string;
  readonly children: ReactNode;
};

export function AdminSection({ icon, title, subtitle, children }: AdminSectionProps) {
  return (
    <Box sx={{ border: "1px solid #d7deea", borderRadius: 2, bgcolor: "#eef6ff", p: { xs: 2, md: 3 } }}>
      <Stack direction="row" spacing={2} alignItems="flex-start">
        <Box sx={{ color: "#2563eb", display: "grid", placeItems: "center", mt: 0.5 }}>{icon}</Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography component="h2" sx={{ color: "#0f172a", fontSize: 22, fontWeight: 900 }}>
            {title}
          </Typography>
          <Typography sx={{ color: "#64748b", fontSize: 14, fontWeight: 700, mb: 2 }}>{subtitle}</Typography>
          {children}
        </Box>
      </Stack>
    </Box>
  );
}

export function LoadingRow() {
  return (
    <Stack direction="row" spacing={1.5} alignItems="center" sx={{ color: "#64748b", fontWeight: 800 }}>
      <CircularProgress size={18} />
      <span>관리자 데이터를 불러오는 중입니다.</span>
    </Stack>
  );
}
