import React from "react";
import { Button, IconButton, Stack as MuiStack } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import BlockIcon from "@mui/icons-material/Block";
import { CheckCircle } from "@mui/icons-material";
import useUser from "../../../../UserProvider/useUser";

export default function BulkAction({
  selectedCount = 0,
  onDelete,
  UpdateStatus,
  onClose,
}) {
  const user = useUser();
  return (
    <MuiStack
      direction="row"
      alignItems="center"
      justifyContent="flex-start"
      sx={{
        backgroundColor: "#FFF200",
        px: 2,
        py: 1,
        maxHeight: "64px",
        height: "64px",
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
        {user.isAdmin && (
          <Button
            variant="contained"
            color="error"
            sx={{ borderRadius: 1 }}
            onClick={onDelete}
            startIcon={<DeleteIcon />}
          >
            Delete ({selectedCount})
          </Button>
        )}

        <Button
          variant="outlined"
          color="error"
          sx={{
            borderRadius: 1,
            backgroundColor: "#f3eded",
            "&:hover": {
              backgroundColor: "#f9d6d6",
            },
          }}
          onClick={() => UpdateStatus("Deactive")}
          startIcon={<BlockIcon />}
        >
          Deactivate ({selectedCount})
        </Button>
        <Button
          variant="outlined"
          color="success"
          sx={{
            borderRadius: 1,
            backgroundColor: "#cbf0caff",
            "&:hover": {
              backgroundColor: "#219f41ff",
            },
          }}
          onClick={() => UpdateStatus("Active")}
          startIcon={<CheckCircle />}
        >
          Activate ({selectedCount})
        </Button>
      </MuiStack>
    </MuiStack>
  );
}
