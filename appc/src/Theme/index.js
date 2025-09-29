import { createTheme } from "@mui/material/styles";
import { red } from "@mui/material/colors";

let theme = createTheme({
  palette: {
    primary: {
      main: "#347DA2",
      medium: "#0F4880",
      dark: "#2c435a",
    },
    custom: {
      yellow: "#F9C642",
      lightBlue: "#e6f7ff",
      darkBlue: "#AAC5CE",
      headerGradient: "linear-gradient(90deg, #347DA2 0%, #0F4880 100%)",
      paleBlue: "#DDEAEF",
      tablediffBlue: "#F4FBFF",
      brightLightBlue: "#B8E5F4",
      darkNavy: "#21262D",
    },
    text: {
      primary: "#000000",
      secondary: "#e8e8e8",
      disabled: "#777777",
    },
    secondary: {
      main: "#dc004e",
    },
    error: {
      main: red.A400,
    },
    background: {
      default: "#2c435a",
      paper: "#ffffff",
    },
    neutral: {
      grey100: "#E1E1DF",
    },
  },
  typography: {
    fontFamily: '"Open Sans", "Roboto", "Helvetica", "Arial", sans-serif',
    fontSize: 14,
    h1: {
      fontSize: "2.2rem",
      fontWeight: 500,
    },
    body1: {
      fontSize: "1rem",
    },
  },
  shape: {
    borderRadius: 5,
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
            backgroundColor:
              theme.palette.primary.medium || theme.palette.primary.main,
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
            borderColor:
              theme.palette.primary.medium || theme.palette.primary.main,
            backgroundColor: "rgba(52,125,162,0.06)",
          },
          "&:active": {
            borderColor:
              theme.palette.primary.medium || theme.palette.primary.main,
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
              color: "#F9C642",
            },
          },
        },
      ],
    },

    MuiTextField: {
      defaultProps: {
        variant: "outlined",
        size: "small",
        fullWidth: false,
      },
    },

    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: theme.shape.borderRadius,
          minHeight: 30,
          height: 30,
          paddingRight: 0,
          display: "flex",
          alignItems: "center",
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(52,125,162,0.35)",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(52,125,162,0.6)",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: theme.palette.primary.main,
          },
        },
        input: {
          boxSizing: "border-box",
          padding: "6px 12px",
          fontSize: 12,
          lineHeight: "1",
          height: 18,
          "&::placeholder": {
            fontSize: 12,
            color: "#6F8B9B",
            opacity: 1,
            lineHeight: "1",
          },
          display: "flex",
          alignItems: "center",
        },
        inputSizeSmall: {
          padding: "6px 10px",
          fontSize: 12,
          lineHeight: "1",
          height: 18,
          display: "flex",
          alignItems: "center",
        },
        inputAdornedStart: {
          paddingLeft: 8,
        },
        notchedOutline: {
          "& legend": {
            display: "block",
            width: "var(--label-width, auto)",
            padding: "0 6px",
            overflow: "hidden",
            transition: "width 120ms ease",
          },
        },
      },
    },

    MuiInputBase: {
      styleOverrides: {
        input: {
          height: "auto",
          display: "flex",
          alignItems: "center",
          "&::placeholder": {
            fontSize: 12,
            opacity: 1,
            color: "#6F8B9B",
          },
        },
      },
    },

    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: "#6F8B9B",
          fontWeight: 500,
          fontSize: 12,
          transform: "translate(12px, 8px) scale(1)",
          transformOrigin: "top left",
          transition:
            "transform 150ms cubic-bezier(0.0, 0, 0.2, 1), color 150ms",
          "&.MuiInputLabel-shrink": {
            transform: "translate(12px, -8px) scale(0.75)",
            color: theme.palette.primary.main,
          },
          "&.Mui-focused": {
            color: theme.palette.primary.main,
          },
        },
      },
    },

    MuiSelect: {
      defaultProps: {
        variant: "outlined",
        size: "small",
        displayEmpty: true,
      },
      styleOverrides: {
        root: {
          minHeight: 30,
          height: 30,
        },
        select: {
          padding: "6px 32px 6px 12px",
          fontSize: 12,
          lineHeight: "1",
          minHeight: 30,
          height: 30,
          display: "flex",
          alignItems: "center",
        },
        icon: {
          color: theme.palette.primary.main,
          top: "50%",
          transform: "translateY(-50%)",
        },
      },
    },

    MuiFormControl: {
      styleOverrides: {
        root: {
          minHeight: 30,
          height: "auto",
          fontSize: 12,
        },
      },
    },

    MuiPaper: {
      styleOverrides: {
        rounded: {
          borderRadius: theme.shape.borderRadius,
        },
        elevation1: {
          boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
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
