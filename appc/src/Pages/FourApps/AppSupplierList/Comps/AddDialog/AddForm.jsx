import React, { useState } from "react";
import { Box, Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";

// SectionTitle: Reusable title bar for form sections
// - Uses theme.palette.custom.tablediffBlue for background
// - Uses theme.palette.primary.main for text color
// - 14px font size, bold, fixed 40px height
function SectionTitle({ number, children }) {
  const theme = useTheme();
  const bg = theme.palette?.custom?.tablediffBlue || "#F4FBFF";
  const color = theme.palette?.primary?.main || "#347DA2";

  return (
    <Box
      sx={{
        height: 40,
        display: "flex",
        alignItems: "center",
        px: 2,
        background: bg,
        color,
        fontSize: "14px",
        fontWeight: 700,
      }}
      role="heading"
      aria-level={2}
    >
      {typeof number === "number" ? `${number}. ` : null}
      {children}
    </Box>
  );
}

// Section wrapper used with SectionGroup to auto-assign numbers
function Section({ title, number, children }) {
  return (
    <Box sx={{ m: 0, p: 0 }}>
      <SectionTitle number={number}>{title}</SectionTitle>
      <Box sx={{ p: 2 }}>{children}</Box>
    </Box>
  );
}

// SectionGroup: clones Section children and injects sequential numbers
function SectionGroup({ children, start = 1 }) {
  const items = React.Children.toArray(children);
  return (
    <Stack spacing={0}>
      {items.map((child, idx) => {
        if (!React.isValidElement(child)) return child;
        // Only number our Section components; others pass-through
        if (child.type === Section) {
          return React.cloneElement(child, { number: start + idx });
        }
        return child;
      })}
    </Stack>
  );
}

// FieldRow: label/value row
// - Labels right-aligned with trailing colon
// - Values left-aligned; supports input children or display-only text via `value`
function FieldRow({
  label,
  required = false,
  value,
  children,
  asteriskSameColor = false,
}) {
  const theme = useTheme();
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "var(--label-col-width, 240px) 1fr",
        alignItems: "center",
        columnGap: 2,
        py: 0,
        mb: "5px",
      }}
    >
      <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
        <Typography
          sx={{
            color: theme.palette.text.disabled,
            fontSize: 12,
            fontWeight: 700,
            textAlign: "right",
            whiteSpace: "nowrap",
          }}
        >
          {label}
          {required && (
            <Typography
              component="span"
              sx={{
                color: asteriskSameColor
                  ? theme.palette.text.disabled
                  : theme.palette.error.main,
                ml: 0.25,
              }}
            >
              *
            </Typography>
          )}
          <Typography component="span"> : </Typography>
        </Typography>
      </Box>
      <Box sx={{ display: "flex", alignItems: "center" }}>
        {children ? (
          children
        ) : (
          <Typography sx={{ fontSize: 12, color: theme.palette.text.primary }}>
            {value}
          </Typography>
        )}
      </Box>
    </Box>
  );
}

