"use client";

import { CssBaseline, ThemeProvider, createTheme } from "@mui/material";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#2563eb"
    },
    success: {
      main: "#16a34a"
    },
    warning: {
      main: "#d97706"
    },
    error: {
      main: "#dc2626"
    },
    background: {
      default: "#f5f7fb",
      paper: "#ffffff"
    }
  },
  shape: {
    borderRadius: 8
  },
  typography: {
    fontFamily:
      'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: {
      fontSize: "1.625rem",
      fontWeight: 800
    },
    h2: {
      fontSize: "1rem",
      fontWeight: 700
    },
    button: {
      textTransform: "none",
      fontWeight: 700
    }
  }
});

export function ThemeRegistry({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <AppRouterCacheProvider>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
