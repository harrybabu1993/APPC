import { useState } from "react";
import { ModuleRegistry } from "ag-grid-community";
import { AllCommunityModule } from "ag-grid-community";
import "ag-grid-community/styles/ag-theme-alpine.css";
import "../../../Theme/ag-grid-custom-theme.css";
import { Stack } from "@mui/material";
import Toolbar from "./Comps/Toolbar";
import AddDialog from "./Comps/AddDialog";
import Table from "./Comps/Table";
import BulkAction from "./Comps/BulkAction";
import { useRef } from "react";
import { columnDefs, staticData } from "./AppSupplierData";

ModuleRegistry.registerModules([AllCommunityModule]);

export default function AppList() {
  const [loading] = useState(false);
  const [rowData] = useState(staticData);
  const [openForm, setOpenForm] = useState(false);
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedCount, setSelectedCount] = useState(0);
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
  };

  const handleSelectionChanged = (count) => {
    setSelectedCount(count);
  };

  return (
    <Stack direction="column" height={"100%"}>
      {/* Toolbar or Bulk Actions Bar */}
      {bulkMode ? (
        <BulkAction
          selectedCount={selectedCount}
          totalCount={rowData.length}
          onToggleAll={(checked) => {
            if (checked) tableRef.current?.selectAll();
            else tableRef.current?.clearSelection();
          }}
          onDelete={() => {
            /* wire delete handler here */
          }}
          onDeactivate={() => {
            /* wire deactivate handler here */
          }}
          onClose={handleExitBulkMode}
        />
      ) : (
        <Toolbar
          onAddClick={handleAddClick}
          onEnterBulkMode={handleEnterBulkMode}
        />
      )}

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
    </Stack>
  );
}
