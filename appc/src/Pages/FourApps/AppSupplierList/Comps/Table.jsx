import React, {
  forwardRef,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  useEffect,
} from "react";
import { AgGridReact } from "ag-grid-react";
import { Box, Stack, Typography, IconButton, Checkbox } from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { gridTheme } from "../../../../Styles/GridTheme";

const ActionEditRenderer = (props) => {
  const bulkMode = props?.context?.bulkMode;
  const hoveredRowId = props?.context?.hoveredRowId;
  if (bulkMode || hoveredRowId !== props.node.id) return null;

  const onEdit = (e) => {
    e?.stopPropagation?.();
    // Edit flow comes here
  };

  return (
    <Box
      sx={{
        width: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <IconButton
        className="row-edit-btn"
        size="small"
        color="primary"
        onClick={onEdit}
      >
        <EditOutlinedIcon fontSize="small" />
      </IconButton>
    </Box>
  );
};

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
        sx={{
          p: 0,
          m: 0,
          lineHeight: 1,
          borderRadius: "4px",
          "& .MuiSvgIcon-root": { fontSize: 18 },
          "& .MuiCheckbox-root, & .MuiSvgIcon-root": {
            borderColor: "#0F4880",
          },
        }}
        inputProps={{ "aria-label": "Select all rows" }}
      />
    </Box>
  );
};

const Table = forwardRef(function Table(
  { rowData, columnDefs, loading, bulkMode = false, onSelectionChanged },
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
          headerCheckboxSelection: false,
          headerComponent: bulkMode ? HeaderSelectAllRenderer : undefined,
          suppressMenu: true,
          sortable: false,
          resizable: false,
          filter: false,
          cellRenderer: !bulkMode ? ActionEditRenderer : undefined,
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

  return (
    <Stack
      className="ag-theme-quartz dark-grid-theme"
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
          onSelectionChanged?.(params.api.getSelectedRows().length);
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
