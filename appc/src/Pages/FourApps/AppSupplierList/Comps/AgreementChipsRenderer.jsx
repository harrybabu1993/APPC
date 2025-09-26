import React from "react";
import { useTheme } from "@mui/material/styles";

// Renders two small capsule chips: PACE and DASH
export default function AgreementChipsRenderer(props) {
  const theme = useTheme();
  const raw = props?.data?.agreementSigned;
  let pace = "No";
  let dash = "No";

  if (raw && typeof raw === "object") {
    pace = (raw.pace || "No").toString();
    dash = (raw.dash || "No").toString();
  } else if (typeof raw === "string") {
    // Legacy string: assume applies to both
    const val = raw.toLowerCase() === "yes" ? "Yes" : "No";
    pace = val;
    dash = val;
  }

  const styles = {
    container: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      width: "100%",
      height: "100%",
      // gap is set dynamically below to 0 when both chips show so they butt together
      whiteSpace: "nowrap",
    },
    chip: (active, palette, variant = "single") => ({
      display: "inline-flex",
      alignItems: "center",
      height: 18,
      padding: "0 8px",
      borderRadius:
        variant === "left"
          ? "10px 0 0 10px"
          : variant === "right"
          ? "0 10px 10px 0"
          : 10,
      fontSize: 10.66,
      fontWeight: 700,
      letterSpacing: 0.2,
      lineHeight: 1,
      backgroundColor: active ? palette.bg : "#ECEFF1",
      color: active ? palette.fg : "#607D8B",
      border: active ? "none" : "1px solid #CFD8DC",
    }),
  };

  const pacePalette = {
    bg: theme.palette.primary.main, // main colour for PACE bg
    fg: theme.palette.common?.white || "#ffffff",
  };
  const dashPalette = {
    bg: theme.palette.custom?.yellow || "#F9C642", // yellow from theme for DASH
    fg: theme.palette.primary?.dark || "#2c435a",
  };

  const isYes = (v) => v.toString().toLowerCase() === "yes";
  const showPace = isYes(pace);
  const showDash = isYes(dash);

  const gap = showPace && showDash ? 0 : 6;

  return (
    <div style={{ ...styles.container, gap }}>
      {showPace && (
        <span
          style={styles.chip(
            true,
            pacePalette,
            showPace && showDash ? "left" : "single"
          )}
        >
          PACE
        </span>
      )}
      {showDash && (
        <span
          style={styles.chip(
            true,
            dashPalette,
            showPace && showDash ? "right" : "single"
          )}
        >
          DASH
        </span>
      )}
    </div>
  );
}
