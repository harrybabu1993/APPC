import { createTheme } from "@mui/material/styles";

let theme = createTheme({
  palette: {
    primary: {
      main: "#2B6B99",
      light: "#4A93BF",
      dark: "#0D3F66",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#E8A317",
      light: "#F5C95C",
      dark: "#C48A0F",
      contrastText: "#1A1A1A",
    },
    success: {
      main: "#1B7D4B",
      light: "#E8F5ED",
      dark: "#145C37",
    },
    warning: {
      main: "#D4760A",
      light: "#FFF3E0",
    },
    error: {
      main: "#C62828",
      light: "#FFEBEE",
    },
    text: {
      primary: "#1E293B",
      secondary: "#64748B",
      disabled: "#94A3B8",
    },
    background: {
      default: "#F1F5F9",
      paper: "#FFFFFF",
    },
    divider: "#E2E8F0",
    custom: {
      yellow: "#E8A317",
      lightBlue: "#e6f7ff",
      darkBlue: "#AAC5CE",
      headerGradient: "linear-gradient(135deg, #2B6B99 0%, #0D3F66 100%)",
      sideNavGradient: "linear-gradient(180deg, #0D3F66 0%, #081E33 100%)",
      sideNavWidth: 220,
      sideNavCollapsedWidth: 56,
      sideNavClosedWidth: 0,
      sideNavItemHover: "rgba(255,255,255,0.08)",
      sideNavItemActive: "rgba(255,255,255,0.14)",
      sideNavAccent: "#F5C95C",
      paleBlue: "#F1F5F9",
      tablediffBlue: "#F8FAFC",
      brightLightBlue: "#B8E5F4",
      darkNavy: "#21262D",
      subtle: "#F8FAFC",
      programs: {
        pace: "#2B6B99",
        dash: "#E8A317",
        po: "#7BAFC9",
      },
      chart: {
        spgBar: "#A8C8D8",
        paceBar: "#1B3A4B",
        dashBar: "#E8A817",
        spendLine: "#D85A30",
        partLine: "#1D9E75",
        aopTarget: "#E24B4A",
      },
    },
    neutral: {
      50: "#F8FAFC",
      100: "#F1F5F9",
      200: "#E2E8F0",
      300: "#CBD5E1",
      400: "#94A3B8",
      500: "#64748B",
      600: "#475569",
      700: "#334155",
      800: "#1E293B",
      900: "#0F172A",
    },
  },
  typography: {
    fontFamily: '"Open Sans", "Segoe UI", "Roboto", "Helvetica", "Arial", sans-serif',
    fontSize: 14,
    display: {
      fontSize: "1.75rem",
      fontWeight: 700,
      lineHeight: 1.2,
      letterSpacing: "-0.02em",
    },
    h1: {
      fontSize: "2.2rem",
      fontWeight: 500,
    },
    h5: {
      fontSize: "0.9375rem",
      fontWeight: 600,
      lineHeight: 1.4,
      letterSpacing: "0",
    },
    h6: {
      fontSize: "0.8125rem",
      fontWeight: 600,
      lineHeight: 1.4,
    },
    subtitle1: {
      fontSize: "0.8125rem",
      fontWeight: 600,
      lineHeight: 1.3,
      letterSpacing: "0.01em",
    },
    subtitle2: {
      fontSize: "0.75rem",
      fontWeight: 600,
      lineHeight: 1.3,
      letterSpacing: "0.02em",
      textTransform: "uppercase",
    },
    body1: {
      fontSize: "0.875rem",
      fontWeight: 400,
      lineHeight: 1.5,
    },
    body2: {
      fontSize: "0.8125rem",
      fontWeight: 400,
      lineHeight: 1.4,
    },
    caption: {
      fontSize: "0.75rem",
      fontWeight: 400,
      lineHeight: 1.3,
    },
    overline: {
      fontSize: "0.6875rem",
      fontWeight: 600,
      lineHeight: 1.5,
      letterSpacing: "0.05em",
      textTransform: "uppercase",
    },
  },
  shape: {
    borderRadius: 8,
  },
  spacing: 8,
});

