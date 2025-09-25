import React from "react";
import {
  Box,
  Button,
  Checkbox,
  Stack as MuiStack,
  Typography,
} from "@mui/material";

export default function BulkAction({
  selectedCount = 0,
  totalCount = 0,
  onToggleAll,
  onDelete,
  onDeactivate,
  onClose,
}) {
  const allChecked = selectedCount > 0 && selectedCount === totalCount;
  const indeterminate = selectedCount > 0 && selectedCount < totalCount;

  return (
    <MuiStack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      sx={{ backgroundColor: "#FFF200", px: 2, py: 1, maxHeight: "60px" }}
    >
      <MuiStack direction="row" spacing={2} alignItems="center">
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Checkbox
            color="primary"
            checked={allChecked}
            indeterminate={indeterminate}
            onChange={(e) => onToggleAll?.(e.target.checked)}
          />
          <Typography sx={{ color: "#0F4880", fontWeight: 600 }}>
            Select All
          </Typography>
        </Box>

        <MuiStack direction="row" spacing={1}>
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

      <Button onClick={onClose} sx={{ color: "#0F4880", fontWeight: 700 }}>
        ✕
      </Button>
    </MuiStack>
  );
}
