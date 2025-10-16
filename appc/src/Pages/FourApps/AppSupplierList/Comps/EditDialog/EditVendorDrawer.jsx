import React, { useRef, useState, useMemo, useEffect } from "react";
import BigDrawer from "../../../../../components/Shared/BigDrawer";
import VendorForm from "../AddDialog/AddForm";
import { Button } from "@mui/material";
import ReviewEditChangesDialog from "./ReviewEditChangesDialog";
import { Urls } from "../../../../../../public/Environment/Urls";
import { Server } from "../../../../../../public/Environment/Server";
import { setLoading, setNotification } from "../../../../../Services/service";

export default function EditVendorDrawer({ open, row, onClose, onApply }) {
  const formRef = useRef(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const originalValues = useMemo(() => {
    if (!row?.data) return null;
    const r = row.data;

    // Debug: Log the raw row data to see actual DB values
    console.log("EditVendorDrawer - Raw row.data:", r);
    console.log("EditVendorDrawer - Raw Pace_LT:", r.Pace_LT);
    console.log("EditVendorDrawer - Raw Dash_LT:", r.Dash_LT);
    console.log("EditVendorDrawer - Raw paceLT:", r.paceLT);
    console.log("EditVendorDrawer - Raw dashLT:", r.dashLT);

    // Helper to normalize Yes/No to yes/no for radio buttons
    const normalizeYesNo = (val) => {
      if (!val) return "";
      const str = String(val).toLowerCase();
      if (str === "yes") return "Yes";
      if (str === "no") return "No";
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
    // const parseLT = (ltData, selectedPlants) => {
    //   if (
    //     typeof ltData === "number" ||
    //     (typeof ltData === "string" && ltData && !ltData.startsWith("{"))
    //   ) {
    //     const value = String(ltData);
    //     const result = {
    //       _4060: "",
    //       _4070: "",
    //       _4080: "",
    //       _4090: "",
    //     };
    //     // Populate value only for selected Plant
    //     if (selectedPlants) {
    //       selectedPlants.forEach((plant) => {
    //         const plantNum =
    //           typeof plant === "string" ? parseInt(plant) : plant;
    //         if (plantNum in result) {
    //           result[plantNum] = value;
    //         }
    //       });
    //     }
    //     return result;
    //   }

    //   // If it's already a proper object with plant codes, return it
    //   if (
    //     typeof ltData === "object" &&
    //     ltData !== null &&
    //     !Array.isArray(ltData)
    //   ) {
    //     // Normalize keys to strings and ensure all plant codes exist
    //     const normalized = {
    //       _4060: ltData["_4060"] || ltData[_4060] || "",
    //       _4070: ltData["_4070"] || ltData[_4070] || "",
    //       _4080: ltData["_4080"] || ltData[_4080] || "",
    //       _4090: ltData["_4090"] || ltData[_4090] || "",
    //     };
    //     return normalized;
    //   }

    //   // If it's a string, try to parse it as JSON
    //   if (typeof ltData === "string" && ltData.trim()) {
    //     try {
    //       const parsed = JSON.parse(ltData);
    //       if (typeof parsed === "object" && parsed !== null) {
    //         return {
    //           _4060: parsed["_4060"] || parsed[_4060] || "",
    //           _4070: parsed["_4070"] || parsed[_4070] || "",
    //           _4080: parsed["_4080"] || parsed[_4080] || "",
    //           _4090: parsed["_4090"] || parsed[_4090] || "",
    //         };
    //       }
    //     } catch {
    //       console.warn("Failed to parse LT data:", ltData);
    //     }
    //   }

    //   // Default empty object
    //   return { _4060: "", _4070: "", _4080: "", _4090: "" };
    // };
    const parseLT = (ltData) => {
      if (!ltData) return { _4060: "", _4070: "", _4080: "", _4090: "" };

      // If it's a number or string number, apply to all plants
      if (typeof ltData === "number" || !isNaN(Number(ltData))) {
        const val = String(ltData);
        return { _4060: val, _4070: val, _4080: val, _4090: val };
      }

      // If it's a stringified object, parse it
      if (typeof ltData === "string") {
        try {
          const parsed = JSON.parse(ltData);
          if (typeof parsed === "object" && parsed !== null) return parsed;
        } catch {
          return { _4060: "", _4070: "", _4080: "", _4090: "" };
        }
      }

      // If already an object
      if (typeof ltData === "object") return ltData;

      return { _4060: "", _4070: "", _4080: "", _4090: "" };
    };

    // Helper to format agreementSigned object for display
    const formatAgreementSigned = (agreementData) => {
      if (!agreementData || typeof agreementData !== "object") return "";
      // Format for "PACE: Yes, DASH: No"
      const pace = agreementData.pace || "N/A";
      const dash = agreementData.dash || "N/A";
      return `PACE: ${pace}, DASH: ${dash}`;
    };

    return {
      VendorCode: r.VendorCode || r.VendorCode || "",
      vendorName: r.VendorName || r.vendorName || "",
      vendorStatus: r.VendorStatus || r.vendorStatus || "",
      Plant: r.Plant ? normalizePlants(r.Plant) : normalizePlants(r.Plant),
      Region: r.Region || r.Region || "",
      Location: r.Supplier_shipping_location || r.Location || "",
      Short_name_for_amendement:
        r.Short_name_for_ammendement || r.Short_name_for_amendement || "",
      Docusign: normalizeYesNo(r.Docusign || r.Docusign),
      Pace_CWID: r.Pace_CWID || r.Pace_CWID || "",
      Dash_CWID: r.Dash_CWID || r.Dash_CWID || "",
      pace_dash_agreement_signed: formatAgreementSigned(
        r.pace_dash_agreement_signed || r.agreementSigned
      ),
      GST_Agency_Status: normalizeGstStatus(
        r.GST_Agency_Status || r.gstStatus || r.GST_Agency_Status
      ),
      APP_Contracting_Focal:
        r.APP_Contracting_Focal ||
        r.Pace_Dash_Contracting_Focal ||
        r.App_Focal ||
        "",
      Pace_Workable_Status:
        r.Pace_Workable_Status ||
        r.Pace_Workable_Status ||
        r.Pace_Workable_Status ||
        "",
      Dash_Workable_Status:
        r.Dash_Workable_Status ||
        r.Dash_Workable_Status ||
        r.Dash_Workable_Status ||
        "",
      Global_Pace_Eligibility:
        r.Global_Pace_Eligibility || r.Global_Pace_Eligibility || "",
      Consigned: normalizeYesNo(r.Consigned || r.Consigned),
      Comments: r.Comments || r.Comments || "",
      SAMEmail: r.SAM
        ? `${r.SAM}@appliedmaterials.com`
        : r.sam
        ? `${r.sam}@appliedmaterials.com`
        : "",
      SBMEmail: r.SBM
        ? `${r.SBM}@appliedmaterials.com`
        : r.sbm
        ? `${r.sbm}@appliedmaterials.com`
        : "",
      Pace_liability_Term: r.Pace_liability_Term || r.Pace_liability_Term || "",
      Dash_liability_Term: r.Dash_liability_Term || r.Dash_liability_Term || "",
      paceLT: parseLT(
        r.Pace_LT || r.paceLT
      ),
      dashLT: parseLT(
        r.Dash_LT || r.dashLT
      ),
      Serialization_Supplier: normalizeYesNo(
        r.Serialization_Supplier || r.Serialization_Supplier
      ),
      App_Focal: r.App_Focal || r.App_Focal || "",
      Strategy_Segment: r.Strategy_Segment || r.Strategy_Segment || "",
    };
  }, [row]);

  // Debug: Log the originalValues to console
  useEffect(() => {
    if (originalValues) {
      console.log("EditVendorDrawer - Original Values:", originalValues);
      console.log("PACE LT:", originalValues.paceLT);
      console.log("DASH LT:", originalValues.dashLT);
    }
  }, [originalValues]);

  const computeDiff = () => {
    if (!formRef.current || !originalValues) return {};
    const current = formRef.current.getValues();
    const diff = {};
    Object.keys(originalValues).forEach((k) => {
      let origVal = originalValues[k];
      let curVal = current[k];
      if (k === "Plant") {
        const origSet = new Set(Array.from(origVal || []));
        const curSet = new Set(Array.from(curVal || []));
        if (
          origSet.size !== curSet.size ||
          [...origSet].some((x) => !curSet.has(x))
        ) {
          diff[k] = {
            from: [...origSet].join(", "),
            to: [...curSet].join(", "),
          };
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

  //Fetch
  const UpdateVendorRequest = async (patch) => {
    if (!row?.data?.UniqueID) {
      console.error("Missing UniqueID for update");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${Server.URL}${Urls.APPCSupplierList.UpdateVendorRequest}`,
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            UniqueID: row.data.UniqueID, // existing vendor’s unique ID
            ...patch, // only updated fields from computeDiff
          }),
        }
      );

      const data = await response.json();
      if (response.ok) {
        setNotification("success", "Vendor updated successfully!");
        onApply?.(data);
        onClose?.();
      } else {
        console.error("Update failed:", data);
        setNotification("error", data.message || "Failed to update vendor");
      }
    } catch (err) {
      console.error("Error updating vendor:", err);
      setNotification("error", "Something went wrong while updating");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenReview = () => {
    if (formRef.current) {
      const { valid, errors } = formRef.current.validate();
      if (!valid) {
        setNotification({
          open: true,
          message: "Please fill required fields.",
          type: "warning",
        });
        return;
      }
    }
    setReviewOpen(true);
  };
  const handleConfirm = () => {
    const diff = computeDiff();
    const patch = {};
    Object.entries(diff).forEach(([k, v]) => {
      patch[k] = v.to;
    });

    if (patch.SAMEmail) patch.sam = patch.SAMEmail.split("@")[0];
    if (patch.SBMEmail) patch.sbm = patch.SBMEmail.split("@")[0];
    ["SAMEmail", "SBMEmail", "Plant"].forEach((k) => {
      if (k in patch) delete patch[k];
    });

    UpdateVendorRequest(patch);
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
        <VendorForm
          readOnly={true}
          ref={formRef}
          initialValues={originalValues}
        />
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
