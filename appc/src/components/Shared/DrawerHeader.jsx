import React from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";

function DrawyerHeader({ title, onClose }) {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        bgcolor: "primary.main",
        color: "#fff",
        paddingLeft: "10px",
        height: "40px",
        fontSize: "14px",
      }}
    >
      <Box>{title}</Box>
      <IconButton aria-label="close" onClick={onClose}>
        <CloseIcon sx={{ color: "white" }} />
      </IconButton>
    </Box>
  );
}

export default DrawyerHeader;
