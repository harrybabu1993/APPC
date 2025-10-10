import React, { useState, useMemo } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Stack,
} from "@mui/material";
import { AgGridReact } from "ag-grid-react";

import { gridTheme } from "../../../../Styles/GridTheme";
import { Clear } from "@mui/icons-material";

export default function AdminPage({ open, onClose, currentUserRole }) {
  const [rowData, setRowData] = useState([
    {
      ntid: "X12345",
      username: "John Doe",
      email: "john@example.com",
      role: "User",
      isActive: true,
      createdBy: "Admin",
      updatedBy: "Admin",
    },
  ]);

  // ✅ Grid column definitions
  const columnDefs = useMemo(
    () => [
      { field: "ntid", headerName: "NTID", editable: false, flex: 1 },
      { field: "username", headerName: "User Name", editable: true, flex: 1 },
      { field: "email", headerName: "Email", editable: true, flex: 1.5 },
      {
        field: "role",
        headerName: "Role",
        editable:
          currentUserRole === "Admin" || currentUserRole === "AppConFocal",
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: ["User", "App Focal", "App Con Focal", "Admin"],
        },
        flex: 1,
      },
      {
        field: "isActive",
        headerName: "Active",
        cellRenderer: (params) =>
          params.value ? (
            <Typography sx={{ color: "green", fontWeight: 600 }}>
              Yes
            </Typography>
          ) : (
            <Typography sx={{ color: "red", fontWeight: 600 }}>No</Typography>
          ),
        editable: currentUserRole === "Admin",
        cellEditor: "agSelectCellEditor",
        cellEditorParams: {
          values: ["Yes", "No"],
        },
        flex: 0.8,
      },
      {
        field: "createdBy",
        headerName: "Created By",
        editable: false,
        flex: 1,
      },
      {
        field: "updatedBy",
        headerName: "Updated By",
        editable: false,
        flex: 1,
      },
      {
        field: "Actions",
        width: 130,
        cellRenderer: (params) => {
          return (
            <>
              <Button
                size="small"
                color="error"
                variant="contained"
                startIcon={<Clear />}
                onClick={() => handleRemove(params)}
              >
                Remove
              </Button>
            </>
          );
        },
      },
    ],
    [currentUserRole]
  );

  const handleRemove = (data) => {
    setRowData((prev) => prev.filter((row) => row.ntid !== data.ntid));
  };

  const handleAddUser = () => {
    const newUser = {
      ntid: "",
      username: "",
      email: "",
      role: "User",
      isActive: true,
      createdBy: currentUserRole,
      updatedBy: currentUserRole,
    };
    setRowData((prev) => [...prev, newUser]);
  };

  const handleReset = () => {
    // Reset logic — typically reload original data from API
    setRowData([]);
  };

  const handleSave = () => {
    // Save logic — post updated data to backend
    console.log("Saving updated data:", rowData);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Typography fontWeight={600}>Admin User Management</Typography>
      </DialogTitle>

      <DialogContent>
        <Stack direction="row" spacing={2} mb={2}>
          <Button
            variant="contained"
            size="small"
            onClick={handleAddUser}
            disabled={
              currentUserRole === "AppFocal" || currentUserRole === "User"
            }
          >
            Add User
          </Button>
          <Button
            variant="contained"
            color="success"
            size="small"
            onClick={handleSave}
          >
            Save
          </Button>
          <Button
            variant="outlined"
            color="warning"
            size="small"
            onClick={handleReset}
          >
            Reset
          </Button>
        </Stack>

        <Box sx={{ height: 400, width: "100%" }}>
          <AgGridReact
            theme={gridTheme}
            rowData={rowData}
            columnDefs={columnDefs}
            editType="fullRow"
            suppressClickEdit={false}
            stopEditingWhenCellsLoseFocus={true}
          />
        </Box>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} color="error">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
