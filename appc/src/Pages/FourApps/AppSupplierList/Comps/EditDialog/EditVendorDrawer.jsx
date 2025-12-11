import React, { useRef, useState, useMemo, useEffect } from "react";
import BigDrawer from "../../../../../components/Shared/BigDrawer";
import VendorForm from "../AddDialog/AddForm";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import ReviewEditChangesDialog from "./ReviewEditChangesDialog";
import { Urls } from "../../../../../../public/Environment/Urls";
import { Server } from "../../../../../../public/Environment/Server";
import { setLoading, setNotification } from "../../../../../Services/service";
import { CheckCircleOutline } from "@mui/icons-material";

export default function EditVendorDrawer({
  open,
  row,
  onClose,
  onApply,
  GetAPPCSupplierList,
}) {
  const formRef = useRef(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [successDialog, setSuccessDialog] = useState(false);

  const originalValues = useMemo(() => {
    if (!row?.data) return null;
    const r = row.data;

    // Helper to normalize Yes/No to yes/no for radio buttons
    const normalizeYesNo = (val) => {
      if (!val) return "";
      const str = String(val).toLowerCase();
      if (str === "yes") return "Yes";
      if (str === "no") return "No";
      if (str === "n/a, non-pace supplier") return "N/A, Non-PACE Supplier";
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
    const normalizedPlant = normalizePlants(r.Plant);

    // Helper to normalize GST status to match radio button values
    const normalizeGstStatus = (val) => {
      if (!val) return "";
      const str = String(val).toLowerCase();
      if (str === "completed") return "Completed";
      if (str === "not required") return "Not Required";
      if (str === "pending sign") return "Pending Sign";
      return "";
    };

    const normalizeWorkableStatus = (val) => {
      if (!val) return "";
      const str = String(val).toLowerCase();
      if (str === "yes") return "Yes";
      if (str === "no, new adds on hold") return "No, New Adds on Hold";
      if (str === "no") return "No";
      if (str === "yes, pending set up") return "Yes, Pending Set Up";
      return "";
    };

    // Helper to parse Lead Time objects
    // const parseLT = (ltData) => {
    //   if (!ltData) return { _4060: "", _4070: "", _4030: "", _4020: "" };

    //   // If it's a number or string number, apply to all plants
    //   if (typeof ltData === "number" || !isNaN(Number(ltData))) {
    //     const val = String(ltData);
    //     return { _4060: val, _4070: val, _4030: val, _4020: val };
    //   }

    //   // If it's a stringified object, parse it
    //   if (typeof ltData === "string") {
    //     try {
    //       const parsed = JSON.parse(ltData);
    //       if (typeof parsed === "object" && parsed !== null) return parsed;
    //     } catch {
    //       return { _4060: "", _4070: "", _4030: "", _4020: "" };
    //     }
    //   }

    //   // If already an object
    //   if (typeof ltData === "object") return ltData;

    //   return { _4060: "", _4070: "", _4030: "", _4020: "" };
    // };

    const parseLT = (ltData, plantValue) => {
      const empty = { _4060: "", _4070: "", _4030: "", _4020: "" };
      if (!ltData) return empty;

      // If already an object, return it
      if (typeof ltData === "object") return ltData;

      // If number, apply to all
      if (typeof ltData === "number" || !isNaN(Number(ltData))) {
        const val = String(ltData);
        return { _4060: val, _4070: val, _4030: val, _4020: val };
      }

      // If JSON string
      if (typeof ltData === "string" && ltData.trim().startsWith("{")) {
        try {
          const parsed = JSON.parse(ltData);
          if (typeof parsed === "object" && parsed !== null) return parsed;
        } catch {
          return empty;
        }
      }

      // Plain string (like "N/A, Non-PACE Supplier")
      if (typeof ltData === "string") {
        const val = ltData.trim();
        const result = { ...empty };

        // Extract plant codes robustly
        let plants = [];
        if (plantValue instanceof Set) {
          plants = Array.from(plantValue);
        } else if (Array.isArray(plantValue)) {
          plants = plantValue;
        } else if (typeof plantValue === "string") {
          plants = plantValue.split(/[,\s]+/).filter(Boolean);
        }

        console.log(" parseLT detected plants:", plants, "val:", val);

        // Only fill selected plant(s)
        if (plants.length > 0) {
          plants.forEach((p) => (result[`_${p}`] = val));
        }

        return result;
      }

      return empty;
    };

    const isValidCWID = (val) => {
      if (typeof val !== "string") return false;
      const trimmed = val.trim();
      // Must have at least one alphanumeric character
      return trimmed.length > 0 && /[A-Za-z0-9]/.test(trimmed);
    };

    // Helper to format agreementSigned object for display
    const formatAgreementSigned = (agreementData) => {
      if (!agreementData || typeof agreementData !== "object") return "";
      // Normalize in case upstream passes other truthy strings
      const pace = agreementData.pace === "Yes" ? "Yes" : "No";
      const dash = agreementData.dash === "Yes" ? "Yes" : "No";
      return `PACE: ${pace}, DASH: ${dash}`;
    };

    const parseAgreement = (value, r) => {
      return {
        pace: isValidCWID(r.Pace_CWID) ? "Yes" : "No",
        dash: isValidCWID(r.Dash_CWID) ? "Yes" : "No",
      };
    };

    return {
      UniqueID: r.UniqueID || "",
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
      // pace_dash_agreement_signed: formatAgreementSigned(
      //   r.pace_dash_agreement_signed ||
      //     r.agreementSigned || {
      //       pace: r.Pace_CWID ? "Yes" : "No",
      //       dash: r.Dash_CWID ? "Yes" : "No",
      //     }
      // ),
      pace_dash_agreement_signed: formatAgreementSigned(
        parseAgreement(r.pace_dash_agreement_signed || r.agreementSigned, r)
      ),
      GST_Agency_Status: normalizeGstStatus(r.GST_Agency_Status),
      APP_Contracting_Focal:
        r.APP_Contracting_Focal || r.Pace_Dash_Contracting_Focal || "",
      Pace_Workable_Status: normalizeWorkableStatus(r.Pace_Workable_Status),
      Dash_Workable_Status: normalizeWorkableStatus(r.Dash_Workable_Status),
      Global_Pace_Eligibility: parseLT(
        r.Global_Pace_Eligibility,
        normalizedPlant
      ),

      Consigned: normalizeYesNo(r.Consigned || r.Consigned),
      Comments: r.Comments || r.Comments || "",
      SAMEmail: r.SAM ? `${r.SAM}` : r.sam ? `${r.sam}` : "",
      SBMEmail: r.SBM ? `${r.SBM}` : r.sbm ? `${r.sbm}` : "",
      Pace_liability_Term: r.Pace_liability_Term || r.Pace_liability_Term || "",
      Dash_liability_Term: r.Dash_liability_Term || r.Dash_liability_Term || "",
      paceLT: parseLT(r.Pace_LT || r.paceLT),
      dashLT: parseLT(r.Dash_LT || r.dashLT),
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
      console.log(
        "Global Pace Eligibility:",
        originalValues.Global_Pace_Eligibility
      );
    }
  }, [originalValues]);

  const computeDiff = () => {
    if (!formRef.current || !originalValues) return {};
    const current = formRef.current.getValues();
    const diff = {};
    Object.keys(originalValues).forEach((k) => {
      if (k === "UniqueID") return;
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
          method: "Post",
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
      setSuccessDialog(true);
      GetAPPCSupplierList();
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
  // const handleConfirm = () => {
  //   const diff = computeDiff();
  //   const patch = {};
  //   Object.entries(diff).forEach(([k, v]) => {
  //     patch[k] = k === "paceLT" || k === "dashLT" ? JSON.parse(v.to) : v.to;
  //   });
  //   Object.entries(diff).forEach(([k, v]) => {
  //     patch[k] = k === "Global_Pace_Eligibility" ? JSON.parse(v.to) : v.to;
  //   });

  //   if (patch.SAMEmail) patch.sam = patch.SAMEmail.split("@")[0];
  //   if (patch.SBMEmail) patch.sbm = patch.SBMEmail.split("@")[0];
  //   ["SAMEmail", "SBMEmail", "Plant"].forEach((k) => {
  //     if (k in patch) delete patch[k];
  //   });
  //   console.log(patch);
  //   UpdateVendorRequest(patch);
  //   setReviewOpen(false);
  // };

  const handleConfirm = () => {
    const diff = computeDiff();
    const currentForm = formRef.current?.getValues?.() || {};
    const patch = {};

    // Add only changed fields
    Object.entries(diff).forEach(([k, v]) => {
      if (k === "paceLT" || k === "dashLT" || k === "Global_Pace_Eligibility") {
        try {
          patch[k] = JSON.parse(v.to);
        } catch {
          patch[k] = v.to;
        }
      } else {
        patch[k] = v.to;
      }
    });

    // ✅ Always include Global_Pace_Eligibility (even if unchanged)
    if (!patch.Global_Pace_Eligibility && currentForm.Global_Pace_Eligibility) {
      patch.Global_Pace_Eligibility = currentForm.Global_Pace_Eligibility;
    }

    // ✅ Always include paceLT and dashLT too (for consistency)
    if (!patch.paceLT && currentForm.paceLT) patch.paceLT = currentForm.paceLT;
    if (!patch.dashLT && currentForm.dashLT) patch.dashLT = currentForm.dashLT;

    // Clean up unnecessary fields
    if (patch.SAMEmail) patch.sam = patch.SAMEmail.split("@")[0];
    if (patch.SBMEmail) patch.sbm = patch.SBMEmail.split("@")[0];
    ["SAMEmail", "SBMEmail", "Plant"].forEach((k) => {
      if (k in patch) delete patch[k];
    });

    console.log("🧾 Final patch to API:", patch);
    UpdateVendorRequest(patch);
    setReviewOpen(false);
  };

  const actions = [
    <Button key="next" variant="contained" onClick={handleOpenReview}>
      Next
    </Button>,
    <Button key="close" variant="outlined" onClick={onClose}>
      Cancel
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
          enableLTControl={true}
          ref={formRef}
          initialValues={originalValues}
          isEdit={true}
        />
      </BigDrawer>
      <ReviewEditChangesDialog
        open={reviewOpen}
        diff={computeDiff()}
        onBack={() => setReviewOpen(false)}
        onConfirm={handleConfirm}
        onClose={() => setReviewOpen(false)}
      />

      <Dialog
        open={successDialog}
        onClose={() => setSuccessDialog(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle
          sx={{
            backgroundColor: "#519f4cff",
            color: "#fff",
            fontWeight: "bold",
            display: "flex",
            alignItems: "center",
            gap: 1,
          }}
        >
          <CheckCircleOutline sx={{ color: "#fff" }} />
          Success
        </DialogTitle>

        <DialogContent>
          <Typography variant="body1" color="success.main" sx={{ mt: 1 }}>
            Your vendor request has been updated successfully!
          </Typography>
        </DialogContent>

        <DialogActions>
          <Button
            variant="contained"
            color="white"
            onClick={() => {
              setReviewOpen(false);
              setSuccessDialog(false);
              onClose();
            }}
          >
            OK
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
