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
  Link,
  MenuItem,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { setLoading, setNotification } from "../../../../../Services/service";
import { Server } from "../../../../../../public/Environment/Server";
import { Urls } from "../../../../../../public/Environment/Urls";
import AddDialog from "./AddDialog";
import useUser from "../../../../../UserProvider/useUser";
import { Clear } from "@mui/icons-material";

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
    isEdit,
    readOnly = false,
    form: externalForm,
    setForm: externalSetForm,
    touched: externalTouched,
    setTouched: externalSetTouched,
    enableLTControl,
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
    // Global_Pace_Eligibility: "",
    Global_Pace_Eligibility: { _4060: "", _4070: "", _4030: "", _4020: "" },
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
    console.log(
      "AddForm - Received Global_Pace_Eligibility:",
      initialValues.Global_Pace_Eligibility
    );
    setForm((prev) => {
      const mapped = { ...prev };
      Object.entries(initialValues).forEach(([k, v]) => {
        if (k === "Plant") {
          if (v instanceof Set) mapped.Plant = new Set(Array.from(v));
          else if (Array.isArray(v)) mapped.Plant = new Set(v);
        } else if (
          k === "paceLT" ||
          k === "dashLT" ||
          k === "Global_Pace_Eligibility"
        ) {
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
    Docusign: (f) => !!f.Docusign,
    Serialization_Supplier: (f) => !!f.Serialization_Supplier,
    Global_Pace_Eligibility: (f) => {
      if (!f.Plant || f.Plant.size === 0) return true; // not applicable if no plant
      for (const code of f.Plant) {
        if (!f.Global_Pace_Eligibility?.[`_${code}`]) return false;
      }
      return true;
    },
  };

  const errorText = {
    VendorCode: "Vendor Code is required",
    Plant: "Select at least one Plant",
    Short_name_for_amendement: "Short Name for Amendment is required",
    cwidGroup: "Enter at least one of PACE CWID or DASH CWID",
    liabilityGroup:
      "Enter at least one of PACE Liability Term or DASH Liability Term",
    GST_Agency_Status: "GST Agency Status is required",
    APP_Contracting_Focal: "APP Contracting Focal is required",
    Pace_Workable_Status: "PACE Workable Status is required",
    Dash_Workable_Status: "DASH Workable Status is required",
    Consigned: "Consigned selection is required",
    Docusign: "Docusign selection is required",
    Serialization_Supplier: "Serialization Supplier selection is required",
    Pace_liability_Term: "PACE Liability Term selection is required",
    Dash_liability_Term: "DASH Liability Term selection is required",
    Global_Pace_Eligibility:
      "Please select Global Pace Eligibility for all the selected plants",
  };

  const validate = () => {
    const t = { ...touched };
    Object.keys(required).forEach((k) => (t[k] = true));
    t.Pace_CWID = true;
    t.Dash_CWID = true;
    t.Pace_liability_Term = true;
    t.Dash_liability_Term = true;
    setTouched(t);

    const missingSingles = Object.entries(required)
      .filter(([, fn]) => !fn(form))
      .map(([k]) => k);

    const cwidMissing = !form.Pace_CWID && !form.Dash_CWID ? ["cwidGroup"] : [];

    // ✅ Corrected logic for Liability Terms (either one required)
    const liabilityMissing =
      !form.Pace_liability_Term && !form.Dash_liability_Term
        ? ["liabilityGroup"]
        : [];

    const gstAgencyMissing =
      form.Plant.has("4060") && !form.GST_Agency_Status
        ? ["GST_Agency_Status"]
        : [];

    const all = [
      ...missingSingles,
      ...cwidMissing,
      ...gstAgencyMissing,
      ...liabilityMissing,
    ];

    return { valid: all.length === 0, errors: all };
  };
  const getValues = () => ({ ...form, Plant: Array.from(form.Plant) });
  const reset = () => {
    setForm((prev) => ({
      ...prev,
      VendorCode: "",
      Plant: new Set(),
      Short_name_for_amendement: "",
      Docusign: "",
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
      Global_Pace_Eligibility: { _4060: "", _4070: "", _4030: "", _4020: "" },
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
    if (field === "liabilityGroup") {
      return (
        (touched.Pace_liability_Term || touched.Dash_liability_Term) &&
        !form.Pace_liability_Term &&
        !form.Dash_liability_Term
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
  //-----------------------PACE CWID and DASH CWID Field Logic------------------------------------//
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
              Global_Pace_Eligibility: {
                _4060: vendor.GlobalPACEEligibility4060 ?? "",
                _4070: vendor.GlobalPACEEligibility4070 ?? "",
                _4030: vendor.GlobalPACEEligibility4030 ?? "",
                _4020: vendor.GlobalPACEEligibility4020 ?? "",
              },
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
                      e.target.blur();
                    }
                  }}
                  // sx={inputBaseSx(
                  //   showError("VendorCode", (f) => !f.VendorCode)
                  // )}
                  sx={{
                    ...inputBaseSx(
                      showError("VendorCode", (f) => !f.VendorCode)
                    ),
                    backgroundColor: readOnly ? "#dcf0fb" : "#F4FBFF", // 👈 blue only when readonly
                    borderRadius: "4px",
                    "&:focus": {
                      outline: "none",
                      border: "1px solid #1976d2",
                    },
                  }}
                  disabled={readOnly || notEditable}
                />
                {showError("VendorCode") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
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
                <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap" }}>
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
                        checked={form.Plant.has(code)}
                        onChange={(e) => {
                          setTouched((t) => ({ ...t, Plant: true }));
                          setForm((prev) => {
                            const next = new Set(prev.Plant);

                            if (e.target.checked) {
                              next.add(code); // add Plant if checked
                            } else {
                              next.delete(code); // remove Plant if unchecked

                              // Auto-clear GST field if 4060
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
                        sx={{
                          width: 14,
                          height: 15,
                          mr: 1,
                          accentColor: (t) =>
                            showError("Plant")
                              ? t.palette.error.main
                              : t.palette.primary.main,
                        }}
                        disabled={readOnly || notEditable}
                      />
                      <Typography
                        sx={{
                          fontSize: 12,
                          color: (t) =>
                            showError("Plant")
                              ? t.palette.error.main
                              : t.palette.text.primary,
                          fontWeight: showError("Plant") ? 700 : 400,
                        }}
                      >
                        {code}
                      </Typography>
                    </Box>
                  ))}
                </Stack>

                {showError("Plant") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
                  >
                    {errorText.Plant}
                  </Typography>
                )}
              </FieldRow>

              {/* Row: Region (native select) */}
              <FieldRow label="Region">
                <Box
                  component="select"
                  disabled={notEditable}
                  value={form.Region}
                  onChange={(e) => setField("Region", e.target.value)}
                  onBlur={() => markTouched("Region")}
                  sx={selectSx(form.Region)}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  <option value="Asia">Asia</option>
                  <option value="Europe">Europe</option>
                  <option value="North America">North America</option>
                </Box>
              </FieldRow>

              {/* Row: Supplier Shipping Location (native select) */}
              <FieldRow label="Supplier Shipping Location">
                <Box
                  component="select"
                  disabled={notEditable}
                  value={form.Location}
                  onChange={(e) => setField("Location", e.target.value)}
                  onBlur={() => markTouched("Location")}
                  sx={selectSx(form.Location)}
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
                  disabled={notEditable}
                  type="text"
                  placeholder="Enter Amendement Name"
                  value={form.Short_name_for_amendement}
                  onChange={(e) =>
                    setField("Short_name_for_amendement", e.target.value)
                  }
                  onBlur={() => {
                    const trimmed = form.Short_name_for_amendement.trim();
                    setField("Short_name_for_amendement", trimmed);
                    markTouched("Short_name_for_amendement");
                  }}
                  sx={inputBaseSx(showError("Short_name_for_amendement"))}
                />
                {showError("Short_name_for_amendement") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
                  >
                    {errorText.Short_name_for_amendement}
                  </Typography>
                )}
              </FieldRow>

              {/* Docusign (required) Yes/No */}
              <FieldRow label="Docusign" required>
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  sx={checkboxGroupBorder(showError("Docusign"))}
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
                        type="radio"
                        disabled={notEditable}
                        name="Docusign"
                        value={opt.value}
                        checked={form.Docusign === opt.value}
                        onChange={(e) => {
                          setField("Docusign", e.target.value);
                          markTouched("Docusign");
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
                {showError("Docusign") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
                  >
                    {errorText.Docusign}
                  </Typography>
                )}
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
                    disabled={notEditable}
                    value={form.Pace_CWID}
                    onChange={(e) => setField("Pace_CWID", e.target.value)}
                    onBlur={() => markTouched("Pace_CWID")}
                    sx={inputBaseSx(showError("Pace_CWID"))}
                  />
                  {showError("Pace_CWID") && (
                    <Typography
                      sx={{
                        fontSize: 11,
                        color: "error.main",
                        ml: 1,
                        mt: 0.25,
                      }}
                    >
                      {errorText.Pace_CWID}
                    </Typography>
                  )}
                </FieldRow>

                {/* DASH CWID */}
                <FieldRow label="DASH CWID" required asteriskSameColor>
                  <Box
                    component="input"
                    type="text"
                    placeholder="Enter DASH CWID"
                    disabled={notEditable}
                    value={form.Dash_CWID}
                    onChange={(e) => setField("Dash_CWID", e.target.value)}
                    onBlur={() => markTouched("Dash_CWID")}
                    sx={inputBaseSx(showError("Dash_CWID"))}
                  />
                  {showError("Dash_CWID") && (
                    <Typography
                      sx={{
                        fontSize: 11,
                        color: "error.main",
                        ml: 1,
                        mt: 0.25,
                      }}
                    >
                      {errorText.Dash_CWID}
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
                  value={form.pace_dash_agreement_signed}
                  onChange={(e) =>
                    setField("pace_dash_agreement_signed", e.target.value)
                  }
                  disabled
                  sx={{
                    ...inputBaseSx(false),
                    backgroundColor: "#F2F5F7",
                    color: form.pace_dash_agreement_signed ? "#333" : "#9BA7AE",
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
                <Box
                  component="select"
                  value={form.GST_Agency_Status}
                  onChange={(e) =>
                    setField("GST_Agency_Status", e.target.value)
                  }
                  onBlur={() => markTouched("GST_Agency_Status")}
                  sx={{
                    ...selectSx(
                      form.GST_Agency_Status,
                      form.Plant.has("4060") && !form.GST_Agency_Status // show error only if 4060 selected and empty
                    ),
                    bgcolor: form.Plant.has("4060") ? "white" : "#f5f5f5",
                    cursor: form.Plant.has("4060") ? "pointer" : "not-allowed",
                    opacity: form.Plant.has("4060") ? 1 : 0.6,
                  }}
                  disabled={!form.Plant.has("4060") || notEditable}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  <option value="Completed">Completed</option>
                  <option value="Not Required">Not Required</option>
                  <option value="Pending Sign">Pending Sign</option>
                </Box>

                {form.Plant.has("4060") &&
                  !form.GST_Agency_Status &&
                  showError("GST_Agency_Status") && (
                    <Typography
                      sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
                    >
                      {errorText.GST_Agency_Status || "This field is required"}
                    </Typography>
                  )}
              </FieldRow>
              {/* APP Contracting Focal (required select) */}
              <FieldRow label="APP Contracting Focal" required>
                <Box
                  component="select"
                  disabled={notEditable}
                  value={form.APP_Contracting_Focal}
                  onChange={(e) =>
                    setField("APP_Contracting_Focal", e.target.value)
                  }
                  onBlur={() => markTouched("APP_Contracting_Focal")}
                  sx={selectSx(form.APP_Contracting_Focal)}
                >
                  <option value="">Select</option>

                  {dropdowns.user_Name?.map((name, index) => (
                    <option key={index} value={name}>
                      {name}
                    </option>
                  ))}
                </Box>
                {showError("APP_Contracting_Focal") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
                  >
                    {errorText.APP_Contracting_Focal}
                  </Typography>
                )}
              </FieldRow>

              {/* PACE Workable Status (required) */}
              <FieldRow label="PACE Workable Status" required>
                <Box
                  component="select"
                  disabled={notEditable}
                  value={form.Pace_Workable_Status}
                  onChange={(e) =>
                    setField("Pace_Workable_Status", e.target.value)
                  }
                  onBlur={() => markTouched("Pace_Workable_Status")}
                  sx={selectSx(
                    form.Pace_Workable_Status,
                    showError("Pace_Workable_Status")
                  )}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  <option value="Yes">Yes</option>
                  <option value="No, New Adds on Hold">
                    No, New Adds on Hold
                  </option>
                  <option value="No">No</option>
                  <option value="Yes, Pending Set Up">
                    Yes, Pending Set Up
                  </option>
                </Box>
                {showError("Pace_Workable_Status") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
                  >
                    {errorText.Pace_Workable_Status}
                  </Typography>
                )}
              </FieldRow>

              {/* DASH Workable Status (required) */}
              <FieldRow label="DASH Workable Status" required>
                <Box
                  component="select"
                  disabled={notEditable}
                  value={form.Dash_Workable_Status}
                  onChange={(e) =>
                    setField("Dash_Workable_Status", e.target.value)
                  }
                  onBlur={() => markTouched("Dash_Workable_Status")}
                  sx={selectSx(
                    form.Dash_Workable_Status,
                    showError("Dash_Workable_Status")
                  )}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  <option value="Yes">Yes</option>
                  <option value="No, New Adds on Hold">
                    No, New Adds on Hold
                  </option>
                  <option value="No">No</option>
                  <option value="Yes, Pending Set Up">
                    Yes, Pending Set Up
                  </option>
                </Box>
                {showError("Dash_Workable_Status") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
                  >
                    {errorText.Dash_Workable_Status}
                  </Typography>
                )}
              </FieldRow>

              {/* Global PACE Workable*/}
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
                          sx={{
                            width: 14,
                            height: 15,
                            mr: 1,
                            accentColor: (t) =>
                              hasError("Plant", (f) => f.Plant.size === 0)
                                ? t.palette.error.main
                                : t.palette.primary.main,
                          }}
                          disabled={readOnly || notEditable}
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

                  {/* 🔹 Global PACE Eligibility row */}
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: "90px repeat(4, 90px)",
                      "& > div": { p: 1 },
                      borderBottom: "1px solid rgba(52,125,162,0.15)",
                    }}
                  >
                    {/* Left label */}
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
                          whiteSpace: "wrap",
                        }}
                      >
                        Global PACE Eligibility{" "}
                        <Typography
                          component="span"
                          sx={{ color: "red", ml: 0.2 }}
                        >
                          *
                        </Typography>{" "}
                        :
                      </Typography>
                    </Box>

                    {/* Right side dropdowns for each plant */}
                    {["4060", "4070", "4030", "4020"].map((code) => {
                      const enabled = form.Plant.has(code);
                      const gpValue =
                        form.Global_Pace_Eligibility?.["_" + code] ?? "";
                      const showFieldError =
                        enabled &&
                        touched.Global_Pace_Eligibility &&
                        !form.Global_Pace_Eligibility?.["_" + code];

                      return (
                        <Box key={code}>
                          <Box
                            component="select"
                            value={gpValue}
                            onChange={(e) => {
                              const value = e.target.value;
                              setForm((prev) => ({
                                ...prev,
                                Global_Pace_Eligibility: {
                                  ...prev.Global_Pace_Eligibility,
                                  ["_" + code]: value,
                                },
                              }));
                            }}
                            onBlur={() =>
                              setTouched((t) => ({
                                ...t,
                                Global_Pace_Eligibility: true,
                              }))
                            }
                            disabled={!enabled || notEditable}
                            sx={{
                              width: "100%",
                              fontSize: 12,
                              borderRadius: 1,
                              border: `1px solid ${
                                showFieldError ? "red" : "rgba(167,177,183,1)"
                              }`,
                              height: 28,
                              px: 1,
                              backgroundColor: enabled ? "white" : "#F2F5F7",
                              color: enabled ? "inherit" : "#9BA7AE",
                              cursor: enabled ? "pointer" : "not-allowed",
                            }}
                          >
                            <option value="">Select</option>
                            <option value="Eligible">Eligible</option>
                            <option value="Eligible but not onboarded">
                              Eligible but not onboarded
                            </option>
                            <option value="Not Eligible, POR not aligned">
                              Not Eligible, POR not aligned
                            </option>
                            <option value="N/A, Non-PACE Supplier">
                              N/A, Non-PACE Supplier
                            </option>
                          </Box>
                        </Box>
                      );
                    })}
                  </Box>

                  {/* 🔹 Error message below dropdown grid */}
                  {showError("Global_Pace_Eligibility") && (
                    <Typography
                      sx={{
                        fontSize: 11,
                        color: "error.main",
                        ml: 1,
                        mt: 0.5,
                      }}
                    >
                      {errorText.Global_Pace_Eligibility}
                    </Typography>
                  )}
                </Box>
              </Box>

              {/* Consigned (required) Yes/No */}
              <FieldRow label="Consigned" required>
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  sx={checkboxGroupBorder(showError("Consigned"))}
                >
                  {[
                    { label: "Yes", value: "Yes" },
                    { label: "No", value: "No" },
                    {
                      label: "N/A, Non-PACE Supplier",
                      value: "N/A, Non-PACE Supplier",
                    },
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
                    sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
                  >
                    {errorText.Consigned}
                  </Typography>
                )}
              </FieldRow>

              {/* Comments (textarea) */}
              <FieldRow label="Comments">
                <Box
                  component="textarea"
                  disabled={notEditable}
                  placeholder="Type your Comments"
                  rows={4}
                  value={form.Comments}
                  onChange={(e) => setField("Comments", e.target.value)}
                  onBlur={() => markTouched("Comments")}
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
                  placeholder={form.SAMEmail ? "" : "..."}
                  value={form.SAMEmail}
                  onChange={(e) => setField("SAMEmail", e.target.value)}
                  disabled
                  sx={{
                    ...inputBaseSx(false),
                    backgroundColor: "#F2F5F7",
                    color: form.SAMEmail ? "#333" : "#9BA7AE",
                  }}
                />
              </FieldRow>
              <FieldRow label="SBM">
                <Box
                  component="input"
                  type="text"
                  placeholder={form.SBMEmail ? "" : "..."}
                  value={form.SBMEmail}
                  onChange={(e) => setField("SBMEmail", e.target.value)}
                  disabled
                  sx={{
                    ...inputBaseSx(false),
                    backgroundColor: "#F2F5F7",
                    color: form.SBMEmail ? "#333" : "#9BA7AE",
                  }}
                />
              </FieldRow>

              {/* Note below the section */}
              <Box sx={{ mt: 0, fontSize: 12, color: "#f40e0eff" }}>
                Note: Please check{" "}
                <Link
                  href="https://dca-wb-266//Supp_Hierarchy/"
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ color: "#0987b5ff" }}
                >
                  Supplier Hierarchy
                </Link>{" "}
                for SAM ID or SBM ID if you don't find SAM or SBM here.
              </Box>
            </Section>

            {/* <Section title="Liability Terms">
              <FieldRow label="PACE Liability Term" required>
                <Box
                  component="input"
                  disabled={notEditable}
                  type="text"
                  placeholder="Enter  PACE Liability Term"
                  value={form.Pace_liability_Term}
                  onChange={(e) =>
                    setField("Pace_liability_Term", e.target.value)
                  }
                  onBlur={() => {
                    const trimmed = form.Pace_liability_Term.trim();
                    setField("Pace_liability_Term", trimmed);
                    markTouched("Pace_liability_Term");
                  }}
                  sx={inputBaseSx(showError("Pace_liability_Term"))}
                />
                {showError("Pace_liability_Term") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
                  >
                    {errorText.Pace_liability_Term}
                  </Typography>
                )}
              </FieldRow>
              <FieldRow label="DASH Liability Term" required>
                <Box
                  component="input"
                  disabled={notEditable}
                  type="text"
                  placeholder="Enter  DASH Liability Term"
                  value={form.Dash_liability_Term}
                  onChange={(e) =>
                    setField("Dash_liability_Term", e.target.value)
                  }
                  onBlur={() => {
                    const trimmed = form.Dash_liability_Term.trim();
                    setField("Dash_liability_Term", trimmed);
                    markTouched("Dash_liability_Term");
                  }}
                  sx={inputBaseSx(showError("Dash_liability_Term"))}
                />
                {showError("Dash_liability_Term") && (
                  <Typography
                    sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
                  >
                    {errorText.Dash_liability_Term}
                  </Typography>
                )}
              </FieldRow>
            </Section> */}
            <Section title="Liability Terms">
              {/* Helper note under Docusign */}
              <Box
                sx={{
                  // backgroundColor: (t) =>
                  //   t.palette?.custom?.tablediffBlue ?? "#F4FBFF",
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

                <FieldRow
                  label="PACE Liability Term"
                  required
                  asteriskSameColor
                >
                  <Box
                    component="input"
                    disabled={notEditable}
                    type="text"
                    placeholder="Enter PACE Liability Term"
                    value={form.Pace_liability_Term}
                    onChange={(e) =>
                      setField("Pace_liability_Term", e.target.value)
                    }
                    onBlur={() => {
                      const trimmed = form.Pace_liability_Term.trim();
                      setField("Pace_liability_Term", trimmed);
                      markTouched("Pace_liability_Term");
                    }}
                    sx={inputBaseSx(showError("liabilityGroup"))}
                  />
                </FieldRow>

                <FieldRow
                  label="DASH Liability Term"
                  required
                  asteriskSameColor
                >
                  <Box
                    component="input"
                    disabled={notEditable}
                    type="text"
                    placeholder="Enter DASH Liability Term"
                    value={form.Dash_liability_Term}
                    onChange={(e) =>
                      setField("Dash_liability_Term", e.target.value)
                    }
                    onBlur={() => {
                      const trimmed = form.Dash_liability_Term.trim();
                      setField("Dash_liability_Term", trimmed);
                      markTouched("Dash_liability_Term");
                    }}
                    sx={inputBaseSx(showError("liabilityGroup"))}
                  />
                </FieldRow>
              </Box>

              {/* ✅ Show common error only once if both are empty */}
              {showError("liabilityGroup") && (
                <Typography
                  sx={{ fontSize: 11, color: "error.main", ml: 1, mt: 0.5 }}
                >
                  {errorText.liabilityGroup}
                </Typography>
              )}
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
                        <Box
                          component="input"
                          type="checkbox"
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
                          sx={{
                            width: 14,
                            height: 15,
                            mr: 1,
                            accentColor: (t) =>
                              hasError("Plant", (f) => f.Plant.size === 0)
                                ? t.palette.error.main
                                : t.palette.primary.main,
                          }}
                          disabled={readOnly || notEditable}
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
                      const enabled = form.Plant.has(code) && !!form.Pace_CWID;
                      const ltValue =
                        form.paceLT?.["_" + code] ||
                        // form.paceLT?.[Number(code)] ||
                        "";
                      return (
                        <Box key={code}>
                          <Box
                            component="input"
                            type="number"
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
                            disabled={
                              (readOnly && !enableLTControl) ||
                              !enabled ||
                              notEditable
                            }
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
                      const enabled = form.Plant.has(code) && !!form.Dash_CWID;
                      const ltValue =
                        form.dashLT?.["_" + code] ||
                        // form.dashLT?.[Number(code)] ||
                        "";
                      return (
                        <Box key={code}>
                          <Box
                            component="input"
                            type="number"
                            placeholder=""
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
                            disabled={
                              (readOnly && !enableLTControl) ||
                              !enabled ||
                              notEditable
                            }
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
                      showError("Serialization_Supplier")
                    )}
                  >
                    {[
                      { label: "Yes", value: "Yes" },
                      { label: "No", value: "No" },
                      {
                        label: "N/A, Non-PACE Supplier",
                        value: "N/A, Non-PACE Supplier",
                      },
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
                <Box
                  component="select"
                  value={form.App_Focal}
                  onChange={(e) => setField("App_Focal", e.target.value)}
                  onBlur={() => markTouched("App_Focal")}
                  sx={selectSx(form.App_Focal)}
                  disabled={user.isContractingFocal}
                >
                  <option value="" disabled>
                    Select
                  </option>

                  {dropdowns.appFocalUser_ID?.map((name, index) => (
                    <option key={index} value={name}>
                      {name}
                    </option>
                  ))}
                </Box>
                {/* disabled={
                        user.isFocalWrite &&
                        user.user_Name
                          .toLowerCase()
                          .includes(name.toLowerCase())
                      } */}
              </FieldRow>

              <FieldRow label="Strategy Segment">
                <Box
                  component="input"
                  type="text"
                  placeholder="Strategy Segment value"
                  value={form.Strategy_Segment}
                  onChange={(e) => setField("Strategy_Segment", e.target.value)}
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
  appFocalUser_ID: [],
  appFocalEmail_ID: [],
  vendorName: [],
  sam: [],
};

export { SectionTitle, Section, SectionGroup };
