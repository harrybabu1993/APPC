import React, {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  useEffect,
} from "react";
import { AgGridReact } from "ag-grid-react";
import { Box, Stack, Typography, Checkbox } from "@mui/material";
import { gridTheme } from "../../../../Styles/GridTheme";
import ActionCellRenderer from "./ActionCellRenderer";

// Custom header
const HeaderSelectAllRenderer = (props) => {
  const bulkMode = props?.context?.bulkMode;
  if (!bulkMode) return null;

  const api = props.api;
  let displayedCount = 0;
  api?.forEachNodeAfterFilterAndSort?.(() => {
    displayedCount += 1;
  });
  const selectedCount = api?.getSelectedRows?.()?.length || 0;
  const allChecked = displayedCount > 0 && selectedCount >= displayedCount;
  const indeterminate = selectedCount > 0 && selectedCount < displayedCount;

  const onToggle = (e) => {
    const checked = !!e.target.checked;
    api?.forEachNodeAfterFilterAndSort?.((node) => {
      node.setSelected(checked, true, true);
    });
    api?.refreshHeader();
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        p: 0,
        m: 0,
      }}
    >
      <Checkbox
        size="small"
        color="primary"
        checked={allChecked}
        indeterminate={indeterminate}
        onChange={onToggle}
        disableRipple
        inputProps={{ "aria-label": "Select all rows" }}
      />
    </Box>
  );
};

const Table = forwardRef(function Table(
  {
    rowData,
    columnDefs,
    loading,
    bulkMode = false,
    onSelectionChanged,
    defaultSelectAll = false,
  },
  ref
) {
  const gridApiRef = useRef(null);
  const gridColumnApiRef = useRef(null);
  const [hoveredRowId, setHoveredRowId] = useState(null);

  const effectiveColumnDefs = useMemo(() => {
    return (columnDefs || []).map((col) => {
      if (col.field === "actions") {
        return {
          ...col,
          checkboxSelection: !!bulkMode,
          headerCheckboxSelection: !!bulkMode,
          headerComponent: bulkMode ? HeaderSelectAllRenderer : undefined,
          suppressMenu: true,
          sortable: false,
          resizable: false,
          filter: false,
          cellRenderer: !bulkMode ? ActionCellRenderer : undefined,
        };
      }
      return col;
    });
  }, [bulkMode, columnDefs]);

  useImperativeHandle(ref, () => ({
    selectAll: () => gridApiRef.current?.selectAll(),
    clearSelection: () => gridApiRef.current?.deselectAll(),
    getSelectedCount: () => gridApiRef.current?.getSelectedRows()?.length || 0,
  }));

  useEffect(() => {
    gridApiRef.current?.refreshHeader();
  }, [bulkMode]);

  // Force refresh of the actions column cells when bulk mode toggles so the renderer hides/shows immediately
  useEffect(() => {
    const api = gridApiRef.current;
    if (!api) return;
    api.refreshCells({
      columns: ["actions"],
      force: true,
      suppressFlash: true,
    });
  }, [bulkMode]);

  // Select all rows by default when data changes (if enabled)
  useEffect(() => {
    const api = gridApiRef.current;
    if (!api) return;
    if (defaultSelectAll && bulkMode) {
      if (Array.isArray(rowData) && rowData.length > 0) {
        api.selectAll();
      } else {
        api.deselectAll();
      }
      api.refreshHeader();
    }
  }, [defaultSelectAll, bulkMode, rowData]);

  return (
    <Stack
      className={`ag-theme-quartz dark-grid-theme ${
        bulkMode ? "is-bulk-mode" : ""
      }`}
      style={{ height: "100%", width: "100%", position: "relative" }}
    >
      <AgGridReact
        theme={gridTheme}
        rowData={rowData}
        columnDefs={effectiveColumnDefs}
        rowSelection="multiple"
        suppressRowClickSelection={true}
        pagination={true}
        paginationPageSize={20}
        loading={loading}
        paginationPageSizeSelector={[20, 30, 40, 50]}
        suppressCellFocus={true}
        enableCellTextSelection
        context={{ bulkMode, hoveredRowId }}
        onGridReady={(params) => {
          gridApiRef.current = params.api;
          gridColumnApiRef.current = params.columnApi;
        }}
        onRowMouseEnter={(event) => {
          setHoveredRowId(event.node.id);
          gridApiRef.current?.refreshCells({
            columns: ["actions"],
            force: true,
            suppressFlash: true,
          });
        }}
        onRowMouseLeave={() => {
          setHoveredRowId(null);
          gridApiRef.current?.refreshCells({
            columns: ["actions"],
            force: true,
            suppressFlash: true,
          });
        }}
        onSelectionChanged={(params) => {
          const selected = params.api.getSelectedRows();
          onSelectionChanged?.(selected.length, selected);
          gridApiRef.current?.refreshHeader();
        }}
        defaultColDef={{
          flex: 1,
          resizable: true,
          sortable: true,
          wrapText: false,
          autoHeight: false,
          wrapHeaderText: true,
          autoHeaderHeight: true,
          suppressColumnsToolPanel: true,
          headerClass: "custom-header",
          floatingFilterComponentParams: { suppressFilterButton: true },
        }}
      />

      {/* Footer Summary Boxes */}
      <Box
        sx={{
          position: "absolute",
          bottom: 0,
          display: "flex",
          zIndex: 1000,
        }}
      >
        <Box
          sx={{
            backgroundColor: "primary.main",
            color: "white",
            padding: "8px 12px",
            fontSize: "12px",
            minWidth: "80px",
            textAlign: "center",
            height: "40px",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 0.5,
          }}
        >
          <Typography
            variant="caption"
            sx={{ fontSize: "10px", fontWeight: 400, lineHeight: 1 }}
          >
            PACE Supplier :
          </Typography>
          <Typography
            variant="body2"
            sx={{ fontSize: "16px", fontWeight: 700, lineHeight: 1 }}
          >
            221
          </Typography>
        </Box>

        <Box
          sx={{
            backgroundColor: "custom.yellow",
            color: "black",
            padding: "8px 12px",
            fontSize: "12px",
            minWidth: "80px",
            textAlign: "center",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 0.5,
          }}
        >
          <Typography
            variant="caption"
            sx={{ fontSize: "10px", fontWeight: 400, lineHeight: 1 }}
          >
            DASH Supplier :
          </Typography>
          <Typography
            variant="body2"
            sx={{ fontSize: "16px", fontWeight: 700, lineHeight: 1 }}
          >
            123
          </Typography>
        </Box>
      </Box>
    </Stack>
  );
});

export default Table;
