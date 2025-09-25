// components/UploadBox.jsx
import { Box, Typography } from "@mui/material";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import { useState } from "react";

export default function UploadBox({
  children, // any custom content inside (file input / textfield)
  noteText, // bottom muted text
  onDrop, // drag-drop handler
  accept, // accepted file types (for upload case)
}) {
  const [isDragging, setDragging] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => setDragging(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (onDrop) {
      onDrop(e.dataTransfer.files);
    }
  };

  return (
    <Box
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      sx={{
        border: "2px dashed",
        borderColor: isDragging ? "primary.main" : "primary.main",
        borderRadius: 1.25,
        minHeight: 180,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: isDragging ? "#DFF4FF" : "#ECF9FF",
        transition: "all 120ms",
        p: 2,
        textAlign: "center",
      }}
    >
      {/* Top icon */}
      <CloudUploadIcon
        sx={{ fontSize: 36, color: "primary.main", marginBottom: "1rem" }}
      />

      {/* Children (file input OR textfield) */}
      {children}

      {/* Bottom note */}
      {noteText && (
        <Typography variant="caption" sx={{ color: "#5d5d5dff", mt: 1 }}>
          {noteText}
        </Typography>
      )}
    </Box>
  );
}
