import React, {
  useState,
  forwardRef,
  useImperativeHandle,
  useEffect,
} from "react";
import {
  Box,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  Typography,
  TextField,
  Checkbox,
  Radio,
  RadioGroup,
  FormControlLabel,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { setLoading, setNotification } from "../../../../../Services/service";
import { Server } from "../../../../../../public/Environment/Server";
import { Urls } from "../../../../../../public/Environment/Urls";
import AddDialog from "./AddDialog";
import useUser from "../../../../../UserProvider/useUser";
import { Clear } from "@mui/icons-material";
import FilterDropdown from "../../../../../components/Shared/FilterDropdown";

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
        alignItems: "start",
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
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          width: "100%",
        }}
      >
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
    isEdit,
    readOnly = false,
    form: externalForm,
    setForm: externalSetForm,
    touched: externalTouched,
    setTouched: externalSetTouched,
  },
  ref
) {
  const theme = useTheme();
  const user = useUser();
  const [dropdowns, setDropdowns] = useState(initialDropdowns);
  const notEditable = !user.isAdmin && !user.isContractingFocal;

  // Internal state for edit mode (when initialValues provided without form/setForm)
  const [internalForm, setInternalForm] = useState({
    VendorCode: "",
    Plant: new Set(),
    Region: "",
    Location: "",
    vendorName: "",
    vendorStatus: "",
    Short_name_for_amendement: "",
    Docusign: "",
    Pace_CWID: "",
    Dash_CWID: "",
    pace_dash_agreement_signed: "",
    GST_Agency_Status: "",
    APP_Contracting_Focal: "",
    Pace_Workable_Status: "",
    Dash_Workable_Status: "",
    Global_Pace_Eligibility: "",
    Consigned: "",
    Comments: "",
    SAMEmail: "",
    SBMEmail: "",
    Pace_liability_Term: "",
    Dash_liability_Term: "",
    paceLT: { _4060: "", _4070: "", _4030: "", _4020: "" },
    dashLT: { _4060: "", _4070: "", _4030: "", _4020: "" },
    Serialization_Supplier: "",
    App_Focal: "",
    Strategy_Segment: "",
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
        if (k === "Plant") {
          if (v instanceof Set) mapped.Plant = new Set(Array.from(v));
          else if (Array.isArray(v)) mapped.Plant = new Set(v);
        } else if (k === "paceLT" || k === "dashLT") {
          // Ensure LT objects have proper structure with string keys
          if (v && typeof v === "object") {
            mapped[k] = {
              _4060: v["_4060"] || v[4060] || "",
              _4070: v["_4070"] || v[4070] || "",
              _4030: v["_4030"] || v[4030] || "",
              _4020: v["_4020"] || v[4020] || "",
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
    console.log("AddForm - Current form.Plant:", Array.from(form.Plant));
  }, [form.paceLT, form.dashLT, form.Plant]);

  // Required predicates (excluding CWID either-or group handled separately)
  const required = {
    VendorCode: (f) => !!f.VendorCode,
    Plant: (f) => f.Plant.size > 0,
    Short_name_for_amendement: (f) => !!f.Short_name_for_amendement,
    // GST_Agency_Status: (f) => !!f.GST_Agency_Status,
    APP_Contracting_Focal: (f) => !!f.APP_Contracting_Focal,
    Pace_Workable_Status: (f) => !!f.Pace_Workable_Status,
    Dash_Workable_Status: (f) => !!f.Dash_Workable_Status,
    Consigned: (f) => !!f.Consigned,
    Serialization_Supplier: (f) => !!f.Serialization_Supplier,
  };

  const errorText = {
    VendorCode: "Vendor Code is required",
    Plant: "Select at least one Plant",
    Short_name_for_amendement: "Short Name for Amendment is required",
    cwidGroup: "Enter at least one of PACE CWID or DASH CWID",
    GST_Agency_Status: "GST Agency Status is required",
    APP_Contracting_Focal: "APP Contracting Focal is required",
    Pace_Workable_Status: "PACE Workable Status is required",
    Dash_Workable_Status: "DASH Workable Status is required",
    Consigned: "Consigned selection is required",
    Serialization_Supplier: "Serialization Supplier selection is required",
  };

  const validate = () => {
    const t = { ...touched };
    Object.keys(required).forEach((k) => (t[k] = true));
    t.Pace_CWID = true;
    t.Dash_CWID = true;
    setTouched(t);
    const missingSingles = Object.entries(required)
      .filter(([, fn]) => !fn(form))
      .map(([k]) => k);
    const cwidMissing = !form.Pace_CWID && !form.Dash_CWID ? ["cwidGroup"] : [];
    const gstAgencyMissing =
      form.Plant.has("4060") && !form.GST_Agency_Status
        ? ["GST_Agency_Status"]
        : [];
    console.log("missingSingles ", missingSingles);
    console.log("CWID ", cwidMissing);
    console.log("gstAgencyMissing ", gstAgencyMissing);
    const all = [...missingSingles, ...cwidMissing, ...gstAgencyMissing];
    return { valid: all.length === 0, errors: all };
  };
  const getValues = () => ({ ...form, Plant: Array.from(form.Plant) });
  const reset = () => {
    setForm((prev) => ({
      ...prev,
      VendorCode: "",
      Plant: new Set(),
      Short_name_for_amendement: "",
      Pace_CWID: "",
      Dash_CWID: "",
      GST_Agency_Status: "",
      APP_Contracting_Focal: "",
      Pace_Workable_Status: "",
      Dash_Workable_Status: "",
      Consigned: "",
      Serialization_Supplier: "",
      Comments: "",
      Pace_liability_Term: "",
      Dash_liability_Term: "",
      paceLT: { _4060: "", _4070: "", _4030: "", _4020: "" },
      dashLT: { _4060: "", _4070: "", _4030: "", _4020: "" },
    }));
    setTouched({});
  };
  useImperativeHandle(ref, () => ({ validate, getValues, reset }));

  const showError = (field) => {
    if (field === "cwidGroup") {
      return (
        (touched.Pace_CWID || touched.Dash_CWID) &&
        !form.Pace_CWID &&
        !form.Dash_CWID
      );
    }
    if (field === "GST_Agency_Status") {
      return (
        (touched.GST_Agency_Status || touched.Plant) &&
        form.Plant.has("4060") &&
        !form.GST_Agency_Status
      );
    }
    return touched[field] && required[field] && !required[field](form);
  };
  // const setField = (name, value) =>
  //   setForm((prev) => ({ ...prev, [name]: value }));
  function setField(field, value) {
    setForm((prev) => {
      const updatedForm = { ...prev, [field]: value };

      // Update the pace_dash_agreement_signed field dynamically
      let paceStatus = updatedForm.Pace_CWID ? "Yes" : "No";
      let dashStatus = updatedForm.Dash_CWID ? "Yes" : "No";

      updatedForm.pace_dash_agreement_signed = `PACE: ${paceStatus}, DASH: ${dashStatus}`;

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
  });
  const menuItemSelectProps = {
    displayEmpty: true,
    MenuProps: {
      PaperProps: {
        sx: {
          "& .MuiMenuItem-root": { fontSize: "12px" },
        },
      },
    },
  };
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
      Region: "",
      Location: "",
      SAMEmail: "",
      SBMEmail: "",
    }));
  }

  //Fetch method to auto pull data with vendor code

  function getVendorData(VendorCode) {
    if (!VendorCode || VendorCode.trim() === "") {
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
        `${Server.URL}${Urls.APPCSupplierList.GetVendorData}?VendorCode=${VendorCode}`,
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
              Region: vendor.Region || "",
              Location: vendor.Location || "",
              SAMEmail: vendor.SAM || "",
              SBMEmail: vendor.SBM || "",
              paceLT: {
                _4060: vendor.PaceLT4060 ?? "",
                _4070: vendor.PaceLT4070 ?? "",
                _4030: vendor.PaceLT4030 ?? "",
                _4020: vendor.PaceLT4020 ?? "",
              },
              dashLT: {
                _4060: vendor.DashLT4060 ?? "",
                _4070: vendor.DashLT4070 ?? "",
                _4030: vendor.DashLT4030 ?? "",
                _4020: vendor.DashLT4020 ?? "",
              },
            }));

            // setNotification({
            //   open: true,
            //   message: "Vendor data fetched successfully",
            //   type: "success",
            // });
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

  // Removed auto-fetch on mount - only fetch on blur of VendorCode field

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
                <TextField
                  variant="filled"
                  placeholder="Enter Vendor Code"
                  value={form.VendorCode}
                  onChange={(e) => setField("VendorCode", e.target.value)}
                  onBlur={() => {
                    markTouched("VendorCode");
                    getVendorData(form.VendorCode);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      markTouched("VendorCode");
                      getVendorData(form.VendorCode);
                    }
                  }}
                  disabled={readOnly || notEditable}
                  InputProps={{
                    disableUnderline: true,
                    endAdornment: form.VendorCode ? (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          onClick={() => {
                            setField("VendorCode", "");
                            markTouched("VendorCode");
                            clearVendorAutoFields();
                          }}
                          edge="end"
                          aria-label="clear vendor code"
                        >
                          <Clear fontSize="small" />
                        </IconButton>
                      </InputAdornment>
                    ) : null,
                  }}
                  sx={{
                    width: "100%",
                    "& .MuiFilledInput-root": inputBaseSx(
                      showError("VendorCode", (f) => !f.VendorCode)
                    ),
                    "& .MuiFilledInput-input": {
                      padding: 0,
                      height: 25,
                      boxSizing: "border-box",
                    },
                  }}
                />
                {showError("VendorCode") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", mt: 0.5 }}
                  >
                    {errorText.VendorCode}
                  </Typography>
                )}
              </FieldRow>

              {/* Row: Vendor Name (display-only) */}
              <FieldRow label="Vendor Name" value={form.vendorName || "-"} />
              {isEdit && (
                <FieldRow
                  label="Unique ID"
                  value={initialValues?.UniqueID}
                  disabled={readOnly}
                  fullWidth
                />
              )}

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
                  {form.vendorStatus}
                </Typography>
              </FieldRow>
            </Section>
            <Section title="Plant & Region Details">
              {/* Row: Plant (required) with native checkboxes */}
              <FieldRow label="Plant" required>
                <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap" }}>
                  {["4060", "4070", "4030", "4020"].map((code) => (
                    <FormControlLabel
                      key={code}
                      control={
                        <Checkbox
                          size="small"
                          checked={form.Plant.has(code)}
                          onChange={(e) => {
                            setTouched((t) => ({ ...t, Plant: true }));
                            setForm((prev) => {
                              const next = new Set(prev.Plant);
                              if (e.target.checked) {
                                next.add(code);
                              } else {
                                next.delete(code);
                                let GST_Agency_Status = prev.GST_Agency_Status;
                                if (code === "4060") GST_Agency_Status = "";
                                return {
                                  ...prev,
                                  Plant: next,
                                  GST_Agency_Status,
                                };
                              }
                              return { ...prev, Plant: next };
                            });
                          }}
                          disabled={readOnly || notEditable}
                          color="primary"
                          sx={{ mr: 0.5 }}
                          inputProps={{ "aria-label": `plant-${code}` }}
                        />
                      }
                      label={code}
                      sx={{
                        mr: 1.5,
                        "& .MuiFormControlLabel-label": {
                          fontSize: 12,
                          color: showError("Plant")
                            ? (t) => t.palette.error.main
                            : (t) => t.palette.text.primary,
                          fontWeight: showError("Plant") ? 700 : 400,
                        },
                      }}
                    />
                  ))}
                </Stack>

                {showError("Plant") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", mt: 0.5 }}
                  >
                    {errorText.Plant}
                  </Typography>
                )}
              </FieldRow>

              {/* Row: Region (native select) */}
              <FieldRow label="Region">
                <TextField
                  select
                  variant="filled"
                  disabled={notEditable}
                  value={form.Region}
                  onChange={(e) => setField("Region", e.target.value)}
                  onBlur={() => markTouched("Region")}
                  SelectProps={menuItemSelectProps}
                  InputProps={{ disableUnderline: true }}
                  sx={{
                    width: "100%",
                    "& .MuiFilledInput-root": selectSx(form.Region),
                    "& .MuiFilledInput-input": {
                      padding: 0,
                      height: 28,
                      boxSizing: "border-box",
                    },
                  }}
                >
                  <MenuItem value="" disabled>
                    Select
                  </MenuItem>
                  <MenuItem value="APAC">Asia</MenuItem>
                  <MenuItem value="EMEA">Europe</MenuItem>
                  <MenuItem value="AMER">North America</MenuItem>
                </TextField>
              </FieldRow>

              {/* Row: Supplier Shipping Location (native select) */}
              <FieldRow label="Supplier Shipping Location">
                <TextField
                  select
                  variant="filled"
                  disabled={notEditable}
                  value={form.Location}
                  onChange={(e) => setField("Location", e.target.value)}
                  onBlur={() => markTouched("Location")}
                  SelectProps={menuItemSelectProps}
                  InputProps={{ disableUnderline: true }}
                  sx={{
                    width: "100%",
                    "& .MuiFilledInput-root": selectSx(form.Location),
                    "& .MuiFilledInput-input": {
                      padding: 0,
                      height: 28,
                      boxSizing: "border-box",
                    },
                  }}
                >
                  <MenuItem value="" disabled>
                    Select
                  </MenuItem>
                  {dropdowns.location?.map((loc, index) => (
                    <MenuItem key={index} value={loc}>
                      {loc}
                    </MenuItem>
                  ))}
                </TextField>
              </FieldRow>
            </Section>
            <Section title="Agreement / Contracts (PACE / DASH / OA )">
              {/* Short Name for Amendment (required) */}
              <FieldRow label="Short Name for Amendment" required>
                <TextField
                  variant="filled"
                  placeholder="Enter Amendement Name"
                  value={form.Short_name_for_amendement}
                  onChange={(e) =>
                    setField("Short_name_for_amendement", e.target.value)
                  }
                  onBlur={() => markTouched("Short_name_for_amendement")}
                  disabled={notEditable}
                  InputProps={{
                    disableUnderline: true,
                    endAdornment: form.Short_name_for_amendement ? (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          onClick={() => {
                            setField("Short_name_for_amendement", "");
                            markTouched("Short_name_for_amendement");
                            clearVendorAutoFields();
                          }}
                          edge="end"
                          aria-label="clear vendor code"
                        >
                          <Clear fontSize="small" />
                        </IconButton>
                      </InputAdornment>
                    ) : null,
                  }}
                  sx={{
                    width: "100%",
                    "& .MuiFilledInput-root": inputBaseSx(
                      showError("Short_name_for_amendement")
                    ),
                    "& .MuiFilledInput-input": {
                      padding: 0,
                      height: 25,
                      boxSizing: "border-box",
                    },
                  }}
                />
                {showError("Short_name_for_amendement") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", mt: 0.5 }}
                  >
                    {errorText.Short_name_for_amendement}
                  </Typography>
                )}
              </FieldRow>

              {/* Docusign (required) Yes/No */}
              <FieldRow label="Docusign" required>
                <RadioGroup
                  row
                  value={form.Docusign}
                  onChange={(e) => {
                    setField("Docusign", e.target.value);
                    markTouched("Docusign");
                  }}
                >
                  <FormControlLabel
                    value="Yes"
                    control={<Radio size="small" disabled={notEditable} />}
                    label={<Typography sx={{ fontSize: 12 }}>Yes</Typography>}
                  />
                  <FormControlLabel
                    value="No"
                    control={<Radio size="small" disabled={notEditable} />}
                    label={<Typography sx={{ fontSize: 12 }}>No</Typography>}
                  />
                </RadioGroup>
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
                  <TextField
                    variant="filled"
                    placeholder="Enter PACE CWID"
                    disabled={notEditable}
                    value={form.Pace_CWID}
                    onChange={(e) => setField("Pace_CWID", e.target.value)}
                    onBlur={() => markTouched("Pace_CWID")}
                    InputProps={{
                      disableUnderline: true,
                      endAdornment: form.Pace_CWID ? (
                        <InputAdornment position="end">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setField("Pace_CWID", "");
                              markTouched("Pace_CWID");
                            }}
                            edge="end"
                            aria-label="clear pace cwid"
                          >
                            <Clear fontSize="small" />
                          </IconButton>
                        </InputAdornment>
                      ) : null,
                    }}
                    sx={{
                      width: "100%",
                      "& .MuiFilledInput-root": inputBaseSx(
                        showError("Pace_CWID")
                      ),
                      "& .MuiFilledInput-input": {
                        padding: 0,
                        height: 25,
                        boxSizing: "border-box",
                      },
                    }}
                  />
                  {showError("Pace_CWID") && (
                    <Typography
                      sx={{ fontSize: 11, color: "error.main", mt: 0.25 }}
                    >
                      {errorText.Pace_CWID}
                    </Typography>
                  )}
                </FieldRow>

                {/* DASH CWID */}
                <FieldRow label="DASH CWID" required asteriskSameColor>
                  <TextField
                    variant="filled"
                    placeholder="Enter DASH CWID"
                    disabled={notEditable}
                    value={form.Dash_CWID}
                    onChange={(e) => setField("Dash_CWID", e.target.value)}
                    onBlur={() => markTouched("Dash_CWID")}
                    InputProps={{
                      disableUnderline: true,
                      endAdornment: form.Dash_CWID ? (
                        <InputAdornment position="end">
                          <IconButton
                            size="small"
                            onClick={() => {
                              setField("Dash_CWID", "");
                              markTouched("Dash_CWID");
                            }}
                            edge="end"
                            aria-label="clear dash cwid"
                          >
                            <Clear fontSize="small" />
                          </IconButton>
                        </InputAdornment>
                      ) : null,
                    }}
                    sx={{
                      width: "100%",
                      "& .MuiFilledInput-root": inputBaseSx(
                        showError("Dash_CWID")
                      ),
                      "& .MuiFilledInput-input": {
                        padding: 0,
                        height: 25,
                        boxSizing: "border-box",
                      },
                    }}
                  />
                  {showError("Dash_CWID") && (
                    <Typography
                      sx={{ fontSize: 11, color: "error.main", mt: 0.25 }}
                    >
                      {errorText.Dash_CWID}
                    </Typography>
                  )}
                </FieldRow>
              </Box>

              {/* PACE/DASH Agreement Signed (display-only) */}
              <FieldRow label="PACE/DASH Agreement Signed">
                <TextField
                  variant="filled"
                  placeholder="PACE: No, DASH: No"
                  value={form.pace_dash_agreement_signed}
                  onChange={(e) =>
                    setField("pace_dash_agreement_signed", e.target.value)
                  }
                  disabled
                  InputProps={{ disableUnderline: true }}
                  sx={{
                    width: "100%",
                    "& .MuiFilledInput-root": {
                      ...inputBaseSx(false),
                      backgroundColor: "#F2F5F7",
                    },
                    "& .MuiFilledInput-input": {
                      padding: 0,
                      height: 25,
                      boxSizing: "border-box",
                      color: form.pace_dash_agreement_signed
                        ? "#333"
                        : "#9BA7AE",
                    },
                  }}
                />
              </FieldRow>

              {/* APP Contracting Focal # (select) */}
            </Section>
            <Section title="Contracting Ops">
              {/* 4060 GST Agency Status Field */}
              <FieldRow
                label="4060 GST Agency Status"
                required={form.Plant.has("4060")}
                asteriskSameColor
                showAsterisk={form.Plant.has("4060")}
              >
                <TextField
                  select
                  variant="filled"
                  value={form.GST_Agency_Status}
                  onChange={(e) =>
                    setField("GST_Agency_Status", e.target.value)
                  }
                  onBlur={() => markTouched("GST_Agency_Status")}
                  SelectProps={menuItemSelectProps}
                  InputProps={{ disableUnderline: true }}
                  sx={{
                    width: "100%",
                    "& .MuiFilledInput-root": {
                      ...selectSx(
                        form.GST_Agency_Status,
                        form.Plant.has("4060") && !form.GST_Agency_Status
                      ),
                      bgcolor: form.Plant.has("4060") ? "white" : "#f5f5f5",
                      cursor: form.Plant.has("4060")
                        ? "pointer"
                        : "not-allowed",
                      opacity: form.Plant.has("4060") ? 1 : 0.6,
                    },
                    "& .MuiFilledInput-input": {
                      padding: 0,
                      height: 28,
                      boxSizing: "border-box",
                    },
                  }}
                  disabled={!form.Plant.has("4060") || notEditable}
                >
                  <MenuItem value="" disabled>
                    Select
                  </MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                  <MenuItem value="not-required">Not Required</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                </TextField>

                {form.Plant.has("4060") &&
                  !form.GST_Agency_Status &&
                  showError("GST_Agency_Status") && (
                    <Typography
                      sx={{ fontSize: 11, color: "error.main", mt: 0.5 }}
                    >
                      {errorText.GST_Agency_Status || "This field is required"}
                    </Typography>
                  )}
              </FieldRow>
              {/* APP Contracting Focal (required select) */}
              <FieldRow label="APP Contracting Focal" required>
                <FilterDropdown
                  options={(dropdowns.user_Name || []).map((name) => ({
                    label: name,
                    value: name,
                  }))}
                  placeholder="Select"
                  value={
                    form.APP_Contracting_Focal
                      ? [form.APP_Contracting_Focal]
                      : []
                  }
                  onChange={(vals) => {
                    const val = vals && vals.length > 0 ? vals[0] : "";
                    setField("APP_Contracting_Focal", val);
                    markTouched("APP_Contracting_Focal");
                  }}
                  width="100%"
                  disabled={notEditable}
                />
                {showError("APP_Contracting_Focal") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", mt: 0.5 }}
                  >
                    {errorText.APP_Contracting_Focal}
                  </Typography>
                )}
              </FieldRow>

              {/* PACE Workable Status (required) */}
              <FieldRow label="PACE Workable Status" required>
                <TextField
                  select
                  variant="filled"
                  disabled={notEditable}
                  value={form.Pace_Workable_Status}
                  onChange={(e) =>
                    setField("Pace_Workable_Status", e.target.value)
                  }
                  onBlur={() => markTouched("Pace_Workable_Status")}
                  SelectProps={menuItemSelectProps}
                  InputProps={{ disableUnderline: true }}
                  sx={{
                    width: "100%",
                    "& .MuiFilledInput-root": selectSx(
                      form.Pace_Workable_Status,
                      showError("Pace_Workable_Status")
                    ),
                    "& .MuiFilledInput-input": {
                      padding: 0,
                      height: 28,
                      boxSizing: "border-box",
                    },
                  }}
                >
                  <MenuItem value="" disabled>
                    Select
                  </MenuItem>
                  <MenuItem value="Yes">Yes</MenuItem>
                  <MenuItem value="No, New Adds on Hold">
                    No, New Adds on Hold
                  </MenuItem>
                  <MenuItem value="No">No</MenuItem>
                  <MenuItem value="Yes, Pending Set Up">
                    Yes, Pending Set Up
                  </MenuItem>
                </TextField>
                {showError("Pace_Workable_Status") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", mt: 0.5 }}
                  >
                    {errorText.Pace_Workable_Status}
                  </Typography>
                )}
              </FieldRow>

              {/* DASH Workable Status (required) */}
              <FieldRow label="DASH Workable Status" required>
                <TextField
                  select
                  variant="filled"
                  disabled={notEditable}
                  value={form.Dash_Workable_Status}
                  onChange={(e) =>
                    setField("Dash_Workable_Status", e.target.value)
                  }
                  onBlur={() => markTouched("Dash_Workable_Status")}
                  SelectProps={menuItemSelectProps}
                  InputProps={{ disableUnderline: true }}
                  sx={{
                    width: "100%",
                    "& .MuiFilledInput-root": selectSx(
                      form.Dash_Workable_Status,
                      showError("Dash_Workable_Status")
                    ),
                    "& .MuiFilledInput-input": {
                      padding: 0,
                      height: 28,
                      boxSizing: "border-box",
                    },
                  }}
                >
                  <MenuItem value="" disabled>
                    Select
                  </MenuItem>
                  <MenuItem value="Yes">Yes</MenuItem>
                  <MenuItem value="No, New Adds on Hold">
                    No, New Adds on Hold
                  </MenuItem>
                  <MenuItem value="No">No</MenuItem>
                  <MenuItem value="Yes, Pending Set Up">
                    Yes, Pending Set Up
                  </MenuItem>
                </TextField>
                {showError("Dash_Workable_Status") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", mt: 0.5 }}
                  >
                    {errorText.Dash_Workable_Status}
                  </Typography>
                )}
              </FieldRow>

              {/* Global PACE Workable*/}
              <FieldRow label="Global PACE Eligibility">
                <TextField
                  select
                  variant="filled"
                  disabled={notEditable}
                  value={form.Global_Pace_Eligibility}
                  onChange={(e) =>
                    setField("Global_Pace_Eligibility", e.target.value)
                  }
                  onBlur={() => markTouched("Global_Pace_Eligibility")}
                  SelectProps={menuItemSelectProps}
                  InputProps={{ disableUnderline: true }}
                  sx={{
                    width: "100%",
                    "& .MuiFilledInput-root": selectSx(
                      form.Global_Pace_Eligibility,
                      showError("Global_Pace_Eligibility")
                    ),
                    "& .MuiFilledInput-input": {
                      padding: 0,
                      height: 28,
                      boxSizing: "border-box",
                    },
                  }}
                >
                  <MenuItem value="" disabled>
                    Select
                  </MenuItem>
                  <MenuItem value="Eligible">Eligible</MenuItem>
                  <MenuItem value="Eligible but not onboarded">
                    Eligible but not onboarded
                  </MenuItem>
                  <MenuItem value="Not Eligible,POR not aligned">
                    Not Eligible,POR not aligned
                  </MenuItem>
                  <MenuItem value="N/A, Non-PACE Supplier">
                    N/A, Non-PACE Supplier
                  </MenuItem>
                </TextField>
              </FieldRow>

              {/* Consigned (required) Yes/No */}
              <FieldRow label="Consigned" required>
                <Stack direction="row" spacing={1} alignItems="center">
                  {[
                    { label: "Yes", value: "Yes" },
                    { label: "No", value: "No" },
                  ].map((opt) => (
                    <Box
                      key={opt.value}
                      component="label"
                      sx={{ display: "inline-flex", alignItems: "center" }}
                    >
                      <Box
                        component="input"
                        disabled={notEditable}
                        type="radio"
                        name="Consigned"
                        value={opt.value}
                        checked={form.Consigned === opt.value}
                        onChange={(e) => {
                          setField("Consigned", e.target.value);
                          markTouched("Consigned");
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
                {showError("Consigned") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", mt: 0.5 }}
                  >
                    {errorText.Consigned}
                  </Typography>
                )}
              </FieldRow>

              {/* Comments (textarea) */}
              <FieldRow label="Comments">
                <TextField
                  variant="filled"
                  multiline
                  rows={4}
                  placeholder="Type your Comments"
                  value={form.Comments}
                  onChange={(e) => setField("Comments", e.target.value)}
                  onBlur={() => markTouched("Comments")}
                  disabled={notEditable}
                  InputProps={{ disableUnderline: true }}
                  sx={{
                    width: "100%",
                    "& .MuiFilledInput-root": {
                      ...inputBaseSx(false),
                      minHeight: 96,
                      p: 1.5,
                    },
                    "& .MuiFilledInput-input": { boxSizing: "border-box" },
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
                <TextField
                  variant="filled"
                  placeholder={form.SAMEmail ? "" : "..."}
                  value={form.SAMEmail}
                  onChange={(e) => setField("SAMEmail", e.target.value)}
                  disabled
                  InputProps={{ disableUnderline: true }}
                  sx={{
                    width: "100%",
                    "& .MuiFilledInput-root": {
                      ...inputBaseSx(false),
                      backgroundColor: "#F2F5F7",
                    },
                    "& .MuiFilledInput-input": {
                      padding: 0,
                      height: 25,
                      boxSizing: "border-box",
                      color: form.SAMEmail ? "#333" : "#9BA7AE",
                    },
                  }}
                />
              </FieldRow>
              <FieldRow label="SBM">
                <TextField
                  variant="filled"
                  placeholder={form.SBMEmail ? "" : "..."}
                  value={form.SBMEmail}
                  onChange={(e) => setField("SBMEmail", e.target.value)}
                  disabled
                  InputProps={{ disableUnderline: true }}
                  sx={{
                    width: "100%",
                    "& .MuiFilledInput-root": {
                      ...inputBaseSx(false),
                      backgroundColor: "#F2F5F7",
                    },
                    "& .MuiFilledInput-input": {
                      padding: 0,
                      height: 25,
                      boxSizing: "border-box",
                      color: form.SBMEmail ? "#333" : "#9BA7AE",
                    },
                  }}
                />
              </FieldRow>
            </Section>

            <Section title="Liability Terms">
              <FieldRow label="PACE Liability Term">
                <TextField
                  variant="filled"
                  placeholder="Enter  PACE Liability Term"
                  value={form.Pace_liability_Term}
                  onChange={(e) =>
                    setField("Pace_liability_Term", e.target.value)
                  }
                  onBlur={() => markTouched("Pace_liability_Term")}
                  disabled={notEditable}
                  InputProps={{
                    disableUnderline: true,
                    endAdornment: form.Pace_liability_Term ? (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => {
                            setField("Pace_liability_Term", "");
                            markTouched("Pace_liability_Term");
                          }}
                          edge="end"
                          size="small"
                        >
                          <Clear fontSize="small" />
                        </IconButton>
                      </InputAdornment>
                    ) : null,
                  }}
                  sx={{
                    width: "100%",
                    "& .MuiFilledInput-root": inputBaseSx(false),
                    "& .MuiFilledInput-input": {
                      padding: 0,
                      height: 25,
                      boxSizing: "border-box",
                    },
                  }}
                />
              </FieldRow>
              <FieldRow label="DASH Liability Term">
                <TextField
                  variant="filled"
                  placeholder="Enter  DASH Liability Term"
                  value={form.Dash_liability_Term}
                  onChange={(e) =>
                    setField("Dash_liability_Term", e.target.value)
                  }
                  onBlur={() => markTouched("Dash_liability_Term")}
                  disabled={notEditable}
                  InputProps={{
                    disableUnderline: true,
                    endAdornment: form.Dash_liability_Term ? (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => {
                            setField("Dash_liability_Term", "");
                            markTouched("Dash_liability_Term");
                          }}
                          edge="end"
                          size="small"
                        >
                          <Clear fontSize="small" />
                        </IconButton>
                      </InputAdornment>
                    ) : null,
                  }}
                  sx={{
                    width: "100%",
                    "& .MuiFilledInput-root": inputBaseSx(false),
                    "& .MuiFilledInput-input": {
                      padding: 0,
                      height: 25,
                      boxSizing: "border-box",
                    },
                  }}
                />
              </FieldRow>
            </Section>

            <Section title="Logistics & Supply Chain">
              {/* Table-like structure for Plant and lead times */}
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
                        <Checkbox
                          size="small"
                          checked={form.Plant.has(code)}
                          onChange={(e) => {
                            setTouched((t) => ({ ...t, Plant: true }));
                            setForm((prev) => {
                              const next = new Set(prev.Plant);
                              if (e.target.checked) {
                                next.add(code);
                              } else {
                                next.delete(code);
                                // ✅ Only clear GST if 4060 unchecked, keep paceLT/dashLT intact
                                let GST_Agency_Status = prev.GST_Agency_Status;
                                if (code === "4060") GST_Agency_Status = "";

                                return {
                                  ...prev,
                                  Plant: next,
                                  GST_Agency_Status,
                                  // paceLT and dashLT are untouched
                                };
                              }
                              return { ...prev, Plant: next };
                            });
                          }}
                          disabled={readOnly || notEditable}
                          color="primary"
                          sx={{ p: 0, mr: 0.5 }}
                          inputProps={{
                            "aria-label": `plant-${code}-logistics`,
                          }}
                        />
                        <Typography
                          sx={{
                            fontSize: 12,
                            color: (t) =>
                              hasError("Plant", (f) => f.Plant.size === 0)
                                ? t.palette.error.main
                                : t.palette.primary.main,
                            fontWeight: hasError(
                              "Plant",
                              (f) => f.Plant.size === 0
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
                      const enabled = form.Plant.has(code);
                      const ltValue =
                        form.paceLT?.["_" + code] ||
                        // form.paceLT?.[Number(code)] ||
                        "";
                      return (
                        <Box key={code}>
                          <TextField
                            variant="filled"
                            type="number"
                            min={0}
                            placeholder=""
                            value={ltValue}
                            onChange={(e) => {
                              const value = e.target.value;

                              // Prevent negative numbers or minus sign
                              if (Number(value) >= 0) {
                                setForm((prev) => ({
                                  ...prev,
                                  paceLT: {
                                    ...prev.paceLT,
                                    ["_" + code]: value,
                                  },
                                }));
                              }
                            }}
                            disabled={!enabled || notEditable}
                            InputProps={{ disableUnderline: true }}
                            sx={{
                              width: "100%",
                              "& .MuiFilledInput-root": {
                                ...inputBaseSx(false),
                                ...(enabled
                                  ? {}
                                  : {
                                      backgroundColor: "#F2F5F7",
                                      color: "#9BA7AE",
                                    }),
                              },
                              "& .MuiFilledInput-input": {
                                padding: 0,
                                height: 25,
                              },
                              // Remove native number input spinners (Chrome, Edge, Safari)
                              "& input[type=number]::-webkit-outer-spin-button, & input[type=number]::-webkit-inner-spin-button":
                                {
                                  WebkitAppearance: "none",
                                  margin: 0,
                                },
                              // Remove spinner in Firefox
                              "& input[type=number]": {
                                MozAppearance: "textfield",
                              },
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
                      const enabled = form.Plant.has(code);
                      const ltValue =
                        form.dashLT?.["_" + code] ||
                        // form.dashLT?.[Number(code)] ||
                        "";
                      return (
                        <Box key={code}>
                          <TextField
                            variant="filled"
                            type="number"
                            placeholder=""
                            min={0}
                            value={ltValue}
                            onChange={(e) => {
                              const value = e.target.value;

                              // Prevent negative numbers or minus sign
                              if (Number(value) >= 0) {
                                setForm((prev) => ({
                                  ...prev,
                                  dashLT: {
                                    ...prev.dashLT,
                                    ["_" + code]: value,
                                  },
                                }));
                              }
                            }}
                            disabled={!enabled || notEditable}
                            InputProps={{ disableUnderline: true }}
                            sx={{
                              width: "100%",
                              "& .MuiFilledInput-root": {
                                ...inputBaseSx(false),
                                ...(enabled
                                  ? {}
                                  : {
                                      backgroundColor: "#F2F5F7",
                                      color: "#9BA7AE",
                                    }),
                              },
                              "& .MuiFilledInput-input": {
                                padding: 0,
                                height: 25,
                              },
                              // Remove native number input spinners (Chrome, Edge, Safari)
                              "& input[type=number]::-webkit-outer-spin-button, & input[type=number]::-webkit-inner-spin-button":
                                {
                                  WebkitAppearance: "none",
                                  margin: 0,
                                },
                              // Remove spinner in Firefox
                              "& input[type=number]": {
                                MozAppearance: "textfield",
                              },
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
                      showError("Serialization_Supplier")
                    )}
                  >
                    {[
                      { label: "Yes", value: "Yes" },
                      { label: "No", value: "No" },
                    ].map((opt) => (
                      <Box
                        key={opt.value}
                        component="label"
                        sx={{ display: "inline-flex", alignItems: "center" }}
                      >
                        <Box
                          component="input"
                          disabled={notEditable}
                          type="radio"
                          name="Serialization_Supplier"
                          value={opt.value}
                          checked={form.Serialization_Supplier === opt.value}
                          onChange={(e) => {
                            setField("Serialization_Supplier", e.target.value);
                            markTouched("Serialization_Supplier");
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
                  {showError("Serialization_Supplier") && (
                    <Typography
                      sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
                    >
                      {errorText.Serialization_Supplier}
                    </Typography>
                  )}
                </FieldRow>
              </Box>
            </Section>

            <Section title="Strategy & APP focal">
              <FieldRow label="APP Focal">
                <FilterDropdown
                  options={(dropdowns.appFocalUser_ID || []).map((name) => ({
                    label: name,
                    value: name,
                  }))}
                  placeholder="Select"
                  value={form.App_Focal ? [form.App_Focal] : []}
                  onChange={(vals) => {
                    const val = vals && vals.length > 0 ? vals[0] : "";
                    setField("App_Focal", val);
                    markTouched("App_Focal");
                  }}
                  width="100%"
                  disabled={user.isContractingFocal}
                />
              </FieldRow>

              <FieldRow label="Strategy Segment">
                <TextField
                  variant="filled"
                  placeholder="Strategy Segment value"
                  value={form.Strategy_Segment}
                  onChange={(e) => setField("Strategy_Segment", e.target.value)}
                  disabled
                  InputProps={{ disableUnderline: true }}
                  sx={{
                    width: "100%",
                    "& .MuiFilledInput-root": {
                      ...inputBaseSx(false),
                      backgroundColor: "#F2F5F7",
                    },
                    "& .MuiFilledInput-input": {
                      padding: 0,
                      height: 25,
                      color: "#9BA7AE",
                    },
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
  appFocalUser_ID: [],
  appFocalEmail_ID: [],
  vendorName: [],
  sam: [],
};

export { SectionTitle, Section, SectionGroup };
