import React, {
  useState,
  forwardRef,
  useImperativeHandle,
  useEffect,
} from "react";
import { Box, MenuItem, Select, Stack, Typography } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { setLoading, setNotification } from "../../../../../Services/service";
import { Server } from "../../../../../../public/Environment/Server";
import { Urls } from "../../../../../../public/Environment/Urls";
import AddDialog from "./AddDialog";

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

// Section wrapper used with SectionGroup to auto-number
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
        if (child.type === Section) {
          return React.cloneElement(child, { number: start + idx });
        }
        return child;
      })}
    </Stack>
  );
}

// FieldRow: label/value row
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
export default forwardRef(function VendorForm(
  {
    initialValues,
    form: externalForm,
    setForm: externalSetForm,
    touched: externalTouched,
    setTouched: externalSetTouched,
  },
  ref
) {
  const theme = useTheme();
  const [dropdowns, setDropdowns] = useState(initialDropdowns);

  // Internal state for edit mode (when initialValues provided without form/setForm)
  const [internalForm, setInternalForm] = useState({
    vendorCode: "",
    plants: new Set(),
    region: "",
    shippingLocation: "",
    vendorName: "",
    vendorStatus: "",
    shortNameAmendment: "",
    docusign: "",
    paceCwid: "",
    dashCwid: "",
    signed: "",
    AppContractingFocal: "",
    gst4060: "",
    AppContractingFocal: "",
    paceWorkable: "",
    dashWorkable: "",
    globalPaceEligibility: "",
    consigned: "",
    comments: "",
    samEmail: "",
    sbmEmail: "",
    paceLiability: "",
    dashLiability: "",
    paceLT: { 4060: "", 4070: "", 4080: "", 4090: "" },
    dashLT: { 4060: "", 4070: "", 4080: "", 4090: "" },
    serializationSupplier: "",
    appFocal: "",
    strategySegment: "",
  });
  const [internalTouched, setInternalTouched] = useState({});

  // Use external state if provided, otherwise use internal
  const form = externalForm !== undefined ? externalForm : internalForm;
  const setForm = externalSetForm || setInternalForm;
  const touched =
    externalTouched !== undefined ? externalTouched : internalTouched;
  const setTouched = externalSetTouched || setInternalTouched;

  // Apply incoming initialValues (edit mode) when they change
  useEffect(() => {
    if (!initialValues) return;
    console.log("AddForm - Received initialValues:", initialValues);
    console.log("AddForm - Received paceLT:", initialValues.paceLT);
    console.log("AddForm - Received dashLT:", initialValues.dashLT);
    setForm((prev) => {
      const mapped = { ...prev };
      Object.entries(initialValues).forEach(([k, v]) => {
        if (k === "plants") {
          if (v instanceof Set) mapped.plants = new Set(Array.from(v));
          else if (Array.isArray(v)) mapped.plants = new Set(v);
        } else if (k === "paceLT" || k === "dashLT") {
          // Ensure LT objects have proper structure with string keys
          if (v && typeof v === "object") {
            mapped[k] = {
              4060: v["4060"] || v[4060] || "",
              4070: v["4070"] || v[4070] || "",
              4080: v["4080"] || v[4080] || "",
              4090: v["4090"] || v[4090] || "",
            };
          }
        } else if (k in mapped) {
          mapped[k] = v ?? mapped[k];
        }
      });
      return mapped;
    });
    setTouched({});
  }, [initialValues, setForm, setTouched]);

  // Debug: Log form state when it changes
  useEffect(() => {
    console.log("AddForm - Current form.paceLT:", form.paceLT);
    console.log("AddForm - Current form.dashLT:", form.dashLT);
    console.log("AddForm - Current form.plants:", Array.from(form.plants));
  }, [form.paceLT, form.dashLT, form.plants]);

  // Required predicates (excluding CWID either-or group handled separately)
  const required = {
    vendorCode: (f) => !!f.vendorCode,
    plants: (f) => f.plants.size > 0,
    shortNameAmendment: (f) => !!f.shortNameAmendment,
    gst4060: (f) => !!f.gst4060,
    AppContractingFocal: (f) => !!f.AppContractingFocal,
    paceWorkable: (f) => !!f.paceWorkable,
    dashWorkable: (f) => !!f.dashWorkable,
    consigned: (f) => !!f.consigned,
    serializationSupplier: (f) => !!f.serializationSupplier,
  };

  const errorText = {
    vendorCode: "Vendor Code is required",
    plants: "Select at least one Plant",
    shortNameAmendment: "Short Name for Amendment is required",
    cwidGroup: "Enter at least one of PACE CWID or DASH CWID",
    gst4060: "GST Agency Status is required",
    AppContractingFocal: "APP Contracting Focal is required",
    paceWorkable: "PACE Workable Status is required",
    dashWorkable: "DASH Workable Status is required",
    consigned: "Consigned selection is required",
    serializationSupplier: "Serialization Supplier selection is required",
  };

  const validate = () => {
    const t = { ...touched };
    Object.keys(required).forEach((k) => (t[k] = true));
    t.paceCwid = true;
    t.dashCwid = true;
    setTouched(t);
    const missingSingles = Object.entries(required)
      .filter(([, fn]) => !fn(form))
      .map(([k]) => k);
    const cwidMissing = !form.paceCwid && !form.dashCwid ? ["cwidGroup"] : [];
    const all = [...missingSingles, ...cwidMissing];
    return { valid: all.length === 0, errors: all };
  };
  const getValues = () => ({ ...form, plants: Array.from(form.plants) });
  const reset = () => {
    setForm((prev) => ({
      ...prev,
      vendorCode: "",
      plants: new Set(),
      shortNameAmendment: "",
      paceCwid: "",
      dashCwid: "",
      gst4060: "",
      AppContractingFocal: "",
      paceWorkable: "",
      dashWorkable: "",
      consigned: "",
      serializationSupplier: "",
      comments: "",
      paceLiability: "",
      dashLiability: "",
      paceLT: { 4060: "", 4070: "", 4080: "", 4090: "" },
      dashLT: { 4060: "", 4070: "", 4080: "", 4090: "" },
    }));
    setTouched({});
  };
  useImperativeHandle(ref, () => ({ validate, getValues, reset }));

  const showError = (field) => {
    if (field === "cwidGroup") {
      return (
        (touched.paceCwid || touched.dashCwid) &&
        !form.paceCwid &&
        !form.dashCwid
      );
    }
    return touched[field] && required[field] && !required[field](form);
  };
  // const setField = (name, value) =>
  //   setForm((prev) => ({ ...prev, [name]: value }));
  function setField(field, value) {
    setForm((prev) => {
      const updatedForm = { ...prev, [field]: value };

      // Update the signed field dynamically
      let paceStatus = updatedForm.paceCwid ? "yes" : "No";
      let dashStatus = updatedForm.dashCwid ? "yes" : "No";

      updatedForm.signed = `PACE: ${paceStatus}, DASH: ${dashStatus}`;

      return updatedForm;
    });
  }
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
    paddingRight: "28px",
    appearance: "none",
    WebkitAppearance: "none",
    MozAppearance: "none",
    backgroundImage:
      "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236F8B9B' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'/></svg>\")",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "right 8px center",
    backgroundSize: "16px 16px",
  });
  const checkboxGroupBorder = (error = false) => ({
    border: error ? `1px solid ${theme.palette.error.main}` : "none",
    borderRadius: 3,
    px: error ? 1 : 0,
    py: error ? 0.5 : 0,
  });

  function clearVendorAutoFields() {
    setForm((prev) => ({
      ...prev,
      vendorName: "",
      vendorStatus: "",
      region: "",
      shippingLocation: "",
      samEmail: "",
      sbmEmail: "",
    }));
  }

  //Fetch method to auto pull data with vendor code

  function getVendorData(vendorCode) {
    if (!vendorCode || vendorCode.trim() === "") {
      setNotification({
        open: true,
        message: "Please enter a valid vendor code.",
        type: "warning",
      });
      return;
    }

    setLoading(true);

    const fetchData = async () => {
      console.log("Fetching Vendor Auto-Fill Data...");

      const response = await fetch(
        `${Server.URL}${Urls.APPCSupplierList.GetVendorData}?VendorCode=${vendorCode}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (response.statusText === "OK") {
        setLoading(false);
        response.text().then((data) => {
          const parsedData = JSON.parse(data);
          if (parsedData && parsedData.length > 0) {
            const vendor = parsedData[0];

            setForm((prev) => ({
              ...prev,
              vendorName: vendor.VendorName || "",
              vendorStatus: vendor.VendorStatus || "",
              region: vendor.Region || "",
              shippingLocation: vendor.location || "",
              samEmail: vendor.SAM || "",
              sbmEmail: vendor.SBM || "",
            }));

            setNotification({
              open: true,
              message: "Vendor data fetched successfully",
              type: "success",
            });
          } else {
            clearVendorAutoFields();
            setNotification({
              open: true,
              message: "No vendor data found for this code.",
              type: "warning",
            });
          }
        });
      } else {
        setLoading(false);
        response.text().then((text) => {
          console.error(text);
          setNotification({ open: true, message: text, type: "error" });
        });
      }
    };

    fetchData().catch((error) => {
      console.error("Error fetching vendor data:", error);
      setNotification({ open: true, message: error.message, type: "error" });
      setLoading(false);
      clearVendorAutoFields();
    });
  }

  function getFormDropdown() {
    setLoading(true);
    const fetchData = async () => {
      console.log("CALLED GET DROPDOWNS");
      const response = await fetch(
        `${Server.URL}${Urls.APPCSupplierList.GetDropdownData}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      if (response.statusText === "OK") {
        setLoading(false);
        response.json().then((data) => {
          setDropdowns(data);
        });
      } else {
        setLoading(false);
        response.text().then((text) => {
          console.error(text);
          // setNotification({ open: true, message: text, type: "error" });
        });
      }
    };
    fetchData().catch((error) => {
      console.error(error);
      // setNotification({ open: true, message: error.message, type: "error" });
      setLoading(false);
    });
  }

  useEffect(() => {
    getFormDropdown();
  }, []);

  // Removed auto-fetch on mount - only fetch on blur of vendorCode field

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
              <FieldRow label="Vendor Code" required>
                <Box
                  component="input"
                  type="text"
                  placeholder="Enter  Vendor Code"
                  value={form.vendorCode}
                  onChange={(e) => setField("vendorCode", e.target.value)}
                  onBlur={() => {
                    markTouched("vendorCode");
                    getVendorData(form.vendorCode);
                  }}
                  sx={inputBaseSx(
                    showError("vendorCode", (f) => !f.vendorCode)
                  )}
                />
                {showError("vendorCode") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
                  >
                    {errorText.vendorCode}
                  </Typography>
                )}
              </FieldRow>

              {/* Row: Vendor Name (display-only) */}
              <FieldRow label="Vendor Name" value={form.vendorName || "-"} />

              {/* Row: Vendor Status (display-only, dynamic) */}
              <FieldRow label="Vendor Status">
                <Typography
                  sx={(t) => ({
                    fontSize: 12,
                    fontWeight: 600,
                    color:
                      (form.vendorStatus || "Active") === "Inactive"
                        ? t.palette.error?.main || "#c62828"
                        : t.palette.success?.main || "#2e7d32",
                  })}
                >
                  {form.vendorStatus || "Active"}
                </Typography>
              </FieldRow>
            </Section>
            <Section title="Plant & Region Details">
              {/* Row: Plant (required) with native checkboxes */}

              <FieldRow label="Plant" required>
                <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap" }}>
                  {["4060", "4070", "4080", "4090"].map((code) => (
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
                            if (e.target.checked) {
                              next.add(code);
                            } else {
                              next.delete(code);
                              // Auto-clear GST 4060 field if unchecked
                              if (code === "4060") {
                                return { ...prev, plants: next, gst4060: "" };
                              }
                            }
                            return { ...prev, plants: next };
                          });
                        }}
                        sx={{
                          width: 14,
                          height: 15,
                          mr: 1,
                          accentColor: (t) =>
                            showError("plants")
                              ? t.palette.error.main
                              : t.palette.primary.main,
                        }}
                      />
                      <Typography
                        sx={{
                          fontSize: 12,
                          color: (t) =>
                            showError("plants")
                              ? t.palette.error.main
                              : t.palette.text.primary,
                          fontWeight: showError("plants") ? 700 : 400,
                        }}
                      >
                        {code}
                      </Typography>
                    </Box>
                  ))}
                </Stack>

                {showError("plants") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
                  >
                    {errorText.plants}
                  </Typography>
                )}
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

                  {dropdowns.location?.map((loc, index) => (
                    <option key={index} value={loc}>
                      {loc}
                    </option>
                  ))}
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
                  sx={inputBaseSx(showError("shortNameAmendment"))}
                />
                {showError("shortNameAmendment") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
                  >
                    {errorText.shortNameAmendment}
                  </Typography>
                )}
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
                  Any one is Mandatory *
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
                    sx={inputBaseSx(showError("paceCwid"))}
                  />
                  {showError("paceCwid") && (
                    <Typography
                      sx={{
                        fontSize: 11,
                        color: "error.main",
                        ml: 1,
                        mt: 0.25,
                      }}
                    >
                      {errorText.paceCwid}
                    </Typography>
                  )}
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
                    sx={inputBaseSx(showError("dashCwid"))}
                  />
                  {showError("dashCwid") && (
                    <Typography
                      sx={{
                        fontSize: 11,
                        color: "error.main",
                        ml: 1,
                        mt: 0.25,
                      }}
                    >
                      {errorText.dashCwid}
                    </Typography>
                  )}
                </FieldRow>
              </Box>

              {/* PACE/DASH Agreement Signed (display-only) */}
              <FieldRow label="PACE/DASH Agreement Signed">
                <Box
                  component="input"
                  type="text"
                  placeholder="PACE: No, DASH: No"
                  value={form.signed}
                  onChange={(e) => setField("signed", e.target.value)}
                  disabled
                  sx={{
                    ...inputBaseSx(false),
                    backgroundColor: "#F2F5F7",
                    color: form.signed ? "#333" : "#9BA7AE",
                  }}
                />
              </FieldRow>

              {/* APP Contracting Focal # (select) */}
            </Section>
            <Section title="Contracting Ops">
              {/* 4060 GST Agency Status (required) radio group */}

              {/* 4060 GST Agency Status Field */}
              <FieldRow
                label="4060 GST Agency Status"
                required={form.plants.has("4060")} // ✅ Only required if 4060 selected
                asteriskSameColor // ✅ Keeps asterisk red
                showAsterisk={form.plants.has("4060")} // ✅ Dynamically show/hide asterisk
              >
                <Box
                  component="select"
                  value={form.gst4060}
                  onChange={(e) => setField("gst4060", e.target.value)}
                  onBlur={() => markTouched("gst4060")}
                  sx={{
                    ...selectSx(form.gst4060, showError("gst4060")),
                    bgcolor: form.plants.has("4060") ? "white" : "#f5f5f5",
                    cursor: form.plants.has("4060") ? "pointer" : "not-allowed",
                    opacity: form.plants.has("4060") ? 1 : 0.6, // subtle disabled look
                  }}
                  disabled={!form.plants.has("4060")}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  <option value="completed">Completed</option>
                  <option value="not-required">Not Required</option>
                  <option value="pending">Pending</option>
                </Box>

                {/* ✅ Show error only if 4060 selected */}
                {form.plants.has("4060") && showError("gst4060") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
                  >
                    {errorText.gst4060}
                  </Typography>
                )}
              </FieldRow>
              {/* APP Contracting Focal (required select) */}
              <FieldRow label="APP Contracting Focal" required>
                <Box
                  component="select"
                  value={form.AppContractingFocal}
                  onChange={(e) =>
                    setField("AppContractingFocal", e.target.value)
                  }
                  onBlur={() => markTouched("AppContractingFocal")}
                  sx={selectSx(form.AppContractingFocal)}
                >
                  <option value="">Select</option>

                  {dropdowns.user_Name?.map((name, index) => (
                    <option key={index} value={name}>
                      {name}
                    </option>
                  ))}
                </Box>
                {showError("AppContractingFocal") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
                  >
                    {errorText.AppContractingFocal}
                  </Typography>
                )}
              </FieldRow>

              {/* PACE Workable Status (required) */}
              <FieldRow label="PACE Workable Status" required>
                <Box
                  component="select"
                  value={form.paceWorkable}
                  onChange={(e) => setField("paceWorkable", e.target.value)}
                  onBlur={() => markTouched("paceWorkable")}
                  sx={selectSx(form.paceWorkable, showError("paceWorkable"))}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  <option value="Workable">Workable</option>
                  <option value="Not Workable">Not Workable</option>
                  <option value="Pending">Pending</option>
                </Box>
                {showError("paceWorkable") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
                  >
                    {errorText.paceWorkable}
                  </Typography>
                )}
              </FieldRow>

              {/* DASH Workable Status (required) */}
              <FieldRow label="DASH Workable Status" required>
                <Box
                  component="select"
                  value={form.dashWorkable}
                  onChange={(e) => setField("dashWorkable", e.target.value)}
                  onBlur={() => markTouched("dashWorkable")}
                  sx={selectSx(form.dashWorkable, showError("dashWorkable"))}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  <option value="Workable">Workable</option>
                  <option value="Not Workable">Not Workable</option>
                  <option value="Pending">Pending</option>
                </Box>
                {showError("dashWorkable") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
                  >
                    {errorText.dashWorkable}
                  </Typography>
                )}
              </FieldRow>

              {/* Global PACE Workable: Yes/No */}
              <FieldRow label="Global PACE Eligibility">
                <Stack direction="row" spacing={1} alignItems="center">
                  {[
                    { label: "YES", value: "Yes" },
                    { label: "No", value: "No" },
                  ].map((opt) => (
                    <Box
                      key={opt.value}
                      component="label"
                      sx={{ display: "inline-flex", alignItems: "center" }}
                    >
                      <Box
                        component="input"
                        type="radio"
                        name="globalPaceEligibility"
                        value={opt.value}
                        checked={form.globalPaceEligibility === opt.value}
                        onChange={(e) => {
                          setField("globalPaceEligibility", e.target.value);
                          markTouched("globalPaceEligibility");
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
                {showError("consigned") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
                  >
                    {errorText.consigned}
                  </Typography>
                )}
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
                  placeholder={form.samEmail ? "" : "xxxxxx@amat.com"}
                  value={form.samEmail}
                  onChange={(e) => setField("samEmail", e.target.value)}
                  disabled
                  sx={{
                    ...inputBaseSx(false),
                    backgroundColor: "#F2F5F7",
                    color: form.samEmail ? "#333" : "#9BA7AE",
                  }}
                />
              </FieldRow>
              <FieldRow label="SBM">
                <Box
                  component="input"
                  type="text"
                  placeholder={form.sbmEmail ? "" : "xxxxxx@amat.com"}
                  value={form.sbmEmail}
                  onChange={(e) => setField("sbmEmail", e.target.value)}
                  disabled
                  sx={{
                    ...inputBaseSx(false),
                    backgroundColor: "#F2F5F7",
                    color: form.sbmEmail ? "#333" : "#9BA7AE",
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
                    {["4060", "4070", "4080", "4090"].map((code) => (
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
                    {["4060", "4070", "4080", "4090"].map((code) => {
                      const enabled = form.plants.has(code);
                      const ltValue =
                        form.paceLT?.[code] ||
                        form.paceLT?.[Number(code)] ||
                        "";
                      return (
                        <Box key={code}>
                          <Box
                            component="input"
                            type="text"
                            placeholder=""
                            value={ltValue}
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
                    {["4060", "4070", "4080", "4090"].map((code) => {
                      const enabled = form.plants.has(code);
                      const ltValue =
                        form.dashLT?.[code] ||
                        form.dashLT?.[Number(code)] ||
                        "";
                      return (
                        <Box key={code}>
                          <Box
                            component="input"
                            type="text"
                            placeholder=""
                            value={ltValue}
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
                    sx={checkboxGroupBorder(showError("serializationSupplier"))}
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
                  {showError("serializationSupplier") && (
                    <Typography
                      sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
                    >
                      {errorText.serializationSupplier}
                    </Typography>
                  )}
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

                  {/* {dropdowns.user_Name?.map((name, index) => (
                    <option key={index} value={name}>
                      {name}
                    </option>
                  ))} */}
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
});

const initialDropdowns = {
  location: [],
  user_Name: [],
  email_ID: [],
};

export { SectionTitle, Section, SectionGroup };
