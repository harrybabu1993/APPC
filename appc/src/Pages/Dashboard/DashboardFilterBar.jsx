import { useEffect, useState } from "react";
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { useTheme, alpha } from "@mui/material/styles";
import FilterListIcon from "@mui/icons-material/FilterList";
import FilterListOffIcon from "@mui/icons-material/FilterListOff";

/* ──────────────────────────────────────────────────────────
   Mock filter options — replace with API data when ready
   ────────────────────────────────────────────────────────── */
const BU_OPTIONS = [
  "ALD",
  "CMP",
  "DCVD",
  "EPI",
  "ETCH",
  "FEP",
  "MDP",
  "MPKG",
  "PPC",
  "SRP",
  "UNKN",
  "VSE",
];

const COMMODITY_CATEGORIES = [
  "OEM",
  "ADVANCE MATERIALS",
  "BTP",
  "CHEMICAL DELIVERY",
  "CONTRACT MANUFACTURING",
  "UNKNOWN COMMODITY-MGMT",
];

const COMMODITY_SUBFILTERS = {
  OEM: ["OEM - Direct", "OEM - Indirect", "OEM - Spare"],
  "ADVANCE MATERIALS": ["Ceramics", "Metals", "Plastics"],
  BTP: ["BTP - Category A", "BTP - Category B"],
  "CHEMICAL DELIVERY": ["Gases", "Liquids", "Bulk"],
  "CONTRACT MANUFACTURING": ["Machining", "Assembly", "Testing"],
  "UNKNOWN COMMODITY-MGMT": ["Unassigned", "Review Needed"],
};

const PARENT_SUPPLIER_OPTIONS = [
  { label: "Applied Materials", value: "applied" },
  { label: "Ferrotec", value: "ferrotec" },
  { label: "Fujikin", value: "fujikin" },
  { label: "MKS Instruments", value: "mks" },
  { label: "Parker Hannifin", value: "parker" },
];

const SUPPLIER_SITE_OPTIONS = [
  { label: "Austin, TX", value: "austin" },
  { label: "Santa Clara, CA", value: "santa_clara" },
  { label: "San Jose, CA", value: "san_jose" },
  { label: "Singapore", value: "singapore" },
  { label: "Tokyo, JP", value: "tokyo" },
];

const VENDOR_NAME_OPTIONS = [
  { label: "Applied Ceramics", value: "applied_ceramics" },
  { label: "Ferrotec", value: "ferrotec" },
  { label: "Fujikin", value: "fujikin" },
  { label: "Horiba", value: "horiba" },
  { label: "Kyocera", value: "kyocera" },
  { label: "MKS Instruments", value: "mks" },
  { label: "NGK Insulators", value: "ngk" },
  { label: "Parker Hannifin", value: "parker" },
  { label: "Saint-Gobain", value: "saint_gobain" },
  { label: "Swagelok", value: "swagelok" },
  { label: "TE Connectivity", value: "te" },
  { label: "Tescom", value: "tescom" },
  { label: "VAT Group", value: "vat" },
];

const FILTER_CATEGORIES = [
  { key: "bu", label: "BU" },
  { key: "commodity", label: "Commodity" },
  { key: "supplier", label: "Suppliers" },
];

/* ──────────────────────────────────────────────────────────
   Shared autocomplete sx for compact enterprise styling
   ────────────────────────────────────────────────────────── */
const autocompleteSx = (theme) => ({
  flex: 1,
  minWidth: 240,
  maxWidth: 420,
  "& .MuiOutlinedInput-root": {
    py: "3px",
    fontSize: "12px",
    minHeight: 32,
    bgcolor: theme.palette.background.paper,
    borderRadius: "6px",
    "& .MuiOutlinedInput-notchedOutline": {
      borderColor: theme.palette.divider,
    },
    "&:hover .MuiOutlinedInput-notchedOutline": {
      borderColor: alpha(theme.palette.primary.main, 0.4),
    },
    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
      borderColor: theme.palette.primary.main,
      borderWidth: 1.5,
    },
  },
  "& .MuiChip-root": {
    height: 22,
    fontSize: "11px",
    fontWeight: 500,
    maxWidth: 130,
    bgcolor: alpha(theme.palette.primary.main, 0.08),
    color: theme.palette.primary.dark,
    border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
    "& .MuiChip-deleteIcon": {
      fontSize: 14,
      color: alpha(theme.palette.primary.main, 0.5),
      "&:hover": { color: theme.palette.primary.main },
    },
  },
});

