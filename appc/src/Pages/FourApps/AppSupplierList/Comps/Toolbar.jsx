import React, { useMemo, useState } from "react";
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
  CheckBox,
  FileDownload,
  FileUploadTwoTone,
  FreeCancellation,
  RefreshTwoTone,
  SearchRounded,
} from "@mui/icons-material";
import AddCircleOutlineOutlinedIcon from "@mui/icons-material/AddCircleOutlineOutlined";
import IconLabelButton, {
  IconLabelButtonGroup,
} from "../../../../components/Shared/Buttons/IconLabelButton";
import FilterDropdown from "../../../../components/Shared/FilterDropdown";
import MultiVendorIdInput from "./MultiVendorIdInput";

export default function Toolbar({
  rowData,
  onAddClick,
  onEnterBulkMode,
  onMassUploadClick,
  onMoreFiltersClick,
  hideFilters = false,
  GetAPPCSupplierList,
}) {
  const theme = useTheme();
  const isNarrow = useMediaQuery(theme.breakpoints.down("lg"));

  // State for filter form
  const [filterForm, setFilterForm] = useState(initialFilterForm);

  const paceSupplierCount =
    rowData?.filter((row) => !!row.Pace_CWID)?.length ?? 0;
  const dashSupplierCount =
    rowData?.filter((row) => !!row.Dash_CWID)?.length ?? 0;

  // Dropdown options
  const vendorOptions = useMemo(() => {
    if (!rowData) return [];
    const uniqueVendors = [
      ...new Set(rowData.map((r) => r.VendorName).filter(Boolean)),
    ];
    return uniqueVendors.map((v) => ({ label: v, value: v }));
  }, [rowData]);

  const SAMOptions = useMemo(() => {
    if (!rowData) return [];
    const uniqueSAMs = [...new Set(rowData.map((r) => r.SAM).filter(Boolean))];
    return uniqueSAMs.map((s) => ({ label: s, value: s }));
  }, [rowData]);

  const focalOptions = useMemo(() => {
    if (!rowData) return [];
    const uniqueFocals = [
      ...new Set(
        rowData.map((r) => r.Pace_Dash_Contracting_Focal).filter(Boolean)
      ),
    ];
    return uniqueFocals.map((f) => ({ label: f, value: f }));
  }, [rowData]);

  const plantOptions = useMemo(() => {
    if (!rowData) return [];
    const uniquePlants = [
      ...new Set(rowData.map((r) => r.Plant).filter(Boolean)),
    ];
    return uniquePlants.map((p) => ({ label: p, value: p }));
  }, [rowData]);

  const globalPaceOptions = useMemo(() => {
    if (!rowData) return [];
    const uniqueGlobals = [
      ...new Set(rowData.map((r) => r.Global_Pace_Eligibility).filter(Boolean)),
    ];
    return uniqueGlobals.map((g) => ({ label: g, value: g }));
  }, [rowData]);

  // Handle search
  const handleSearch = () => {
    if (GetAPPCSupplierList) {
      const payload = {
        VendorCodes: filterForm.VendorCodes || [],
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
      };
      GetAPPCSupplierList(payload);
    }
  };

  // Reset filters
  const handleReset = () => {
    setFilterForm(initialFilterForm);
    if (GetAPPCSupplierList) {
      GetAPPCSupplierList(initialFilterForm);
    }
  };

  return (
    <Stack
      direction="row"
      flexWrap="wrap"
      gap={1}
      flex={1}
      alignItems="center"
      justifyContent={isNarrow ? "flex-start" : "space-between"}
      sx={{
        backgroundColor: "#fbfbfbff",
        position: "relative",
        zIndex: 150,
        padding: isNarrow ? "8px 8px 10px" : "0",
        height: isNarrow ? "auto" : 64,
      }}
    >
      {/* Row 1: Left group */}
      <Stack
        direction="row"
        alignItems="center"
        gap={isNarrow ? "unset" : 2}
        width={isNarrow ? "100%" : "unset"}
        justifyContent={"space-between"}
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
          <IconLabelButtonGroup size="md">
            <IconLabelButton
              label="Add"
              Icon={AddCircleOutlineOutlinedIcon}
              color="primary"
              onClick={onAddClick}
            />
            <IconLabelButton
              label="Actions"
              Icon={CheckBox}
              color="error"
              onClick={onEnterBulkMode}
            />
          </IconLabelButtonGroup>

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
            <IconLabelButton
              label="Mass Upload"
              Icon={FileUploadTwoTone}
              color="primary"
              onClick={onMassUploadClick}
              sx={{
                marginLeft: "1rem",
                marginRight: { xs: 0, lg: 0, xl: "1rem" },
              }}
            />
            <IconLabelButton
              label="Export"
              Icon={FileDownload}
              color="primary"
            />
          </IconLabelButtonGroup>
        </Stack>

        {/* summary boxes */}
        <Stack direction={isNarrow ? "row" : "column"}>
          <Box
            sx={{
              backgroundColor: "rgb(87, 156, 191)",
              color: "white",
              padding: "8px 12px",
              fontSize: "12px",
              minWidth: isNarrow ? "100px" : "80px",
              textAlign: "center",
              height: "100%",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 0.5,
            }}
          >
            <Typography
              variant="caption"
              sx={{
                fontSize: { xs: "10px", lg: "10px", xl: "12px" },
                fontWeight: 400,
                lineHeight: 1,
              }}
            >
              PACE Supplier :
            </Typography>
            <Typography
              variant="body2"
              sx={{ fontSize: "16px", fontWeight: 700, lineHeight: 1 }}
            >
              {paceSupplierCount}
            </Typography>
          </Box>

          <Box
            sx={{
              backgroundColor: "rgb(243, 208, 117)",
              color: "black",
              padding: "8px 12px",
              fontSize: "12px",
              minWidth: isNarrow ? "100px" : "80px",
              textAlign: "center",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 0.5,
              height: "100%",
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
              {dashSupplierCount}
            </Typography>
          </Box>
        </Stack>
      </Stack>

      {/* Row 2: Filters + buttons  */}
      {!hideFilters && (
        <Stack
          direction="row"
          alignItems="center"
          justifyContent={isNarrow ? "center" : "unset"}
          gap={1}
          sx={{
            ...(isNarrow && { flexBasis: "100%", width: "100%", mt: 1 }),
            paddingY: isNarrow ? 0 : 1,
            paddingRight: isNarrow ? 0 : 1,
          }}
        >
          {/* Filters group */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "row",
              flexWrap: "wrap",
              alignItems: "stretch",
              gap: 1,
            }}
          >
            <Box sx={{ height: 40, flexShrink: 0 }}>
              <MultiVendorIdInput
                width={150}
                onChange={(vals) =>
                  setFilterForm((prev) => ({ ...prev, VendorCodes: vals }))
                }
                value={filterForm.VendorCodes}
              />
            </Box>
            <FilterDropdown
              width={175}
              placeholder="Select Vendor Name"
              options={vendorOptions}
              value={filterForm.VendorNames}
              onChange={(val) =>
                setFilterForm((prev) => ({ ...prev, VendorNames: val }))
              }
              minWidth={300}
            />
            <FilterDropdown
              width={150}
              placeholder="Select SAM"
              options={SAMOptions}
              value={filterForm.SAMs}
              onChange={(val) =>
                setFilterForm((prev) => ({ ...prev, SAMs: val }))
              }
            />
            <FilterDropdown
              width={194}
              placeholder="Select APP Contracting Focal"
              options={focalOptions}
              value={filterForm.AppContractingFocals}
              onChange={(val) =>
                setFilterForm((prev) => ({
                  ...prev,
                  AppContractingFocals: val,
                }))
              }
            />
            {/* <FilterDropdown
              width={150}
              placeholder="Select Plant"
              options={plantOptions}
              value={filterForm.Plants}
              onChange={(val) =>
                setFilterForm((prev) => ({ ...prev, Plants: val }))
              }
            /> */}
            {/* <FilterDropdown
              width={194}
              placeholder="Select Global Pace Eligibility"
              options={globalPaceOptions}
              value={filterForm.GlobalPaceEligibilitys}
              onChange={(val) =>
                setFilterForm((prev) => ({
                  ...prev,
                  GlobalPaceEligibilitys: val,
                }))
              }
            /> */}
          </Box>

          {/* Action buttons */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "row",
              gap: 1,
              alignItems: "stretch",
              height: 36,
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
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                "&:hover": {
                  backgroundColor: "primary.dark",
                },
              }}
            >
              <SearchRounded fontSize="small" />
            </IconButton>
            <Button
              variant="text"
              color="secondary"
              sx={{ height: "100%", textDecoration: "underline" }}
              onClick={handleReset}
            >
              <RefreshTwoTone  />
              Filters
            </Button>

            <Button
              variant="text"
              color="primary"
              sx={{
                height: "100%",
                textDecoration: "underline",
                fontStyle: "italic",
                padding: "0.5rem",
              }}
              onClick={onMoreFiltersClick}
              data-morefilters-toggle="true"
            >
              More Filters
            </Button>
          </Box>
        </Stack>
      )}

      {/* temp box for centering filter in big display */}
      <Stack
        sx={{ width: "9rem", display: { xs: "none", lg: "none", xl: "block" } }}
      />
    </Stack>
  );
}

// Initial filter form
const initialFilterForm = {
  VendorCodes: [],
  VendorNames: [],
  SAMs: [],
  AppContractingFocals: [],
  Plants: [],
  GlobalPaceEligibilitys: [],
};
