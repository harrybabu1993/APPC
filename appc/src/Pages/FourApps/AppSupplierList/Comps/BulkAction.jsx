import React from "react";
import { Button, IconButton, Stack as MuiStack } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import BlockIcon from "@mui/icons-material/Block";
import {
  Cancel,
  CancelOutlined,
  CheckCircle,
  Close,
  CloseOutlined,
  CloseTwoTone,
} from "@mui/icons-material";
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
      <Button
        variant="outlined"
        // color="error"
        sx={{
          color:"#fff",
          borderRadius: 1,
          backgroundColor: "#fc432eff",
          "&:hover": {
            backgroundColor: "#822424ff",
          },
          mr: 5,
        }}
        onClick={onClose}
        startIcon={<CloseIcon />}
      >
        Close
      </Button>
      {/* Close button */}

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
            backgroundColor: "#e5fce3ff",
            "&:hover": {
              backgroundColor: "#baffccff",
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
