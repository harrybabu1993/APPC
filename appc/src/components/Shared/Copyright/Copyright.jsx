import { Typography, Box } from "@mui/material";

export default function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        position: "fixed",
        left: 0,
        bottom: 0,
        width: "100%",
        height: "20px",
        bgcolor: "transparent",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: (theme) => theme.zIndex.appBar + 1,
      }}
    >
      <Typography
        sx={{
          color: "#fff",
          fontFamily: "Roboto, sans-serif",
          fontWeight: 300,
          fontSize: "12px",
          lineHeight: 1,
        }}
      >
        © Applied Materials Confidential
      </Typography>
    </Box>
  );
}
