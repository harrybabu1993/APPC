import { useState } from "react";
import { AgGridReact } from "ag-grid-react";
import { ModuleRegistry } from "ag-grid-community";
import { AllCommunityModule } from "ag-grid-community";
import "ag-grid-community/styles/ag-theme-alpine.css";
import { gridTheme } from "../Styles/GridTheme";
import CloseIcon from "@mui/icons-material/Close";
import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import {
  AddCircleRounded,
  DeleteForever,
  FileDownload,
  FileUploadTwoTone,
  SearchRounded,
} from "@mui/icons-material";
import VendorForm from "../Pages/VendorForm";

// Register all community features
ModuleRegistry.registerModules([AllCommunityModule]);

export default function AppList() {
  const [loading, setLoading] = useState(false);
  const [rowData, setRowData] = useState(staticData);
  const [openForm, setOpenForm] = useState(false);
  const wrapIfLong = (params) => {
    if (params.value && params.value.length > 8) {
      return { whiteSpace: "normal", lineHeight: "1.5" };
    }
    return {
      overflow: "hidden",
      textOverflow: "ellipsis",
    };
  };
  // Column Definitions
  const columnDefs = [
    {
      headerName: "Vendor Code",
      field: "vendorCode",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "Vendor Name",
      field: "vendorName",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "Vendor Status",
      field: "vendorStatus",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "Plant",
      field: "plant",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "Unique ID",
      field: "uniqueId",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "PACE/DASH Agreement Signed",
      field: "agreementSigned",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "OA #",
      field: "oaNo",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "PACE SA #",
      field: "paceSaNo",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "PACE2 SA#",
      field: "pace2SaNo",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "DASH SA #",
      field: "dashSaNo",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "4060 GST Agency Status",
      field: "gstStatus",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "APP Contracting Focal",
      field: "appFocal",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    { headerName: "SAM", field: "sam", cellStyle: wrapIfLong, minWidth: 100 },
    { headerName: "SBM", field: "sbm", cellStyle: wrapIfLong, minWidth: 100 },
    {
      headerName: "Region",
      field: "region",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "Supplier Shipping Location",
      field: "shippingLocation",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "PACE LT",
      field: "paceLt",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "DASH LT",
      field: "dashLt",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "PACE Workable Status",
      field: "paceWorkableStatus",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "DASH Workable Status",
      field: "dashWorkableStatus",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "Global PACE w/ Active PN",
      field: "globalPaceActivePn",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "Global PACE Workable",
      field: "globalPaceWorkable",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "Consigned",
      field: "consigned",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "Serialization Supplier",
      field: "serializationSupplier",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "Short Name for Amendment",
      field: "shortNameAmendment",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "Docusign Yes/No",
      field: "docusign",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "PACE CWID",
      field: "paceCwid",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "DASH CWID",
      field: "dashCwid",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "PACE Liability Term",
      field: "paceLiability",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "DASH Liability Term",
      field: "dashLiability",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "PACT Yes/No",
      field: "pact",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "Comments",
      field: "comments",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "APP Focal",
      field: "appFocal2",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
    {
      headerName: "Strategy Segment",
      field: "strategySegment",
      cellStyle: wrapIfLong,
      minWidth: 100,
    },
  ];

  const handleAddClick = () => {
    setOpenForm(true);
  };

  const handleCloseForm = () => {
    setOpenForm(false);
  };

  return (
    <Stack direction="column" gap={1}>
      {/* Toolbar */}
      <Stack
        direction="row"
        gap={1}
        flex={1}
        justifyContent="space-between"
        sx={{ backgroundColor: "#fbfbfbff" }}
      >
        <Stack direction="row" spacing={1}>
          <Stack direction="row" sx={{ borderRight: "1px solid" }}>
            <Button
              color="primary"
              onClick={handleAddClick}
              size="small"
              sx={{
                flexDirection: "column",
                borderRadius: "50%",
                p: 0,
              }}
            >
              <AddCircleRounded />
              <Typography
                variant="caption"
                color="primary"
                sx={{ fontWeight: 600 }}
              >
                Add
              </Typography>
            </Button>
            <Button
              color="primary"
              // onClick={onClick}
              size="small"
              sx={{
                flexDirection: "column",
                borderRadius: "50%",
                p: 0,
                color: "red",
              }}
            >
              <DeleteForever />
              <Typography
                variant="caption"
                color="primary"
                sx={{ fontWeight: 500, color: "red" }}
              >
                Delete
              </Typography>
            </Button>
          </Stack>
          <Button
            color="primary"
            // onClick={onClick}
            size="small"
            sx={{
              flexDirection: "column",
              borderRadius: "50%",
              p: 0,
            }}
          >
            <FileUploadTwoTone />
            <Typography
              variant="caption"
              color="primary"
              sx={{ fontWeight: 600 }}
            >
              Mass Upload
            </Typography>
          </Button>
          <Button
            color="primary"
            // onClick={onClick}
            size="small"
            sx={{
              flexDirection: "column",
              borderRadius: "50%",
              p: 0,
            }}
          >
            <FileDownload />
            <Typography
              variant="caption"
              color="primary"
              sx={{ fontWeight: 600 }}
            >
              Export
            </Typography>
          </Button>
        </Stack>

        <Stack direction="row" alignItems="flex-end" spacing={1}>
          {/* Vendor ID as TextField */}
          <TextField
            label="Vendor ID"
            variant="outlined"
            size="small"
            placeholder="Enter Vendor ID"
            sx={{ minWidth: 180 }}
          />

          {/* Vendor Name as Select */}
          <FormControl variant="outlined" size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Vendor Name</InputLabel>
            <Select label="Vendor Name">
              <MenuItem value="">
                <em>Select Vendor Name</em>
              </MenuItem>

              <MenuItem value="Paradigm Manufacturing Incorp...">
                Paradigm Manufacturing
              </MenuItem>
            </Select>
          </FormControl>

          {/* SAM as Select */}
          <FormControl variant="outlined" size="small" sx={{ minWidth: 180 }}>
            <InputLabel>SAM</InputLabel>
            <Select label="SAM">
              <MenuItem value="">
                <em>Select SAM</em>
              </MenuItem>

              <MenuItem value="SAM1">SAM1</MenuItem>
            </Select>
          </FormControl>

          {/* Contracting Focal as Select */}
          <FormControl variant="outlined" size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Contracting Focal</InputLabel>
            <Select label="Contracting Focal">
              <MenuItem value="">
                <em>Select Contracting Focal</em>
              </MenuItem>

              <MenuItem value="Focal1">Focal1</MenuItem>
            </Select>
          </FormControl>

          <Button
            sx={{ textTransform: "none", fontSize: "12px", fontWeight: "550" }}
            variant="outlined"
            color="secondary"
          >
            <SearchRounded />
          </Button>
          <Button
            sx={{ textTransform: "none", fontSize: "12px", fontWeight: "550" }}
            variant="contained"
            color="primary"
          >
            Advanced Filter
          </Button>
        </Stack>
      </Stack>

      {/* ag-Grid Table */}
      <Stack
        className="ag-theme-quartz dark-grid-theme"
        style={{ height: "70vh", width: "100%" }}
      >
        <AgGridReact
          theme={gridTheme}
          rowData={rowData}
          columnDefs={columnDefs}
          pagination={true}
          paginationPageSize={20}
          loading={loading}
          paginationPageSizeSelector={[20, 30, 40, 50]}
          suppressCellFocus={true}
          enableCellTextSelection
          defaultColDef={{
            flex: 1,
            resizable: true,
            sortable: true,
            wrapText: true,
            autoHeight: true,
            wrapHeaderText: true,
            autoHeaderHeight: true,
            suppressColumnsToolPanel: true,
            headerClass: "custom-header",
          }}
        />
      </Stack>

      <Dialog open={openForm} maxWidth="lg" fullWidth>
        <DialogTitle>
          {/* Header */}
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{
              bgcolor: "#196e93ff",
              color: "white",
              px: 2,
              py: 1,
              
            }}
          >
            <Typography variant="h6">Add Vendor</Typography>
            <Button onClick={handleCloseForm} sx={{ color: "white" }}>
              <CloseIcon />
            </Button>
          </Stack>
        </DialogTitle>
        <DialogContent>
          <VendorForm onClose={handleCloseForm} />
        </DialogContent>
      </Dialog>
    </Stack>
  );
}

// Sample row data
const staticData = [
  {
    vendorCode: "V123",
    vendorName: "ABC Supplier",
    vendorStatus: "Active",
    plant: "Plant1",
    uniqueId: "UID001",
    agreementSigned: "Yes",
    oaNo: "OA123",
    paceSaNo: "PSA456",
    pace2SaNo: "P2SA789",
    dashSaNo: "DSA321",
    gstStatus: "Approved",
    appFocal: "John Doe",
    sam: "Sam1",
    sbm: "Sbm1",
    region: "APAC",
    shippingLocation: "Singapore",
    paceLt: "5 Days",
    dashLt: "7 Days",
    paceWorkableStatus: "Workable",
    dashWorkableStatus: "Pending",
    globalPaceActivePn: "Yes",
    globalPaceWorkable: "Yes",
    consigned: "No",
    serializationSupplier: "Yes",
    shortNameAmendment: "Amend1",
    docusign: "Yes",
    paceCwid: "CWID001",
    dashCwid: "CWID002",
    paceLiability: "12 Months",
    dashLiability: "18 Months",
    pact: "Yes",
    comments: "Sample Comment",
    appFocal2: "Jane Smith",
    strategySegment: "Segment1",
  },
];
