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
import { setLoading, setNotification } from "../../../Services/service";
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
  const [openMassUpload, setOpenMassUpload] = useState(false);
  const tableRef = useRef(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editRow, setEditRow] = useState(null);
  const [moreFiltersOpen, setMoreFiltersOpen] = useState(false);
  const [moreFiltersPinned, setMoreFiltersPinned] = useState(false);
  const panelRef = useRef(null);

  const GetAPPCSupplierList = async () => {
    setLoading(true);

    try {
      const response = await fetch(
        `${Server.URL}${Urls.APPCSupplierList.GetAPPCSupplierList}`,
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
          setOriginalData(data);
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

  //Update the Status
  function UpdateStatus(uniqueID, newStatus) {
    console.log("CALLED UPDATE SUPPLIER STATUS");
    setLoading(true);

    const fetchData = async () => {
      const response = await fetch(
        `${Server.URL}${Urls.APPCSupplierList.UpdateStatus}`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            UniqueID: uniqueID,
            Status: newStatus,
          }),
        }
      );

      if (response.statusText === "OK") {
        setLoading(false);
        response.text().then((text) => {
          setNotification({ open: true, message: text, type: "success" });
          // 🔄 Optionally reload data table
          GetAPPCSupplierList();
        });
      } else {
        setLoading(false);
        response.text().then((text) => {
          console.error(text);
          setNotification({ open: true, message: text, type: "error" });
        });
      }
    };

    fetchData().catch((error) => {
      setLoading(false);
      console.error(error);
      setNotification({ open: true, message: error.message, type: "error" });
    });
  }

  //Delete the row data
  function deleteSupplier(uniqueID) {
    console.log("CALLED DELETE SUPPLIER");
    setLoading(true);

    const fetchData = async () => {
      const response = await fetch(
        `${Server.URL}${Urls.APPC.DeleteSupplier}/${uniqueID}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.statusText === "OK") {
        setLoading(false);
        response.text().then((text) => {
          setNotification({ open: true, message: text, type: "success" });
          GetAPPCSupplierList(); // refresh table after deletion
        });
      } else {
        setLoading(false);
        response.text().then((text) => {
          console.error(text);
          setNotification({ open: true, message: text, type: "error" });
        });
      }
    };

    fetchData().catch((error) => {
      setLoading(false);
      console.error(error);
      setNotification({ open: true, message: error.message, type: "error" });
    });
  }

  useEffect(() => {
    GetAPPCSupplierList();
  }, []);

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

  const handleSelectionChanged = (count) => {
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
      if (filterAgreement) {
        const agreementObj = getField(r, [
          "agreementSigned",
          "pace_dash_agreement_signed",
          "paceDashAgreementSigned",
        ]);
        let hasAgreement = false;
        if (agreementObj == null) {
          hasAgreement = false;
        } else if (typeof agreementObj === "string") {
          hasAgreement = agreementObj
            .toLowerCase()
            .includes(filterAgreement.toLowerCase());
        } else if (typeof agreementObj === "object") {
          const pace = String(
            agreementObj.pace ||
              agreementObj.PACE ||
              agreementObj.pace_signed ||
              ""
          );
          const dash = String(
            agreementObj.dash ||
              agreementObj.DASH ||
              agreementObj.dash_signed ||
              ""
          );
          hasAgreement = [pace, dash].some(
            (v) => v && v.toLowerCase().includes(filterAgreement.toLowerCase())
          );
        }
        if (!hasAgreement) return false;
      }

      // Global PACE Eligibility
      if (filterGlobalPace) {
        const gp = String(
          getField(r, [
            "Global_Pace_Eligibility",
            "globalPaceEligibility",
            "globalPace",
          ]) || ""
        );
        if (!gp.toLowerCase().includes(filterGlobalPace.toLowerCase()))
          return false;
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

  const handleAddVendor = (vals) => {
    const newRow = {
      actions: "",
      status: "New",
      modifyByFocal: vals.focal4 || vals.focal3 || "",
      vendorCode: vals.vendorCode,
      vendorName: vals.vendorName || "Paradigm Manufacturing Incorporated",
      vendorStatus: "Active",
      plant:
        (Array.isArray(vals.plants)
          ? vals.plants[0]
          : vals.plants?.values?.[0]) || "",
      uniqueId: `${(Array.isArray(vals.plants) ? vals.plants[0] : "") || ""}${
        vals.vendorCode
      }`,
      agreementSigned: {
        pace: vals.paceCwid ? "Yes" : "No",
        dash: vals.dashCwid ? "Yes" : "No",
      },
      oaNo: "",
      paceSaNo: "",
      pace2SaNo: "",
      dashSaNo: "",
      gstStatus: vals.gst4060 || "",
      appFocal: vals.appFocal || "",
      sam: vals.samEmail ? vals.samEmail.split("@")[0] : "",
      sbm: vals.sbmEmail ? vals.sbmEmail.split("@")[0] : "",
      region: vals.region,
      shippingLocation: vals.shippingLocation,
      paceLt: Object.values(vals.paceLT || {})
        .filter(Boolean)
        .join(", "),
      dashLt: Object.values(vals.dashLT || {})
        .filter(Boolean)
        .join(", "),
      paceWorkableStatus: vals.paceWorkable,
      dashWorkableStatus: vals.dashWorkable,
      globalPaceEligibility: vals.globalPaceEligibility || "",
      consigned: vals.consigned,
      serializationSupplier: vals.serializationSupplier,
      shortNameAmendment: vals.shortNameAmendment,
      docusign: vals.docusign,
      paceCwid: vals.paceCwid,
      dashCwid: vals.dashCwid,
      paceLiability: vals.paceLiability,
      dashLiability: vals.dashLiability,
      pact: "",
      comments: vals.comments,
      appFocal2: vals.appFocal || "",
      strategySegment: vals.strategySegment || "",
    };
    setRowData((prev) => [newRow, ...prev]);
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
              onAddClick={handleAddClick}
              onEnterBulkMode={handleEnterBulkMode}
              onMassUploadClick={handleOpenMassUpload}
              onMoreFiltersClick={handleOpenMoreFilters}
              hideFilters={moreFiltersOpen}
            />
          }
          back={
            <BulkAction
              selectedCount={selectedCount}
              onDelete={() => {deleteSupplier}}
              onDeactivate={() => {UpdateStatus}}
              onActivate={() =>{UpdateStatus}}
              onClose={handleExitBulkMode}
            />
          }
        />

        {/* ag-Grid Table */}
        <Table
          ref={tableRef}
          rowData={rowData}
          columnDefs={columnDefs}
          loading={loading}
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
          {/* simple header with close */}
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
            {/* Title */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Box
                component="span"
                sx={{ fontWeight: 600, color: "#fff", fontSize: 16 }}
              >
                More Filters
              </Box>
            </Box>
            {/* Icons */}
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
          {/* filter content area (scrollable) */}
          <Stack
            direction="column"
            sx={{ p: 2, gap: 1, overflow: "auto", flex: 1 }}
          >
            <Box>
              <InputLabel sx={{ mb: 0.5, color: "#747779", fontSize: 12 }}>
                Vendor IDs :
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
                label="SAP Vendor Name"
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
                <MenuItem value="" sx={{ fontSize: 12 }}>
                  Select
                </MenuItem>
                <MenuItem value="Paradigm" sx={{ fontSize: 12 }}>
                  Paradigm Manufacturing
                </MenuItem>
                <MenuItem value="Altamira" sx={{ fontSize: 12 }}>
                  Altamira Materials
                </MenuItem>
                <MenuItem value="ACECO" sx={{ fontSize: 12 }}>
                  ACECO Precision
                </MenuItem>
              </Select>
            </FormControl>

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
                label="SAM"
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
                <MenuItem value="" sx={{ fontSize: 12 }}>
                  Select
                </MenuItem>
                <MenuItem value="SAM1" sx={{ fontSize: 12 }}>
                  SAM1
                </MenuItem>
                <MenuItem value="SAM2" sx={{ fontSize: 12 }}>
                  SAM2
                </MenuItem>
                <MenuItem value="SAM3" sx={{ fontSize: 12 }}>
                  SAM3
                </MenuItem>
              </Select>
            </FormControl>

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
                label="Contracting Focal"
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
                <MenuItem value="" sx={{ fontSize: 12 }}>
                  Select
                </MenuItem>
                <MenuItem value="F1" sx={{ fontSize: 12 }}>
                  Focal1
                </MenuItem>
                <MenuItem value="F2" sx={{ fontSize: 12 }}>
                  Focal2
                </MenuItem>
              </Select>
            </FormControl>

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
                label="Plant"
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
                <MenuItem value="" sx={{ fontSize: 12 }}>
                  Select
                </MenuItem>
                <MenuItem value="PlantA" sx={{ fontSize: 12 }}>
                  Plant A
                </MenuItem>
                <MenuItem value="PlantB" sx={{ fontSize: 12 }}>
                  Plant B
                </MenuItem>
              </Select>
            </FormControl>

            <FormControl
              fullWidth
              size="small"
              sx={{ bgcolor: "#fff", borderRadius: 1 }}
            >
              <InputLabel sx={{ color: "#747779", fontSize: 12 }}>
                PACE/DASH Agr Signed
              </InputLabel>
              <Select
                value={filterAgreement}
                label="PACE/DASH Agr Signed"
                onChange={(e) => setFilterAgreement(e.target.value)}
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
                <MenuItem value="" sx={{ fontSize: 12 }}>
                  Select
                </MenuItem>
                <MenuItem value="Yes" sx={{ fontSize: 12 }}>
                  Yes
                </MenuItem>
                <MenuItem value="No" sx={{ fontSize: 12 }}>
                  No
                </MenuItem>
              </Select>
            </FormControl>

            <FormControl
              fullWidth
              size="small"
              sx={{ bgcolor: "#fff", borderRadius: 1 }}
            >
              <InputLabel sx={{ color: "#747779", fontSize: 12 }}>
                Global PACE Workable
              </InputLabel>
              <Select
                value={filterGlobalPace}
                label="Global PACE Workable"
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
                <MenuItem value="" sx={{ fontSize: 12 }}>
                  Select
                </MenuItem>
                <MenuItem value="Yes" sx={{ fontSize: 12 }}>
                  Yes
                </MenuItem>
                <MenuItem value="No" sx={{ fontSize: 12 }}>
                  No
                </MenuItem>
              </Select>
            </FormControl>
          </Stack>

          {/* action bar fixed at bottom */}
          <Box
            sx={{
              p: 2,
              borderTop: "1px solid rgba(0,0,0,0.08)",
            }}
          >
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
        onAdd={handleAddVendor}
        GetAPPCSupplierList={GetAPPCSupplierList}
      />
      {/* mass upload dialog */}
      <MassUploadDialog
        open={openMassUpload}
        onClose={handleCloseMassUpload}
        onAdd={() => {
          /* TODO: implement mass add */
        }}
        onReset={() => {
          /* TODO: implement mass reset */
        }}
      />

      {/* Edit Drawer placeholder (to be implemented) */}
      <EditVendorDrawer
        open={editOpen}
        row={editRow}
        onClose={handleCloseEdit}
        onApply={handleApplyEdit}
      />
    </Stack>
  );
}
