import React, { useState, useMemo, useEffect } from "react";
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
import { setLoading, setNotification } from "../../../../Services/service";
import { Server } from "../../../../../public/Environment/Server";
import { Urls } from "../../../../../public/Environment/Urls";

export default function AdminPage({ open, onClose, currentUserRole }) {
  const [rowData, setRowData] = useState(initialUsers);
  //---------------------------API Fetch Methods------------------------------//

  // Get All Users
  const GetAllUsers = async () => {
    setLoading(true);

    try {
      const response = await fetch(
        `${Server.URL}${Urls.AdminUserRoles.GetAllUserRoles}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      if (response.statusText === "OK") {
        setLoading(false);
        response.json().then((data) => {
          setRowData(data);
        });
      } else {
        setLoading(false);
        response.text().then((text) => {
          console.error(text);
          setNotification({ open: true, message: text, type: "error" });
        });
      }
    } catch (error) {
      console.error("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    GetAllUsers();
  }, []);

  // INSERT USER
  const AddNewUser = async (user) => {
    try {
      const response = await fetch(
        `${Server.URL}${Urls.AdminUserRoles.CreateUser}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(user),
          credentials: "include",
        }
      );

      if (!response.ok) {
        const text = await response.text();
        setNotification({ open: true, message: text, type: "error" });
        return false;
      } else {
        setNotification({
          open: true,
          message: "User created successfully!",
          type: "success",
        });
        return true;
      }
    } catch (error) {
      console.error("Insert error:", error);
      setNotification({ open: true, message: "Insert failed", type: "error" });
      return false;
    }
  };

  // UPDATE USER
  const UpdateUser = async (user) => {
    try {
      const response = await fetch(
        `${Server.URL}${Urls.AdminUserRoles.UpdateUser}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(user),
          credentials: "include",
        }
      );

      if (!response.ok) {
        const text = await response.text();
        setNotification({ open: true, message: text, type: "error" });
        return false;
      } else {
        setNotification({
          open: true,
          message: "User updated successfully!",
          type: "success",
        });
        return true;
      }
    } catch (error) {
      console.error("Update error:", error);
      setNotification({ open: true, message: "Update failed", type: "error" });
      return false;
    }
  };

  // DELETE USER
  const DeleteUser = async (NTID) => {
    try {
      const response = await fetch(
        `${Server.URL}${Urls.AdminUserRoles.DeleteUser}/${NTID}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      if (!response.ok) {
        const text = await response.text();

        setNotification({ open: true, message: text, type: "error" });
        return false;
      } else {
        setNotification({
          open: true,
          message: "User deleted successfully!",
          type: "success",
        });
        GetAllUsers();
        return true;
      }
    } catch (error) {
      console.error("Delete error:", error);
      setNotification({ open: true, message: "Delete failed", type: "error" });
      return false;
    }
  };

  //Handle Actions

  const handleAddUser = () => {
    const newUser = {
      NTID: "",
      User_Name: "",
      Email_ID: "",
      Role: "",
      IsActive: true,
      Created_By: "",
      Updated_By: "",
      isNew: true, // Flag to identify new rows
    };

    setRowData((prev) => [...prev, newUser]);
  };

  const handleReset = () => {
    setRowData([]);
    GetAllUsers();
  };

  const handleSave = async () => {
    setLoading(true);
    for (const user of rowData) {
      if (!user.NTID) {
        UpdateUser(user);
      } else {
        AddNewUser(user);
      }
    }
    await GetAllUsers(); // Refresh grid after save
    setLoading(false);
    //onClose();
  };

  const handleRemove = async (data) => {
    DeleteUser(data.NTID);
  };

  // ✅ Grid column definitions
  const columnDefs = useMemo(
    () => [
      { field: "NTID", headerName: "NTID", editable: false, flex: 1 },
      { field: "User_Name", headerName: "User Name", editable: true, flex: 1 },
      { field: "Email_ID", headerName: "Email", editable: true, flex: 1.5 },
      {
        field: "Role",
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
        field: "IsActive",
        headerName: "Active",
        cellRenderer: (params) =>
          params.data.IsActive === "Yes" ? (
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
        field: "Created_By",
        headerName: "Created By",
        editable: false,
        flex: 1,
      },
      {
        field: "Updated_By",
        headerName: "Updated By",
        editable: false,
        flex: 1,
      },

      {
        field: "Actions",
        headerName: "Actions",
        width: 120,
        cellRenderer: (params) => {
          return (
            <Button
              variant="outlined"
              size="small"
              color="error"
              startIcon={<Clear />}
              onClick={() => handleRemove(params.data)}
              sx={{ minWidth: 0, padding: "4px 8px" }}
            >
              Remove
            </Button>
          );
        },
      },
    ],
    [currentUserRole]
  );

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

const initialUsers = {
  NTID: "",
  User_Name: " ",
  Email_ID: "",
  Role: "",
  IsActive: 0,
  Created_By: "",
  Updated_By: "",
};
