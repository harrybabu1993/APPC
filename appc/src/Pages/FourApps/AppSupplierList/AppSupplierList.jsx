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
import { Server } from "../../../../public/Environment/Server";
import { Urls } from "../../../../public/Environment/Urls";

ModuleRegistry.registerModules([AllCommunityModule]);

export default function AppList() {
  const [loading, setLoading] = useState(false);
  const [rowData, setRowData] = useState();
  const [openForm, setOpenForm] = useState(false);
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedCount, setSelectedCount] = useState(0);
  const [openMassUpload, setOpenMassUpload] = useState(false);
  const tableRef = useRef(null);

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
      />
      {/* add dialog */}
      <AddDialog
        open={openForm}
        onAdd={() => {
          /* TODO: implement form add */
        }}
        onReset={() => {
          /* TODO: implement form reset */
        }}
        onClose={handleCloseForm}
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
    </Stack>
  );
}
