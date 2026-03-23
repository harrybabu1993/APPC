import { useState } from "react";
import {
  Box,
  Paper,
  Typography,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
} from "@mui/material";
import { useTheme, alpha } from "@mui/material/styles";
import ArrowOutwardIcon from "@mui/icons-material/ArrowOutward";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import SpeedOutlinedIcon from "@mui/icons-material/SpeedOutlined";
import FlashOnOutlinedIcon from "@mui/icons-material/FlashOnOutlined";
import ListAltOutlinedIcon from "@mui/icons-material/ListAltOutlined";
import {
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RTooltip,
  Line,
  ComposedChart,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";

/* ──────────────────────────────────────────────────────────
   Mock data — replace with API data when endpoints are ready
   ────────────────────────────────────────────────────────── */
const SUMMARY_CARDS = [
  { label: "SPG EAU Spend", value: "$5,489M", color: "#2B6B99" },
  {
    label: "APP EAU Spend",
    value: "$2,263M",
    subtitle: "active/signed",
    color: "#1B7D4B",
  },
  {
    label: "APP Distinct PN",
    value: "27,620",
    subtitle: "active/signed",
    color: "#E8A317",
  },
  { label: "APP EAU Spend %", value: "41.2%", color: "#D85A30" },
  {
    label: "APP Part %",
    value: "38.6%",
    subtitle: "active/signed",
    color: "#0D3F66",
  },
];

const EAU_SPEND_DATA = [
  {
    period: "FY23",
    pace: 3.035,
    dash: 0,
    spgTotal: 5.039,
    appSpendPct: 26.7,
    appPartPct: 30.3,
  },
  {
    period: "FY24",
    pace: 1.333,
    dash: 0,
    spgTotal: 3.362,
    appSpendPct: 38.0,
    appPartPct: 38.0,
  },
  {
    period: "Q1",
    pace: 2.103,
    dash: 0.147,
    spgTotal: 5.197,
    appSpendPct: 37.5,
    appPartPct: 37.5,
  },
  {
    period: "Q2",
    pace: 1.844,
    dash: 0,
    spgTotal: 5.153,
    appSpendPct: 38.4,
    appPartPct: 38.3,
  },
  {
    period: "May",
    pace: 5.371,
    dash: 0,
    spgTotal: 5.153,
    appSpendPct: 49,
    appPartPct: 45.4,
  },
  {
    period: "Jun",
    pace: 5.152,
    dash: 0,
    spgTotal: 5.102,
    appSpendPct: 43,
    appPartPct: 44.5,
  },
  {
    period: "FW35",
    pace: 5.153,
    dash: 0,
    spgTotal: 5.371,
    appSpendPct: 61.2,
    appPartPct: 54.4,
  },
];

const AOP_TARGET = 52;

const CURRENT_STATE = [
  { program: "PACE", eauSpend: "$3.15M", pctSpend: "59%" },
  { program: "DASH", eauSpend: "$0.00M", pctSpend: "0%" },
  { program: "PO", eauSpend: "$5.19M", pctSpend: "41%" },
];

const DESIRED_STATE = [
  { program: "PACE", eauSpend: "$5.20M", pctSpend: "62%" },
  { program: "DASH", eauSpend: "$3.00M", pctSpend: "35%" },
  { program: "PO", eauSpend: "$0.15M", pctSpend: "3%" },
];

const CURRENT_TOTAL = { eauSpend: "$8.34M", pctSpend: "100%" };
const DESIRED_TOTAL = { eauSpend: "$8.34M", pctSpend: "100%" };

const QUICK_LINKS = [
  { label: "APP Contracting", tabIndex: 1, icon: AssignmentOutlinedIcon },
  { label: "PACE Contracting", tabIndex: 2, icon: SpeedOutlinedIcon },
  { label: "DASH Contracting", tabIndex: 3, icon: FlashOnOutlinedIcon },
  { label: "APP Supplier List", tabIndex: 4, icon: ListAltOutlinedIcon },
];

const PROGRAM_COLORS = {
  PACE: "#2B6B99",
  DASH: "#E8A317",
  PO: "#7BAFC9",
};

const RESOURCE_GROUPS = [
  {
    category: "Dashboards & Reports",
    links: ["PFEP Spend Dashboard", "Strategic Program Summary"],
  },
  {
    category: "Contracting Tools",
    links: ["Contracting Website", "PACE Website"],
  },
  {
    category: "Operations",
    links: [
      "PACE Removal/Resourcing",
      "DASH Removal/Resourcing",
      "Quota (APP Dual)",
    ],
  },
];

/* ──────────────────────────────────────────────────────────
   Reusable card wrapper
   ────────────────────────────────────────────────────────── */
function DashCard({ children, sx = {}, ...props }) {
  const theme = useTheme();
  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: "10px",
        border: `1px solid ${theme.palette.divider}`,
        bgcolor: theme.palette.background.paper,
        p: 2,
        overflow: "visible",
        ...sx,
      }}
      {...props}
    >
      {children}
    </Paper>
  );
}

