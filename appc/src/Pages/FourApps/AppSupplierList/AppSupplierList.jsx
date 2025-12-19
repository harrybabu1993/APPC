import { useEffect, useMemo, useState } from "react";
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
import FilterDropdown from "../../../components/Shared/FilterDropdown";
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
  InsertUserCount,
} from "../../../Services/service";
import { Server } from "../../../../public/Environment/Server";
import { Urls } from "../../../../public/Environment/Urls";
import useUser from "../../../UserProvider/useUser";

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
  const [appFocalOptions, setAppFocalOptions] = useState([]);
  const [vendorStatusOptions, setVendorStatusOptions] = useState([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const gridApiRef = useRef(null);
  const user = useUser();
  const [exportFileName, setExportFileName] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({
    open: false,
    status: null,
    ids: [],
  });
  const [quickFilter, setQuickFilter] = useState({
    isDeactive: false,
    isPACE: false,
    isDASH: false,
  });
  const [includeDeactivated, setIncludeDeactivated] = useState(false);

  // const [agreementOptions, setAgreementOptions] = useState([]);
  const globalPaceOptions = [
    "Eligible",
    "Eligible but not onboarded",
    "Not Eligible, POR not aligned",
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
        VendorCodes: filters.VendorCodes?.trim()
          ? filters.VendorCodes.split(/[,/\n]+/)
          : [],
        VendorNames: filters.VendorNames || [],
        SAMs: filters.SAMs || [],
        AppContractingFocals: filters.AppContractingFocals || [],
        Plants: filters.Plants || [],
        GlobalPaceEligibilitys: filters.GlobalPaceEligibilitys || [],
        AppFocals: filters.AppFocals || [],
        VendorStatuses: filters.VendorStatuses || [],
        AgreementOptions: filters.AgreementOptions || [],
        IncludeDeactive: quickFilter.isDeactive,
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
          setOriginalData(data.supplierList); // store full data
        }
        setRowData(data.supplierList); // bind to ag-Grid
        setExportFileName(data.exportFileName);
        // 🔽 Highlight previously edited row
        const lastID = localStorage.getItem("lastUpdatedRowID");

        // Make sure gridApi is available
        if (lastID && gridApiRef.current) {
          setTimeout(() => {
            gridApiRef.current.forEachNode((node) => {
              if (node.data?.UniqueID === lastID) {
                node.setSelected(true, true);
                gridApiRef.current.ensureIndexVisible(node.rowIndex, "middle");
              }
            });
          }, 0);
        }
      } else {
        const text = await response.text();
        setRowData([]);
        console.error(text);
        setNotification({ open: true, message: text, type: "error" });
        setExportFileName(null);
      }
    } catch (err) {
      console.error(err);
      setNotification({ open: true, message: err.message, type: "error" });
      setRowData([]);
      setExportFileName(null);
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

  useEffect(() => {
    GetAPPCSupplierList({}, false);
  }, []);
  useEffect(() => {
    InsertUserCount(); //log user visit
  }, []);

  useEffect(() => {
    GetAPPCSupplierList(filterForm, false);
  }, [quickFilter.isDeactive]);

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
    setAppFocalOptions(
      unique(originalData.map((r) => r.App_Focal || r.appFocal))
    );
    setVendorStatusOptions(
      unique(originalData.map((r) => r.VendorStatus || r.vendorStatus))
    );
    setPlantOptions(unique(originalData.map((r) => r.Plant || r.plant)));
    // setAgreementOptions(["Yes", "No"]);
  }, [originalData]);

  const filterData = useMemo(() => {
    if (!rowData) return [];
    return rowData.filter(
      (item) =>
        (!quickFilter.isDeactive ? item.Status === "Active" : true) &&
        (quickFilter.isPACE || quickFilter.isDASH
          ? (quickFilter.isPACE ? !!item.Pace_CWID?.trim() : false) ||
            (quickFilter.isDASH ? !!item.Dash_CWID?.trim() : false)
          : true)
    );
  }, [rowData, quickFilter]);

  const handleAddClick = () => {
    setOpenForm(true);
  };

  const handleCloseForm = () => {
    setOpenForm(false);
  };

  const handleEnterBulkMode = () => {
    if (tableRef.current) {
      tableRef.current.clearSelection();
    }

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

  const handleToggleDeactivated = () => {
    // localStorage.removeItem("lastUpdatedRowID");
    setQuickFilter((prev) => ({
      ...prev,
      isDeactive: !prev.isDeactive,
    }));
  };

  const handleClearTableFilters = () => {
    gridApiRef?.current?.setFilterModel(null);
    // setQuickFilter({
    //   isDeactive: false,
    //   isPACE: false,
    //   isDASH: false,
    // });
  };

  // Filter form state
  const [filterForm, setFilterForm] = useState(initialFilterForm);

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

  const handleSearch = () => {
    if (GetAPPCSupplierList) {
      const payload = {
        VendorCodes: filterForm.VendorCodes || "",
        VendorNames: filterForm.VendorNames
          ? Array.isArray(filterForm.VendorNames)
            ? filterForm.VendorNames
            : [filterForm.VendorNames]
          : [],
        SAMs: filterForm.SAMs
          ? Array.isArray(filterForm.SAMs)
            ? filterForm.SAMs
            : [filterForm.SAMs]
          : [],
        AppContractingFocals: filterForm.AppContractingFocals
          ? Array.isArray(filterForm.AppContractingFocals)
            ? filterForm.AppContractingFocals
            : [filterForm.AppContractingFocals]
          : [],
        Plants: filterForm.Plants || [],
        GlobalPaceEligibilitys: filterForm.GlobalPaceEligibilitys || [],
        AppFocals: filterForm.AppFocals || [],
        VendorStatuses: filterForm.VendorStatuses || [],
      };
      GetAPPCSupplierList(payload, true);
    }
  };

  const handleResetDefault = () => {
    setFilterForm(initialFilterForm);
    GetAPPCSupplierList();
    setQuickFilter({
      isDeactive: false,
      isDASH: false,
      isPACE: false,
    });
    // setRowData(originalData);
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
      sx={{ position: "relative" }}
    >
      {/* table */}
      <Stack direction="column" height={"100%"} sx={{ flex: 1, minWidth: 0 }}>
        <FlipHeader
          flipped={bulkMode}
          autoHeight={true}
          front={
            <Toolbar
              rowData={filterData}
              setRowData={setRowData}
              originalData={originalData}
              onAddClick={handleAddClick}
              onEnterBulkMode={handleEnterBulkMode}
              onMassUploadClick={handleOpenMassUpload}
              onMoreFiltersClick={handleOpenMoreFilters}
              GetAPPCSupplierList={GetAPPCSupplierList}
              hideFilters={moreFiltersOpen}
              gridApiRef={gridApiRef}
              includeDeactivated={includeDeactivated}
              setIncludeDeactivated={setIncludeDeactivated}
              quickFilter={quickFilter}
              setQuickFilter={setQuickFilter}
              exportFileName={exportFileName}
              handleResetDefault={handleResetDefault}
              filterForm={filterForm}
              setFilterForm={setFilterForm}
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
          rowData={filterData}
          filterData={filterData}
          columnDefs={columnDefs(GetAPPCSupplierList, user)}
          loading={loading}
          gridApiRef={gridApiRef}
          bulkMode={bulkMode}
          onSelectionChanged={handleSelectionChanged}
          context={{
            bulkMode,
            onEdit: (data, rowIndex) => handleEdit(data, rowIndex),
          }}
          includeDeactivated={quickFilter.isDeactive}
          onToggleDeactivated={handleToggleDeactivated}
          onClearTableFilters={handleClearTableFilters}
          isFilters={true}
        />
      </Stack>
      {/* morefilters side panel */}
      <ClickAwayListener onClickAway={handleClickAway}>
        <Stack
          ref={panelRef}
          direction="column"
          height={"100%"}
          sx={(theme) => ({
            position: "absolute",
            top: 0,
            right: 0,
            width: moreFiltersOpen ? "20%" : 0,
            maxWidth: 335,
            minWidth: 0,
            transition: "width 260ms ease-in-out, box-shadow 200ms",
            borderLeft: moreFiltersOpen ? "1px solid rgba(0,0,0,0.12)" : "none",
            overflow: "hidden",

            zIndex: theme.zIndex.drawer + 2,
            boxShadow: moreFiltersOpen
              ? "-6px 0 18px rgba(0,0,0,0.12)"
              : "none",
          })}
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
            sx={{
              p: 2,
              gap: 1,
              overflow: "auto",
              flex: 1,
              backgroundColor: "#fbfbfbff",
            }}
          >
            {/* Vendor IDs */}
            <Box>
              <InputLabel sx={{ mb: 0.5, color: "#747779", fontSize: 12 }}>
                Vendor Codes :
              </InputLabel>
              <TextareaAutosize
                aria-label="Vendor IDs"
                minRows={3}
                placeholder="Enter Vendor Code per line or comma separated"
                value={filterForm.VendorCodes}
                onChange={(e) =>
                  setFilterForm((prev) => ({
                    ...prev,
                    VendorCodes: e.target.value,
                  }))
                }
                style={{
                  width: "100%",
                  padding: 10,
                  borderRadius: 8,
                  border: "1px solid rgba(0,0,0,0.12)",
                  boxSizing: "border-box",
                  fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
                  background: "#F4FBFF",
                  resize: "vertical",
                  overflow: "auto",
                }}
              />
            </Box>

            {/* SAP Vendor Name (replaced with FilterDropdown) */}
            <Stack width="100%" display="flex" flexDirection="column" gap={1}>
              <FilterDropdown
                options={vendorNameOptions.map((v) => ({ label: v, value: v }))}
                placeholder="Vendor Name"
                value={filterForm.VendorNames}
                onChange={(val) =>
                  setFilterForm((prev) => ({ ...prev, VendorNames: val }))
                }
                width="100%"
                maxMenuHeight={300}
                maxTagChars={30}
              />

              {/* SAM */}
              <FilterDropdown
                options={samOptions
                  .slice() // create a copy to avoid mutating the original array
                  .sort((a, b) => a.localeCompare(b)) // sort alphabetically
                  .map((s) => ({ label: s, value: s }))}
                placeholder="SAM"
                value={filterForm.SAMs}
                onChange={(val) =>
                  setFilterForm((prev) => ({ ...prev, SAMs: val }))
                }
                width="100%"
                maxMenuHeight={240}
                maxTagChars={30}
              />

              {/* Contracting Focal */}

              <FilterDropdown
                options={focalOptions
                  .slice() // create a copy to avoid mutating the original array
                  .map((f) => f?.trim())
                  .filter((f) => f && f.length > 0)
                  .sort((a, b) => a.localeCompare(b)) // sort alphabetically
                  .map((f) => ({ label: f, value: f }))}
                placeholder=" APP Contracting Focal"
                value={filterForm.AppContractingFocals}
                onChange={(val) =>
                  setFilterForm((prev) => ({
                    ...prev,
                    AppContractingFocals: val,
                  }))
                }
                width="100%"
                maxMenuHeight={240}
                maxTagChars={30}
              />

              {/* Plant */}
              <FilterDropdown
                options={plantOptions.map((p) => ({ label: p, value: p }))}
                placeholder="Plant"
                value={filterForm.Plants}
                onChange={(val) =>
                  setFilterForm((prev) => ({ ...prev, Plants: val }))
                }
                width="100%"
                maxMenuHeight={240}
                maxTagChars={30}
              />

              {/* Global PACE */}
              <FilterDropdown
                options={globalPaceOptions.map((g) => ({ label: g, value: g }))}
                placeholder="Global PACE Eligibility"
                value={filterForm.GlobalPaceEligibilitys}
                onChange={(val) =>
                  setFilterForm((prev) => ({
                    ...prev,
                    GlobalPaceEligibilitys: val,
                  }))
                }
                width="100%"
                maxMenuHeight={240}
                maxTagChars={60}
              />
              <FilterDropdown
                // options={appFocalOptions.map((g) => ({ label: g, value: g }))}

                options={appFocalOptions
                  .slice() // create a copy to avoid mutating the original array
                  .map((f) => f?.trim())
                  .filter((f) => f && f.length > 0)
                  .sort((a, b) => a.localeCompare(b)) // sort alphabetically
                  .map((f) => ({ label: f, value: f }))}
                placeholder="APP Focal"
                value={filterForm.AppFocals}
                onChange={(val) =>
                  setFilterForm((prev) => ({
                    ...prev,
                    AppFocals: val,
                  }))
                }
                width="100%"
                maxMenuHeight={240}
                maxTagChars={60}
              />
              <FilterDropdown
                options={vendorStatusOptions.map((g) => ({
                  label: g,
                  value: g,
                }))}
                placeholder="Supplier Hierarchy Status"
                value={filterForm.VendorStatuses}
                onChange={(val) =>
                  setFilterForm((prev) => ({
                    ...prev,
                    VendorStatuses: val,
                  }))
                }
                width="100%"
                maxMenuHeight={240}
                maxTagChars={60}
              />
            </Stack>
          </Stack>

          {/* Action buttons */}
          <Box
            sx={{
              p: 2,
              borderTop: "1px solid rgba(0,0,0,0.08)",
              backgroundColor: "#fafafa",
            }}
          >
            <Box sx={{ display: "flex", gap: 1 }}>
              <Button
                variant="contained"
                color="primary"
                onClick={handleSearch}
                sx={{ flex: 1, whiteSpace: "nowrap", padding: 0 }}
              >
                Show Result
              </Button>
              <Button
                variant="outlined"
                color="primary"
                onClick={handleResetDefault}
                sx={{
                  padding: 0,
                  flex: 1,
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

const initialFilterForm = {
  VendorCodes: "",
  VendorNames: [],
  SAMs: [],
  AppContractingFocals: [],
  Plants: [],
  GlobalPaceEligibilitys: [],
  AppFocals: [],
  VendorStatuses: [],
};
