import Button from "@mui/material/Button";
import { Box, Stack, Typography, Link as MuiLink } from "@mui/material";
import BigDrawer from "../../../../../components/Shared/BigDrawer";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import { useRef, useState, useCallback } from "react";
import Papa from "papaparse";
import Table from "../Table";
import { columnDefs } from "../../AppSupplierData";

export default function MassUploadDialog({ open, onClose, onAdd, onReset }) {
  const fileInputRef = useRef(null);
  const [rows, setRows] = useState([]);
  const [gridColumns, setGridColumns] = useState(columnDefs);
  const [stats, setStats] = useState({ total: 0, valid: 0, invalid: 0 });
  const [selectedRows, setSelectedRows] = useState([]);

  const handleChooseClick = () => fileInputRef.current?.click();

  const handleFiles = useCallback((fileList) => {
    if (!fileList || fileList.length === 0) return;
    const file = fileList[0];
    const name = file.name || "";
    const isCsv = name.toLowerCase().endsWith(".csv");
    if (!isCsv) {
      alert("Please upload a .csv file");
      return;
    }

    Papa.parse(file, {
      header: true,
      dynamicTyping: false,
      skipEmptyLines: true,
      complete: (results) => {
        const data = (results?.data || []).filter(Boolean);
        const fields = results?.meta?.fields || Object.keys(data[0] || {});

        // Helpers for column sizing and single-line cell style
        const singleLineStyle = () => ({
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        });

        const headerMinWidth = (header) => {
          if (!header) return 80;
          const base = Math.ceil(header.length * 9 + 28);
          return Math.max(80, Math.min(360, base));
        };

        // Generate ag-Grid column definitions from CSV headers with widths
        const generatedColsCore = (fields || []).map((f) => {
          const w = headerMinWidth(f);
          return {
            headerName: f,
            field: f,
            sortable: true,
            filter: true,
            floatingFilter: true,
            resizable: true,
            width: w,
            minWidth: w,
            flex: 0,
            cellStyle: singleLineStyle(),
          };
        });

        const actionsCol = {
          headerName: "",
          field: "actions",
          width: 40,
          minWidth: 40,
          maxWidth: 56,
          resizable: false,
          sortable: false,
          filter: false,
          suppressMenu: true,
        };

        const generatedCols = [actionsCol, ...generatedColsCore];

        setRows(data);
        setGridColumns(generatedCols.length > 0 ? generatedCols : columnDefs);

        const total = data.length;
        const firstKey = fields?.[0];
        const valid = firstKey
          ? data.filter((r) => (r?.[firstKey] ?? "").toString().trim() !== "")
              .length
          : total;
        const invalid = Math.max(total - valid, 0);
        setStats({ total, valid, invalid });
        setSelectedRows(data);
      },
      error: () => {
        alert("Failed to parse CSV. Please check the file and try again.");
      },
    });
  }, []);

  return (
    <BigDrawer
      open={open}
      onClose={onClose}
      title="Mass Upload Vendors"
      actions={[
        <Button
          variant="contained"
          color="primary"
          onClick={() => {
            const toUpload = selectedRows.length > 0 ? selectedRows : rows;
            onAdd?.(toUpload);
          }}
          sx={{ borderRadius: 3 }}
        >
          Add
        </Button>,
        <Button
          variant="outlined"
          color="primary"
          onClick={onReset}
          sx={{ borderRadius: 3, backgroundColor: "#f8f8f8" }}
        >
          Reset
        </Button>,
      ]}
    >
      <Box
        sx={{
          height: "100%",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Stack spacing={1} sx={{ px: 1, pt: 1 }}>
          {/* Top: Download Templates + links */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Typography
              variant="body2"
              sx={{ color: "custom.darkNavy", fontWeight: 600, fontSize: 12 }}
            >
              Download Templates :
            </Typography>
            <Stack direction="row" spacing={3} alignItems="center">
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
                  New Template
                </MuiLink>
              </Stack>
              <Stack
                direction="row"
                spacing={0.5}
                alignItems="center"
                sx={{ cursor: "pointer", fontSize: 12 }}
              >
                <DownloadOutlinedIcon fontSize="small" color="primary" />
                <MuiLink
                  underline="always"
                  color="primary.main"
                  sx={{ fontWeight: 600 }}
                >
                  Modify Template
                </MuiLink>
              </Stack>
            </Stack>
          </Box>

          {/* Middle: Upload area (100px height) */}
          <Box
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleFiles(e.dataTransfer.files);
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
              <Typography variant="caption" sx={{ color: "text.secondary" }}>
                (Only .csv file is allowed)
              </Typography>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                style={{ display: "none" }}
                onChange={(e) => handleFiles(e.target.files)}
              />
            </Stack>
          </Box>

          {/* Bottom: Stats row */}
          <Typography variant="caption" sx={{ color: "custom.darkNavy" }}>
            Total Records :{" "}
            <Box
              component="span"
              sx={{ color: "primary.main", fontWeight: 700 }}
            >
              {stats.total}
            </Box>{" "}
            | Valid Records :{" "}
            <Box
              component="span"
              sx={{ color: "success.main", fontWeight: 700 }}
            >
              {stats.valid}
            </Box>{" "}
            | Invalid Records :{" "}
            <Box component="span" sx={{ color: "error.main", fontWeight: 700 }}>
              {stats.invalid}
            </Box>
          </Typography>
        </Stack>

        {/* Table container  */}
        <Box sx={{ flex: 1, minHeight: 0, mt: 1 }}>
          <Table
            rowData={rows}
            columnDefs={gridColumns}
            loading={false}
            bulkMode={true}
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
