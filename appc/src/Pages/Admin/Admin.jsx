import React, {
  useState,
  useMemo,
  useEffect,
  useCallback,
  useRef,
} from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  Stack,
  Switch,
} from "@mui/material";
import { AgGridReact } from "ag-grid-react";

import { gridTheme } from "../../Styles/GridTheme";
import { Clear, Delete } from "@mui/icons-material";
import {
  getLoginUserDetails,
  setLoading,
  setNotification,
} from "../../Services/service";
import { Server } from "../../../public/Environment/Server";
import { Urls } from "../../../public/Environment/Urls";
import UserEditorGrid from "../../components/Shared/UserEditorGrid";
import useUser from "../../UserProvider/useUser";

export default function AdminPage({ open, onClose, currentUserRole }) {
  const user = useUser();
  const [rowData, setRowData] = useState(initialUsers);
  const [changedUsers, setChangedUsers] = useState([]);
  const initialConfirmdialog = {
    open: false,
    title: "",
    content: "",
    onConfirm: null,
  };
  const [confirmDialog, setConfirmDialog] = useState(initialConfirmdialog);
  const gridRef = useRef();
  //---------------------------API Fetch Methods------------------------------//

  // Get All Users
  const GetAllUsers = async () => {
    setLoading(true);

    try {
      const response = await fetch(
        `${Server.URL}${Urls.Admin.GetAllUserRoles}`,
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

  const AddUpdateUser = async (users) => {
    try {
      const response = await fetch(`${Server.URL}${Urls.Admin.AddUpdateUser}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(users),
        credentials: "include",
      });

      if (!response.ok) {
        const text = await response.text();
        setNotification({ open: true, message: text, type: "error" });
        return false;
      } else {
        const text = await response.text();
        if (users.map((item) => item.NTID).includes(user.ntid)) {
          getLoginUserDetails();
        }
        setNotification({
          open: true,
          message: text,
          type: "success",
        });
        GetAllUsers();
        setChangedUsers([]);
        return true;
      }
    } catch (error) {
      console.error("Insert error:", error);
      setNotification({ open: true, message: "Insert failed", type: "error" });
      return false;
    }
  };

  // ACTIVATE AND DETACTIVATE
  // function handleChangeActive(e, params) {
  //   console.log("CLICKED CHANGE STATUS");
  //   if (params.data.id === 0) {
  //     gridRef.current.api.applyTransaction({
  //       remove: [params.data],
  //       add: [{ ...params.data, IsActive: e.target.checked }],
  //       addIndex: 0,
  //     });
  //     onCellValueChanged({
  //       ...params,
  //       data: { ...params.data, IsActive: e.target.checked },
  //     });
  //   } else {
  //     if (
  //       confirm(
  //         "Are you sure to " +
  //           (e.target.checked ? "activate " : "deactivate ") +
  //           params.data.User_Name +
  //           " role ?"
  //       )
  //     ) {
  //       AddUpdateUser([{ ...params.data, IsActive: e.target.checked }]);
  //     }
  //   }
  // }
  const handleChangeActive = (e, params) => {
    console.log("CLICKED CHANGE STATUS");
    const isChecked = e.target.checked;

    if (params.data.id === 0) {
      gridRef.current.api.applyTransaction({
        remove: [params.data],
        add: [{ ...params.data, IsActive: isChecked }],
        addIndex: 0,
      });
      onCellValueChanged({
        ...params,
        data: { ...params.data, IsActive: isChecked },
      });
    } else {
      // open confirm dialog instead of alert
      setConfirmDialog({
        open: true,
        title: "Confirm Status Change",
        content: `Are you sure you want to ${
          isChecked ? "activate" : "deactivate"
        } "${params.data.User_Name}" role?`,
        onConfirm: () => {
          AddUpdateUser([{ ...params.data, IsActive: isChecked }]);
        },
      });
    }
  };

  // DELETE USER
  const DeleteUser = async (NTID) => {
    try {
      const response = await fetch(
        `${Server.URL}${Urls.Admin.DeleteUser}/${NTID}`,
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
    console.log("CLCIKED ADD USER");
    gridRef?.current?.api?.setFilterModel(null);
    gridRef.current.api.setFocusedCell(0, "User_Name");
    setTimeout(() => {
      gridRef.current.api.startEditingCell({
        rowIndex: 0,
        colKey: "User_Name",
      });
    }, 0);

    const newUser = {
      id: 0,
      NTID: "",
      User_Name: "",
      Email_ID: "",
      Role: "",
      IsActive: true,
      isNew: true, // Flag to identify new rows
    };
    gridRef.current.api.applyTransaction({
      add: [newUser],
      addIndex: 0,
    });
    setChangedUsers((prev) => [...prev, newUser]);
    setRowData((prev) => [newUser, ...prev]);
  };

  const handleReset = () => {
    gridRef?.current?.api?.setFilterModel(null);
    setRowData([]);
    setChangedUsers([]);
    GetAllUsers();
  };

  const handleSave = async () => {
    console.log("CLCIKED UPDATE USERS");
    if (changedUsers.length > 0) {
      gridRef.current.api.stopEditing();
      const values = changedUsers.filter(
        (item) =>
          !item.User_Name.trim() || !item.Email_ID.trim() || !item.Role.trim()
      );
      if (values.length <= 0) {
        console.log(changedUsers);
        AddUpdateUser(changedUsers);
      } else {
        setNotification({
          open: true,
          message: "Please Fill all the fields.",
          type: "error",
        });
      }
    } else {
      setNotification({
        open: true,
        message: "No changes to Save.",
        type: "error",
      });
    }
    //onClose();
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  // const handleRemove = async (params) => {
  //   console.log("CLICKED CHANGE STATUS");
  //   console.log(params.node.rowIndex);
  //   if (params.data.id === 0) {
  //     gridRef.current.api.applyTransaction({
  //       remove: [params.data],
  //     });
  //     setChangedUsers((prev) => [
  //       ...prev.filter((item) => item.id != params.data.id),
  //     ]);
  //     setRowData((prev) => [
  //       ...prev.filter((item) => item.id != params.data.id),
  //     ]);
  //   } else {
  //     if (
  //       confirm("Are you sure to delete " + params.data.User_Name + " Role ?")
  //     ) {
  //       DeleteUser(params.data.NTID);
  //     }
  //   }
  // };

  // ✅ Function 2: Remove User
  const handleRemove = async (params) => {
    console.log("CLICKED REMOVE");
    if (params.data.id === 0) {
      gridRef.current.api.applyTransaction({
        remove: [params.data],
      });
      setChangedUsers((prev) =>
        prev.filter((item) => item.id !== params.data.id)
      );
      setRowData((prev) => prev.filter((item) => item.id !== params.data.id));
    } else {
      setConfirmDialog({
        open: true,
        title: "Confirm Deletion",
        content: `Are you sure you want to delete "${params.data.User_Name}" role?`,
        onConfirm: () => {
          DeleteUser(params.data.NTID);
        },
      });
    }
  };

  //------------------------Handle Dialog Actions----------------------------------------------//
  const handleConfirm = () => {
    confirmDialog.onConfirm?.();
    setConfirmDialog(initialConfirmdialog);
  };

  const handleCancel = () => {
    setConfirmDialog(initialConfirmdialog);
  };

  //------------------------AG GRID CHANGED VALUES------------
  const onCellValueChanged = useCallback(
    (event) => {
      // console.log(event);
      // setRowData((prev) => {
      //   return prev.map((user) =>
      //     user.NTID === event.data.NTID ? event.data : user
      //   );
      // });
      setChangedUsers((current) => {
        return [
          ...current.filter((item) => item.NTID !== event.data.NTID),
          event.data,
        ];
      });
    },
    [changedUsers]
  );

  // const onGridReady = (params) => {
  //   gridRef.current = params.api;
  // };

  // GRID DEFAULT COLUMN DEFS
  const defaultColDef = {
    filter: true,
    floatingFilter: true,
    sortable: true,
    wrapText: false,
    autoHeight: false,
    wrapHeaderText: true,
    autoHeaderHeight: true,
    suppressColumnsToolPanel: true,
    headerClass: "custom-header",
    floatingFilterComponentParams: { suppressFilterButton: true },
  };

  // ✅ Grid column definitions
  const columnDefs = [
    { field: "NTID", headerName: "NTID", editable: false, flex: 1 },
    {
      field: "User_Name",
      headerName: "User Name",
      flex: 1,
      editable: (params) => params.data.id === 0,
      cellEditor: UserEditorGrid,
      cellEditorParams: {
        onCellValueChanged: onCellValueChanged,
        name: "User_Name",
      },
    },
    {
      field: "Email_ID",
      headerName: "Email",
      flex: 1.5,
      editable: (params) => params.data.id === 0,
      cellEditor: UserEditorGrid,
      cellEditorParams: {
        onCellValueChanged: onCellValueChanged,
        name: "Email_ID",
      },
    },
    {
      field: "Role",
      headerName: "Role",
      editable: user.isAdmin || user.isContractingFocal,
      cellEditor: "agSelectCellEditor",
      cellEditorParams: {
        values: ["APPFocal", "APPContractingFocal", "Admin", "APPFocal-Write"],
      },
      flex: 1,
    },
    {
      field: "IsActive",
      headerName: "Active",
      filter: false,
      cellRenderer: (params) => {
        return (
          <>
            <Switch
              checked={params.data.IsActive}
              onChange={(e) => handleChangeActive(e, params)}
              size="small"
              color="primary"
            />
          </>
        );
      },
      flex: 0.8,
    },
    // {
    //   field: "Created_By",
    //   headerName: "Created By",
    //   editable: false,
    //   flex: 1,
    // },
    // {
    //   field: "Updated_By",
    //   headerName: "Updated By",
    //   editable: false,
    //   flex: 1,
    // },

    {
      field: "Actions",
      headerName: "Actions",
      width: 120,
      filter: false,
      cellRenderer: (params) => {
        return (
          <Button
            variant="outlined"
            size="small"
            color="error"
            startIcon={<Delete />}
            onClick={() => handleRemove(params)}
            sx={{
              height: "18px !important",
              padding: "0px 5px !important",
              fontSize: "10px !important",
            }}
          >
            Delete
          </Button>
        );
      },
    },
  ];

  return (
    <>
      <Dialog open={open} maxWidth="x-lg" fullWidth>
        <DialogTitle>
          <Typography fontWeight={600}>Admin User Management</Typography>
        </DialogTitle>

        <DialogContent sx={{ height: "90vh" }}>
          <Stack height="100%">
            <Stack direction="row" spacing={2} mb={2}>
              <Button
                variant="contained"
                size="small"
                onClick={handleAddUser}
                disabled={
                  changedUsers.filter((item) => item.id === 0).length > 0
                }
              >
                Add User
              </Button>
              <Button
                disabled={changedUsers.length <= 0}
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

            <Stack
              className={`ag-theme-quartz dark-grid-theme`}
              sx={{ width: "100%", height: "100%", minHeight: 300 }}
              flexGrow={1}
            >
              <AgGridReact
                ref={gridRef}
                theme={gridTheme}
                rowData={rowData}
                columnDefs={columnDefs}
                defaultColDef={defaultColDef}
                suppressClickEdit={false}
                stopEditingWhenCellsLoseFocus={true}
                suppressCellFocus={true}
                pagination={true}
                paginationPageSize={25}
                paginationPageSizeSelector={[25, 50, 100]}
                enableCellTextSelection
                suppressMovableColumns
                tooltipInteraction={true}
                onCellValueChanged={onCellValueChanged}
                // onGridReady={onGridReady}
                // editType="fullRow"
              />
            </Stack>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} color="error">
            Close
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={confirmDialog.open} onClose={handleCancel}>
        <DialogTitle
          sx={{
            background:
              confirmDialog.title === "Confirm Deletion"
                ? "#ce4747ff"
                : "#0a6b7eff",
            color: "#fff",
          }}
        >
          {confirmDialog.title}
        </DialogTitle>
        <DialogContent>
          <Typography>{confirmDialog.content}</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancel} color="inherit">
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            sx={{
              background: `${
                confirmDialog.title === "Confirm Deletion"
                  ? "#ce4747ff"
                  : "#0a6b7eff"
              } `,
              color: "#fff",
              transition: "all 0.3s ease",
              "&:hover": {
                background: `${
                  confirmDialog.title === "Confirm Deletion"
                    ? "#a93737ff"
                    : "#1289a0ff"
                } `,
                boxShadow: "0 4px 8px rgba(247, 156, 156, 0.3)",
                transform: "scale(1.02)",
              },
            }}
            variant="contained"
          >
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

const initialUsers = {
  id: 0,
  NTID: "",
  User_Name: " ",
  Email_ID: "",
  Role: "",
  IsActive: 0,
};
