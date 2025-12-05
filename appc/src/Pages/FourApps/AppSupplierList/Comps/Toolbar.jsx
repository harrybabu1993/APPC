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
import { styled } from "@mui/material/styles";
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
  filterForm,
  setFilterForm,
}) {
  const theme = useTheme();

  // const StyledTextarea = styled(TextareaAutosize)(({ theme }) => ({
  //   width: "100%",
  //   fontSize: 12,
  //   minHeight: 21,
  //   maxHeight: 60,
  //   padding: 8,
  //   height: "100%",
  //   borderRadius: 5,
  //   boxSizing: "border-box",
  //   fontFamily: '"Open Sans","Roboto","Helvetica","Arial",sans-serif',
  //   background: "#F4FBFF",
  //   border: "1px solid rgba(52,125,162,0.35)",
  //   resize: "vertical",
  //   overflowY: "auto",
  //   transition: theme.transitions.create(["box-shadow", "border-color"], {
  //     duration: theme.transitions.duration.short,
  //   }),
  //   // target placeholder across browsers
  //   "&::placeholder": {
  //     color: theme.palette.primary.dark,
  //     opacity: 1,
  //   },
  //   // remove default focus outline and use box-shadow instead
  //   "&:focus": {
  //     outline: "none",
  //     boxShadow: theme.shadows[3],
  //   },
  //   "&:focus-visible": {
  //     outline: "none",
  //     boxShadow: theme.shadows[3],
  //   },
  // }));

  const user = useUser();
  const hasAccess = user.isAdmin || user.isContractingFocal;
  const canShowMassUpload = hasAccess || user.isFocalWrite;
  const isNarrow = useMediaQuery(theme.breakpoints.down("lg"));

  // State for filter form
  // const [filterForm, setFilterForm] = useState(initialFilterForm);
  const getUniqueVendorCount = (data, cwidKey) => {
    if (!data) return 0;

    const uniqueVendors = new Set();
    data.forEach((row) => {
      if (row[cwidKey]?.trim()) {
        uniqueVendors.add(row.VendorCode);
      }
    });
    return uniqueVendors.size;
  };
  const paceSupplierCount = getUniqueVendorCount(rowData, "Pace_CWID");
  const dashSupplierCount = getUniqueVendorCount(rowData, "Dash_CWID");

  // const paceSupplierCount =
  //   rowData?.filter((row) => !!row.Pace_CWID?.trim())?.length ?? 0;

  // const dashSupplierCount =
  //   rowData?.filter((row) => !!row.Dash_CWID?.trim())?.length ?? 0;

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
    localStorage.removeItem("lastUpdatedRowID");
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
            {hasAccess && (
              <IconLabelButtonGroup size="md">
                <IconLabelButton
                  label="Actions"
                  disabled={!hasAccess}
                  Icon={CheckBox}
                  onClick={onEnterBulkMode}
                  sx={{
                    color: "#C75000", // Default text color
                    "& .MuiSvgIcon-root": {
                      color: "#C75000", // Default icon color
                    },
                    "&:hover": {
                      color: "#d85d0bff", // Hover text color
                      "& .MuiSvgIcon-root": {
                        color: "#d85e0dff", // Hover icon color
                      },
                    },
                    "&:active": {
                      color: "#C75000", // Active (click) text color
                      "& .MuiSvgIcon-root": {
                        color: "#C75000", // Active icon color
                      },
                    },
                    "&.Mui-focusVisible": {
                      color: "#C75000", // Focus state color
                      "& .MuiSvgIcon-root": {
                        color: "#C75000",
                      },
                    },
                    "&.Mui-disabled": {
                      color: "#C75000",
                      opacity: 0.5,
                      "& .MuiSvgIcon-root": {
                        color: "#C75000",
                      },
                    },
                  }}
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
                  minWidth: 100,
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
                  PACE Supplier IDs :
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
                  minWidth: 100,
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
                  DASH Supplier IDs :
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

        {/* Row 2: Filters + buttons  */}

        <Stack
          direction="row"
          alignItems="flex-Start"
          justifyContent={isNarrow ? "center" : "unset"}
          gap={1}
          px={1}
          sx={{
            ...(isNarrow && { flexBasis: "100%", width: "100%", mt: 1 }),
            paddingY: isNarrow ? 0 : 0,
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
            <Box sx={{ display: "flex" }}>
              <TextareaAutosize
                aria-label="Vendor IDs"
                minRows={2.2}
                maxRows={2.2}
                placeholder="Enter Vendor Code per line or comma separated"
                value={filterForm.VendorCodes}
                onChange={(e) =>
                  setFilterForm((prev) => ({
                    ...prev,
                    VendorCodes: e.target.value,
                  }))
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault(); // Prevents newline
                    handleSearch(); // Replace with your actual search function
                  }
                }}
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
              width={150}
              placeholder="SAM"
              options={SAMOptions}
              value={filterForm.SAMs}
              onChange={(val) =>
                setFilterForm((prev) => ({ ...prev, SAMs: val }))
              }
              popoverWidth={300}
            />

            <Stack
              direction="column"
              sx={{ display: "flex", alignItems: "flex-end" }}
            >
              <FilterDropdown
                width={230}
                placeholder="PACE DASH Agreement Signed"
                options={AgreementOptions.map((g) => ({ label: g, value: g }))}
                value={filterForm.AgreementOptions}
                onChange={(val) =>
                  setFilterForm((prev) => ({
                    ...prev,
                    AgreementOptions: val,
                  }))
                }
              />
              <Button
                variant="text"
                color="#4F840E"
                onClick={handleReset}
                sx={{
                  height: "auto",
                  color: "#4F840E",
                  fontSize: "13px !important",
                  display: { xs: "flex", xl: "none" },
                  alignItems: "center",
                  justifyContent: "flex-end",
                  padding: 0,
                  margin: 0,
                  minWidth: "unset",
                  width: "auto",
                  gap: 0,
                  textDecoration: "underline",
                }}
              >
                Reset
              </Button>
            </Stack>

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
              color="#4F840E"
              onClick={handleReset}
              sx={{
                height: "auto",
                fontSize: "13px !important",
                color: "#4F840E",
                display: { xs: "none", xl: "flex" },
                alignItems: "center",
                justifyContent: "flex-end",
                margin: 0,
                minWidth: "unset",
                width: "auto",
                textDecoration: "underline",
                gap: 0,
              }}
            >
              Reset
            </Button>

            <Button
              variant="text"
              color="primary"
              sx={{
                height: "100%",
                textDecoration: "underline",
                padding: "0.5rem",
                fontSize: "12px !important",
              }}
              onClick={onMoreFiltersClick}
              data-morefilters-toggle="true"
            >
              More Filters
            </Button>
          </Box>
        </Stack>

        {/* temp box for centering filter in big display */}
        <Stack
          sx={{
            width: "11.5rem",
            display: { xs: "none", lg: "none", xl: "block" },
          }}
        />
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
