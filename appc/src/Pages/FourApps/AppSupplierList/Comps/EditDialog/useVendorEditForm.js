import { useState, useCallback } from "react";

export function mapRowToForm(row) {
  if (!row) return {};
  return {
    VendorCode: row.VendorCode || "",
    vendorName: row.vendorName || "",
    vendorStatus: row.vendorStatus || "",
    modifyByFocal: row.modifyByFocal || "",
    Region: row.Region || "",
    Location: row.Location || "",
    Pace_CWID: row.Pace_CWID || "",
    Dash_CWID: row.Dash_CWID || "",
    Pace_Workable_Status: row.Pace_Workable_Status || "",
    Dash_Workable_Status: row.Dash_Workable_Status || "",
    Pace_liability_Term: row.Pace_liability_Term || "",
    Dash_liability_Term: row.Dash_liability_Term || "",
    Comments: row.Comments || "",
  };
}

export function useVendorEditForm(initial) {
  const [form, setForm] = useState(() => mapRowToForm(initial));
  const [original] = useState(() => mapRowToForm(initial));

  const setField = useCallback(
    (k, v) => setForm((f) => ({ ...f, [k]: v })),
    []
  );

  const computeDiff = useCallback(() => {
    const diff = {};
    Object.keys(form).forEach((k) => {
      if (form[k] !== original[k]) diff[k] = { from: original[k], to: form[k] };
    });
    return diff;
  }, [form, original]);

  const reset = useCallback(() => setForm(original), [original]);

  return { form, setField, computeDiff, reset, original };
}
