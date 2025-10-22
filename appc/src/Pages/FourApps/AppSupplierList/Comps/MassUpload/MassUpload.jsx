import Button from "@mui/material/Button";
import { Box, Stack, Typography, Link as MuiLink } from "@mui/material";
import BigDrawer from "../../../../../components/Shared/BigDrawer";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import { useRef, useState } from "react";
import { columnDefs } from "../../AppSupplierData";
import Table from "../Table";
import { Server } from "../../../../../../public/Environment/Server";
import { Urls } from "../../../../../../public/Environment/Urls";

export default function MassUploadDialog({ open, onClose, onAdd, onReset }) {
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [rows, setRows] = useState([]);
  const [gridColumns, setGridColumns] = useState(columnDefs());
  const [stats, setStats] = useState({ total: 0 });
  const [loading, setLoading] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const gridApiRef = useRef(null);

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

    setLoading(true);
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
        alert(`Validation failed: ${err}`);
        setLoading(false);
        return;
      }

      const result = await response.json();
      const data = result?.Data || result;

      if (!Array.isArray(data) || data.length === 0) {
        alert("No valid data found in uploaded file.");
        setLoading(false);
        return;
      }

      // ✅ ONLY update row data
      setRows(data);
      setStats({ total: data.length });

      // Clear file after fetch
      setFile(null);
    } catch (err) {
      console.error("Fetch error:", err);
      alert("Something went wrong while fetching data.");
    } finally {
      setLoading(false);
    }
  };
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

  return (
    <BigDrawer
      open={open}
      onClose={handleClose}
      title="Mass Upload Vendors"
      actions={[
        <Button
          key="add"
          variant="contained"
          color="primary"
          onClick={() => onAdd?.(rows)}
          sx={{ borderRadius: 3 }}
          disabled={!rows.length}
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
            <Typography variant="body2" sx={{ fontWeight: 600, fontSize: 12 }}>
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
              disabled={!file || loading}
            >
              {loading ? "Fetching..." : "Fetch"}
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
            loading={loading}
            bulkMode={true}
            gridApiRef={gridApiRef}
            defaultSelectAll
            onSelectionChanged={(count, selected) => {
              setSelectedRows(selected || []);
            }}
          />
        </Box>
      </Box>
    </BigDrawer>
  );
}
