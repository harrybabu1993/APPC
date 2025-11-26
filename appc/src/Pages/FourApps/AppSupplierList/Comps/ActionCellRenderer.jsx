import React from "react";
import { Box, IconButton } from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import useUser from "../../../../UserProvider/useUser";

export default function ActionCellRenderer(props) {
  const bulkMode = props?.context?.bulkMode;
  if (bulkMode) return null;

  const onEdit = (e) => {
    e?.stopPropagation?.();

    // Store the unique identifier of this row before editing
    if (props?.data?.UniqueID) {
      localStorage.setItem("lastUpdatedRowID", props.data.UniqueID);
    } 
    // Invoke edit handler passed through grid context
    console.log("grid row data on edit:", props.data);
    if (props?.context?.onEdit) {
      props.context.onEdit(props.data, props.node?.rowIndex, props);
    }
  };
  const user = useUser();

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
        disabled={
          !user.isAdmin && !user.isContractingFocal && !user.isFocalWrite
        }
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
