import React from "react";
import { Tooltip, Box, Button, Typography } from "@mui/material";
import { CopyAll, CopyAllTwoTone } from "@mui/icons-material";

const TooltipCellRenderer = (props) => {
  const value = props.value || "";

  // If empty → no tooltip & no cell content
  if (!value || value.toString().trim() === "") {
    return null;
  }

  const copyToClipboard = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(value.toString());
  };

  return (
    <Tooltip
      title={
        <Box
          sx={{
            backgroundColor: "white",
            color: "#020f14ff",
            p: 1.2,
            borderRadius: 1.5,
            minWidth: 50,
            maxWidth: 300,
            fontSize: "12px",
            lineHeight: 1.4,
            border: "1px solid #1c678fff",
            position: "relative",
            whiteSpace: "normal",
          }}
        >
          <Typography sx={{ fontSize: 13, pr: 6, wordBreak: "break-word" }}>
            {value}
          </Typography>

          <Button
            onClick={copyToClipboard}
            variant="contained"
            size="xs"
            sx={{
              position: "absolute",
              top: 6,
              right: 6,
              minWidth: "32px",
              height: "25px",
              padding: "0 6px",
              fontSize: "10px!important",
              textTransform: "none",
              borderRadius: "6px",
              backgroundColor: "#e0f2ff",
              color: "#0277bd",
              boxShadow: "none",
              "&:hover": {
                backgroundColor: "#b3e5fc",
                boxShadow: "none",
              },
            }}
          >
            <CopyAll />
          </Button>
        </Box>
      }
      arrow
      placement="top"
    >
      <span
        style={{
          display: "block",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {value}
      </span>
    </Tooltip>
  );
};

export default TooltipCellRenderer;
