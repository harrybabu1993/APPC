import { useState } from "react";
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
import { columnDefs, staticData } from "./AppSupplierData";

ModuleRegistry.registerModules([AllCommunityModule]);

export default function AppList() {
  const [loading] = useState(false);
  const [rowData] = useState(staticData);
  const [openForm, setOpenForm] = useState(false);
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedCount, setSelectedCount] = useState(0);
  const [openMassUpload, setOpenMassUpload] = useState(false);
  const tableRef = useRef(null);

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
    // Clear all selections in the table
    if (tableRef.current) {
      tableRef.current.clearSelection();
    }
  };

  const handleSelectionChanged = (count) => {
    setSelectedCount(count);
  };

  const handleOpenMassUpload = () => setOpenMassUpload(true);
  const handleCloseMassUpload = () => setOpenMassUpload(false);

  return (
    <Stack
      direction="column"
      height={"100%"}
      borderRadius={2}
      overflow="hidden"
      boxShadow={3}
    >
      {/* Flip between Toolbar and BulkAction with a quick vertical flip */}
      <FlipHeader
        flipped={bulkMode}
        height={67}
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
            onDelete={() => {
              /* Delete handler here */
            }}
            onDeactivate={() => {
              /* Deactivate handler here */
            }}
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
      />
      {/* add dialog */}
      <AddDialog open={openForm} onClose={handleCloseForm} />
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
    </Stack>
  );
}
