import Button from "@mui/material/Button";
import {
  Box,
  Stack,
  Typography,
  Link as MuiLink,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  Switch,
  Radio,
} from "@mui/material";
import BigDrawer from "../../../../../components/Shared/BigDrawer";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import { useRef, useState } from "react";
import { columnDefs } from "../../AppSupplierData";
import Table from "../Table";
import { Server } from "../../../../../../public/Environment/Server";
import { Urls } from "../../../../../../public/Environment/Urls";
import { setLoading, setNotification } from "../../../../../Services/service";
import useUser from "../../../../../UserProvider/useUser";

export default function MassUploadDialog({
  open,
  onClose,
  onAdd,
  onReset,
  GetAPPCSupplierList,
}) {
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [rows, setRows] = useState([]);
  const [gridColumns, setGridColumns] = useState(columnDefs());
  const [stats, setStats] = useState({ total: 0 });
  const [fetching, setFetching] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const gridApiRef = useRef(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const user = useUser();

  // New states for mode and template
  const [updateMode, setUpdateMode] = useState(false); // false = insert, true = update
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [templateLocked, setTemplateLocked] = useState(false);

  const onClickFetch = () => {
    if (!updateMode && (user.isAdmin || user.isContractingFocal)) {
      // INSERT MODE
      handleFetch();
    } else if (
      updateMode &&
      ((selectedTemplate === "Contracting" && user.isAdmin) ||
        user.isContractingFocal)
    ) {
      // UPDATE MODE
      handleUpdateFetch();
    } else if (
      (updateMode && selectedTemplate === "APP" && user.isAdmin) ||
      user.isFocalWrite
    ) {
      handleAPPFocalFetch();
    }
  };

  const onClickAdd = () => {
    if (!updateMode && (user.isAdmin || user.isContractingFocal)) {
      // INSERT MODE
      handleAddSelected();
    } else if (
      updateMode &&
      ((selectedTemplate === "Contracting" && user.isAdmin) ||
        user.isContractingFocal)
    ) {
      // UPDATE MODE
      handleUpdateMassUpload();
    } else if (
      (updateMode && selectedTemplate === "APP" && user.isAdmin) ||
      user.isFocalWrite
    ) {
      handleUpdateMassUpload();
    }
    setConfirmOpen(false);
  };

  const handleChooseClick = () => {
    // Clear previous selection before opening file dialog
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    fileInputRef.current?.click();
  };

  // -------------------------------File Selection Validation---------------------------------//
  // const handleFileSelect = (files) => {
  //   const selectedFile = files?.[0];
  //   if (!selectedFile) return;

  //   const name = selectedFile.name.toLowerCase();
  //   if (!name.endsWith(".xlsx")) {
  //     setNotification({
  //       open: true,
  //       message: "Please upload only .xlsx files.",
  //       type: "warning",
  //     });
  //     return;
  //   }

  //   // Validation for selected template and uploaded file
  //   if (updateMode && selectedTemplate) {
  //     if (
  //       selectedTemplate === "Contracting" &&
  //       name.includes("app focal template")
  //     ) {
  //       setNotification({
  //         open: true,
  //         message:
  //           "Uploaded file is not a Contracting Focal Template. Please upload the correct template.",
  //         type: "error",
  //       });
  //       return;
  //     }

  //     if (selectedTemplate === "APP" && name.includes("contracting focal")) {
  //       setNotification({
  //         open: true,
  //         message:
  //           "Uploaded file is not an APP Focal Template. Please upload the correct template.",
  //         type: "error",
  //       });
  //       return;
  //     }
  //   }
  //    if (!updateMode) {
  //     if (
  //       selectedFile === "Contracting" &&
  //       name.includes("app focal template")
  //     ) {
  //       setNotification({
  //         open: true,
  //         message:
  //           "Uploaded file is not a Contracting Focal Template. Please upload the correct template.",
  //         type: "error",
  //       });
  //       return;
  //     }

  //     if (selectedFile === "APP" && name.includes("contracting focal")) {
  //       setNotification({
  //         open: true,
  //         message:
  //           "Uploaded file is not an APP Focal Template. Please upload the correct template.",
  //         type: "error",
  //       });
  //       return;
  //     }
  //   }

  //   setFile(selectedFile);
  // };
  const handleFileSelect = (files) => {
    const selectedFile = files?.[0];
    if (!selectedFile) return;

    const name = selectedFile.name.toLowerCase();

    // Only allow .xlsx
    if (!name.endsWith(".xlsx")) {
      setNotification({
        open: true,
        message: "Please upload only .xlsx files.",
        type: "warning",
      });
      return;
    }

    // -------------------- VALIDATION FOR UPDATE MODE -------------------- //
    if (updateMode && selectedTemplate) {
      if (
        selectedTemplate === "Contracting" &&
        name.includes("app focal template")
      ) {
        setNotification({
          open: true,
          message:
            "Uploaded file is not a Contracting Focal Template. Please upload the correct template.",
          type: "error",
        });
        return;
      }

      if (selectedTemplate === "APP" && name.includes("contracting focal")) {
        setNotification({
          open: true,
          message:
            "Uploaded file is not an APP Focal Template. Please upload the correct template.",
          type: "error",
        });
        return;
      }
    }

    // -------------------- VALIDATION FOR INSERT MODE -------------------- //
    if (!updateMode) {
      if (user?.isAdmin || user?.isContractingFocal) {
        // Default: Contracting Focal Template
        if (name.includes("app focal")) {
          setNotification({
            open: true,
            message:
              "Uploaded file is not a Contracting Focal Template. Please upload the correct template.",
            type: "error",
          });
          return;
        }
      }

      if (user?.isFocalWrite) {
        // Default: APP Focal Template
        if (name.includes("contracting focal")) {
          setNotification({
            open: true,
            message:
              "Uploaded file is not an APP Focal Template. Please upload the correct template.",
            type: "error",
          });
          return;
        }
      }
    }

    // If all good ✅
    setFile(selectedFile);
    if (updateMode && selectedTemplate) {
      setTemplateLocked(true);
    }
  };

  //-----------------------------------------------Fetching data from Excel to Grid---------------------------//
  //-----------------------------------------------Contracting Insert Fetch--------------------------------------//
  const handleFetch = async () => {
    // 🧠 Restriction based on role and template selection
    if (user?.isAdmin && updateMode && !selectedTemplate) {
      setNotification({
        open: true,
        message: "Please select a template before uploading.",
        type: "warning",
      });
      return;
    }

    if (!file) {
      setNotification({
        open: true,
        message: "Please choose an Excel file before uploading.",
        type: "warning",
      });
      return;
    }

    // Additional restriction for role-based upload logic
    if (user?.isFocalWrite && updateMode === false) {
      setNotification({
        open: true,
        message: "Focal Write role can only upload in update mode.",
        type: "error",
      });
      return;
    }

    setFetching(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        `${Server.URL}${Urls.APPCSupplierList.MassuploadInsertValidation}`,
        {
          method: "POST",
          body: formData,
          credentials: "include",
        }
      );

      if (response.ok) {
        const result = await response.json();
        if (Array.isArray(result) && result.length > 0) {
          setRows(result);
          setStats({ total: result.length });
        }
      } else {
        const data = await response.json();
        const errMsg = (
          <>
            {data.message}
            {Array.isArray(data.errors) &&
              data.errors.map((item, i) => (
                <Stack direction="row" key={i}>
                  Vendor Code : {item.VendorCD}, Plant : {item.Plant}
                </Stack>
              ))}
          </>
        );
        setNotification({
          open: true,
          message: errMsg || "Upload failed",
          type: "error",
        });
        setFile(null);
      }
    } catch (err) {
      console.error("Upload error:", err);
      setNotification({
        open: true,
        message: err.message || "Something went wrong during upload.",
        type: "error",
      });
    } finally {
      setFetching(false);
    }
  };

  //---------------------------MassUpload ADD --------------------------------------//
  const handleAddSelected = async () => {
    if (!selectedRows.length) return;

    const body = {
      TempIds: selectedRows?.map((row) => row.Temp_Id).join("|"),
      GUID: selectedRows?.map((row) => row.GUID)[0],
    };

    setLoading(true);
    try {
      const response = await fetch(
        `${Server.URL}${Urls.APPCSupplierList.InsertMassUpload}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          credentials: "include",
        }
      );
      if (response.ok) {
        setLoading(false);
        response.text().then((text) => {
          setNotification({ open: true, message: text, type: "success" });
        });
        handleClose();
        handleReset();
        GetAPPCSupplierList();
      } else {
        setLoading(false);
        response.text().then((text) => {
          setNotification({ open: true, message: text, type: "error" });
        });
      }
    } catch (error) {
      console.error(error);
      setNotification({ open: true, message: error.message, type: "error" });
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------- UPDATE MODE FETCH ---------------------------- //
  const handleUpdateFetch = async () => {
    if (!file) {
      setNotification({
        open: true,
        message: "Please choose an Excel file before uploading.",
        type: "warning",
      });
      return;
    }

    setFetching(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        `${Server.URL}${Urls.APPCSupplierList.MassuploadCFUpdateValidation}`,
        {
          method: "POST",
          body: formData,
          credentials: "include",
        }
      );

      if (response.ok) {
        const result = await response.json();
        if (Array.isArray(result) && result.length > 0) {
          setRows(result);
          setStats({ total: result.length });
        }
      } else {
        const data = await response.json();
        const errMsg = (
          <>
            {data.message}
            {Array.isArray(data.errors) &&
              data.errors.map((item, i) => (
                <Stack direction="row" key={i}>
                  Vendor Code : {item.VendorCD}, Plant : {item.Plant}
                </Stack>
              ))}
          </>
        );
        setNotification({
          open: true,
          message: errMsg || "Update Fetch failed",
          type: "error",
        });
        setFile(null);
      }
    } catch (err) {
      console.error("Update fetch error:", err);
      setNotification({
        open: true,
        message: err.message || "Something went wrong during update fetch.",
        type: "error",
      });
    } finally {
      setFetching(false);
    }
  };

  // ---------------------------- UPDATE MASS UPLOAD (Contracting) ---------------------------- //
  const handleUpdateMassUpload = async () => {
    if (!selectedRows.length) return;

    const body = {
      TempIds: selectedRows?.map((row) => row.Temp_Id).join("|"),
      GUID: selectedRows?.map((row) => row.GUID)[0],
    };

    setLoading(true);
    try {
      const response = await fetch(
        `${Server.URL}${Urls.APPCSupplierList.UpdateMassUpload}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          credentials: "include",
        }
      );
      if (response.ok) {
        response.text().then((text) => {
          setNotification({ open: true, message: text, type: "success" });
        });
        handleClose();
        handleReset();
        GetAPPCSupplierList();
      } else {
        response.text().then((text) => {
          setNotification({ open: true, message: text, type: "error" });
        });
      }
    } catch (error) {
      console.error(error);
      setNotification({ open: true, message: error.message, type: "error" });
    } finally {
      setLoading(false);
    }
  };

  // ---------------------------- APP FOCAL UPDATE ---------------------------- //
  const handleAPPFocalFetch = async () => {
    if (!file) {
      setNotification({
        open: true,
        message: "Please choose an Excel file before uploading.",
        type: "warning",
      });
      return;
    }

    setFetching(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        `${Server.URL}${Urls.APPCSupplierList.APPFUpdateValidation}`,
        {
          method: "POST",
          body: formData,
          credentials: "include",
        }
      );

      if (response.ok) {
        const result = await response.json();
        if (Array.isArray(result) && result.length > 0) {
          setRows(result);
          setStats({ total: result.length });
        }
      } else {
        const data = await response.json();
        const errMsg = (
          <>
            {data.message}
            {Array.isArray(data.errors) &&
              data.errors.map((item, i) => (
                <Stack direction="row" key={i}>
                  Vendor Code : {item.VendorCD}, Plant : {item.Plant}
                </Stack>
              ))}
          </>
        );
        setNotification({
          open: true,
          message: errMsg || "Update Fetch failed",
          type: "error",
        });
        setFile(null);
      }
    } catch (err) {
      console.error("Update fetch error:", err);
      setNotification({
        open: true,
        message: err.message || "Something went wrong during update fetch.",
        type: "error",
      });
    } finally {
      setFetching(false);
    }
  };

  //-------------------------------------------RESET && CLOSE-----------------------------------------//
  const handleReset = () => {
    setRows([]);
    setUpdateMode(false);
    setSelectedTemplate(null);
    setGridColumns(columnDefs());
    setStats({ total: 0 });
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    onReset?.();
    setTemplateLocked(false);
  };

  const handleClose = () => {
    setRows([]);
    setUpdateMode(false);
    setSelectedTemplate(null);
    setGridColumns(columnDefs());
    setStats({ total: 0 });
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    onClose?.();
    setTemplateLocked(false);
  };

  return (
    <>
      <BigDrawer
        open={open}
        onClose={handleClose}
        title="Mass Upload Vendors"
        actions={[
          <Button
            key="add"
            variant="contained"
            color="primary"
            onClick={() => setConfirmOpen(true)}
            sx={{ borderRadius: 3 }}
            disabled={selectedRows.length === 0}
          >
            {updateMode ? "Update" : "Add"}
          </Button>,
          <Button
            key="reset"
            variant="outlined"
            color="primary"
            onClick={handleReset}
            sx={{ borderRadius: 3, backgroundColor: "#f8f8f8" }}
          >
            Reset
          </Button>,
          <Button
            key="close"
            variant="outlined"
            color="primary"
            onClick={handleClose}
            sx={{ borderRadius: 3, backgroundColor: "#f8f8f8" }}
          >
            Close
          </Button>,
        ]}
      >
        <Box
          sx={{
            height: "100%",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Stack spacing={1} sx={{ px: 1, pt: 1 }}>
            {/* Template and toggle */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Typography
                variant="body2"
                sx={{ fontWeight: 600, fontSize: 12 }}
              >
                Download Template:
              </Typography>

              <Stack direction="row" spacing={2} alignItems="center">
                {/* ADMIN ROLE */}
                {user?.isAdmin && (
                  <>
                    {/* Mode toggle */}
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                        Insert
                      </Typography>
                      <Switch
                        size="small"
                        checked={updateMode}
                        onChange={(e) => {
                          const { checked } = e.target;
                          setUpdateMode(checked);
                          setSelectedTemplate(checked ? "Contracting" : null);
                        }}
                      />
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                        Update
                      </Typography>
                    </Stack>

                    {!updateMode ? (
                      // INSERT: Only Contracting Focal Template
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <DownloadOutlinedIcon
                          fontSize="small"
                          color="primary"
                        />
                        <MuiLink
                          href="./Files/Contracting Focal Template.xlsx"
                          download="Contracting Focal Template.xlsx"
                          underline="always"
                          color="primary.main"
                          sx={{ fontWeight: 600, fontSize: 12 }}
                        >
                          Contracting Focal Template
                        </MuiLink>
                      </Stack>
                    ) : (
                      // UPDATE: Both templates with radio
                      <Stack direction="row" spacing={3} alignItems="center">
                        {/* Contracting Focal */}
                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={0.5}
                        >
                          <Radio
                            size="small"
                            checked={selectedTemplate === "Contracting"}
                            onChange={() => setSelectedTemplate("Contracting")}
                            disabled={templateLocked}
                          />
                          <DownloadOutlinedIcon
                            fontSize="small"
                            color={
                              selectedTemplate &&
                              selectedTemplate !== "Contracting"
                                ? "disabled"
                                : "primary"
                            }
                          />
                          <MuiLink
                            href={
                              selectedTemplate === "Contracting"
                                ? "./Files/Contracting Focal Template.xlsx"
                                : undefined
                            }
                            download={
                              selectedTemplate === "Contracting"
                                ? "Contracting Focal Template.xlsx"
                                : undefined
                            }
                            underline="always"
                            color={
                              selectedTemplate &&
                              selectedTemplate !== "Contracting"
                                ? "text.disabled"
                                : "primary.main"
                            }
                            sx={{
                              fontWeight: 600,
                              fontSize: 12,
                              pointerEvents:
                                !selectedTemplate ||
                                selectedTemplate !== "Contracting"
                                  ? "none"
                                  : "auto",
                            }}
                          >
                            Contracting Focal Template
                          </MuiLink>
                        </Stack>

                        {/* APP Focal */}
                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={0.5}
                        >
                          <Radio
                            size="small"
                            checked={selectedTemplate === "APP"}
                            onChange={() => setSelectedTemplate("APP")}
                            disabled={templateLocked}
                          />
                          <DownloadOutlinedIcon
                            fontSize="small"
                            color={
                              selectedTemplate && selectedTemplate !== "APP"
                                ? "disabled"
                                : "primary"
                            }
                          />
                          <MuiLink
                            href={
                              selectedTemplate === "APP"
                                ? "./Files/APP Focal Template.xlsx"
                                : undefined
                            }
                            download={
                              selectedTemplate === "APP"
                                ? "APP Focal Template.xlsx"
                                : undefined
                            }
                            underline="always"
                            color={
                              selectedTemplate && selectedTemplate !== "APP"
                                ? "text.disabled"
                                : "primary.main"
                            }
                            sx={{
                              fontWeight: 600,
                              fontSize: 12,
                              pointerEvents:
                                !selectedTemplate || selectedTemplate !== "APP"
                                  ? "none"
                                  : "auto",
                              fontSize: 12,
                            }}
                          >
                            APP Focal Template
                          </MuiLink>
                        </Stack>
                      </Stack>
                    )}
                  </>
                )}

                {/* CONTRACTING FOCAL */}
                {user?.isContractingFocal && (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                        Insert
                      </Typography>
                      <Switch
                        size="small"
                        checked={updateMode}
                        onChange={(e) => setUpdateMode(e.target.checked)}
                      />
                      <Typography variant="caption" sx={{ fontWeight: 600 }}>
                        Update
                      </Typography>
                    </Stack>

                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <DownloadOutlinedIcon fontSize="small" color="primary" />
                      <MuiLink
                        href="./Files/Contracting Focal Template.xlsx"
                        download="Contracting Focal Template.xlsx"
                        underline="always"
                        color="primary.main"
                        sx={{ fontWeight: 600, fontSize: 12 }}
                      >
                        Contracting Focal Template
                      </MuiLink>
                    </Stack>
                  </Stack>
                )}

                {/* FOCAL WRITE */}
                {user?.isFocalWrite && (
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <DownloadOutlinedIcon fontSize="small" color="primary" />

                    <MuiLink
                      href="./Files/APP Focal Template.xlsx"
                      download="APP Focal Template.xlsx"
                      underline="always"
                      color="primary.main"
                      sx={{ fontWeight: 600, fontSize: 12 }}
                    >
                      APP Focal Template
                    </MuiLink>
                  </Stack>
                )}
              </Stack>
            </Box>

            {/* Upload area */}
            <Box
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileSelect(e.dataTransfer.files);
              }}
              sx={{
                border: "1.5px dashed",
                borderColor: "primary.main",
                borderRadius: 1,
                height: 100,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "#EAF6FF",
                position: "relative",
              }}
            >
              <Stack spacing={0.5} alignItems="center">
                <UploadFileOutlinedIcon sx={{ color: "primary.main" }} />
                <Typography variant="body2" sx={{ color: "text.primary" }}>
                  Drag & Drop or{" "}
                  <Box
                    component="span"
                    sx={{
                      color: "primary.main",
                      textDecoration: "underline",
                      cursor: "pointer",
                      fontWeight: 600,
                    }}
                    onClick={handleChooseClick}
                  >
                    Choose file
                  </Box>{" "}
                  to upload
                </Typography>
                <Typography variant="caption" sx={{ color: "text.primary" }}>
                  {file
                    ? `Selected file: ${file.name}`
                    : "(Only .xlsx file is allowed)"}
                </Typography>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx"
                  style={{ display: "none" }}
                  onChange={(e) => handleFileSelect(e.target.files)}
                />
              </Stack>

              <Button
                variant="contained"
                size="small"
                onClick={onClickFetch}
                sx={{
                  position: "absolute",
                  right: 16,
                  bottom: 16,
                  borderRadius: 2,
                  height: 28,
                }}
                disabled={!file || fetching}
              >
                {fetching ? "Fetching..." : "Fetch"}
              </Button>
            </Box>

            <Typography variant="caption" sx={{ mt: 0.5 }}>
              Total Records:{" "}
              <Box
                component="span"
                sx={{ color: "primary.main", fontWeight: 700 }}
              >
                {stats.total}
              </Box>
            </Typography>
          </Stack>

          {/* Table */}
          <Box sx={{ flex: 1, minHeight: 100, mt: 1 }}>
            <Table
              rowData={rows}
              columnDefs={columnDefs(undefined, user)}
              bulkMode={true}
              gridApiRef={gridApiRef}
              defaultSelectAll
              onSelectionChanged={() => {
                const selectedNodes =
                  gridApiRef.current?.getSelectedNodes() || [];
                const selectedData = selectedNodes.map((node) => node.data);
                setSelectedRows(selectedData);
              }}
              isFilters={false}
            />
          </Box>
        </Box>
      </BigDrawer>

      {/* Confirmation Dialog */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle sx={{ background: "#0d94aeff", color: "#fff" }}>
          {updateMode ? "Update Confirmation" : "Add Confirmation"}
        </DialogTitle>
        <DialogContent>
          <Typography>
            {updateMode
              ? `Are you sure you want to update ${
                  selectedRows.length
                } selected record${selectedRows.length > 1 ? "s" : ""}?`
              : `Are you sure you want to add ${
                  selectedRows.length
                } selected record${selectedRows.length > 1 ? "s" : ""}?`}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setConfirmOpen(false)}>
            Cancel
          </Button>
          <Button variant="contained" onClick={onClickAdd}>
            {updateMode ? "Yes, Update" : "Yes, Add"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
