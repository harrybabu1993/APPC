import { Typography, Box } from "@mui/material";

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        height: "16px",
        minHeight: "16px",
        bgcolor: "transparent",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      <Typography
        sx={{
          color: "#999",
          fontFamily: "Roboto, sans-serif",
          fontWeight: 300,
          fontSize: "11px",
          lineHeight: 1,
        }}
      >
        © Applied Materials Confidential
      </Typography>
    </Box>
  );
}
