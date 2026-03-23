import { memo } from "react";
import { Box, Typography, Breadcrumbs, Divider, Link } from "@mui/material";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { useTheme } from "@mui/material/styles";

const PageTitleBar = memo(({ title }) => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        height: 40,
        minHeight: 40,
        display: "flex",
        alignItems: "center",
        px: 2,
        bgcolor: theme.palette.background.paper,
        borderBottom: `1px solid ${theme.palette.divider}`,
        zIndex: 10,
        flexShrink: 0,
        gap: 1.5,
      }}
    >
      <Typography
        sx={{
          fontSize: "14px",
          fontWeight: 600,
          color: theme.palette.text.primary,
          lineHeight: 1,
        }}
      >
        {title}
      </Typography>
      <Divider
        orientation="vertical"
        flexItem
        sx={{ my: 1.5, borderColor: theme.palette.divider }}
      />
      <Breadcrumbs
        separator={
          <NavigateNextIcon
            sx={{ fontSize: 12, color: theme.palette.text.disabled }}
          />
        }
        sx={{ "& .MuiBreadcrumbs-li": { lineHeight: 1 } }}
      >
        <Typography
          sx={{ fontSize: "12px", color: theme.palette.text.secondary }}
        >
          Home
        </Typography>
        <Typography
          sx={{
            fontSize: "12px",
            color: theme.palette.primary.main,
            fontWeight: 500,
          }}
        >
          {title}
        </Typography>
      </Breadcrumbs>
      <Box
        sx={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <Box
          sx={{
            px: 1.5,
            py: 0.5,
            borderRadius: 1,
            bgcolor: "#ffeb3b",
          }}
        >
          <Typography
            sx={{
              fontSize: "11px",
              color: "#000",
              fontWeight: 700,
            }}
          >
            The site you are in now is QA server. {""}
            <Link
              href="https://dca-wb-266/APPC/#/APPSL"
              target="_blank"
              rel="noopener noreferrer"
              underline="always"
              sx={{ color: "#0a7ea5", fontWeight: 700 }}
            >
              Click here
            </Link>{" "}
            for Prod.
          </Typography>
        </Box>
      </Box>
    </Box>
  );
});

export default PageTitleBar;
