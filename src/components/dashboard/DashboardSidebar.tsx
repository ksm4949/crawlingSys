import { Box, Button, Drawer, Stack, Typography } from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import SettingsIcon from "@mui/icons-material/Settings";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import type { UserRole } from "@/lib/auth";
import { drawerWidth, type DashboardView } from "./shared";

type DashboardSidebarProps = {
  readonly role: UserRole;
  readonly view: DashboardView;
  readonly onViewChange: (view: DashboardView) => void;
};

export function DashboardSidebar({ role, view, onViewChange }: DashboardSidebarProps) {
  return (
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
          { label: "대시보드", icon: <DashboardIcon />, active: view === "dashboard", onClick: () => onViewChange("dashboard") },
          { label: "내 관심 공고", icon: <StarBorderIcon />, active: view === "favorites", onClick: () => onViewChange("favorites") },
          { label: "관리자", icon: <SettingsIcon />, active: view === "admin", disabled: role !== "admin", onClick: () => onViewChange("admin") }
        ].map((item) => (
          <Button
            key={item.label}
            startIcon={item.icon}
            fullWidth
            disabled={item.disabled}
            onClick={item.onClick}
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
    </Drawer>
  );
}