theme = createTheme(theme, {
  components: {
    MuiButton: {
      styleOverrides: {
        root: () => ({
          fontSize: "12px",
          height: 30,
          textTransform: "unset",
          padding: "0 1.1rem",
          borderRadius: theme.shape.borderRadius,
          fontWeight: 600,
          letterSpacing: 0.1,
          ["@media (min-width:1366px)"]: {
            fontSize: "15px",
          },
          "& .MuiButton-startIcon, & .MuiButton-endIcon": {
            color: "inherit",
          },
        }),
        containedPrimary: {
          backgroundColor: theme.palette.primary.main,
          color: theme.palette.common.white,
          boxShadow: "0 3px 8px rgba(0,0,0,0.12)",
          "&:hover": {
            backgroundColor: theme.palette.primary.dark,
            boxShadow: "0 5px 12px rgba(0,0,0,0.16)",
          },
          "&:active": {
            filter: "brightness(0.95)",
          },
        },
        outlinedPrimary: {
          borderColor: theme.palette.primary.main,
          color: theme.palette.primary.main,
          backgroundColor: "transparent",
          "&:hover": {
            borderColor: theme.palette.primary.dark,
            backgroundColor: "rgba(43,107,153,0.06)",
          },
          "&:active": {
            borderColor: theme.palette.primary.dark,
          },
        },
      },
      variants: [
        {
          props: { variant: "ourColor" },
          style: {
            backgroundColor: theme.palette.primary.main,
            color: "#ffffff",
            "&:hover": {
              backgroundColor: "#1c5b7a",
            },
          },
        },
        {
          props: { variant: "whiteSolid" },
          style: {
            backgroundColor: "#ffffff",
            color: theme.palette.primary.main,
            "&:hover": {
              backgroundColor: "rgba(255, 255, 255, 0.85)",
            },
          },
        },
        {
          props: { variant: "plainSolid" },
          style: {
            backgroundColor: "transparent",
            color: "#ffffff",
            fontStyle: "normal",
            textDecoration: "underline !important",
            "&:hover": {
              color: "#F5C95C",
            },
          },
        },
      ],
    },

    MuiPaper: {
      styleOverrides: {
        rounded: {
          borderRadius: theme.shape.borderRadius,
        },
        elevation1: {
          boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)",
        },
      },
    },

    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          border: `1px solid ${theme.palette.divider}`,
          boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)",
          transition: "box-shadow 200ms ease",
          "&:hover": {
            boxShadow: "0 4px 12px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04)",
          },
        },
      },
    },

    MuiChip: {
      styleOverrides: {
        sizeSmall: {
          height: 24,
          fontSize: "0.75rem",
          fontWeight: 600,
        },
      },
    },

    MuiTableCell: {
      styleOverrides: {
        root: {
          fontSize: "0.75rem",
          padding: "6px 10px",
          borderColor: theme.palette.divider,
        },
        head: {
          fontWeight: 600,
          color: theme.palette.text.secondary,
          fontSize: "0.6875rem",
          textTransform: "uppercase",
          letterSpacing: "0.03em",
        },
      },
    },

    MuiSelect: {
      styleOverrides: {
        root: {
          fontSize: "0.8125rem",
        },
      },
    },

    MuiFormControl: {
      styleOverrides: {
        sizeSmall: {
          "& .MuiInputLabel-root": {
            fontSize: "0.75rem",
          },
        },
      },
    },

    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          fontSize: "0.75rem",
          borderRadius: 6,
          padding: "6px 12px",
        },
      },
    },

    MuiAvatar: {
      styleOverrides: {
        root: {
          fontWeight: 700,
          fontSize: "0.8125rem",
        },
      },
    },

    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: theme.palette.background.default,
          fontFamily: theme.typography.fontFamily,
        },
      },
    },
  },
});

export default theme;
