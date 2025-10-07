import React, { useRef, useState, useMemo } from "react";
import BigDrawer from "../../../../../components/Shared/BigDrawer";
import VendorForm from "../AddDialog/AddForm";
import { Button } from "@mui/material";
import ReviewEditChangesDialog from "./ReviewEditChangesDialog";

export default function EditVendorDrawer({ open, row, onClose, onApply }) {
  const formRef = useRef(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const originalValues = useMemo(() => {
    if (!row?.data) return null;
    const r = row.data;

    // Helper to normalize Yes/No to yes/no for radio buttons
    const normalizeYesNo = (val) => {
      if (!val) return "";
      const str = String(val).toLowerCase();
      if (str === "yes") return "yes";
      if (str === "no") return "no";
      return "";
    };

    // Helper to normalize plant data - handle both string and array
    const normalizePlants = (plantData) => {
      if (plantData instanceof Set) return plantData;
      if (Array.isArray(plantData)) return new Set(plantData);
      if (typeof plantData === "string") {
        // Split comma-separated or space-separated values
        const values = plantData.split(/[,\s]+/).filter(Boolean);
        return new Set(values);
      }
      return plantData ? new Set([String(plantData)]) : new Set();
    };

    // Helper to normalize GST status to match radio button values
    const normalizeGstStatus = (val) => {
      if (!val) return "";
      const str = String(val).toLowerCase();
      if (str.includes("complete") || str === "approved") return "completed";
      if (str.includes("not required")) return "not-required";
      if (str.includes("pending")) return "pending";
      return "";
    };

    // Helper to parse Lead Time objects
    const parseLT = (ltData) => {
      if (
        typeof ltData === "object" &&
        ltData !== null &&
        !Array.isArray(ltData)
      ) {
        return ltData;
      }
      return { 4060: "", 4070: "", 4030: "", 4020: "" };
    };

    // Helper to format agreementSigned object for display
    const formatAgreementSigned = (agreementData) => {
      if (!agreementData || typeof agreementData !== "object") return "";
      // Format as "PACE: Yes, DASH: No" or similar
      const pace = agreementData.pace || "N/A";
      const dash = agreementData.dash || "N/A";
      return `PACE: ${pace}, DASH: ${dash}`;
    };

    return {
      vendorCode: r.vendorCode || "",
      vendorStatus: r.vendorStatus || "",
      plants: r.plants ? normalizePlants(r.plants) : normalizePlants(r.plant),
      region: r.region || "",
      shippingLocation: r.shippingLocation || "",
      shortNameAmendment: r.shortNameAmendment || "",
      docusign: normalizeYesNo(r.docusign),
      paceCwid: r.paceCwid || "",
      dashCwid: r.dashCwid || "",
      signed: formatAgreementSigned(r.agreementSigned),
      focal3: r.focal3 || "",
      gst4060: normalizeGstStatus(r.gstStatus || r.gst4060),
      focal4: r.focal4 || r.appFocal || "",
      paceWorkable: r.paceWorkableStatus || r.paceWorkable || "",
      dashWorkable: r.dashWorkableStatus || r.dashWorkable || "",
      globalPaceWorkable: normalizeYesNo(r.globalPaceWorkable),
      globalPaceActivePn: r.globalPaceActivePn || "",
      consigned: normalizeYesNo(r.consigned),
      comments: r.comments || "",
      samEmail: r.sam ? `${r.sam}@appliedmaterials.com` : "",
      sbmEmail: r.sbm ? `${r.sbm}@appliedmaterials.com` : "",
      paceLiability: r.paceLiability || "",
      dashLiability: r.dashLiability || "",
      paceLT: parseLT(r.paceLT),
      dashLT: parseLT(r.dashLT),
      serializationSupplier: normalizeYesNo(r.serializationSupplier),
      appFocal: r.appFocal || "",
      strategySegment: r.strategySegment || "",
    };
  }, [row]);

  const computeDiff = () => {
    if (!formRef.current || !originalValues) return {};
    const current = formRef.current.getValues();
    const diff = {};
    Object.keys(originalValues).forEach((k) => {
      let origVal = originalValues[k];
      let curVal = current[k];
      if (k === "plants") {
        origVal = Array.from(origVal || []);
        curVal = Array.from(curVal || []);
        if (
          origVal.length !== curVal.length ||
          origVal.some((v, i) => curVal[i] !== v)
        ) {
          diff[k] = { from: origVal.join(", "), to: curVal.join(", ") };
        }
        return;
      }
      if (
        typeof origVal === "object" &&
        origVal &&
        typeof curVal === "object"
      ) {
        try {
          if (JSON.stringify(origVal) !== JSON.stringify(curVal)) {
            diff[k] = {
              from: JSON.stringify(origVal),
              to: JSON.stringify(curVal),
            };
          }
        } catch {
          if (origVal !== curVal)
            diff[k] = { from: String(origVal), to: String(curVal) };
        }
        return;
      }
      if (origVal !== curVal) {
        diff[k] = { from: origVal ?? "", to: curVal ?? "" };
      }
    });
    return diff;
  };

  const handleOpenReview = () => setReviewOpen(true);
  const handleConfirm = () => {
    const diff = computeDiff();
    const patch = {};
    Object.entries(diff).forEach(([k, v]) => {
      patch[k] = v.to;
    });
    if (patch.paceWorkable) patch.paceWorkableStatus = patch.paceWorkable;
    if (patch.dashWorkable) patch.dashWorkableStatus = patch.dashWorkable;
    if (patch.samEmail) patch.sam = patch.samEmail.split("@")[0];
    if (patch.sbmEmail) patch.sbm = patch.sbmEmail.split("@")[0];
    ["samEmail", "sbmEmail", "paceWorkable", "dashWorkable", "plants"].forEach(
      (k) => {
        if (k in patch) delete patch[k];
      }
    );
    onApply && onApply(patch);
    setReviewOpen(false);
  };

  const actions = [
    <Button key="save" variant="contained" onClick={handleOpenReview}>
      Save
    </Button>,
    <Button key="close" variant="outlined" onClick={onClose}>
      Close
    </Button>,
  ];

  return (
    <>
      <BigDrawer
        open={open}
        onClose={onClose}
        title="Edit Vendor"
        actions={actions}
      >
        <VendorForm ref={formRef} initialValues={originalValues} />
      </BigDrawer>
      <ReviewEditChangesDialog
        open={reviewOpen}
        diff={computeDiff()}
        onBack={() => setReviewOpen(false)}
        onConfirm={handleConfirm}
        onClose={() => setReviewOpen(false)}
      />
    </>
  );
}
