import { useEffect, useState } from "react";
import { ModuleRegistry, ValidationModule } from "ag-grid-community";
import { AllCommunityModule } from "ag-grid-community";
import "ag-grid-community/styles/ag-theme-alpine.css";
import "../../../Theme/ag-grid-custom-theme.css";
import {
  Stack,
  Box,
  TextareaAutosize,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  IconButton,
  ClickAwayListener,
  Dialog,
  DialogTitle,
  Typography,
  DialogActions,
  DialogContent,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PushPinOutlinedIcon from "@mui/icons-material/PushPinOutlined";
import PushPinIcon from "@mui/icons-material/PushPin";
import Toolbar from "./Comps/Toolbar";
import AddDialog from "./Comps/AddDialog/AddDialog";
import MassUploadDialog from "./Comps/MassUpload/MassUpload";
import Table from "./Comps/Table";
import BulkAction from "./Comps/BulkAction";
import FlipHeader from "./Comps/FlipHeader";
import { useRef } from "react";
import { columnDefs } from "./AppSupplierData";
import EditVendorDrawer from "./Comps/EditDialog/EditVendorDrawer";
import ConfirmDialog, {
  setLoading,
  setNotification,
  UpdateStatus,
} from "../../../Services/service";
import { Server } from "../../../../public/Environment/Server";
import { Urls } from "../../../../public/Environment/Urls";

ModuleRegistry.registerModules([AllCommunityModule, ValidationModule]);

export default function AppList() {
  const [loading] = useState(false);
  const [rowData, setRowData] = useState();
  const [originalData, setOriginalData] = useState(); // master copy of fetched data
  const [openForm, setOpenForm] = useState(false);
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedCount, setSelectedCount] = useState(0);
  const [selectedRows, setSelectedRows] = useState([]);
  const [openMassUpload, setOpenMassUpload] = useState(false);
  const tableRef = useRef(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editRow, setEditRow] = useState(null);
  const [moreFiltersOpen, setMoreFiltersOpen] = useState(false);
  const [moreFiltersPinned, setMoreFiltersPinned] = useState(false);
  const [vendorNameOptions, setVendorNameOptions] = useState([]);
  const [samOptions, setSamOptions] = useState([]);
  const [focalOptions, setFocalOptions] = useState([]);
  const [plantOptions, setPlantOptions] = useState([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const gridApiRef = useRef(null);
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    status: null,
    ids: [],
  });

  // const [agreementOptions, setAgreementOptions] = useState([]);
  const globalPaceOptions = [
    "Eligible",
    "Eligible but not onboarded",
    "Not Eligible,POR not aligned",
    "N/A, Non-PACE Supplier",
  ];
  const panelRef = useRef(null);

  //Update the Status

  const GetAPPCSupplierList = async (filters = {}, isSearch = false) => {
    setLoading(true);
    try {
      console.log(filters.VendorCodes);
      // Ensure each filter array exists, or send empty array
      const payload = {
        VendorCodes: !!filters.VendorCodes?.trim()
          ? filters.VendorCodes?.split(/[,/\n]+/)
          : [],
        VendorNames: filters.VendorNames || [],
        SAMs: filters.SAMs || [],
        AppContractingFocals: filters.AppContractingFocals || [],
        Plants: filters.Plants || [],
        GlobalPaceEligibilitys: filters.GlobalPaceEligibilitys || [],
      };

      const response = await fetch(
        `${Server.URL}${Urls.APPCSupplierList.GetAPPCSupplierList}`, // POST endpoint
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (!isSearch) {
          setOriginalData(data); // store full data
        }
        setRowData(data); // bind to ag-Grid
      } else {
        const text = await response.text();
        console.error(text);
        setNotification({ open: true, message: text, type: "error" });
      }
    } catch (err) {
      console.error(err);
      setNotification({ open: true, message: err.message, type: "error" });
    } finally {
      setLoading(false);
    }
  };

  //Handle status
  // function handleStatus(newStatus) {
  //   console.log("CALLED UPDATE SUPPLIER STATUS");
  //   let uniqueIDs = selectedRows.map((item) => item.UniqueID);
  //   if (selectedCount === 0) {
  //     setNotification({
  //       open: true,
  //       message: "No rows selected",
  //       type: "warning",
  //     });
  //     return;
  //   }
  //   UpdateStatus(newStatus, uniqueIDs, GetAPPCSupplierList);
  // }

  function handleStatus(newStatus) {
    if (selectedCount === 0) {
      setNotification({
        open: true,
        message: "No rows selected",
        type: "warning",
      });
      return;
    }

    const uniqueIDs = selectedRows.map((item) => item.UniqueID);

    // Open dialog with all info in one object
    setConfirmDialog({ open: true, status: newStatus, ids: uniqueIDs });
  }

  function handleConfirmStatus() {
    const { status, ids } = confirmDialog;
    setConfirmDialog({ ...confirmDialog, open: false }); // close dialog

    UpdateStatus(status, ids, GetAPPCSupplierList, setLoading, setNotification);
  }

  function handleCancelStatus() {
    setConfirmDialog({ ...confirmDialog, open: false }); // just close dialog
  }
  const handleDeleteClick = () => {
    if (selectedCount === 0) {
      setNotification({
        open: true,
        message: "No rows selected",
        type: "warning",
      });
      return;
    }
    setConfirmOpen(true); // open the custom dialog
  };

  const deleteSupplierConfirmed = async () => {
    setLoading(true);
    const UniqueID = selectedRows.map((item) => item.UniqueID);

    try {
      const response = await fetch(
        `${Server.URL}${Urls.APPCSupplierList.DeleteAPPCSupplier}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(UniqueID),
        }
      );

      const text = await response.text();

      if (response.ok) {
        setNotification({ open: true, message: text, type: "success" });
        GetAPPCSupplierList(); // refresh table
      } else {
        setNotification({ open: true, message: text, type: "error" });
      }
    } catch (error) {
      console.error(error);
      setNotification({ open: true, message: error.message, type: "error" });
    } finally {
      setLoading(false);
      setConfirmOpen(false); // close the dialog
    }
  };

  //Delete the row data
  // function deleteSupplier() {
  //   setLoading(true);
  //   console.log("CALLED DELETE SUPPLIER");
  //   if (selectedCount === 0) {
  //     setNotification({
  //       open: true,
  //       message: "No rows selected",
  //       type: "warning",
  //     });
  //     return;
  //   }
  //   let UniqueID = selectedRows.map((item) => item.UniqueID);

  //   if (confirm("Are you sure to delete selected record(s)?")) {
  //     const fetchData = async () => {
  //       const response = await fetch(
  //         `${Server.URL}${Urls.APPCSupplierList.DeleteAPPCSupplier}`,
  //         {
  //           method: "DELETE",
  //           credentials: "include",
  //           headers: {
  //             "Content-Type": "application/json",
  //           },
  //           body: JSON.stringify(UniqueID),
  //         }
  //       );

  //       if (response.statusText === "OK") {
  //         setLoading(false);
  //         response.text().then((text) => {
  //           setNotification({ open: true, message: text, type: "success" });
  //           GetAPPCSupplierList(); // refresh table after deletion
  //         });
  //       } else {
  //         setLoading(false);
  //         response.text().then((text) => {
  //           console.error(text);
  //           setNotification({ open: true, message: text, type: "error" });
  //         });
  //       }
  //     };

  //     fetchData().catch((error) => {
  //       setLoading(false);
  //       console.error(error);
  //       setNotification({ open: true, message: error.message, type: "error" });
  //     });
  //   }
  // }

  useEffect(() => {
    GetAPPCSupplierList({}, false);
  }, []);

  useEffect(() => {
    if (!originalData) return;

    const unique = (arr) => [...new Set(arr.filter(Boolean))];

    setVendorNameOptions(
      unique(originalData.map((r) => r.VendorName || r.vendorName))
    );

    setSamOptions(unique(originalData.map((r) => r.SAM || r.sam)));
    setFocalOptions(
      unique(
        originalData.map((r) => r.Pace_Dash_Contracting_Focal || r.appFocal)
      )
    );
    setPlantOptions(unique(originalData.map((r) => r.Plant || r.plant)));
    // setAgreementOptions(["Yes", "No"]);
  }, [originalData]);

  const handleAddClick = () => {
    setOpenForm(true);
  };

  const handleCloseForm = () => {
    setOpenForm(false);
  };

  const handleEnterBulkMode = () => {
    setBulkMode(true);
  };

  const handleExitBulkMode = () => {
    setBulkMode(false);
    setSelectedCount(0);
    if (tableRef.current) {
      tableRef.current.clearSelection();
    }
  };

  const handleSelectionChanged = (selected, count) => {
    console.log(selected);
    setSelectedRows(selected);
    setSelectedCount(count);
  };

  const handleOpenMassUpload = () => setOpenMassUpload(true);
  const handleCloseMassUpload = () => setOpenMassUpload(false);

  const handleOpenMoreFilters = () => setMoreFiltersOpen(true);
  const handleCloseMoreFilters = () => setMoreFiltersOpen(false);

  const handlePinning = () => setMoreFiltersPinned((p) => !p);

  const handleClickAway = (event) => {
    if (!moreFiltersOpen) return;
    if (event?.target?.closest?.("[data-morefilters-toggle]")) return;
    if (panelRef.current && panelRef.current.contains(event?.target)) return;
    if (!moreFiltersPinned) setMoreFiltersOpen(false);
  };

  // Filter form state
  const [filterVendorIds, setFilterVendorIds] = useState("");
  const [filterVendorName, setFilterVendorName] = useState("");
  const [filterSam, setFilterSam] = useState("");
  const [filterFocal, setFilterFocal] = useState("");
  const [filterPlant, setFilterPlant] = useState("");
  const [filterAgreement, setFilterAgreement] = useState("");
  const [filterGlobalPace, setFilterGlobalPace] = useState("");

  // Helper: safe getter for multiple possible key names
  const getField = (row, candidates) => {
    for (const k of candidates) {
      if (row == null) continue;
      if (
        Object.prototype.hasOwnProperty.call(row, k) &&
        row[k] !== undefined &&
        row[k] !== null
      )
        return row[k];
    }
    return undefined;
  };

  const applyFilters = () => {
    if (!originalData) return originalData;
    const vendorIds = (filterVendorIds || "")
      .split(/[,\n]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    return originalData.filter((r) => {
      if (vendorIds.length) {
        const code = String(
          getField(r, [
            "VendorCode",
            "vendorCode",
            "vendor_code",
            "Vendor_Code",
          ]) || ""
        ).trim();
        if (!vendorIds.includes(code)) return false;
      }

      // Vendor name
      if (filterVendorName) {
        const name = String(
          getField(r, ["VendorName", "vendorName", "vendor_name"]) || ""
        ).toLowerCase();
        if (!name.includes(filterVendorName.toLowerCase())) return false;
      }

      // SAM
      if (filterSam) {
        const sam = String(getField(r, ["SAM", "sam"]) || "");
        if (!sam.toLowerCase().includes(filterSam.toLowerCase())) return false;
      }

      // Focal
      if (filterFocal) {
        const focal = String(
          getField(r, [
            "Pace_Dash_Contracting_Focal",
            "appFocal",
            "App_Focal",
          ]) || ""
        );
        if (!focal.toLowerCase().includes(filterFocal.toLowerCase()))
          return false;
      }

      // Plant
      if (filterPlant) {
        const plant = String(getField(r, ["Plant", "plant"]) || "");
        if (!plant.toLowerCase().includes(filterPlant.toLowerCase()))
          return false;
      }

      // Agreement signed (PACE/DASH aggregated)
      // if (filterAgreement) {
      //   const agreementObj = getField(r, [
      //     "agreementSigned",
      //     "pace_dash_agreement_signed",
      //     "paceDashAgreementSigned",
      //   ]);
      //   let hasAgreement = false;
      //   if (agreementObj == null) {
      //     hasAgreement = false;
      //   } else if (typeof agreementObj === "string") {
      //     hasAgreement = agreementObj
      //       .toLowerCase()
      //       .includes(filterAgreement.toLowerCase());
      //   } else if (typeof agreementObj === "object") {
      //     const pace = String(
      //       agreementObj.pace ||
      //         agreementObj.PACE ||
      //         agreementObj.pace_signed ||
      //         ""
      //     );
      //     const dash = String(
      //       agreementObj.dash ||
      //         agreementObj.DASH ||
      //         agreementObj.dash_signed ||
      //         ""
      //     );
      //     hasAgreement = [pace, dash].some(
      //       (v) => v && v.toLowerCase().includes(filterAgreement.toLowerCase())
      //     );
      //   }
      //   if (!hasAgreement) return false;
      // }

      // Global PACE Eligibility
      if (filterGlobalPace) {
        const gp = String(
          getField(r, [
            "Global_Pace_Eligibility",
            "globalPaceEligibility",
            "globalPace",
          ]) || ""
        ).trim();
        if (gp.toLowerCase() !== filterGlobalPace.toLowerCase()) return false;
      }

      return true;
    });
  };

  const handleShowResult = () => {
    const filtered = applyFilters();
    setRowData(filtered);
    setMoreFiltersOpen(false);
  };

  const handleResetDefault = () => {
    setFilterVendorIds("");
    setFilterVendorName("");
    setFilterSam("");
    setFilterFocal("");
    setFilterPlant("");
    setFilterAgreement("");
    setFilterGlobalPace("");
    setRowData(originalData);
  };

  const handleEdit = (rowDataItem, rowIndex) => {
    setEditRow({ data: rowDataItem, index: rowIndex });
    setEditOpen(true);
  };

  const handleApplyEdit = (updated) => {
    setRowData((prev) =>
      prev.map((r, i) => (i === editRow.index ? { ...r, ...updated } : r))
    );
    setEditOpen(false);
    setEditRow(null);
  };

  const handleCloseEdit = () => {
    setEditOpen(false);
    setEditRow(null);
  };

  return (
    <Stack
      direction="row"
      height={"100%"}
      width={"100%"}
      borderRadius={2}
      overflow="hidden"
      boxShadow={3}
    >
      {/* table */}
      <Stack direction="column" height={"100%"} sx={{ flex: 1, minWidth: 0 }}>
        <FlipHeader
          flipped={bulkMode}
          autoHeight={true}
          front={
            <Toolbar
              rowData={rowData}
              setRowData={setRowData}
              originalData={originalData}
              onAddClick={handleAddClick}
              onEnterBulkMode={handleEnterBulkMode}
              onMassUploadClick={handleOpenMassUpload}
              onMoreFiltersClick={handleOpenMoreFilters}
              GetAPPCSupplierList={GetAPPCSupplierList}
              hideFilters={moreFiltersOpen}
              gridApiRef={gridApiRef}
            />
          }
          back={
            <BulkAction
              selectedCount={selectedCount}
              onDelete={handleDeleteClick}
              UpdateStatus={handleStatus}
              onClose={handleExitBulkMode}
            />
          }
        />

        {/* ag-Grid Table */}
        <Table
          ref={tableRef}
          rowData={rowData}
          columnDefs={columnDefs(GetAPPCSupplierList)}
          loading={loading}
          gridApiRef={gridApiRef}
          bulkMode={bulkMode}
          onSelectionChanged={handleSelectionChanged}
          context={{
            bulkMode,
            onEdit: (data, rowIndex) => handleEdit(data, rowIndex),
          }}
        />
      </Stack>
      {/* morefilters side panel */}
      <ClickAwayListener onClickAway={handleClickAway}>
        <Stack
          ref={panelRef}
          direction="column"
          height={"100%"}
          sx={{
            width: moreFiltersOpen ? "20%" : 0,
            maxWidth: 335,
            minWidth: 0,
            transition: "width 260ms ease-in-out",
            borderLeft: moreFiltersOpen ? "1px solid rgba(0,0,0,0.12)" : "none",
            overflow: "hidden",
            backgroundColor: (theme) => theme.palette.paleBlue,
          }}
        >
          {/* Header */}
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            sx={{
              backgroundColor: "primary.main",
              borderBottom: "1px solid rgba(0,0,0,0.08)",
              height: 35,
              paddingLeft: 2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Box
                component="span"
                sx={{ fontWeight: 600, color: "#fff", fontSize: 16 }}
              >
                More Filters
              </Box>
            </Box>
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <IconButton onClick={handlePinning} sx={{ color: "#fff" }}>
                {moreFiltersPinned ? <PushPinIcon /> : <PushPinOutlinedIcon />}
              </IconButton>
              <IconButton
                onClick={handleCloseMoreFilters}
                sx={{ color: "#fff" }}
                size="small"
              >
                <CloseIcon sx={{ color: "#fff" }} />
              </IconButton>
            </Box>
          </Stack>

          {/* Filter content area */}
          <Stack
            direction="column"
            sx={{ p: 2, gap: 1, overflow: "auto", flex: 1 }}
          >
            {/* Vendor IDs */}
            <Box>
              <InputLabel sx={{ mb: 0.5, color: "#747779", fontSize: 12 }}>
                Vendor Codes :
              </InputLabel>
              <TextareaAutosize
                aria-label="Vendor IDs"
                minRows={3}
                placeholder="Enter one vendor code per line or comma separated"
                value={filterVendorIds}
                onChange={(e) => setFilterVendorIds(e.target.value)}
                style={{
                  width: "100%",
                  padding: 10,
                  borderRadius: 8,
                  border: "1px solid rgba(0,0,0,0.12)",
                  boxSizing: "border-box",
                  fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
                  backgroundColor: "#ffffff",
                  resize: "vertical",
                  overflow: "auto",
                }}
              />
            </Box>

            {/* SAP Vendor Name */}
            <FormControl
              fullWidth
              size="small"
              sx={{ bgcolor: "#fff", borderRadius: 1 }}
            >
              <InputLabel sx={{ color: "#747779", fontSize: 12 }}>
                SAP Vendor Name
              </InputLabel>
              <Select
                value={filterVendorName}
                onChange={(e) => setFilterVendorName(e.target.value)}
                sx={{
                  bgcolor: "#fff",
                  borderRadius: 1,
                  fontSize: 12,
                  "& .MuiSelect-select": { fontSize: 12 },
                }}
                MenuProps={{
                  disablePortal: true,
                  PaperProps: { sx: { fontSize: 12 } },
                }}
              >
                <MenuItem value="">Select</MenuItem>
                {vendorNameOptions.map((name) => (
                  <MenuItem key={name} value={name}>
                    {name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* SAM */}
            <FormControl
              fullWidth
              size="small"
              sx={{ bgcolor: "#fff", borderRadius: 1 }}
            >
              <InputLabel sx={{ color: "#747779", fontSize: 12 }}>
                SAM
              </InputLabel>
              <Select
                value={filterSam}
                onChange={(e) => setFilterSam(e.target.value)}
                sx={{
                  bgcolor: "#fff",
                  borderRadius: 1,
                  fontSize: 12,
                  "& .MuiSelect-select": { fontSize: 12 },
                }}
                MenuProps={{
                  disablePortal: true,
                  PaperProps: { sx: { fontSize: 12 } },
                }}
              >
                <MenuItem value="">Select</MenuItem>
                {samOptions.map((sam) => (
                  <MenuItem key={sam} value={sam}>
                    {sam}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Contracting Focal */}
            <FormControl
              fullWidth
              size="small"
              sx={{ bgcolor: "#fff", borderRadius: 1 }}
            >
              <InputLabel sx={{ color: "#747779", fontSize: 12 }}>
                Contracting Focal
              </InputLabel>
              <Select
                value={filterFocal}
                onChange={(e) => setFilterFocal(e.target.value)}
                sx={{
                  bgcolor: "#fff",
                  borderRadius: 1,
                  fontSize: 12,
                  "& .MuiSelect-select": { fontSize: 12 },
                }}
                MenuProps={{
                  disablePortal: true,
                  PaperProps: { sx: { fontSize: 12 } },
                }}
              >
                <MenuItem value="">Select</MenuItem>
                {focalOptions.map((f) => (
                  <MenuItem key={f} value={f}>
                    {f}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Plant */}
            <FormControl
              fullWidth
              size="small"
              sx={{ bgcolor: "#fff", borderRadius: 1 }}
            >
              <InputLabel sx={{ color: "#747779", fontSize: 12 }}>
                Plant
              </InputLabel>
              <Select
                value={filterPlant}
                onChange={(e) => setFilterPlant(e.target.value)}
                sx={{
                  bgcolor: "#fff",
                  borderRadius: 1,
                  fontSize: 12,
                  "& .MuiSelect-select": { fontSize: 12 },
                }}
                MenuProps={{
                  disablePortal: true,
                  PaperProps: { sx: { fontSize: 12 } },
                }}
              >
                <MenuItem value="">Select</MenuItem>
                {plantOptions.map((p) => (
                  <MenuItem key={p} value={p}>
                    {p}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {/* Global PACE */}
            <FormControl
              fullWidth
              size="small"
              sx={{ bgcolor: "#fff", borderRadius: 1 }}
            >
              <InputLabel sx={{ color: "#747779", fontSize: 12 }}>
                Global PACE Eligibility
              </InputLabel>
              <Select
                value={filterGlobalPace}
                onChange={(e) => setFilterGlobalPace(e.target.value)}
                sx={{
                  bgcolor: "#fff",
                  borderRadius: 1,
                  fontSize: 12,
                  "& .MuiSelect-select": { fontSize: 12 },
                }}
                MenuProps={{
                  disablePortal: true,
                  PaperProps: { sx: { fontSize: 12 } },
                }}
              >
                <MenuItem value="">Select</MenuItem>
                {globalPaceOptions.map((g) => (
                  <MenuItem key={g} value={g}>
                    {g}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>

          {/* Action buttons */}
          <Box sx={{ p: 2, borderTop: "1px solid rgba(0,0,0,0.08)" }}>
            <Box sx={{ display: "flex", gap: 1 }}>
              <Button
                variant="contained"
                color="primary"
                onClick={handleShowResult}
                sx={{ flex: 1, padding: "0 1rem" }}
              >
                Show Result
              </Button>
              <Button
                variant="outlined"
                color="primary"
                onClick={handleResetDefault}
                sx={{
                  flex: 1,
                  padding: "0 0.5rem",
                  backgroundColor: "#fff",
                  "&:hover": { backgroundColor: "#f0f7fa" },
                }}
              >
                Reset Default
              </Button>
            </Box>
          </Box>
        </Stack>
      </ClickAwayListener>
      {/* add dialog */}
      <AddDialog
        open={openForm}
        onClose={handleCloseForm}
        GetAPPCSupplierList={GetAPPCSupplierList}
      />
      {/* mass upload dialog */}
      <MassUploadDialog
        open={openMassUpload}
        onClose={handleCloseMassUpload}
        GetAPPCSupplierList={GetAPPCSupplierList}
      />
      {/* Edit Drawer placeholder (to be implemented) */}
      <EditVendorDrawer
        open={editOpen}
        row={editRow}
        onClose={handleCloseEdit}
        onApply={handleApplyEdit}
        GetAPPCSupplierList={GetAPPCSupplierList}
      />
      <ConfirmDialog
        open={confirmDialog.open}
        title="Confirm Status Update"
        message={`Are you sure you want to update status to "${confirmDialog.status}" for ${confirmDialog.ids.length} row(s)?`}
        onConfirm={handleConfirmStatus}
        onCancel={handleCancelStatus}
      />
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle sx={{ background: "#ab303cff", color: "#fff" }}>
          Confirm Delete
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the selected {selectedCount}{" "}
            record(s)?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button
            color="error"
            variant="contained"
            onClick={deleteSupplierConfirmed}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