// Export the form that uses the reusable SectionTitle via Section/SectionGroup
export default function VendorForm() {
  const theme = useTheme();
  const [form, setForm] = useState({
    vendorCode: "",
    plants: new Set(),
    region: "",
    shippingLocation: "",
    shortNameAmendment: "",
    docusign: "",
    paceCwid: "",
    dashCwid: "",
    signed: "",
    focal3: "",
    gst4060: "",
    focal4: "",
    paceWorkable: "",
    dashWorkable: "",
    globalPaceWorkable: "",
    consigned: "",
    comments: "",
    // Right column sections (5-8)
    samEmail: "",
    sbmEmail: "",
    paceLiability: "",
    dashLiability: "",
    // Lead times per plant for Logistics table
    paceLT: { 4060: "", 4070: "", 4030: "", 4020: "" },
    dashLT: { 4060: "", 4070: "", 4030: "", 4020: "" },
    serializationSupplier: "",
    appFocal: "",
    strategySegment: "",
  });

  const [touched, setTouched] = useState({});
  const setField = (name, value) =>
    setForm((prev) => ({ ...prev, [name]: value }));
  const markTouched = (name) => setTouched((t) => ({ ...t, [name]: true }));
  const hasError = (name, predicate) =>
    touched[name] && predicate ? predicate(form) : false;

  const inputBaseSx = (error = false) => ({
    width: "100%",
    height: 25,
    boxSizing: "border-box",
    borderRadius: 1,
    border: "1px solid",
    borderColor: error ? theme.palette.error.main : "rgba(52,125,162,0.35)",
    px: 1.5,
    fontSize: 12,
    lineHeight: "25px",
    color: theme.palette.text.primary,
    backgroundColor:
      theme.palette?.custom?.tablediffBlue !== undefined
        ? theme.palette.custom.tablediffBlue
        : "#F4FBFF",
    "&::placeholder": { color: "#6F8B9B", opacity: 1, fontSize: 12 },
    "&:hover": {
      borderColor: error ? theme.palette.error.main : "rgba(52,125,162,0.6)",
    },
    "&:focus": {
      outline: "none",
      borderColor: error
        ? theme.palette.error.main
        : theme.palette.primary.main,
    },
  });
  const selectSx = (value, error = false) => ({
    ...inputBaseSx(error),
    color: value === "" ? "#6F8B9B" : theme.palette.text.primary,
    zIndex: 1,
    height: 28,
    lineHeight: "28px",
  });
  const checkboxGroupBorder = (error = false) => ({
    border: error ? `1px solid ${theme.palette.error.main}` : "none",
    borderRadius: 3,
    px: error ? 1 : 0,
    py: error ? 0.5 : 0,
  });

  return (
    <Box sx={{ maxWidth: 1200, mx: "auto" }}>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 3,
          alignItems: "start",
          "--label-col-width": "220px",
        }}
      >
        {/* Left column: existing four sections (1-4) */}
        <Box>
          <SectionGroup start={1}>
            <Section title="Vendor Information (Identity & Status)">
              {/* Row: Vendor Code (required input) - native input, no MUI TextField */}
              <FieldRow label="Vendor Code" required>
                <Box
                  component="input"
                  type="text"
                  placeholder="Enter  Vendor Code"
                  value={form.vendorCode}
                  onChange={(e) => setField("vendorCode", e.target.value)}
                  onBlur={() => markTouched("vendorCode")}
                  sx={inputBaseSx(hasError("vendorCode", (f) => !f.vendorCode))}
                />
              </FieldRow>

              {/* Row: Vendor Name (display-only) */}
              <FieldRow
                label="Vendor Name"
                value="Paradigm Manufacturing Incorp..."
              />

              {/* Row: Vendor Status (display-only, green) */}
              <FieldRow label="Vendor Status">
                <Typography
                  sx={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: (t) => t.palette.success?.main || "#2e7d32",
                  }}
                >
                  Active
                </Typography>
              </FieldRow>
            </Section>
            <Section title="Plant & Region Details">
              {/* Row: Plant (required) with native checkboxes */}
              <FieldRow label="Plant" required>
                <Stack
                  direction="row"
                  spacing={2}
                  sx={{
                    flexWrap: "wrap",
                  }}
                >
                  {["4060", "4070", "4030", "4020"].map((code) => (
                    <Box
                      key={code}
                      component="label"
                      sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        mr: 1.5,
                      }}
                    >
                      <Box
                        component="input"
                        type="checkbox"
                        checked={form.plants.has(code)}
                        onChange={(e) => {
                          setTouched((t) => ({ ...t, plants: true }));
                          setForm((prev) => {
                            const next = new Set(prev.plants);
                            if (e.target.checked) next.add(code);
                            else next.delete(code);
                            return { ...prev, plants: next };
                          });
                        }}
                        sx={{
                          width: 14,
                          height: 15,
                          mr: 1,
                          accentColor: (t) =>
                            hasError("plants", (f) => f.plants.size === 0)
                              ? t.palette.error.main
                              : t.palette.primary.main,
                        }}
                      />
                      <Typography
                        sx={{
                          fontSize: 12,
                          color: (t) =>
                            hasError("plants", (f) => f.plants.size === 0)
                              ? t.palette.error.main
                              : t.palette.text.primary,
                          fontWeight: hasError(
                            "plants",
                            (f) => f.plants.size === 0
                          )
                            ? 700
                            : 400,
                        }}
                      >
                        {code}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </FieldRow>

              {/* Row: Region (native select) */}
              <FieldRow label="Region">
                <Box
                  component="select"
                  value={form.region}
                  onChange={(e) => setField("region", e.target.value)}
                  onBlur={() => markTouched("region")}
                  sx={selectSx(form.region)}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  <option value="APAC">APAC</option>
                  <option value="EMEA">EMEA</option>
                  <option value="AMER">AMER</option>
                </Box>
              </FieldRow>

              {/* Row: Supplier Shipping Location (native select) */}
              <FieldRow label="Supplier Shipping Location">
                <Box
                  component="select"
                  value={form.shippingLocation}
                  onChange={(e) => setField("shippingLocation", e.target.value)}
                  onBlur={() => markTouched("shippingLocation")}
                  sx={selectSx(form.shippingLocation)}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  <option value="China">China</option>
                  <option value="Japan">Japan</option>
                  <option value="Germany">Germany</option>
                  <option value="USA">USA</option>
                  <option value="India">India</option>
                </Box>
              </FieldRow>
            </Section>
            <Section title="Agreement / Contracts (PACE / DASH / OA )">
              {/* Short Name for Amendment (required) */}
              <FieldRow label="Short Name for Amendment" required>
                <Box
                  component="input"
                  type="text"
                  placeholder="Enter  Vendor Name..."
                  value={form.shortNameAmendment}
                  onChange={(e) =>
                    setField("shortNameAmendment", e.target.value)
                  }
                  onBlur={() => markTouched("shortNameAmendment")}
                  sx={inputBaseSx(
                    hasError("shortNameAmendment", (f) => !f.shortNameAmendment)
                  )}
                />
              </FieldRow>

              {/* Docusign (required) Yes/No */}
              <FieldRow label="Docusign" required>
                <Stack direction="row" spacing={1} alignItems="center">
                  {[
                    { label: "Yes", value: "yes" },
                    { label: "No", value: "no" },
                  ].map((opt) => (
                    <Box
                      key={opt.value}
                      component="label"
                      sx={{ display: "inline-flex", alignItems: "center" }}
                    >
                      <Box
                        component="input"
                        type="radio"
                        name="docusign"
                        value={opt.value}
                        checked={form.docusign === opt.value}
                        onChange={(e) => {
                          setField("docusign", e.target.value);
                          markTouched("docusign");
                        }}
                        sx={{
                          mr: 1,
                          accentColor: (t) => t.palette.primary.main,
                        }}
                      />
                      <Typography sx={{ fontSize: 12 }}>{opt.label}</Typography>
                    </Box>
                  ))}
                </Stack>
              </FieldRow>

              {/* Helper note under Docusign */}
              <Box
                sx={{
                  backgroundColor: (t) =>
                    t.palette?.custom?.tablediffBlue ?? "#F4FBFF",
                  borderRadius: 1,
                  mb: "5px",
                  position: "relative",
                }}
              >
                <Typography
                  sx={{
                    fontSize: 12,
                    color: (t) => t.palette.error.main,
                    fontStyle: "italic",
                    mb: "5px",
                    position: "absolute",
                    top: -10,
                    left: 10,
                  }}
                >
                  Anyone is Mandatory *
                </Typography>

                {/* PACE CWID */}
                <FieldRow label="PACE CWID" required asteriskSameColor>
                  <Box
                    component="input"
                    type="text"
                    placeholder="Enter PACE CWID"
                    value={form.paceCwid}
                    onChange={(e) => setField("paceCwid", e.target.value)}
                    onBlur={() => markTouched("paceCwid")}
                    sx={inputBaseSx(hasError("paceCwid", (f) => !f.paceCwid))}
                  />
                </FieldRow>

                {/* DASH CWID */}
                <FieldRow label="DASH CWID" required asteriskSameColor>
                  <Box
                    component="input"
                    type="text"
                    placeholder="Enter DASH CWID"
                    value={form.dashCwid}
                    onChange={(e) => setField("dashCwid", e.target.value)}
                    onBlur={() => markTouched("dashCwid")}
                    sx={inputBaseSx(hasError("dashCwid", (f) => !f.dashCwid))}
                  />
                </FieldRow>
              </Box>

              {/* PACE/DASH Agreement Signed (select) */}
              <FieldRow label="PACE/DASH Agreement Signed">
                <Box
                  component="input"
                  type="text"
                  placeholder="Yes/ No"
                  value={form.signed}
                  onChange={(e) => setField("signed", e.target.value)}
                  disabled
                  sx={{
                    ...inputBaseSx(false),
                    backgroundColor: "#F2F5F7",
                    color: "#9BA7AE",
                  }}
                />
              </FieldRow>

              {/* APP Contracting Focal # (select) */}
              <FieldRow label="APP Contracting Focal #">
                <Box
                  component="select"
                  value={form.focal3}
                  onChange={(e) => setField("focal3", e.target.value)}
                  onBlur={() => markTouched("focal3")}
                  sx={selectSx(form.focal3)}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  <option value="f1">Focal 1</option>
                  <option value="f2">Focal 2</option>
                  <option value="f3">Focal 3</option>
                </Box>
              </FieldRow>
            </Section>
            <Section title="Contracting Ops">
              {/* 4060 GST Agency Status (required) radio group */}
              <FieldRow label="4060 GST Agency Status" required>
                <Stack direction="row" spacing={1} alignItems="center">
                  {[
                    { label: "Completed", value: "completed" },
                    { label: "Not Required", value: "not-required" },
                    { label: "Pending Sign", value: "pending" },
                  ].map((opt) => (
                    <Box
                      key={opt.value}
                      component="label"
                      sx={{ display: "inline-flex", alignItems: "center" }}
                    >
                      <Box
                        component="input"
                        type="radio"
                        name="gst4060"
                        value={opt.value}
                        checked={form.gst4060 === opt.value}
                        onChange={(e) => {
                          setField("gst4060", e.target.value);
                          markTouched("gst4060");
                        }}
                        sx={{
                          mr: 1,
                          accentColor: (t) => t.palette.primary.main,
                        }}
                      />
                      <Typography sx={{ fontSize: 12 }}>{opt.label}</Typography>
                    </Box>
                  ))}
                </Stack>
              </FieldRow>

              {/* APP Contracting Focal (required select) */}
              <FieldRow label="APP Contracting Focal" required>
                <Box
                  component="select"
                  value={form.focal4}
                  onChange={(e) => setField("focal4", e.target.value)}
                  onBlur={() => markTouched("focal4")}
                  sx={selectSx(
                    form.focal4,
                    hasError("focal4", (f) => !f.focal4)
                  )}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  <option value="f1">Focal 1</option>
                  <option value="f2">Focal 2</option>
                  <option value="f3">Focal 3</option>
                </Box>
              </FieldRow>

              {/* PACE Workable Status (required) */}
              <FieldRow label="PACE Workable Status" required>
                <Box
                  component="select"
                  value={form.paceWorkable}
                  onChange={(e) => setField("paceWorkable", e.target.value)}
                  onBlur={() => markTouched("paceWorkable")}
                  sx={selectSx(
                    form.paceWorkable,
                    hasError("paceWorkable", (f) => !f.paceWorkable)
                  )}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  <option value="Workable">Workable</option>
                  <option value="Not Workable">Not Workable</option>
                  <option value="Pending">Pending</option>
                </Box>
              </FieldRow>

              {/* DASH Workable Status (required) */}
              <FieldRow label="DASH Workable Status" required>
                <Box
                  component="select"
                  value={form.dashWorkable}
                  onChange={(e) => setField("dashWorkable", e.target.value)}
                  onBlur={() => markTouched("dashWorkable")}
                  sx={selectSx(
                    form.dashWorkable,
                    hasError("dashWorkable", (f) => !f.dashWorkable)
                  )}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  <option value="Workable">Workable</option>
                  <option value="Not Workable">Not Workable</option>
                  <option value="Pending">Pending</option>
                </Box>
              </FieldRow>

              {/* Global PACE Workable: Yes/No */}
              <FieldRow label="Global PACE Workable">
                <Stack direction="row" spacing={1} alignItems="center">
                  {[
                    { label: "Yes", value: "yes" },
                    { label: "No", value: "no" },
                  ].map((opt) => (
                    <Box
                      key={opt.value}
                      component="label"
                      sx={{ display: "inline-flex", alignItems: "center" }}
                    >
                      <Box
                        component="input"
                        type="radio"
                        name="globalPaceWorkable"
                        value={opt.value}
                        checked={form.globalPaceWorkable === opt.value}
                        onChange={(e) => {
                          setField("globalPaceWorkable", e.target.value);
                          markTouched("globalPaceWorkable");
                        }}
                        sx={{
                          mr: 1,
                          accentColor: (t) => t.palette.primary.main,
                        }}
                      />
                      <Typography sx={{ fontSize: 12 }}>{opt.label}</Typography>
                    </Box>
                  ))}
                </Stack>
              </FieldRow>

              {/* Consigned (required) Yes/No */}
              <FieldRow label="Consigned" required>
                <Stack direction="row" spacing={1} alignItems="center">
                  {[
                    { label: "Yes", value: "yes" },
                    { label: "No", value: "no" },
                  ].map((opt) => (
                    <Box
                      key={opt.value}
                      component="label"
                      sx={{ display: "inline-flex", alignItems: "center" }}
                    >
                      <Box
                        component="input"
                        type="radio"
                        name="consigned"
                        value={opt.value}
                        checked={form.consigned === opt.value}
                        onChange={(e) => {
                          setField("consigned", e.target.value);
                          markTouched("consigned");
                        }}
                        sx={{
                          mr: 1,
                          accentColor: (t) => t.palette.primary.main,
                        }}
                      />
                      <Typography sx={{ fontSize: 12 }}>{opt.label}</Typography>
                    </Box>
                  ))}
                </Stack>
              </FieldRow>

              {/* Comments (textarea) */}
              <FieldRow label="Comments">
                <Box
                  component="textarea"
                  placeholder="Type your comments"
                  rows={4}
                  value={form.comments}
                  onChange={(e) => setField("comments", e.target.value)}
                  onBlur={() => markTouched("comments")}
                  sx={{
                    ...inputBaseSx(false),
                    height: "auto",
                    minHeight: 96,
                    p: 1.5,
                    lineHeight: 1.4,
                    resize: "vertical",
                  }}
                />
              </FieldRow>

              {/* Global PACE w/ Active PN (display-only) */}
              <FieldRow label="Global PACE w/ Active PN" value="Yes /No" />
            </Section>
          </SectionGroup>
        </Box>

        {/* Right column: new sections (5-8) */}
        <Box>
          <SectionGroup start={5}>
            <Section title="Commodity Ownership">
              {/* SAM / SBM disabled inputs (display style) */}
              <FieldRow label="SAM">
                <Box
                  component="input"
                  type="text"
                  placeholder="xxxxxx@amat.com"
                  value={form.samEmail}
                  onChange={(e) => setField("samEmail", e.target.value)}
                  disabled
                  sx={{
                    ...inputBaseSx(false),
                    backgroundColor: "#F2F5F7",
                    color: "#9BA7AE",
                  }}
                />
              </FieldRow>
              <FieldRow label="SBM">
                <Box
                  component="input"
                  type="text"
                  placeholder="xxxxxx@amat.com"
                  value={form.sbmEmail}
                  onChange={(e) => setField("sbmEmail", e.target.value)}
                  disabled
                  sx={{
                    ...inputBaseSx(false),
                    backgroundColor: "#F2F5F7",
                    color: "#9BA7AE",
                  }}
                />
              </FieldRow>
            </Section>

            <Section title="Liability Terms">
              <FieldRow label="PACE Liability Term">
                <Box
                  component="input"
                  type="text"
                  placeholder="Enter  PACE Liability Term"
                  value={form.paceLiability}
                  onChange={(e) => setField("paceLiability", e.target.value)}
                  onBlur={() => markTouched("paceLiability")}
                  sx={inputBaseSx(false)}
                />
              </FieldRow>
              <FieldRow label="DASH Liability Term">
                <Box
                  component="input"
                  type="text"
                  placeholder="Enter  DASH Liability Term"
                  value={form.dashLiability}
                  onChange={(e) => setField("dashLiability", e.target.value)}
                  onBlur={() => markTouched("dashLiability")}
                  sx={inputBaseSx(false)}
                />
              </FieldRow>
            </Section>

            <Section title="Logistics & Supply Chain">
              {/* Table-like structure for plants and lead times */}
              <Box
                sx={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "flex-end",
                }}
              >
                <Box
                  sx={{
                    border: "1px solid rgba(52,125,162,0.35)",
                    borderRadius: 3,
                    overflow: "hidden",
                  }}
                >
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "90px repeat(4, 90px)",
                      "& > div": { p: 1 },
                      borderBottom: "1px solid rgba(52,125,162,0.2)",
                      background: (t) => t.palette.action.hover,
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "flex-end",
                        alignItems: "center",
                        pr: 2,
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: theme.palette.primary.main,
                        }}
                      >
                        Plant Code :
                      </Typography>
                    </Box>
                    {["4060", "4070", "4030", "4020"].map((code) => (
                      <Box
                        key={code}
                        sx={{ display: "flex", alignItems: "center" }}
                      >
                        <Box
                          component="input"
                          type="checkbox"
                          checked={form.plants.has(code)}
                          onChange={(e) => {
                            setTouched((t) => ({ ...t, plants: true }));
                            setForm((prev) => {
                              const next = new Set(prev.plants);
                              if (e.target.checked) next.add(code);
                              else next.delete(code);
                              return { ...prev, plants: next };
                            });
                          }}
                          sx={{
                            width: 14,
                            height: 15,
                            mr: 1,
                            accentColor: (t) =>
                              hasError("plants", (f) => f.plants.size === 0)
                                ? t.palette.error.main
                                : t.palette.primary.main,
                          }}
                        />
                        <Typography
                          sx={{
                            fontSize: 12,
                            color: (t) =>
                              hasError("plants", (f) => f.plants.size === 0)
                                ? t.palette.error.main
                                : t.palette.primary.main,
                            fontWeight: hasError(
                              "plants",
                              (f) => f.plants.size === 0
                            )
                              ? 700
                              : 400,
                          }}
                        >
                          {code}
                        </Typography>
                      </Box>
                    ))}
                  </Box>

                  {/* PACE LT row */}
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "90px repeat(4, 90px)",
                      "& > div": { p: 1 },
                      borderBottom: "1px solid rgba(52,125,162,0.15)",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "flex-end",
                        alignItems: "center",
                        pr: 2,
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: (t) => t.palette.text.disabled,
                          whiteSpace: "nowrap",
                        }}
                      >
                        PACE LT :
                      </Typography>
                    </Box>
                    {["4060", "4070", "4030", "4020"].map((code) => {
                      const enabled = form.plants.has(code);
                      return (
                        <Box key={code}>
                          <Box
                            component="input"
                            type="text"
                            placeholder="10"
                            value={form.paceLT[code]}
                            onChange={(e) =>
                              setForm((prev) => ({
                                ...prev,
                                paceLT: {
                                  ...prev.paceLT,
                                  [code]: e.target.value,
                                },
                              }))
                            }
                            disabled={!enabled}
                            sx={{
                              ...inputBaseSx(false),
                              ...(enabled
                                ? {}
                                : {
                                    backgroundColor: "#F2F5F7",
                                    color: "#9BA7AE",
                                  }),
                            }}
                          />
                        </Box>
                      );
                    })}
                  </Box>

                  {/* DASH LT row */}
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "90px repeat(4, 90px)",
                      "& > div": { p: 1 },
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "flex-end",
                        alignItems: "center",
                        pr: 2,
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: (t) => t.palette.text.disabled,
                          whiteSpace: "nowrap",
                        }}
                      >
                        DASH LT :
                      </Typography>
                    </Box>
                    {["4060", "4070", "4030", "4020"].map((code) => {
                      const enabled = form.plants.has(code);
                      return (
                        <Box key={code}>
                          <Box
                            component="input"
                            type="text"
                            placeholder="10"
                            value={form.dashLT[code]}
                            onChange={(e) =>
                              setForm((prev) => ({
                                ...prev,
                                dashLT: {
                                  ...prev.dashLT,
                                  [code]: e.target.value,
                                },
                              }))
                            }
                            disabled={!enabled}
                            sx={{
                              ...inputBaseSx(false),
                              ...(enabled
                                ? {}
                                : {
                                    backgroundColor: "#F2F5F7",
                                    color: "#9BA7AE",
                                  }),
                            }}
                          />
                        </Box>
                      );
                    })}
                  </Box>
                </Box>
              </Box>

              {/* Serialization Supplier (required) */}
              <Box sx={{ mt: 2 }}>
                <FieldRow label="Serialization Supplier" required>
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    sx={checkboxGroupBorder(
                      hasError(
                        "serializationSupplier",
                        (f) => !f.serializationSupplier
                      )
                    )}
                  >
                    {[
                      { label: "Yes", value: "yes" },
                      { label: "No", value: "no" },
                    ].map((opt) => (
                      <Box
                        key={opt.value}
                        component="label"
                        sx={{ display: "inline-flex", alignItems: "center" }}
                      >
                        <Box
                          component="input"
                          type="radio"
                          name="serializationSupplier"
                          value={opt.value}
                          checked={form.serializationSupplier === opt.value}
                          onChange={(e) => {
                            setField("serializationSupplier", e.target.value);
                            markTouched("serializationSupplier");
                          }}
                          sx={{
                            mr: 1,
                            accentColor: (t) => t.palette.primary.main,
                          }}
                        />
                        <Typography sx={{ fontSize: 12 }}>
                          {opt.label}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                </FieldRow>
              </Box>
            </Section>

            <Section title="Strategy & APP focal">
              <FieldRow label="APP Focal">
                <Box
                  component="select"
                  value={form.appFocal}
                  onChange={(e) => setField("appFocal", e.target.value)}
                  onBlur={() => markTouched("appFocal")}
                  sx={selectSx(form.appFocal)}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  <option value="f1">Focal 1</option>
                  <option value="f2">Focal 2</option>
                  <option value="f3">Focal 3</option>
                </Box>
              </FieldRow>
              <FieldRow label="Strategy Segment">
                <Box
                  component="input"
                  type="text"
                  placeholder="Strategy Segment value"
                  value={form.strategySegment}
                  onChange={(e) => setField("strategySegment", e.target.value)}
                  disabled
                  sx={{
                    ...inputBaseSx(false),
                    backgroundColor: "#F2F5F7",
                    color: "#9BA7AE",
                  }}
                />
              </FieldRow>
            </Section>
          </SectionGroup>
        </Box>
      </Box>
    </Box>
  );
}

export { SectionTitle, Section, SectionGroup };
