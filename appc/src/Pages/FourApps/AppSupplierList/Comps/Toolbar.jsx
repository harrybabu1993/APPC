import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Stack,
  useTheme,
  useMediaQuery,
  IconButton,
  Typography,
  Switch,
  InputLabel,
  TextareaAutosize,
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

export default function Toolbar({
  rowData,
  setRowData,
  onAddClick,
  onEnterBulkMode,
  onMassUploadClick,
  onMoreFiltersClick,
  hideFilters = false,
  originalData,
  GetAPPCSupplierList,
  gridApiRef,
}) {
  const theme = useTheme();
  const user = useUser();
  const isNarrow = useMediaQuery(theme.breakpoints.down("lg"));
  const [includeDeactivated, setIncludeDeactivated] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState(null);

  // State for filter form
  const [filterForm, setFilterForm] = useState(initialFilterForm);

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
      };
      GetAPPCSupplierList(payload, true);
    }
  };

  // Reset filters
  const handleReset = () => {
    // gridApiRef?.current?.setFilterModel(null);
    setFilterForm(initialFilterForm);
    setIncludeDeactivated(false);

    if (originalData?.length) {
      const activeRows = originalData.filter((row) => row.Status === "Active");
      setRowData(activeRows);
    }

    if (GetAPPCSupplierList) {
      GetAPPCSupplierList(initialFilterForm);
    }
    setSelectedFilter(null);
  };

  const handleResetGridFilter = () => {
    gridApiRef?.current?.setFilterModel(null);
    // setFilterForm(initialFilterForm);
    setIncludeDeactivated(false);

    if (originalData?.length) {
      const activeRows = originalData.filter((row) => row.Status === "Active");
      setRowData(activeRows);
    }
  };

  //Activated&Deaticated Toggle function
  const handleToggleDeactivated = () => {
    const newValue = !includeDeactivated;
    setIncludeDeactivated(newValue);

    // Filter based on Active/Deactivated
    let filtered = [...originalData];

    if (!newValue) {
      // Only active rows
      filtered = filtered.filter((row) => row.Status === "Active");
    }
    // else include all rows (active + deactivated)

    setRowData(filtered);
  };

  // PACE & DASH SUPPLIER COUNT BUTTON
  // const handleQuickFilter = (type) => {
  //   setSelectedFilter((prev)=> (prev === type? handleReset : type));
  //   let filtered = [...originalData]; // full list

  //   if (type === "PACE") {
  //     filtered = filtered.filter((row) => !!row.Pace_CWID);
  //   } else if (type === "DASH") {
  //     filtered = filtered.filter((row) => !!row.Dash_CWID);
  //   }

  //   setRowData(filtered); // update the grid
  // };
  const handleQuickFilter = (type) => {
    if (selectedFilter === type) {
      // Deselect: reset the filter
      setSelectedFilter(null);
      handleReset();
      return; // exit early, no need to filter
    }

    // Select: apply filter
    setSelectedFilter(type);

    let filtered = [...originalData]; // full list

    if (type === "PACE") {
      filtered = filtered.filter((row) => !!row.Pace_CWID);
    } else if (type === "DASH") {
      filtered = filtered.filter((row) => !!row.Dash_CWID);
    }

    setRowData(filtered); // update the grid
  };

  useEffect(() => {
    // When page loads or refreshes, always show only Active suppliers
    if (originalData?.length) {
      const activeRows = originalData.filter((row) => row.Status === "Active");
      setRowData(activeRows);
    }
  }, [originalData]);

  const buttonStyle = (bgColor, textColor, isSelected) => ({
    cursor: "pointer",
    backgroundColor: bgColor,
    color: textColor,
    padding: "8px 12px",
    fontSize: "12px",
    minWidth: "160px",
    textAlign: "center",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 0.5,
    height: "100%",
    borderRadius: "4px",
    boxShadow: isSelected ? "0 2px 6px rgba(0,0,0,0.2)" : "none",

    transition: "all 0.3s ease",
    "&:hover": {
      boxShadow: "0 4px 8px rgba(0,0,0,0.3)",
      transform: "scale(1.02)",
    },
  });

  return (
    <Stack flexGrow={1}>
      <Stack
        direction="row"
        flexWrap="wrap"
        gap={1}
        flex={1}
        alignItems="center"
        justifyContent={isNarrow ? "flex-start" : "space-between"}
        sx={{
          backgroundColor: "#fbfbfbff",
          maxWidth: "100%",
          position: "relative",
          zIndex: 150,
          padding: isNarrow ? "8px 8px 10px" : "0",
          // height: isNarrow ? "auto" : 65,
        }}
      >
        {/* Row 1: Left group */}
        <Stack
          direction="row"
          alignItems="center"
          minWidth="24%"
          gap={isNarrow ? "unset" : 2}
          width={isNarrow ? "100%" : "unset"}
          justifyContent={"space-between"}
        >
          {(user.isAdmin || user.isisContractingFocal) && (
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
                {(user.isAdmin ||
                  user.isisContractingFocal ||
                  user.isFocal ||
                  user.isFocalWrite) && (
                  <IconLabelButton
                    label="Export"
                    Icon={FileDownload}
                    color="primary"
                  />
                )}
              </IconLabelButtonGroup>
            </Stack>
          )}

          {/* summary boxes */}
          <Stack direction={isNarrow ? "row" : "column"}>
            <Box
              onClick={() => handleQuickFilter("PACE")}
              sx={buttonStyle(
                "rgb(87, 156, 191)",
                "white",
                selectedFilter === "PACE"
              )}
            >
              <Typography
                variant="caption"
                sx={{
                  fontSize: { xs: "10px", lg: "10px", xl: "12px" },
                  fontWeight: 400,
                  lineHeight: 1,
                  textShadow: "1px 1px 2px rgba(26, 10, 10, 0.3)",
                }}
              >
                {selectedFilter === "PACE" ? (
                  <Send
                    sx={{
                      fontSize: { xs: "10px", lg: "10px", xl: "12px" },
                      fontWeight: 400,
                      lineHeight: 1,
                      mr: 1,
                    }}
                  />
                ) : (
                  ""
                )}
                PACE Supplier :
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  fontSize: "16px",
                  fontWeight: 700,
                  lineHeight: 1,
                  textDecoration: "underline",
                }}
              >
                {paceSupplierCount}
              </Typography>
            </Box>

            <Box
              onClick={() => handleQuickFilter("DASH")}
              sx={buttonStyle(
                "rgb(243, 208, 117)",
                "black",
                selectedFilter === "DASH"
              )}
            >
              <Typography
                variant="caption"
                sx={{
                  fontSize: { xs: "10px", lg: "10px", xl: "12px" },
                  fontWeight: 400,
                  lineHeight: 1,
                  textShadow: "1px 1px 2px rgba(0, 0, 0, 0.3)",
                }}
              >
                {selectedFilter === "DASH" ? (
                  <Send
                    sx={{
                      fontSize: { xs: "10px", lg: "10px", xl: "12px" },
                      fontWeight: 400,
                      lineHeight: 1,
                      mr: 1,
                    }}
                  />
                ) : (
                  ""
                )}
                DASH Supplier :
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  fontSize: "16px",
                  fontWeight: 700,
                  lineHeight: 1,
                  textDecoration: "underline",
                }}
              >
                {dashSupplierCount}
              </Typography>
            </Box>
          </Stack>
        </Stack>

        {/* Row 2: Filters + buttons  */}

        <Stack
          direction="row"
          alignItems="flex-Start"
          minWidth="65%"
          justifyContent={isNarrow ? "center" : "unset"}
          gap={1}
          px={1}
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
            {/* <Box sx={{ height: 40, flexShrink: 0 }}>
                <MultiVendorIdInput
                  width={150}
                  onChange={(vals) =>
                    setFilterForm((prev) => ({ ...prev, VendorCodes: vals }))
                  }
                  value={filterForm.VendorCodes}
                />
              </Box> */}
            <Box>
              <TextareaAutosize
                aria-label="Vendor IDs"
                minRows={2}
                maxRows={2}
                placeholder="Enter vendor code "
                value={filterForm.VendorCodes}
                onChange={(e) =>
                  setFilterForm((prev) => ({
                    ...prev,
                    VendorCodes: e.target.value,
                  }))
                }
                style={{
                  width: "100%",
                  // height: 15,
                  maxHeight: 60,
                  padding: 10,
                  borderRadius: 5,
                  boxSizing: "border-box",
                  fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
                  background: "#F4FBFF",
                  border: "1px solid rgba(52,125,162,0.35)",
                  boxShadow: open ? 3 : 0,
                  resize: "vertical",
                  overflowY: "auto",
                }}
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
              popoverWidth={300}
            />
            <FilterDropdown
              width={200}
              placeholder="Select SAM Email"
              options={SAMOptions}
              value={filterForm.SAMs}
              onChange={(val) =>
                setFilterForm((prev) => ({ ...prev, SAMs: val }))
              }
              popoverWidth={300}
            />
            {/* <FilterDropdown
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
              /> */}
            <FilterDropdown
              width={150}
              placeholder="Select Plant"
              options={plantOptions}
              value={filterForm.Plants}
              onChange={(val) =>
                setFilterForm((prev) => ({ ...prev, Plants: val }))
              }
            />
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
              sx={{
                height: "100%",
                textDecoration: "underline",
                // fontStyle: "italic",
                padding: "0.5rem",
              }}
              onClick={handleReset}
            >
              Reset
            </Button>

            <Button
              variant="text"
              color="primary"
              sx={{
                height: "100%",
                textDecoration: "underline",
                // fontStyle: "italic",
                padding: "0.5rem",
              }}
              onClick={onMoreFiltersClick}
              data-morefilters-toggle="true"
            >
              More Filters
            </Button>
          </Box>
        </Stack>

        {/* temp box for centering filter in big display */}
        {/* <Stack
          sx={{
            width: "9rem",
            display: { xs: "none", lg: "none", xl: "block" },
          }}
        /> */}
        <Stack
          direction="row"
          alignItems="center"
          px={1}
          width="100%"
          mb={1}
          sx={{ background: "#DDEAEF" }}
        >
          <Stack
            direction={isNarrow ? "row" : "column"}
            spacing={1}
            alignItems="center"
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Typography variant="caption">
                Include Deactivated Record:
              </Typography>
              <Switch
                checked={includeDeactivated}
                onChange={() => handleToggleDeactivated()}
                size="small"
              />
            </Box>
          </Stack>
          <Box
            sx={{
              width: "1.5px",
              height: "20px",
              backgroundColor: "primary.main",
              opacity: "0.2",
              display: isNarrow ? "none" : "block",
            }}
          />
          <Button
            variant="text"
            color="secondary"
            sx={{
              height: "100%",
              textDecoration: "underline",
              fontSize: "12px !important",
              // fontStyle: "italic",
            }}
            onClick={handleResetGridFilter}
          >
            Clear Table Filters
          </Button>
        </Stack>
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
};
