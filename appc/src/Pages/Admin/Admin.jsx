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
  IconButton,
  Popover,
} from "@mui/material";
import { AgGridReact } from "ag-grid-react";

import { gridTheme } from "../../Styles/GridTheme";
import {
  Clear,
  Close,
  Delete,
  InfoOutlined,
  InfoTwoTone,
  SearchRounded,
} from "@mui/icons-material";
import {
  getLoginUserDetails,
  setLoading,
  setNotification,
} from "../../Services/service";
import { Server } from "../../../public/Environment/Server";
import { Urls } from "../../../public/Environment/Urls";
import UserEditorGrid from "../../components/Shared/UserEditorGrid";
import useUser from "../../UserProvider/useUser";
import FilterDropdown from "../../components/Shared/FilterDropdown";

export default function AdminPage({ open, onClose, currentUserRole }) {
  const user = useUser();
  const [rowData, setRowData] = useState(initialUsers);
  const [originalData, setOriginalData] = useState([]);
  const [changedUsers, setChangedUsers] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const openPop = Boolean(anchorEl);
  const closePop = () => setAnchorEl(null);

  const initialConfirmdialog = {
    open: false,
    title: "",
    content: "",
    onConfirm: null,
  };
  const [confirmDialog, setConfirmDialog] = useState(initialConfirmdialog);
  const gridRef = useRef();
  const [filterForm, setFilterForm] = useState({
    Roles: [],
    Status: [],
  });

  const RoleOptions = [
    { label: "Admin", value: "Admin" },
    { label: "APPContractingFocal", value: "APPContractingFocal" },
    { label: "APPFocal", value: "APPFocal" },
    { label: "APPFocal-Write", value: "APPFocal-Write" },
  ];

  const StatusOptions = [
    { label: "Active", value: true },
    { label: "Inactive", value: false },
  ];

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
          setOriginalData(data);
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
        setFilterForm({ Roles: [], Status: [] });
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
    setRowData(originalData);
    setChangedUsers([]);
    GetAllUsers();
    setFilterForm({ Roles: [], Status: [] });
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

  const handleOpen = (event) => setAnchorEl(event.currentTarget);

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
    resizable: true,
    flex: 1,
  };

  // ✅ Grid column definitions
  const columnDefs = [
    {
      field: "NTID",
      headerName: "NTID",
      editable: false,
      width: 150,
      minWidth: 150,
    },
    {
      field: "User_Name",
      headerName: "User Name",
      width: 180,
      minWidth: 180,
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
      minWidth: 300,
      width: 300,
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
      editable: user.isAdmin || user.isFocalWrite,
      cellEditor: "agSelectCellEditor",
      cellEditorParams: {
        values: ["APPFocal", "APPContractingFocal", "Admin", "APPFocal-Write"],
      },
      width: 180,
      minWidth: 180,
    },
    {
      field: "IsActive",
      headerName: "Active",
      width: 150,
      minWidth: 150,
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

    {
      field: "Actions",
      headerName: "Actions",
      width: 150,
      minWidth: 150,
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
    // {
    //   field: "Created_By",
    //   headerName: "Created By",
    //   editable: false,
    //  width:130,
    // },
    // {
    //   field: "Updated_By",
    //   headerName: "Updated By",
    //   editable: false,
    //  width:130,
    // },
  ];

  //-----------------------------------Filters Search--------------------------------------------//

  // const handleSearch = () => {
  //   if (!originalData.length) return;

  //   let filtered = [...originalData];

  //   // Filter by Role
  //   if (filterForm.Roles.length > 0) {
  //     filtered = filtered.filter((item) =>
  //       filterForm.Roles.includes(item.Role)
  //     );
  //   }

  //   // Filter by Status
  //   if (filterForm.Status.length > 0) {
  //     filtered = filtered.filter((item) =>
  //       filterForm.Status.includes(item.IsActive)
  //     );
  //   }

  //   setRowData(filtered);

  //   // Optional: show toast if no results
  //   if (filtered.length === 0) {
  //     setNotification({
  //       open: true,
  //       message: "No users match the selected filters.",
  //       type: "info",
  //     });
  //   }
  // };
  const handleSearch = (filters = filterForm) => {
    let filtered = [...originalData];

    if (filters.Roles.length > 0) {
      filtered = filtered.filter((item) => filters.Roles.includes(item.Role));
    }

    if (filters.Status.length > 0) {
      filtered = filtered.filter((item) =>
        filters.Status.includes(item.IsActive)
      );
    }

    setRowData(filtered);

    if (filtered.length === 0) {
      setNotification({
        open: true,
        message: "No users match the selected filters.",
        type: "info",
      });
    }
  };

  return (
    <>
      <Dialog
        open={open}
        maxWidth="xl"
        PaperProps={{
          sx: {
            width: "90%", // or any custom value
            maxWidth: "none", // disable default maxWidth
          },
        }}
      >
        <DialogTitle sx={{ position: "relative" }}>
          <Typography fontWeight={600}>Admin User Management</Typography>

          <Button
            onClick={handleClose}
            sx={{
              position: "absolute",
              right: 20,
              top: 15,
              color: "red",
              minWidth: "auto",
              padding: 0,
            }}
          >
            <Close />
          </Button>
        </DialogTitle>

        <DialogContent sx={{ height: "90vh" }}>
          <Stack height="100%">
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              mb={2}
            >
              {/* First Stack - Right Aligned */}
              <Stack direction="row" spacing={2} justifyContent="flex-start">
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
              {/* Second Stack - Centered */}
              <Stack
                direction="row"
                spacing={2}
                justifyContent="center"
                sx={{ flexGrow: 1 }}
              >
                <FilterDropdown
                  width={200}
                  placeholder="Select Role"
                  options={RoleOptions}
                  value={filterForm.Roles}
                  onChange={(val) => {
                    setFilterForm((prev) => {
                      const updated = { ...prev, Roles: val };
                      handleSearch(updated); // pass updated params
                      return updated;
                    });
                  }}
                  popoverWidth={250}
                />
                <FilterDropdown
                  width={180}
                  placeholder="Select Status"
                  options={StatusOptions}
                  value={filterForm.Status}
                  onChange={(val) => {
                    setFilterForm((prev) => {
                      const updated = { ...prev, Status: val };
                      handleSearch(updated); // pass updated params
                      return updated;
                    });
                  }}
                  popoverWidth={200}
                />
                {/* <IconButton
                  size="small"
                  onClick={handleSearch}
                  aria-label="search"
                  sx={{
                    p: 1,
                    backgroundColor: "primary.main",
                    color: "#fff",
                    borderRadius: "8px",
                    width: 36,
                    height: 36,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    "&:hover": {
                      backgroundColor: "primary.dark",
                    },
                  }}
                >
                  <SearchRounded fontSize="small" />
                </IconButton> */}
                <IconButton
                  size="small"
                  onClick={handleOpen}
                  sx={{ p: 0.3, ml: 0.5 }}
                >
                  <InfoTwoTone fontSize="medium" />
                </IconButton>
              </Stack>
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

      <Popover
        open={openPop}
        anchorEl={anchorEl}
        onClose={closePop}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        transformOrigin={{ vertical: "top", horizontal: "center" }}
        PaperProps={{
          sx: {
            p: 3,
            width: 400,
            borderRadius: 2,
            background: "linear-gradient(135deg, #f4f7f9ff 0%, #ecf6f9ff 100%)", // Gradient
            color: "#0c0c0cff", // Text color
            boxShadow: "0 8px 16px rgba(0,0,0,0.3)", // Shadow for depth
          },
        }}
      >
        <Typography fontWeight={700} mb={1} sx={{ color: "#08166aff" }}>
          Role Access Information
        </Typography>

        <Box sx={{ fontSize: 13, lineHeight: 2 }}>
          <Typography component="span" sx={{ color: "#d32f2f", fontSize: 14,fontWeight: "bold" }}>
            Admin
          </Typography>
          – Full access, manage users, edit roles, delete, activate & deactivate
          users.
          <br />
          <Typography component="span" sx={{ color: "#1976d2",fontSize: 14,fontWeight: "bold" }}>
            APPContractingFocal
          </Typography>
          – Full access except Delete & change APP Focal user.
          <br />
          <Typography component="span" sx={{ color: "#388e3c",fontSize: 14,fontWeight: "bold" }}>
            APPFocal
          </Typography>
          – View-only access and export.
          <br />
          <Typography component="span" sx={{ color: "#f57c00",fontSize: 14,fontWeight: "bold" }}>
            APPFocal-Write
          </Typography>
          – Can update only APP Focal user and manage users.
        </Box>
      </Popover>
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
