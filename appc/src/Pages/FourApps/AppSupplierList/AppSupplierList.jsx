import { useEffect, useState } from "react";
import { ModuleRegistry } from "ag-grid-community";
import { AllCommunityModule } from "ag-grid-community";
import "ag-grid-community/styles/ag-theme-alpine.css";
import "../../../Theme/ag-grid-custom-theme.css";
import { Stack } from "@mui/material";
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

ModuleRegistry.registerModules([AllCommunityModule]);

export default function AppList() {
  const [loading] = useState(false);
  const [rowData, setRowData] = useState();
  const [openForm, setOpenForm] = useState(false);
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedCount, setSelectedCount] = useState(0);
  const [openMassUpload, setOpenMassUpload] = useState(false);
  const tableRef = useRef(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editRow, setEditRow] = useState(null);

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

  const handleAddVendor = (vals) => {
    // Map form values to grid row shape
    const newRow = {
      actions: "",
      status: "New",
      modifyByFocal: vals.focal4 || vals.focal3 || "",
      vendorCode: vals.vendorCode,
      vendorName: vals.vendorName || "Paradigm Manufacturing Incorporated", // placeholder until real lookup
      vendorStatus: "Active", // could derive later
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
      globalPaceActivePn: vals.globalPaceWorkable || "",
      globalPaceWorkable: vals.globalPaceWorkable || "",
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
      direction="column"
      height={"100%"}
      borderRadius={2}
      overflow="hidden"
      boxShadow={3}
    >
      <FlipHeader
        flipped={bulkMode}
        autoHeight={true}
        front={
          <Toolbar
            onAddClick={handleAddClick}
            onEnterBulkMode={handleEnterBulkMode}
            onMassUploadClick={handleOpenMassUpload}
          />
        }
        back={
          <BulkAction
            selectedCount={selectedCount}
            onDelete={() => {}}
            onDeactivate={() => {}}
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
      {/* add dialog */}
      <AddDialog
        open={openForm}
        onClose={handleCloseForm}
        onAdd={handleAddVendor}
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