/* ──────────────────────────────────────────────────────────
   Card header with title + optional subtitle + action area
   ────────────────────────────────────────────────────────── */
function CardHeader({ title, subtitle, action }) {
  const theme = useTheme();
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        pb: 1.5,
        mb: 1.5,
        borderBottom: `1px solid ${theme.palette.divider}`,
        flexWrap: "wrap",
        gap: 1,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{
            fontSize: "13px",
            fontWeight: 600,
            color: theme.palette.text.primary,
            lineHeight: 1.3,
          }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography
            sx={{
              fontSize: "11px",
              color: theme.palette.text.secondary,
              lineHeight: 1.3,
              mt: 0.25,
            }}
          >
            {subtitle}
          </Typography>
        )}
      </Box>
      {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
    </Box>
  );
}

/* ──────────────────────────────────────────────────────────
   Filter row component
   ────────────────────────────────────────────────────────── */
function FilterRow({ filters }) {
  const theme = useTheme();
  return (
    <Stack direction="row" spacing={0.625} sx={{ flexShrink: 0 }}>
      {filters.map((f) => (
        <Box
          key={f}
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: "3px",
            px: 1,
            py: 0.5,
            border: `1px solid ${theme.palette.divider}`,
            borderRadius: "5px",
            fontSize: "11px",
            color: theme.palette.text.primary,
            bgcolor: theme.palette.background.paper,
            cursor: "pointer",
            whiteSpace: "nowrap",
            transition: "border-color 120ms ease",
            "&:hover": { borderColor: theme.palette.primary.main },
          }}
        >
          <Typography
            component="span"
            sx={{
              fontSize: "10px",
              color: theme.palette.text.disabled,
              fontWeight: 500,
            }}
          >
            {f}
          </Typography>
          All
          <Box
            component="svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            sx={{ width: 11, height: 11, color: theme.palette.text.disabled }}
          >
            <path d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" />
          </Box>
        </Box>
      ))}
    </Stack>
  );
}

/* ──────────────────────────────────────────────────────────
   Custom Recharts tooltip
   ────────────────────────────────────────────────────────── */
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const theme = useTheme();
  return (
    <Paper elevation={3} sx={{ p: 1.5, borderRadius: "8px", maxWidth: 240 }}>
      <Typography variant="subtitle1" sx={{ mb: 0.5 }}>
        {label}
      </Typography>
      {payload.map((entry) => (
        <Box
          key={entry.dataKey}
          sx={{ display: "flex", justifyContent: "space-between", gap: 2 }}
        >
          <Typography variant="caption" sx={{ color: entry.color }}>
            {entry.name}
          </Typography>
          <Typography
            variant="caption"
            sx={{ fontWeight: 600, color: theme.palette.text.primary }}
          >
            {typeof entry.value === "number" && entry.value < 100
              ? entry.dataKey.includes("Pct")
                ? `${entry.value}%`
                : `$${entry.value.toFixed(1)}M`
              : entry.value}
          </Typography>
        </Box>
      ))}
    </Paper>
  );
}

