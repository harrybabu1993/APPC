import React, {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
  useEffect,
} from "react";
import { AgGridReact } from "ag-grid-react";
import {
  Box,
  Stack,
  Typography,
  Checkbox,
  Button,
  Switch,
} from "@mui/material";
import ClearIcon from "@mui/icons-material/Clear";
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
        sx={{ p: 0, m: 0 }}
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
    context = {},
    gridApiRef,
    includeDeactivated,
    onToggleDeactivated,
    onClearTableFilters,
    isFilters = false,
  },
  ref
) {
  const gridColumnApiRef = useRef(null);
  const containerRef = useRef(null);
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
          wrapHeaderText: false,
          autoHeaderHeight: false,
          headerName: "",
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
    console.log(effectiveColumnDefs);
  }, []);

  useEffect(() => {
    gridApiRef.current?.refreshHeader();
  }, [bulkMode]);

  useEffect(() => {
    const api = gridApiRef.current;
    if (!api) return;
    api.refreshCells({
      columns: ["actions"],
      force: true,
      suppressFlash: true,
    });
  }, [bulkMode]);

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
    <Stack sx={{ flex: 1, width: "100%", position: "relative", minHeight: 0 }}>
      {/* Table controls above ag-Grid */}
      {isFilters && (
        <Stack
          direction="row"
          alignItems="center"
          px={1}
          py={0.5}
          sx={{
            background: "#DDEAEF",
            borderBottom: "1px solid rgba(0,0,0,0.08)",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography variant="caption" sx={{ fontSize: 12 }}>
              Include Deactivated Record:
            </Typography>
            <Switch
              checked={includeDeactivated}
              onChange={onToggleDeactivated}
              size="small"
            />
          </Box>
          <Box
            sx={{
              width: "1.5px",
              height: "20px",
              backgroundColor: "primary.main",
              opacity: 0.2,
              mx: 1,
            }}
          />
          <Button
            variant="text"
            color="secondary"
            sx={{
              fontSize: "12px !important",
              textTransform: "none",
              minHeight: 0,
              py: 0.5,
              display: "flex",
              alignItems: "center",
            }}
            onClick={onClearTableFilters}
          >
            <ClearIcon sx={{ fontSize: 16, mr: 0.5 }} />
            Clear Table Filters
          </Button>
        </Stack>
      )}

      {/* ag-Grid Table */}
      <Stack
        flexGrow={1}
        ref={containerRef}
        className={`ag-theme-quartz dark-grid-theme ${
          bulkMode ? "is-bulk-mode" : ""
        }`}
        style={{ height: "100%", width: "100%", position: "relative" }}
      >
        <AgGridReact
          theme={gridTheme}
          rowData={rowData}
          columnDefs={effectiveColumnDefs}
          rowHoverHighlight={true}
          rowSelection="multiple"
          suppressRowClickSelection={true}
          pagination={true}
          paginationPageSize={20}
          loading={loading}
          paginationPageSizeSelector={[20, 30, 40, 50]}
          suppressCellFocus={true}
          enableCellTextSelection
          context={{ bulkMode, ...context }}
          onGridReady={(params) => {
            gridApiRef.current = params.api;
            gridColumnApiRef.current = params.columnApi;
          }}
          onBodyScroll={(e) => {
            const root = containerRef.current;
            if (!root) return;
            const left = e?.left ?? 0;
            if (left > 0) root.classList.add("has-h-scroll-left");
            else root.classList.remove("has-h-scroll-left");
          }}
          onSelectionChanged={(params) => {
            const selected = params.api.getSelectedRows();
            onSelectionChanged?.(selected, selected.length);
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
      </Stack>
    </Stack>
  );
});

export default Table;