/* ══════════════════════════════════════════════════════════
   DASHBOARD FILTER BAR
   ══════════════════════════════════════════════════════════ */
export default function DashboardFilterBar({ filters, onFilterChange, onReset }) {
  const theme = useTheme();
  const [activeCategory, setActiveCategory] = useState("bu");

  const hasActiveFilters =
    filters.bu.length > 0 ||
    filters.commodity.length > 0 ||
    (filters.commodityDetail?.length ?? 0) > 0 ||
    filters.supplier.length > 0 ||
    filters.parentSupplier?.length > 0 ||
    filters.supplierSite?.length > 0 ||
    filters.vendorName?.length > 0 ||
    (filters.vendorCode ?? "").length > 0;

  /* count of active filters per category for badge display */
  const filterCounts = {
    bu: filters.bu.length,
    commodity:
      filters.commodity.length + (filters.commodityDetail?.length ?? 0),
    supplier:
      (filters.parentSupplier?.length ?? 0) +
      (filters.supplierSite?.length ?? 0) +
      (filters.vendorName?.length ?? 0) +
      ((filters.vendorCode ?? "").length > 0 ? 1 : 0),
  };

  const [activeCommodity, setActiveCommodity] = useState(null);

  useEffect(() => {
    if ((filters.commodity ?? []).length === 0) {
      setActiveCommodity(null);
    }
  }, [filters.commodity]);

  const toggleBU = (bu) => {
    const next = filters.bu.includes(bu)
      ? filters.bu.filter((b) => b !== bu)
      : [...filters.bu, bu];
    onFilterChange("bu", next);
  };

  const toggleCommodity = (value) => {
    const next = filters.commodity.includes(value)
      ? filters.commodity.filter((v) => v !== value)
      : [...filters.commodity, value];
    onFilterChange("commodity", next);
    if (!filters.commodity.includes(value)) {
      setActiveCommodity(value);
    } else if (activeCommodity === value) {
      setActiveCommodity(next[0] ?? null);
    }
  };

  const toggleCommodityDetail = (value) => {
    const current = filters.commodityDetail ?? [];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    onFilterChange("commodityDetail", next);
  };

  return (
    <Paper
      elevation={0}
      data-testid="dashboard-filter-bar"
      sx={{
        borderRadius: "10px",
        border: `1px solid ${theme.palette.divider}`,
        bgcolor: theme.palette.background.paper,
        overflow: "visible",
      }}
    >
      {/* ── Top row: Category tabs + Reset ──────────────── */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.5,
          px: 2,
          py: 0.75,
          borderBottom: `1px solid ${theme.palette.divider}`,
          bgcolor: alpha(theme.palette.primary.dark, 0.02),
        }}
      >
        <FilterListIcon
          sx={{ fontSize: 16, color: theme.palette.text.secondary, mr: 0.5 }}
        />
        <Typography
          sx={{
            fontSize: "11px",
            fontWeight: 600,
            color: theme.palette.text.secondary,
            textTransform: "uppercase",
            letterSpacing: "0.04em",
            whiteSpace: "nowrap",
            userSelect: "none",
            mr: 1,
          }}
        >
          Filter by
        </Typography>

        {/* Category toggle buttons */}
        <Stack direction="row" spacing={0.5}>
          {FILTER_CATEGORIES.map(({ key, label }) => {
            const isActive = activeCategory === key;
            const count = filterCounts[key];
            return (
              <Box
                key={key}
                data-testid={`filter-tab-${key}`}
                onClick={() => setActiveCategory(key)}
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 0.5,
                  px: 1.25,
                  py: 0.5,
                  borderRadius: "6px",
                  fontSize: "11px",
                  fontWeight: isActive ? 600 : 400,
                  cursor: "pointer",
                  userSelect: "none",
                  whiteSpace: "nowrap",
                  transition: "background-color 150ms, color 150ms",
                  ...(isActive
                    ? {
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                        color: theme.palette.primary.dark,
                      }
                    : {
                        color: theme.palette.text.secondary,
                        "&:hover": {
                          bgcolor: alpha(theme.palette.primary.main, 0.04),
                        },
                      }),
                }}
              >
                {label}
                {count > 0 && (
                  <Box
                    component="span"
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      minWidth: 16,
                      height: 16,
                      borderRadius: "8px",
                      fontSize: "10px",
                      fontWeight: 600,
                      lineHeight: 1,
                      bgcolor: theme.palette.primary.main,
                      color: "#fff",
                      px: 0.5,
                    }}
                  >
                    {count}
                  </Box>
                )}
              </Box>
            );
          })}
        </Stack>

        <Box sx={{ flex: 1 }} />

        {hasActiveFilters && (
          <Button
            size="small"
            data-testid="filter-reset"
            startIcon={<FilterListOffIcon sx={{ fontSize: 14 }} />}
            onClick={onReset}
            sx={{
              fontSize: "11px",
              color: theme.palette.text.secondary,
              textTransform: "none",
              fontWeight: 500,
              whiteSpace: "nowrap",
              minWidth: "auto",
              py: 0.25,
              "&:hover": {
                bgcolor: alpha(theme.palette.error.main, 0.06),
                color: theme.palette.error.main,
              },
            }}
          >
            Reset
          </Button>
        )}
      </Box>

      {/* ── Bottom row: Active category controls ───────── */}
      <Box sx={{ px: 2, py: 1 }}>
        {/* BU — clickable chip pills */}
        {activeCategory === "bu" && (
          <Stack
            direction="row"
            spacing={0.5}
            alignItems="center"
            data-testid="filter-panel-bu"
            sx={{ flexWrap: "wrap", gap: 0.5 }}
          >
            {BU_OPTIONS.map((bu) => {
              const selected = filters.bu.includes(bu);
              return (
                <Chip
                  key={bu}
                  label={bu}
                  size="small"
                  data-testid={`filter-bu-${bu}`}
                  onClick={() => toggleBU(bu)}
                  variant={selected ? "filled" : "outlined"}
                  sx={{
                    height: 28,
                    fontSize: "11px",
                    fontWeight: selected ? 600 : 400,
                    cursor: "pointer",
                    transition:
                      "background-color 150ms, border-color 150ms, color 150ms",
                    ...(selected
                      ? {
                          bgcolor: alpha(theme.palette.primary.main, 0.12),
                          color: theme.palette.primary.dark,
                          border: `1px solid ${alpha(theme.palette.primary.main, 0.4)}`,
                          "&:hover": {
                            bgcolor: alpha(theme.palette.primary.main, 0.18),
                          },
                        }
                      : {
                          bgcolor: theme.palette.background.paper,
                          color: theme.palette.text.secondary,
                          borderColor: theme.palette.divider,
                          "&:hover": {
                            borderColor: alpha(theme.palette.primary.main, 0.35),
                            bgcolor: alpha(theme.palette.primary.main, 0.04),
                          },
                        }),
                  }}
                />
              );
            })}
          </Stack>
        )}

        {/* Commodity — autocomplete */}
        {activeCategory === "commodity" && (
          <Stack spacing={1.25}>
            <Stack
              direction="row"
              spacing={0.5}
              alignItems="center"
              data-testid="filter-panel-commodity"
              sx={{ flexWrap: "wrap", gap: 0.5 }}
            >
              {COMMODITY_CATEGORIES.map((commodity) => {
                const selected = filters.commodity.includes(commodity);
                return (
                  <Chip
                    key={commodity}
                    label={commodity}
                    size="small"
                    data-testid={`filter-commodity-${commodity}`}
                    onClick={() => toggleCommodity(commodity)}
                    variant={selected ? "filled" : "outlined"}
                    sx={{
                      height: 28,
                      fontSize: "11px",
                      fontWeight: selected ? 600 : 400,
                      cursor: "pointer",
                      transition:
                        "background-color 150ms, border-color 150ms, color 150ms",
                      ...(selected
                        ? {
                            bgcolor: alpha(theme.palette.primary.main, 0.12),
                            color: theme.palette.primary.dark,
                            border: `1px solid ${alpha(
                              theme.palette.primary.main,
                              0.4
                            )}`,
                            "&:hover": {
                              bgcolor: alpha(theme.palette.primary.main, 0.18),
                            },
                          }
                        : {
                            bgcolor: theme.palette.background.paper,
                            color: theme.palette.text.secondary,
                            borderColor: theme.palette.divider,
                            "&:hover": {
                              borderColor: alpha(
                                theme.palette.primary.main,
                                0.35
                              ),
                              bgcolor: alpha(theme.palette.primary.main, 0.04),
                            },
                          }),
                    }}
                  />
                );
              })}
            </Stack>

            {activeCommodity && (
              <Stack
                direction="row"
                spacing={0.5}
                alignItems="center"
                data-testid="filter-panel-commodity-sub"
                sx={{ flexWrap: "wrap", gap: 0.5 }}
              >
                {(COMMODITY_SUBFILTERS[activeCommodity] ?? []).map((item) => {
                  const selected = (filters.commodityDetail ?? []).includes(
                    item
                  );
                  return (
                    <Chip
                      key={item}
                      label={item}
                      size="small"
                      onClick={() => toggleCommodityDetail(item)}
                      variant={selected ? "filled" : "outlined"}
                      sx={{
                        height: 26,
                        fontSize: "10.5px",
                        fontWeight: selected ? 600 : 400,
                        cursor: "pointer",
                        ...(selected
                          ? {
                              bgcolor: alpha(theme.palette.primary.main, 0.1),
                              color: theme.palette.primary.dark,
                              border: `1px solid ${alpha(
                                theme.palette.primary.main,
                                0.35
                              )}`,
                            }
                          : {
                              bgcolor: theme.palette.background.paper,
                              color: theme.palette.text.secondary,
                              borderColor: theme.palette.divider,
                              "&:hover": {
                                borderColor: alpha(
                                  theme.palette.primary.main,
                                  0.3
                                ),
                                bgcolor: alpha(
                                  theme.palette.primary.main,
                                  0.03
                                ),
                              },
                            }),
                      }}
                    />
                  );
                })}
              </Stack>
            )}
          </Stack>
        )}

        {/* Supplier — autocomplete */}
        {activeCategory === "supplier" && (
          <Stack direction={{ xs: "column", lg: "row" }} spacing={1.5}>
            <Autocomplete
              multiple
              size="small"
              disableCloseOnSelect
              data-testid="filter-parent-supplier"
              options={PARENT_SUPPLIER_OPTIONS}
              getOptionLabel={(opt) => opt.label}
              value={PARENT_SUPPLIER_OPTIONS.filter((o) =>
                (filters.parentSupplier ?? []).includes(o.value)
              )}
              onChange={(_, newVal) =>
                onFilterChange(
                  "parentSupplier",
                  newVal.map((v) => v.value)
                )
              }
              isOptionEqualToValue={(opt, val) => opt.value === val.value}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder={
                    (filters.parentSupplier ?? []).length === 0
                      ? "Parent Supplier"
                      : ""
                  }
                  variant="outlined"
                  size="small"
                />
              )}
              sx={autocompleteSx(theme)}
            />

            <Autocomplete
              multiple
              size="small"
              disableCloseOnSelect
              data-testid="filter-supplier-site"
              options={SUPPLIER_SITE_OPTIONS}
              getOptionLabel={(opt) => opt.label}
              value={SUPPLIER_SITE_OPTIONS.filter((o) =>
                (filters.supplierSite ?? []).includes(o.value)
              )}
              onChange={(_, newVal) =>
                onFilterChange(
                  "supplierSite",
                  newVal.map((v) => v.value)
                )
              }
              isOptionEqualToValue={(opt, val) => opt.value === val.value}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder={
                    (filters.supplierSite ?? []).length === 0
                      ? "Supplier Site"
                      : ""
                  }
                  variant="outlined"
                  size="small"
                />
              )}
              sx={autocompleteSx(theme)}
            />

            <Autocomplete
              multiple
              size="small"
              disableCloseOnSelect
              data-testid="filter-vendor-name"
              options={VENDOR_NAME_OPTIONS}
              getOptionLabel={(opt) => opt.label}
              value={VENDOR_NAME_OPTIONS.filter((o) =>
                (filters.vendorName ?? []).includes(o.value)
              )}
              onChange={(_, newVal) =>
                onFilterChange(
                  "vendorName",
                  newVal.map((v) => v.value)
                )
              }
              isOptionEqualToValue={(opt, val) => opt.value === val.value}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder={
                    (filters.vendorName ?? []).length === 0
                      ? "Vendor Name"
                      : ""
                  }
                  variant="outlined"
                  size="small"
                />
              )}
              sx={autocompleteSx(theme)}
            />

            <TextField
              size="small"
              label="Vendor Code"
              placeholder="Vendor Code"
              value={filters.vendorCode ?? ""}
              onChange={(event) =>
                onFilterChange("vendorCode", event.target.value)
              }
              sx={autocompleteSx(theme)}
            />
          </Stack>
        )}
      </Box>
    </Paper>
  );
}
