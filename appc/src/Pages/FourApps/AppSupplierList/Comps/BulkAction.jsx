import React from "react";
import { Button, IconButton, Stack as MuiStack } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

export default function BulkAction({
  selectedCount = 0,
  onDelete,
  onDeactivate,
  onClose,
}) {
  return (
    <MuiStack
      direction="row"
      alignItems="center"
      justifyContent="flex-start"
      sx={{
        backgroundColor: "#FFF200",
        px: 2,
        py: 1,
        maxHeight: "60px",
        height: "60px",
      }}
    >
      {/* Close button */}
      <IconButton
        aria-label="Close bulk actions"
        onClick={onClose}
        size="small"
        sx={{ color: "#0F4880", mr: 1 }}
      >
        <CloseIcon fontSize="small" />
      </IconButton>

      {/* Action buttons next */}
      <MuiStack direction="row" spacing={1} alignItems="center">
        <Button
          variant="contained"
          color="error"
          sx={{ borderRadius: 2 }}
          onClick={onDelete}
        >
          Delete ({selectedCount})
        </Button>
        <Button
          variant="contained"
          color="error"
          sx={{ borderRadius: 2 }}
          onClick={onDeactivate}
        >
          Deactivate ({selectedCount})
        </Button>
      </MuiStack>
    </MuiStack>
  );
}
