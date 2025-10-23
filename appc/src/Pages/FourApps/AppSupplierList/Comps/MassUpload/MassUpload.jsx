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
  TableHead,
  TableCell,
  TableRow,
  TableBody,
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
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false);
  const [duplicateMessage, setDuplicateMessage] = useState("");
  const [duplicateRows, setDuplicateRows] = useState([]);

  const handleChooseClick = () => {
    // Clear previous selection before opening file dialog
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    fileInputRef.current?.click();
  };

  const handleFileSelect = (files) => {
    const selectedFile = files?.[0];
    if (!selectedFile) return;

    const name = selectedFile.name.toLowerCase();
    if (!name.endsWith(".xlsx")) {
      alert("Please upload only .xlsx files");
      return;
    }

    setFile(selectedFile);
  };

  const handleFetch = async () => {
    if (!file) {
      alert("Please choose an Excel file before fetching");
      return;
    }

    setFetching(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        `${Server.URL}${Urls.APPCSupplierList.UploadExcelFile}`,
        {
          method: "POST",
          body: formData,
          credentials: "include",
        }
      );

      if (!response.ok) {
        const err = await response.text();
        setNotification({
          open: true,
          message: err,
          type: "error",
        });
        setFetching(false);
        return;
      }

      const result = await response.json();
      const data = result?.Data || result;

      if (!Array.isArray(data) || data.length === 0) {
        setNotification({
          open: true,
          message: "No valid data found in uploaded file.",
          type: "warning",
        });
        setFetching(false);
        return;
      }

      // ✅ ONLY update row data
      setRows(data);
      setStats({ total: data.length });

      // Clear file after fetch
      setFile(null);
    } catch (err) {
      console.error("Fetch error:", err);
      setNotification({
        open: true,
        message: err.message,
        type: "error",
      });
    } finally {
      setFetching(false);
    }
  };

  // const handleFetch = async () => {
  //   if (!file) {
  //     setNotification({
  //       open: true,
  //       message: "Please choose an Excel file before fetching",
  //       type: "warning",
  //     });
  //     return;
  //   }

  //   setFetching(true);

  //   try {
  //     const formData = new FormData();
  //     formData.append("file", file);

  //     const response = await fetch(
  //       `${Server.URL}${Urls.APPCSupplierList.UploadExcelFile}`,
  //       {
  //         method: "POST",
  //         body: formData,
  //         credentials: "include",
  //       }
  //     );

  //     if (response.statusText === "OK") {
  //       const result = await response.json();

  //       let data = [];
  //       if (Array.isArray(result)) data = result;
  //       else if (Array.isArray(result?.Data)) data = result.Data;
  //       else if (Array.isArray(result?.Table)) data = result.Table;

  //       if (!Array.isArray(data) || data.length === 0) {
  //         setNotification({
  //           open: true,
  //           message: "No valid data found in uploaded file.",
  //           type: "warning",
  //         });
  //       } else {
  //         // ✅ Detect if it's just vendor+plant (duplicate case)
  //         const sample = data[0];
  //         const keys = sample ? Object.keys(sample) : [];

  //         if (
  //           keys.length === 2 &&
  //           keys.includes("VendorCD") && // or VendorCode depending on API
  //           keys.includes("Plant")
  //         ) {
  //           // Build a message showing all duplicate combinations
  //           const duplicateList = data
  //             .map((row) => `${row.Plant}${row.VendorCD || row.VendorCode} `)
  //             .join(", "); // You can use \n for multiline in dialog

  //           setNotification({
  //             open: true,
  //             message: `The following Vendor + Plant combinations already exist: ${duplicateList}. Please check and re-upload.`,
  //             type: "error",
  //           });
  //         } else {
  //           // ✅ Normal valid data case
  //           setRows(data);
  //           setStats({ total: data.length });

  //           setNotification({
  //             open: true,
  //             message: "File validated successfully!",
  //             type: "success",
  //           });

  //           // Optionally reload supplier list
  //           // GetAPPCSupplierList();
  //         }
  //       }

  //       setFile(null);
  //     } else {
  //       const errMsg = await response.text();
  //       setNotification({
  //         open: true,
  //         message: `Validation failed: ${errMsg}`,
  //         type: "error",
  //       });
  //     }
  //   } catch (err) {
  //     console.error("Fetch error:", err);
  //     setNotification({
  //       open: true,
  //       message: "Something went wrong while fetching data.",
  //       type: "error",
  //     });
  //   } finally {
  //     setFetching(false);
  //   }
  // };

  const handleReset = () => {
    setRows([]);
    setGridColumns(columnDefs()); // call function
    setStats({ total: 0 });
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    onReset?.();
  };

  const handleClose = () => {
    setRows([]);
    setGridColumns(columnDefs()); // call function
    setStats({ total: 0 });
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    onClose?.();
  };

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
          return;
        });
      }
    } catch (error) {
      console.error(error);
      setNotification({ open: true, message: error.message, type: "error" });
    } finally {
      setLoading(false);
    }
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
            Add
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
            {/* Template download */}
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
                <Stack
                  direction="row"
                  spacing={0.5}
                  alignItems="center"
                  sx={{ cursor: "pointer", fontSize: 12 }}
                >
                  <DownloadOutlinedIcon fontSize="small" color="primary" />
                  <MuiLink
                    href="./Files/Vendors_MassUpload_Template.xlsx"
                    download="Vendors_MassUpload_Template.xlsx"
                    underline="always"
                    color="primary.main"
                    sx={{ fontWeight: 600 }}
                  >
                    Template
                  </MuiLink>
                </Stack>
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
                onClick={handleFetch}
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
          <Box sx={{ flex: 1, minHeight: 0, mt: 1 }}>
            <Table
              rowData={rows}
              columnDefs={gridColumns}
              bulkMode={true}
              gridApiRef={gridApiRef}
              defaultSelectAll
              onSelectionChanged={() => {
                const selectedNodes =
                  gridApiRef.current?.getSelectedNodes() || [];
                const selectedData = selectedNodes.map((node) => node.data);
                setSelectedRows(selectedData);
              }}
            />
          </Box>
        </Box>
      </BigDrawer>
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle sx={{ background: "#0d94aeff", color: "#fff" }}>
          Confirmation
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to add {selectedRows.length} selected record
            {selectedRows.length > 1 ? "s" : ""}?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setConfirmOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={() => {
              handleAddSelected(); // call your existing API function
              setConfirmOpen(false); // close dialog
            }}
          >
            Yes, Add
          </Button>
        </DialogActions>
      </Dialog>
      {/* Duplicate dialog box */}
      <Dialog
        open={duplicateDialogOpen}
        onClose={() => setDuplicateDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h6" color="error">
            Duplicate Entries Found
          </Typography>
        </DialogTitle>

        <DialogContent>
          <Typography sx={{ mb: 2 }}>{duplicateMessage}</Typography>

          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: "bold" }}>Vendor Code</TableCell>
                <TableCell sx={{ fontWeight: "bold" }}>Plant</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {duplicateRows.map((row, index) => (
                <TableRow key={index}>
                  <TableCell>{row.VendorCD}</TableCell>
                  <TableCell>{row.Plant}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setDuplicateDialogOpen(false)}
            variant="contained"
            color="primary"
          >
            OK
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
