import React from "react";
import { Box, IconButton } from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";

export default function ActionCellRenderer(props) {
  const bulkMode = props?.context?.bulkMode;
  if (bulkMode) return null;

  const onEdit = (e) => {
    e?.stopPropagation?.();
    // TODO: Wire real edit action here;
    if (props?.api) {
      // Example: emit a custom event or call props.context.onEdit
      // props.context?.onEdit?.(props.data);
    }
  };

  return (
    <Box
      sx={{
        width: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <IconButton
        className="row-edit-btn"
        size="small"
        color="primary"
        onClick={onEdit}
        sx={{
          padding: 0,
          minWidth: "24px",
          minHeight: "24px",
          "& .MuiSvgIcon-root": {
            fontSize: "16px",
          },
        }}
      >
        <EditOutlinedIcon fontSize="inherit" />
      </IconButton>
    </Box>
  );
}
