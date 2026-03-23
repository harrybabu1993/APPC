import { useState } from "react";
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

const COMMODITY_OPTIONS = [
  { label: "Bearings", value: "bearings" },
  { label: "Cables & Connectors", value: "cables" },
  { label: "Ceramics", value: "ceramics" },
  { label: "Chemicals", value: "chemicals" },
  { label: "Electronics", value: "electronics" },
  { label: "Forgings", value: "forgings" },
  { label: "Machining", value: "machining" },
  { label: "Metals", value: "metals" },
  { label: "Plastics", value: "plastics" },
  { label: "Valves", value: "valves" },
];

const SUPPLIER_OPTIONS = [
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
  { key: "supplier", label: "Supplier" },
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
    filters.supplier.length > 0;

  /* count of active filters per category for badge display */
  const filterCounts = {
    bu: filters.bu.length,
    commodity: filters.commodity.length,
    supplier: filters.supplier.length,
  };

  const toggleBU = (bu) => {
    const next = filters.bu.includes(bu)
      ? filters.bu.filter((b) => b !== bu)
      : [...filters.bu, bu];
    onFilterChange("bu", next);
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
          <Autocomplete
            multiple
            size="small"
            disableCloseOnSelect
            data-testid="filter-commodity"
            options={COMMODITY_OPTIONS}
            getOptionLabel={(opt) => opt.label}
            value={COMMODITY_OPTIONS.filter((o) =>
              filters.commodity.includes(o.value)
            )}
            onChange={(_, newVal) =>
              onFilterChange(
                "commodity",
                newVal.map((v) => v.value)
              )
            }
            isOptionEqualToValue={(opt, val) => opt.value === val.value}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder={
                  filters.commodity.length === 0
                    ? "Search and select commodities..."
                    : ""
                }
                variant="outlined"
                size="small"
              />
            )}
            sx={autocompleteSx(theme)}
          />
        )}

        {/* Supplier — autocomplete */}
        {activeCategory === "supplier" && (
          <Autocomplete
            multiple
            size="small"
            disableCloseOnSelect
            data-testid="filter-supplier"
            options={SUPPLIER_OPTIONS}
            getOptionLabel={(opt) => opt.label}
            value={SUPPLIER_OPTIONS.filter((o) =>
              filters.supplier.includes(o.value)
            )}
            onChange={(_, newVal) =>
              onFilterChange(
                "supplier",
                newVal.map((v) => v.value)
              )
            }
            isOptionEqualToValue={(opt, val) => opt.value === val.value}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder={
                  filters.supplier.length === 0
                    ? "Search and select suppliers..."
                    : ""
                }
                variant="outlined"
                size="small"
              />
            )}
            sx={autocompleteSx(theme)}
          />
        )}
      </Box>
    </Paper>
  );
}