/* ══════════════════════════════════════════════════════════
   MAIN DASHBOARD COMPONENT
   ══════════════════════════════════════════════════════════ */
export default function Dashboard({ onNavigate }) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
        height: "100%",
        overflowY: "auto",
        overflowX: "hidden",
        pb: 2,
        scrollbarWidth: "none",
        "&::-webkit-scrollbar": { display: "none" },
      }}
    >
      {/* ── Row 1: KPI Summary Cards ────────────────────────── */}
      <Box
        sx={{
          display: "flex",
          gap: 1.5,
          flexWrap: { xs: "wrap", lg: "nowrap" },
        }}
      >
        {SUMMARY_CARDS.map((card) => (
          <Paper
            key={card.label}
            elevation={0}
            sx={{
              flex: 1,
              minWidth: 0,
              p: "12px 16px",
              borderRadius: "10px",
              border: `1px solid ${theme.palette.divider}`,
              borderLeft: `3px solid ${card.color}`,
              bgcolor: theme.palette.background.paper,
            }}
          >
            <Typography
              sx={{
                fontSize: "10px",
                fontWeight: 600,
                color: theme.palette.text.secondary,
                textTransform: "uppercase",
                letterSpacing: "0.03em",
                lineHeight: 1.2,
                mb: 0.5,
              }}
            >
              {card.label}
            </Typography>
            <Typography
              sx={{
                fontSize: "20px",
                fontWeight: 700,
                color: theme.palette.text.primary,
                lineHeight: 1.2,
                letterSpacing: "-0.02em",
              }}
            >
              {card.value}
            </Typography>
            {card.subtitle && (
              <Typography
                sx={{
                  fontSize: "10px",
                  color: theme.palette.text.disabled,
                  mt: 0.25,
                }}
              >
                {card.subtitle}
              </Typography>
            )}
          </Paper>
        ))}
      </Box>

      {/* ── Two-column masonry layout ─────────────────────────── */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
          alignItems: "start",
          gap: 2,
        }}
      >
        {/* ── Left Column ── */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {/* ── EAU Spend & Coverage Chart ─────────────────────── */}
          <DashCard
            sx={{
              display: "flex",
              flexDirection: "column",
              p: 0,
              overflow: "hidden",
            }}
          >
            {/* Header: title left, filters right — single row with borderBottom */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                px: 2.25,
                pt: 1.75,
                pb: 1.25,
                borderBottom: `1px solid ${theme.palette.divider}`,
                flexWrap: "wrap",
                gap: 1,
              }}
            >
              <Box>
                <Typography
                  sx={{
                    fontSize: "14px",
                    fontWeight: 600,
                    color: theme.palette.text.primary,
                    lineHeight: 1.2,
                  }}
                >
                  EAU Spend & Coverage
                </Typography>
                <Typography
                  sx={{
                    fontSize: "11px",
                    color: theme.palette.text.disabled,
                    mt: 0.25,
                  }}
                >
                  {`SPG APP spend ($M), Spend % & Part % with AOP target at ${AOP_TARGET}%`}
                </Typography>
              </Box>
              <FilterRow filters={["Fiscal Wk", "Month", "Commodity", "BU"]} />
            </Box>

            {/* Chart body — flex: 1 fills remaining space */}
            <Box sx={{ flex: 1, px: 1, pt: 1, minHeight: 0 }}>
              <ResponsiveContainer width="100%" height={280}>
                <ComposedChart
                  data={EAU_SPEND_DATA}
                  margin={{ top: 20, right: 20, bottom: 5, left: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(0,0,0,0.04)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="period"
                    tick={{
                      fontSize: 11,
                      fill: theme.palette.text.disabled,
                      fontWeight: 500,
                    }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    tick={{ fontSize: 10, fill: theme.palette.text.disabled }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `$${v}M`}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fontSize: 10, fill: theme.palette.text.disabled }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `${v}%`}
                    domain={[0, 80]}
                  />
                  <RTooltip content={<CustomTooltip />} />

                  {/* SPG Total — wide, semi-transparent, behind */}
                  <Bar
                    yAxisId="left"
                    dataKey="spgTotal"
                    name="SPG Total EAU Spend$"
                    fill={theme.palette.custom.chart.spgBar}
                    fillOpacity={0.3}
                    stroke={theme.palette.custom.chart.spgBar}
                    strokeOpacity={0.45}
                    strokeWidth={1}
                    radius={[4, 4, 0, 0]}
                    barSize={20}
                  />

                  {/* PACE + DASH — narrower, stacked in front */}
                  <Bar
                    yAxisId="left"
                    dataKey="pace"
                    name="PACE EAU Spend ($M)"
                    stackId="app"
                    fill={theme.palette.custom.chart.paceBar}
                    barSize={10}
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="dash"
                    name="DASH EAU Spend ($M)"
                    stackId="app"
                    fill={theme.palette.custom.chart.dashBar}
                    radius={[4, 4, 0, 0]}
                    barSize={10}
                  />

                  {/* APP EAU Spend % — coral solid line, hollow circles */}
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="appSpendPct"
                    name="APP EAU Spend %"
                    stroke={theme.palette.custom.chart.spendLine}
                    strokeWidth={2.5}
                    dot={{
                      r: 4,
                      fill: theme.palette.background.paper,
                      stroke: theme.palette.custom.chart.spendLine,
                      strokeWidth: 2,
                    }}
                    activeDot={{
                      r: 6,
                      fill: theme.palette.background.paper,
                      stroke: theme.palette.custom.chart.spendLine,
                      strokeWidth: 2,
                    }}
                    label={{
                      fontSize: 10,
                      fontWeight: 600,
                      fill: theme.palette.custom.chart.spendLine,
                      position: "top",
                      offset: 6,
                      formatter: (v) => `${v}%`,
                    }}
                  />

                  {/* APP Part % — green dashed line, hollow circles */}
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="appPartPct"
                    name="APP Part %"
                    stroke={theme.palette.custom.chart.partLine}
                    strokeWidth={2.5}
                    strokeDasharray="5 3"
                    dot={{
                      r: 4,
                      fill: theme.palette.background.paper,
                      stroke: theme.palette.custom.chart.partLine,
                      strokeWidth: 2,
                    }}
                    activeDot={{
                      r: 6,
                      fill: theme.palette.background.paper,
                      stroke: theme.palette.custom.chart.partLine,
                      strokeWidth: 2,
                    }}
                    label={{
                      fontSize: 10,
                      fontWeight: 600,
                      fill: theme.palette.custom.chart.partLine,
                      position: "bottom",
                      offset: 6,
                      formatter: (v) => `${v}%`,
                    }}
                  />

                  {/* AOP Target — red dashed reference line */}
                  <ReferenceLine
                    yAxisId="right"
                    y={AOP_TARGET}
                    stroke={theme.palette.custom.chart.aopTarget}
                    strokeDasharray="8 4"
                    strokeWidth={2}
                    label={{
                      value: `AOP ${AOP_TARGET}%`,
                      position: "insideTopRight",
                      fill: theme.palette.custom.chart.aopTarget,
                      fontSize: 10,
                      fontWeight: 600,
                    }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </Box>

            {/* Legend strip with borderTop */}
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: 1.5,
                px: 2.25,
                py: 1,
                borderTop: `1px solid ${theme.palette.divider}`,
              }}
            >
              {[
                {
                  label: "SPG Total EAU Spend$",
                  color: alpha(theme.palette.custom.chart.spgBar, 0.4),
                  type: "bar",
                },
                {
                  label: "PACE EAU Spend ($M)",
                  color: theme.palette.custom.chart.paceBar,
                  type: "bar",
                },
                {
                  label: "DASH EAU Spend ($M)",
                  color: theme.palette.custom.chart.dashBar,
                  type: "bar",
                },
                {
                  label: "APP EAU Spend %",
                  color: theme.palette.custom.chart.spendLine,
                  type: "line",
                },
                {
                  label: "APP Part %",
                  color: theme.palette.custom.chart.partLine,
                  type: "dashed",
                },
                {
                  label: `AOP Target (${AOP_TARGET}%)`,
                  color: theme.palette.custom.chart.aopTarget,
                  type: "dashed",
                },
              ].map((item) => (
                <Box
                  key={item.label}
                  sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                >
                  {item.type === "bar" ? (
                    <Box
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: "2px",
                        bgcolor: item.color,
                      }}
                    />
                  ) : (
                    <Box
                      sx={{
                        width: 18,
                        height: 0,
                        borderTop:
                          item.type === "dashed"
                            ? `2.5px dashed ${item.color}`
                            : `2.5px solid ${item.color}`,
                      }}
                    />
                  )}
                  <Typography
                    sx={{
                      fontSize: "10px",
                      color: theme.palette.text.secondary,
                    }}
                  >
                    {item.label}
                  </Typography>
                </Box>
              ))}
            </Box>
          </DashCard>

          {/* Quick access cards */}
          <DashCard>
            <CardHeader title="Quick Access" />
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 1.25,
              }}
            >
              {QUICK_LINKS.map((link) => {
                const Icon = link.icon;
                return (
                  <Paper
                    key={link.label}
                    elevation={0}
                    onClick={() => onNavigate?.(link.tabIndex)}
                    sx={{
                      p: 1.25,
                      borderRadius: "8px",
                      bgcolor: theme.palette.background.paper,
                      border: `1px solid ${theme.palette.divider}`,
                      borderLeft: `3px solid ${theme.palette.primary.main}`,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      transition:
                        "border-color 180ms ease, background-color 180ms ease",
                      "&:hover": {
                        borderColor: theme.palette.primary.light,
                        bgcolor: alpha(theme.palette.primary.main, 0.02),
                      },
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Box
                        sx={{
                          width: 32,
                          height: 32,
                          borderRadius: "8px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          bgcolor: alpha(theme.palette.primary.main, 0.08),
                        }}
                      >
                        <Icon
                          sx={{
                            fontSize: 16,
                            color: theme.palette.primary.main,
                          }}
                        />
                      </Box>
                      <Typography
                        sx={{
                          fontSize: "12px",
                          fontWeight: 600,
                          color: theme.palette.text.primary,
                        }}
                      >
                        {link.label}
                      </Typography>
                    </Box>
                    <ChevronRightIcon
                      sx={{ fontSize: 16, color: theme.palette.text.disabled }}
                    />
                  </Paper>
                );
              })}
            </Box>
          </DashCard>
        </Box>

        {/* ── Right Column ── */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {/* ── Current State vs Desired State — Compact Unified ── */}
          <DashCard
            sx={{
              display: "flex",
              flexDirection: "column",
              p: 0,
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                px: 2.25,
                pt: 1.75,
                pb: 1.25,
                borderBottom: `1px solid ${theme.palette.divider}`,
                flexWrap: "wrap",
                gap: 1,
              }}
            >
              <Box>
                <Typography
                  sx={{
                    fontSize: "14px",
                    fontWeight: 600,
                    color: theme.palette.text.primary,
                    lineHeight: 1.2,
                  }}
                >
                  Current vs. Desired State
                </Typography>
                <Typography
                  sx={{
                    fontSize: "11px",
                    color: theme.palette.text.disabled,
                    mt: 0.25,
                  }}
                >
                  Excluding ZMAT — Program spend distribution
                </Typography>
              </Box>
              <FilterRow filters={["Commodity", "BU", "Parent Supplier"]} />
            </Box>

            {/* Compact unified table */}
            <Box sx={{ px: 0.5 }}>
              <Table size="small">
                <TableHead>
                  <TableRow
                    sx={{
                      "& th": {
                        fontSize: "10px",
                        fontWeight: 600,
                        color: theme.palette.text.disabled,
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        borderBottom: `1px solid ${theme.palette.divider}`,
                        py: 0.75,
                        lineHeight: 1.2,
                      },
                    }}
                  >
                    <TableCell>Program</TableCell>
                    <TableCell
                      align="right"
                      sx={{ bgcolor: alpha(theme.palette.primary.main, 0.04) }}
                    >
                      Current $
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{ bgcolor: alpha(theme.palette.primary.main, 0.04) }}
                    >
                      %
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{ bgcolor: alpha(theme.palette.success.main, 0.06) }}
                    >
                      Desired $
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{ bgcolor: alpha(theme.palette.success.main, 0.06) }}
                    >
                      %
                    </TableCell>
                    <TableCell align="right">Delta</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {CURRENT_STATE.map((cur, i) => {
                    const des = DESIRED_STATE[i];
                    const curVal = parseFloat(
                      cur.eauSpend.replace(/[$M,]/g, ""),
                    );
                    const desVal = parseFloat(
                      des.eauSpend.replace(/[$M,]/g, ""),
                    );
                    const delta = desVal - curVal;
                    const deltaStr = `${delta >= 0 ? "+" : ""}$${Math.abs(delta).toFixed(2)}M`;
                    const progColor =
                      PROGRAM_COLORS[cur.program] ||
                      theme.palette.text.disabled;

                    return (
                      <TableRow
                        key={cur.program}
                        sx={{
                          "& td": {
                            py: 0.75,
                            fontSize: "12px",
                            borderBottom: `1px solid ${theme.palette.divider}`,
                          },
                        }}
                      >
                        <TableCell>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 0.75,
                            }}
                          >
                            <Box
                              sx={{
                                width: 6,
                                height: 6,
                                borderRadius: "50%",
                                bgcolor: progColor,
                                flexShrink: 0,
                              }}
                            />
                            <Typography
                              sx={{ fontSize: "12px", fontWeight: 600 }}
                            >
                              {cur.program}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell
                          align="right"
                          sx={{
                            fontWeight: 500,
                            bgcolor: alpha(theme.palette.primary.main, 0.04),
                          }}
                        >
                          {cur.eauSpend}
                        </TableCell>
                        <TableCell
                          align="right"
                          sx={{
                            color: theme.palette.text.secondary,
                            bgcolor: alpha(theme.palette.primary.main, 0.04),
                          }}
                        >
                          {cur.pctSpend}
                        </TableCell>
                        <TableCell
                          align="right"
                          sx={{
                            fontWeight: 500,
                            bgcolor: alpha(theme.palette.success.main, 0.06),
                          }}
                        >
                          {des.eauSpend}
                        </TableCell>
                        <TableCell
                          align="right"
                          sx={{
                            color: theme.palette.text.secondary,
                            bgcolor: alpha(theme.palette.success.main, 0.06),
                          }}
                        >
                          {des.pctSpend}
                        </TableCell>
                        <TableCell
                          align="right"
                          sx={{
                            fontWeight: 600,
                            fontSize: "11px",
                            color:
                              delta >= 0
                                ? theme.palette.success.main
                                : theme.palette.error.main,
                          }}
                        >
                          {deltaStr}
                        </TableCell>
                      </TableRow>
                    );
                  })}

                  {/* Total row */}
                  <TableRow
                    sx={{
                      "& td": {
                        py: 0.75,
                        fontSize: "12px",
                        fontWeight: 700,
                        borderBottom: "none",
                        bgcolor: alpha(theme.palette.text.primary, 0.02),
                      },
                    }}
                  >
                    <TableCell>
                      <Typography sx={{ fontSize: "12px", fontWeight: 700 }}>
                        Total
                      </Typography>
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{ bgcolor: alpha(theme.palette.primary.main, 0.04) }}
                    >
                      {CURRENT_TOTAL.eauSpend}
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{ bgcolor: alpha(theme.palette.primary.main, 0.04) }}
                    >
                      {CURRENT_TOTAL.pctSpend}
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{ bgcolor: alpha(theme.palette.success.main, 0.06) }}
                    >
                      {DESIRED_TOTAL.eauSpend}
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{ bgcolor: alpha(theme.palette.success.main, 0.06) }}
                    >
                      {DESIRED_TOTAL.pctSpend}
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{ color: theme.palette.text.secondary }}
                    >
                      —
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Box>

            {/* Inline distribution bars */}
            <Box
              sx={{
                px: 2.25,
                pt: 1,
                pb: 1.5,
                borderTop: `1px solid ${theme.palette.divider}`,
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: 0.75,
                }}
              >
                <Typography
                  sx={{
                    fontSize: "10px",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    letterSpacing: "0.04em",
                    color: theme.palette.text.disabled,
                  }}
                >
                  Distribution shift
                </Typography>
                <Box sx={{ display: "flex", gap: 1.5 }}>
                  {[
                    {
                      label: "Current",
                      color: alpha(theme.palette.primary.main, 0.25),
                    },
                    { label: "Desired", color: theme.palette.primary.main },
                  ].map((l) => (
                    <Box
                      key={l.label}
                      sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                    >
                      <Box
                        sx={{
                          width: 8,
                          height: 6,
                          borderRadius: "1px",
                          bgcolor: l.color,
                        }}
                      />
                      <Typography
                        sx={{
                          fontSize: "10px",
                          color: theme.palette.text.disabled,
                        }}
                      >
                        {l.label}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </Box>
              {["PACE", "DASH", "PO"].map((prog) => {
                const curPct =
                  parseInt(
                    CURRENT_STATE.find((r) => r.program === prog)?.pctSpend,
                  ) || 0;
                const desPct =
                  parseInt(
                    DESIRED_STATE.find((r) => r.program === prog)?.pctSpend,
                  ) || 0;
                const progColor = PROGRAM_COLORS[prog];
                return (
                  <Box
                    key={prog}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      mb: 0.5,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: "10px",
                        fontWeight: 600,
                        width: 32,
                        flexShrink: 0,
                      }}
                    >
                      {prog}
                    </Typography>
                    <Box
                      sx={{ flex: 1, display: "flex", gap: "2px", height: 6 }}
                    >
                      <Box
                        sx={{
                          width: `${curPct}%`,
                          bgcolor: alpha(progColor, 0.25),
                          borderRadius: "2px 0 0 2px",
                        }}
                      />
                      <Box
                        sx={{
                          width: `${desPct}%`,
                          bgcolor: progColor,
                          borderRadius: "0 2px 2px 0",
                        }}
                      />
                    </Box>
                    <Typography
                      sx={{
                        fontSize: "10px",
                        color: theme.palette.text.disabled,
                        width: 52,
                        textAlign: "right",
                        flexShrink: 0,
                      }}
                    >
                      {curPct}→{desPct}%
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </DashCard>

          {/* External links */}
          <DashCard>
            <CardHeader
              title="Resources & Links"
              subtitle="Data Refreshed on 07/02/2025"
            />
            <Stack spacing={1.5}>
              {RESOURCE_GROUPS.map((group) => (
                <Box key={group.category}>
                  <Typography
                    sx={{
                      fontSize: "10px",
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      color: theme.palette.text.disabled,
                      mb: 0.5,
                      display: "block",
                    }}
                  >
                    {group.category}
                  </Typography>
                  <Stack spacing={0.5}>
                    {group.links.map((linkText) => (
                      <Box
                        key={linkText}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                          py: 0.5,
                          px: 1,
                          borderRadius: "6px",
                          cursor: "pointer",
                          transition: "background-color 150ms ease",
                          "&:hover": {
                            bgcolor: alpha(theme.palette.primary.main, 0.04),
                          },
                        }}
                      >
                        <ArrowOutwardIcon
                          sx={{
                            fontSize: 14,
                            color: theme.palette.primary.main,
                          }}
                        />
                        <Typography
                          sx={{
                            fontSize: "12px",
                            color: theme.palette.primary.main,
                            fontWeight: 500,
                            textDecoration: "underline",
                            textDecorationColor: alpha(
                              theme.palette.primary.main,
                              0.3,
                            ),
                            textUnderlineOffset: "2px",
                          }}
                        >
                          {linkText}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                </Box>
              ))}
            </Stack>
          </DashCard>
        </Box>
      </Box>
    </Box>
  );
}
