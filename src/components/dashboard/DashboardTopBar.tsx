import { Box, Button, CircularProgress, Stack, Typography } from "@mui/material";
import LogoutIcon from "@mui/icons-material/Logout";
import RefreshIcon from "@mui/icons-material/Refresh";
import type { UserRole } from "@/lib/auth";

type DashboardTopBarProps = {
  readonly collecting: boolean;
  readonly name: string;
  readonly role: UserRole;
  readonly onRunCollection: () => void;
  readonly onSignOut: () => Promise<void>;
};

export function DashboardTopBar({ collecting, name, role, onRunCollection, onSignOut }: DashboardTopBarProps) {
  return (
    <Box
      component="header"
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
      <Button
        startIcon={collecting ? <CircularProgress size={16} /> : <RefreshIcon />}
        variant="contained"
        disabled={collecting}
        onClick={onRunCollection}
        sx={{ display: role === "admin" ? { xs: "none", sm: "inline-flex" } : "none" }}
      >
        수동 크롤링
      </Button>
      <Stack direction="row" spacing={1} alignItems="center" sx={{ ml: "auto", display: { xs: "none", md: "flex" } }}>
        <Box sx={{ height: 36, display: "flex", alignItems: "center", textAlign: "right", minWidth: 0 }}>
          <Typography sx={{ color: "#0f172a", fontSize: 13, fontWeight: 800 }}>{name}</Typography>
        </Box>
        <Button startIcon={<LogoutIcon />} variant="outlined" onClick={onSignOut} sx={{ height: 36, borderColor: "#d7deea" }}>
          로그아웃
        </Button>
      </Stack>
    </Box>
  );
}
