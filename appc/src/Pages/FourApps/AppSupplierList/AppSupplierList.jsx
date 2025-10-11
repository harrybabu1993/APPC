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
      modifyByFocal: vals.APP_Contracting_Focal || "",
      VendorCode: vals.VendorCode,
      vendorName: vals.vendorName || "Paradigm Manufacturing Incorporated", // placeholder until real lookup
      vendorStatus: "Active", // could derive later
      plant:
        (Array.isArray(vals.Plant)
          ? vals.Plant[0]
          : vals.Plant?.values?.[0]) || "",
      uniqueId: `${(Array.isArray(vals.Plant) ? vals.Plant[0] : "") || ""}${
        vals.VendorCode
      }`,
      agreementSigned: {
        pace: vals.Pace_CWID ? "Yes" : "No",
        dash: vals.Dash_CWID ? "Yes" : "No",
      },
      oaNo: "",
      paceSaNo: "",
      pace2SaNo: "",
      dashSaNo: "",
      gstStatus: vals.GST_Agency_Status || "",
      App_Focal: vals.App_Focal || "",
      sam: vals.SAMEmail ? vals.SAMEmail.split("@")[0] : "",
      sbm: vals.SBMEmail ? vals.SBMEmail.split("@")[0] : "",
      Region: vals.Region,
      Location: vals.Location,
      paceLt: Object.values(vals.paceLT || {})
        .filter(Boolean)
        .join(", "),
      dashLt: Object.values(vals.dashLT || {})
        .filter(Boolean)
        .join(", "),
      Pace_Workable_Status: vals.Pace_Workable_Status,
      Dash_Workable_Status: vals.Dash_Workable_Status,
      Global_Pace_Eligibility: vals.Global_Pace_Eligibility || "",
      Consigned: vals.Consigned,
      serializationSupplier: vals.serializationSupplier,
      Short_name_for_amendement: vals.Short_name_for_amendement,
      Docusign: vals.Docusign,
      Pace_CWID: vals.Pace_CWID,
      Dash_CWID: vals.Dash_CWID,
      Pace_liability_Term: vals.Pace_liability_Term,
      Dash_liability_Term: vals.Dash_liability_Term,
      pact: "",
      Comments: vals.Comments,
      App_Focal2: vals.App_Focal || "",
      Strategy_Segment: vals.Strategy_Segment || "",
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
