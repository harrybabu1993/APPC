import React, { useEffect, useMemo, useState, useRef, useCallback } from "react";
import ReactDOM from "react-dom";
import {
  Box,
  Button,
  Stack,
  useTheme,
  useMediaQuery,
  IconButton,
  Typography,
} from "@mui/material";
import {
  ArrowRight,
  CheckBox,
  FileDownload,
  FileUploadTwoTone,
  FreeCancellation,
  KeyboardArrowRightSharp,
  RefreshTwoTone,
  SearchRounded,
  Send,
} from "@mui/icons-material";
import AddCircleOutlineOutlinedIcon from "@mui/icons-material/AddCircleOutlineOutlined";
import IconLabelButton, {
  IconLabelButtonGroup,
} from "../../../../components/Shared/Buttons/IconLabelButton";
import FilterDropdown from "../../../../components/Shared/FilterDropdown";
import MultiVendorIdInput from "./MultiVendorIdInput";
import useUser from "../../../../UserProvider/useUser";
import { downloadExcel } from "../../../../Services/service";

export default function Toolbar({
  rowData,
  setRowData,
  gridApiRef,
  exportFileName,
  onAddClick,
  onEnterBulkMode,
  onMassUploadClick,
  onMoreFiltersClick,
  hideFilters = false,
  originalData,
  quickFilter,
  setQuickFilter,
  GetAPPCSupplierList,
  handleResetDefault,
}) {
  const theme = useTheme();

  const user = useUser();
  const hasAccess = user.isAdmin || user.isContractingFocal;
  const canShowMassUpload = hasAccess || user.isFocalWrite;
  const isNarrow = useMediaQuery(theme.breakpoints.down("lg"));

  // State for filter form
  const [filterForm, setFilterForm] = useState(initialFilterForm);
  const [vendorFocused, setVendorFocused] = useState(false);
  const [vendorExpanded, setVendorExpanded] = useState(false);
  const [vendorRect, setVendorRect] = useState(null);
  const vendorAnchorRef = useRef(null);

  const handleVendorFocus = useCallback(() => {
    if (vendorAnchorRef.current) {
      setVendorRect(vendorAnchorRef.current.getBoundingClientRect());
    }
    setVendorFocused(true);
    // Trigger grow animation on next frame so transition fires
    requestAnimationFrame(() => setVendorExpanded(true));
  }, []);

  const handleVendorBlur = useCallback(() => {
    setVendorExpanded(false);
    // Wait for shrink animation before unmounting
    setTimeout(() => {
      setVendorFocused(false);
      setVendorRect(null);
    }, 250);
  }, []);

  const paceSupplierCount =
    rowData?.filter((row) => !!row.Pace_CWID)?.length ?? 0;
  const dashSupplierCount =
    rowData?.filter((row) => !!row.Dash_CWID)?.length ?? 0;

  // Dropdown options
  const vendorOptions = useMemo(() => {
    if (!originalData) return [];
    const uniqueVendors = [
      ...new Set(originalData.map((r) => r.VendorName).filter(Boolean)),
    ];
    uniqueVendors.sort((a, b) => a.localeCompare(b));
    return uniqueVendors.map((v) => ({ label: v, value: v }));
  }, [originalData]);

  const SAMOptions = useMemo(() => {
    if (!originalData) return [];
    const uniqueSAMs = [
      ...new Set(originalData.map((r) => r.SAM).filter(Boolean)),
    ];
    uniqueSAMs.sort((a, b) => a.localeCompare(b));
    return uniqueSAMs.map((s) => ({ label: s, value: s }));
  }, [originalData]);

  const focalOptions = useMemo(() => {
    if (!originalData) return [];
    const uniqueFocals = [
      ...new Set(
        originalData.map((r) => r.Pace_Dash_Contracting_Focal).filter(Boolean)
      ),
    ];
    uniqueFocals.sort((a, b) => a.localeCompare(b));

    return uniqueFocals.map((f) => ({ label: f, value: f }));
  }, [originalData]);

  const AgreementOptions = ["PACE", "DASH", "PACE&DASH"];

  const plantOptions = useMemo(() => {
    if (!originalData) return [];
    const uniquePlants = [
      ...new Set(originalData.map((r) => r.Plant).filter(Boolean)),
    ];
    return uniquePlants.map((p) => ({ label: p, value: p }));
  }, [originalData]);

  const globalPaceOptions = useMemo(() => {
    if (!originalData) return [];
    const uniqueGlobals = [
      ...new Set(
        originalData.map((r) => r.Global_Pace_Eligibility).filter(Boolean)
      ),
    ];
    return uniqueGlobals.map((g) => ({ label: g, value: g }));
  }, [originalData]);

  // Handle search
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
        AgreementOptions: filterForm.AgreementOptions || [],
      };

      GetAPPCSupplierList(payload, true);
    }
  };

  // Reset filters
  const handleReset = () => {
    gridApiRef?.current?.setFilterModel(null);
    setFilterForm(initialFilterForm);
    setQuickFilter({
      isDeactive: false,
      isPACE: false,
      isDASH: false,
    });

    if (GetAPPCSupplierList) {
      GetAPPCSupplierList(initialFilterForm);
    }
    handleResetDefault();
  };

  // Show Reset button only when any filter has a value
  const showReset = Boolean(
    (filterForm?.VendorCodes && String(filterForm.VendorCodes).trim() !== "") ||
      (filterForm?.VendorNames && filterForm.VendorNames.length > 0) ||
      (filterForm?.SAMs && filterForm.SAMs.length > 0) ||
      (filterForm?.Plants && filterForm.Plants.length > 0) ||
      (filterForm?.GlobalPaceEligibilitys &&
        filterForm.GlobalPaceEligibilitys.length > 0) ||
      (filterForm?.AppContractingFocals &&
        filterForm.AppContractingFocals.length > 0)
  );

  const handleQuickFilter = (type) => {
    setQuickFilter((prev) => ({
      ...prev,
      isPACE: type === "PACE" && !prev.isPACE,
      isDASH: type === "DASH" && !prev.isDASH,
    }));
  };

  const buttonStyle = (bgColor, textColor, isSelected) => ({
    cursor: "pointer",
    backgroundColor: bgColor,
    color: textColor,
    fontSize: "12px",
    textAlign: "center",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 0.5,
    textTransform: "none",
    borderRadius: 0,
    paddingLeft: 1,
    paddingRight: 3,
  });

  return (
    <Stack flexGrow={1}>
      <Stack
        direction="row"
        flexWrap="wrap"
        gap={1}
        flex={1}
        alignItems="center"
        justifyContent="flex-start"
        sx={{
          backgroundColor: "#fbfbfbff",
          maxWidth: "100%",
          position: "relative",
          zIndex: 150,
          overflow: "visible",
          padding: isNarrow ? "8px 8px 10px" : "0",
          // height: isNarrow ? "auto" : 65,
        }}
      >
        {/* Row 1: Left group */}
        <Stack
          direction="row"
          alignItems="center"
          gap={isNarrow ? "unset" : 2}
          width={isNarrow ? "100%" : "unset"}
          justifyContent={"space-between"}
          sx={{ flexShrink: 0 }}
        >
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            flexWrap="wrap"
            sx={{
              width: isNarrow ? "100%" : "auto",
              minHeight: 44,
              marginLeft: { xs: "0", lg: "0.5rem", xl: "1rem" },
            }}
          >
            {hasAccess && (
              <IconLabelButtonGroup size="md">
                <IconLabelButton
                  label="Actions"
                  disabled={!hasAccess}
                  Icon={CheckBox}
                  color="error"
                  onClick={onEnterBulkMode}
                />
                <IconLabelButton
                  label="Add"
                  disabled={!hasAccess}
                  Icon={AddCircleOutlineOutlinedIcon}
                  color="primary"
                  onClick={onAddClick}
                />
              </IconLabelButtonGroup>
            )}

            <Box
              sx={{
                width: "1.5px",
                height: "20px",
                backgroundColor: "primary.main",
                opacity: "0.2",
                display: isNarrow ? "none" : "block",
              }}
            />

            <IconLabelButtonGroup size="md">
              {canShowMassUpload && (
                <IconLabelButton
                  label="Mass Upload"
                  // disabled={!hasAccess}
                  Icon={FileUploadTwoTone}
                  color="primary"
                  onClick={onMassUploadClick}
                  sx={{
                    marginLeft: "1rem",
                    marginRight: { xs: 0, lg: 0, xl: "1rem" },
                  }}
                />
              )}

              <IconLabelButton
                label="Export"
                Icon={FileDownload}
                disabled={!exportFileName}
                color="primary"
                onClick={() =>
                  downloadExcel(exportFileName, "APP Supplier List")
                }
              />
            </IconLabelButtonGroup>
          </Stack>

          {/* summary boxes */}
          <Stack direction={isNarrow ? "row" : "column"}>
            <Button
              onClick={() => handleQuickFilter("PACE")}
              sx={{
                ...buttonStyle(
                  "rgb(87, 156, 191)",
                  "white",
                  quickFilter.isPACE
                ),
                justifyContent: "flex-start",
                px: 1,
                py: 0.5,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  minWidth: 75,
                  pr: 1,
                  color: "inherit",
                }}
              >
                <Send
                  sx={{
                    fontSize: { xs: "10px", lg: "10px", xl: "12px" },
                    fontWeight: 400,
                    lineHeight: 1,
                    mr: 1,
                    visibility: quickFilter.isPACE ? "visible" : "hidden",
                    opacity: quickFilter.isPACE ? 1 : 0,
                  }}
                />
                <Typography
                  variant="caption"
                  sx={{
                    fontSize: { xs: "10px", lg: "10px", xl: "12px" },
                    fontWeight: 400,
                    lineHeight: 1,
                    textAlign: "right",
                    color: "inherit",
                  }}
                >
                  PACE Supplier :
                </Typography>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", flex: 1 }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontSize: "16px",
                    fontWeight: 700,
                    lineHeight: 1,
                    textDecoration: "underline",
                    textAlign: "left",
                    color: "inherit",
                  }}
                >
                  {paceSupplierCount}
                </Typography>
              </Box>
            </Button>

            <Button
              onClick={() => handleQuickFilter("DASH")}
              sx={{
                ...buttonStyle(
                  "rgb(243, 208, 117)",
                  "black",
                  quickFilter.isDASH
                ),
                justifyContent: "flex-start",
                pl: 1,
                py: 0.5,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  minWidth: 75,
                  pr: 1,
                  color: "inherit",
                }}
              >
                <Send
                  sx={{
                    fontSize: { xs: "10px", lg: "10px", xl: "12px" },
                    fontWeight: 400,
                    lineHeight: 1,
                    mr: 1,
                    visibility: quickFilter.isDASH ? "visible" : "hidden",
                    opacity: quickFilter.isDASH ? 1 : 0,
                  }}
                />
                <Typography
                  variant="caption"
                  sx={{
                    fontSize: { xs: "10px", lg: "10px", xl: "12px" },
                    fontWeight: 400,
                    lineHeight: 1,
                    textAlign: "right",
                    color: "inherit",
                  }}
                >
                  DASH Supplier :
                </Typography>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", flex: 1 }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontSize: "16px",
                    textDecoration: "underline",
                    fontWeight: 700,
                    textAlign: "left",
                    color: "inherit",
                  }}
                >
                  {dashSupplierCount}
                </Typography>
              </Box>
            </Button>
          </Stack>
        </Stack>

        {/* Filters — flex:1 fills the blue rectangle area on the top row */}
        <style>{`.vendor-code-textarea::placeholder { color: #0D3F66; opacity: 1; }`}</style>
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            flexWrap: "nowrap",
            alignItems: "stretch",
            gap: 1,
            flex: "1 1 0",
            minWidth: 0,
            overflow: "visible",
            px: 1,
          }}
        >
          {/* Vendor code anchor — equal flex share */}
          <Box
            ref={vendorAnchorRef}
            onClick={handleVendorFocus}
            sx={{
              flex: "1 1 0",
              minWidth: 80,
              height: 64,
              borderRadius: "4px",
              border: vendorFocused
                ? "1px solid rgba(52,125,162,0.8)"
                : "1px solid rgba(52,125,162,0.35)",
              background: "#F4FBFF",
              display: "flex",
              alignItems: "flex-start",
              px: 1,
              pt: "4px",
              cursor: "text",
              userSelect: "none",
            }}
          >
            {!vendorFocused && (
              <Box
                component="span"
                sx={{ fontSize: 12, color: "#0D3F66", opacity: 0.7, pointerEvents: "none" }}
              >
                {filterForm.VendorCodes?.trim() || "Enter Vendor Code"}
              </Box>
            )}
          </Box>

          {/* Portal — renders outside all stacking contexts */}
          {vendorFocused && vendorRect && ReactDOM.createPortal(
            <textarea
              autoFocus
              className="vendor-code-textarea"
              placeholder="Enter Vendor Code"
              value={filterForm.VendorCodes}
              onChange={(e) =>
                setFilterForm((prev) => ({ ...prev, VendorCodes: e.target.value }))
              }
              onBlur={handleVendorBlur}
              style={{
                position: "fixed",
                top: vendorRect.top,
                left: vendorRect.left,
                width: vendorRect.width,
                height: vendorExpanded ? 160 : 64,
                resize: "none",
                fontSize: 12,
                padding: "4px 8px",
                borderRadius: 4,
                border: "1px solid rgba(52,125,162,0.8)",
                background: "#F4FBFF",
                fontFamily: "inherit",
                boxSizing: "border-box",
                outline: "none",
                color: "inherit",
                boxShadow: vendorExpanded ? "0 4px 16px rgba(13,63,102,0.2)" : "none",
                zIndex: 9999,
                transition: "height 0.25s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.25s ease",
              }}
            />,
            document.body
          )}

          <Box sx={{ flex: "1 1 0", minWidth: 80 }}>
            <FilterDropdown
              width="100%"
              placeholder="Select Vendor Name"
              options={vendorOptions}
              value={filterForm.VendorNames}
              onChange={(val) =>
                setFilterForm((prev) => ({ ...prev, VendorNames: val }))
              }
              popoverWidth={300}
            />
          </Box>

          <Box sx={{ flex: "1 1 0", minWidth: 80 }}>
            <FilterDropdown
              width="100%"
              placeholder="Select SAM Email"
              options={SAMOptions}
              value={filterForm.SAMs}
              onChange={(val) =>
                setFilterForm((prev) => ({ ...prev, SAMs: val }))
              }
              popoverWidth={300}
            />
          </Box>

          <Box sx={{ flex: "1 1 0", minWidth: 80 }}>
            <FilterDropdown
              width="100%"
              placeholder="Pace Dash Agreement"
              options={AgreementOptions.map((g) => ({ label: g, value: g }))}
              value={filterForm.AgreementOptions}
              onChange={(val) =>
                setFilterForm((prev) => ({ ...prev, AgreementOptions: val }))
              }
            />
          </Box>
        </Box>

        {/* Action buttons — same line when space allows, wraps right-aligned when drawer is open */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            flexShrink: 0,
            marginLeft: "auto",
            gap: 0.5,
            px: 1,
            pb: 0.5,
          }}
        >
          <IconButton
            size="small"
            onClick={handleSearch}
            aria-label="search"
            sx={{
              p: 1,
              backgroundColor: "primary.main",
              color: "#fff",
              borderRadius: "8px",
              width: 36,
              height: 36,
              "&:hover": { backgroundColor: "primary.dark" },
            }}
          >
            <SearchRounded fontSize="small" />
          </IconButton>

          <Button
            variant="text"
            color="secondary"
            onClick={handleReset}
            sx={{
              fontSize: "13px !important",
              minWidth: "unset",
              textDecoration: "underline",
              px: 0.5,
            }}
          >
            Reset
          </Button>

          <Button
            variant="text"
            color="primary"
            sx={{
              textDecoration: "underline",
              padding: "0.5rem",
              fontSize: "12px !important",
              whiteSpace: "nowrap",
            }}
            onClick={onMoreFiltersClick}
            data-morefilters-toggle="true"
          >
            More Filters
          </Button>
        </Box>
      </Stack>
    </Stack>
  );
}

// Initial filter form
const initialFilterForm = {
  VendorCodes: "",
  VendorNames: [],
  SAMs: [],
  AppContractingFocals: [],
  Plants: [],
  GlobalPaceEligibilitys: [],
  AppFocals: [],
  VendorStatuses: [],
  AgreementOptions: [],
};
