import { useState, useCallback } from "react";

export function mapRowToForm(row) {
  if (!row) return {};
  return {
    vendorCode: row.vendorCode || "",
    vendorName: row.vendorName || "",
    vendorStatus: row.vendorStatus || "",
    modifyByFocal: row.modifyByFocal || "",
    region: row.region || "",
    shippingLocation: row.shippingLocation || "",
    paceCwid: row.paceCwid || "",
    dashCwid: row.dashCwid || "",
    paceWorkableStatus: row.paceWorkableStatus || "",
    dashWorkableStatus: row.dashWorkableStatus || "",
    paceLiability: row.paceLiability || "",
    dashLiability: row.dashLiability || "",
    comments: row.comments || "",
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
