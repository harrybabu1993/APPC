import React, { useRef, useState } from "react";
import Button from "@mui/material/Button";
import BigDrawer from "../../../../../components/Shared/BigDrawer";
import VendorForm from "./AddForm";
import ReviewVendorDialog from "./ReviewVendorDialog";
import { setLoading, setNotification } from "../../../../../Services/service";
import { Server } from "../../../../../../public/Environment/Server";
import { Urls } from "../../../../../../public/Environment/Urls";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Typography,
} from "@mui/material";
import { CheckCircleOutline, WarningAmberTwoTone } from "@mui/icons-material";

export default function AddDialog({ open, onClose, GetAPPCSupplierList }) {
  const [form, setForm] = useState(initialForm);
  const [touched, setTouched] = useState({});
  const [validationMessage, setValidationMessage] = useState("");
  const [successDialog, setSuccessDialog] = useState(false);
  const [validationDialogOpen, setValidationDialogOpen] = useState(false);

  //Reset Form
  function handleReset() {
    console.log("Reset");
    setForm(initialForm);
    formRef.current.reset();
    setTouched({});
  }

  const formRef = useRef(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [pendingValues, setPendingValues] = useState(null);

  const handlePrimaryAdd = () => {
    console.log(formRef.current.validate());
    if (!formRef.current) return;
    const { valid } = formRef.current.validate();
    if (!valid) return;
    setPendingValues(formRef.current.getValues());
    ValidateRequest();
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  //Create the Vendor Request Form
  function CreateVendorForm() {
    setLoading(true);

    // Only for checked plants
    const PaceLT = {};
    const DashLT = {};

    form.Plant.forEach((code) => {
      const key = "_" + code;
      PaceLT[key] = form.paceLT[key] != null ? String(form.paceLT[key]) : "";
      DashLT[key] = form.dashLT[key] != null ? String(form.dashLT[key]) : "";
    });
    const body = {
      GUID: form.GUID || "",
      VendorCode: form.VendorCode || "",
      VendorName: form.vendorName || "",
      vendorStatus: form.vendorStatus || "",
      GST_Agency_Status: form.GST_Agency_Status || "",
      APP_Contracting_Focal: form.APP_Contracting_Focal || "",
      pace_dash_agreement_signed: form.pace_dash_agreement_signed,
      SAMEmail: form.SAMEmail || "",
      SBMEmail: form.SBMEmail || "",
      Region: form.Region || "",
      Location: form.Location || "",
      Comments: form.Comments || "",
      Consigned: form.Consigned || "",
      Global_Pace_Eligibility: form.Global_Pace_Eligibility,
      Dash_CWID: form.Dash_CWID || "",
      Pace_CWID: form.Pace_CWID || "",
      Pace_Workable_Status: form.Pace_Workable_Status || "",
      Dash_Workable_Status: form.Dash_Workable_Status || "",
      App_Focal: form.App_Focal || "",
      Docusign: form.Docusign || "",
      Serialization_Supplier: form.Serialization_Supplier,
      Strategy_Segment: form.Strategy_Segment || "",
      Short_name_for_amendement: form.Short_name_for_amendement || "",
      Pace_liability_Term: form.Pace_liability_Term || "",
      Dash_liability_Term: form.Dash_liability_Term || "",
      Plant: [...form.Plant],
      PaceLT,
      DashLT,
    };

    const fetchData = async () => {
      console.log("CALLED CREATE SUPPLIER REQUEST");

      const response = await fetch(
        `${Server.URL}${Urls.APPCSupplierList.CreateRequest}`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        }
      );

      if (response.ok) {
        setLoading(false);
        const data = await response.json();
        console.log("SUCCESS RESPONSE:", data);

        // setNotification({
        //   open: true,
        //   message: data.Message || "Form submitted successfully.",
        //   type: "success",
        // });
        setSuccessDialog(true);
        GetAPPCSupplierList();
      } else {
        setLoading(false);
        let errorText;
        try {
          const errData = await response.json();
          errorText = errData.message || JSON.stringify(errData);
        } catch {
          errorText = await response.text();
        }
        // setNotification({ open: true, message: errorText, type: "error" });
      }
    };

    fetchData().catch((error) => {
      console.error("FETCH ERROR:", error);
      setNotification({ open: true, message: error.message, type: "error" });
      setLoading(false);
    });
  }

  // Validate request Form
  function ValidateRequest() {
    setLoading(true);

    // Only for checked plants
    const PaceLT = {};
    const DashLT = {};

    form.Plant.forEach((code) => {
      const key = "_" + code;
      PaceLT[key] = form.paceLT[key] != null ? String(form.paceLT[key]) : "";
      DashLT[key] = form.dashLT[key] != null ? String(form.dashLT[key]) : "";
    });
    const body = {
      VendorCode: form.VendorCode || "",
      VendorName: form.vendorName || "",
      vendorStatus: form.vendorStatus || "",
      GST_Agency_Status: form.GST_Agency_Status || "",
      APP_Contracting_Focal: form.APP_Contracting_Focal || "",
      SAMEmail: form.SAMEmail || "",
      SBMEmail: form.SBMEmail || "",
      Region: form.Region || "",
      Location: form.Location || "",
      pace_dash_agreement_signed: form.pace_dash_agreement_signed,
      Comments: form.Comments || "",
      Consigned: form.Consigned || "",
      Dash_CWID: form.Dash_CWID || "",
      Pace_CWID: form.Pace_CWID || "",
      Pace_Workable_Status: form.Pace_Workable_Status || "",
      Dash_Workable_Status: form.Dash_Workable_Status || "",
      Global_Pace_Eligibility: form.Global_Pace_Eligibility,
      App_Focal: form.App_Focal || "",
      Docusign: form.Docusign || "",
      Serialization_Supplier: form.Serialization_Supplier,
      Strategy_Segment: form.Strategy_Segment || "",
      Short_name_for_amendement: form.Short_name_for_amendement || "",
      Pace_liability_Term: form.Pace_liability_Term || "",
      Dash_liability_Term: form.Dash_liability_Term || "",
      Plant: [...form.Plant],
      PaceLT,
      DashLT,
    };

    const fetchData = async () => {
      console.log("CALLED VALIDATE SUPPLIER REQUEST");

      try {
        const response = await fetch(
          `${Server.URL}${Urls.APPCSupplierList.ValidateRequest}`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
          }
        );

        const textData = await response.text(); // read SP message directly
        setLoading(false);

        if (!response.ok) {
          // Show SP message directly if combo already exists
          setValidationMessage(textData);
          setValidationDialogOpen(true);
          console.warn("Validation failed:", textData);
          // setNotification({
          //   open: true,
          //   message: textData,
          //   type: "error",
          // });
          return; // stop further processing
        } else {
          // Validation passed
          console.log("Validation success:", textData);
          setValidationMessage("");
          // setNotification({
          //   open: true,
          //   message: textData, // "Validation successful. No duplicates found."
          //   type: "success",
          // });
          setReviewOpen(true); // open review dialog only on success
        }
      } catch (error) {
        setLoading(false);
        console.error("FETCH ERROR:", error);
        setNotification({
          open: true,
          message: "Something went wrong during validation.",
          type: "error",
        });
      }
    };

    fetchData();
  }

  // //Update the request
  // function UpdateVendorRequest(updatedData) {
  //   console.log("CALLED UPDATE SUPPLIER REQUEST");
  //   setLoading(true);

  //   const fetchData = async () => {
  //     try {
  //       const response = await fetch(
  //         `${Server.URL}${Urls.APPCSupplierList.UpdateVendorRequest}`,
  //         {
  //           method: "POST",
  //           credentials: "include",
  //           headers: {
  //             "Content-Type": "application/json",
  //           },
  //           body: JSON.stringify(updatedData),
  //         }
  //       );

  //       const result = await response.json();

  //       if (response.ok) {
  //         setNotification(
  //           "success",
  //           result.Message || "Request updated successfully"
  //         );
  //         console.log("✅ Update success:", result);
  //       } else {
  //         setNotification(
  //           "error",
  //           result.Message || "Failed to update request"
  //         );
  //         console.error("❌ Update failed:", result);
  //       }
  //     } catch (error) {
  //       console.error("⚠️ Error while updating supplier request:", error);
  //       setNotification(
  //         "error",
  //         "An unexpected error occurred while updating."
  //       );
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchData();
  // }

  return (
    <>
      <BigDrawer
        open={open}
        onClose={handleClose}
        title="Add Vendor"
        actions={[
          <Button
            key="add"
            variant="contained"
            color="primary"
            onClick={handlePrimaryAdd}
            sx={{ borderRadius: 1 }}
          >
            Add
          </Button>,
          <Button
            key="reset"
            variant="outlined"
            color="primary"
            onClick={handleReset}
            sx={{ borderRadius: 1, backgroundColor: "#f8f8f8" }}
          >
            Reset
          </Button>,
          <Button
            key="close"
            variant="outlined"
            color="primary"
            onClick={handleClose}
            sx={{ borderRadius: 1, backgroundColor: "#f8f8f8" }}
          >
            Close
          </Button>,
        ]}
      >
        <VendorForm
          ref={formRef}
          form={form}
          setForm={setForm}
          touched={touched}
          setTouched={setTouched}
        />

        <Dialog
          open={validationDialogOpen}
          onClose={() => setValidationDialogOpen(false)}
          maxWidth="xs"
          fullWidth
        >
          <DialogTitle
            sx={{
              backgroundColor: "#bd0000ff", // Blue header
              color: "#fff",
              fontWeight: "bold",
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <WarningAmberTwoTone sx={{ color: "#fff" }} />
            Validation Message
          </DialogTitle>

          <DialogContent>
            <Typography variant="body1" color="black" sx={{ mt: 1 }}>
              {validationMessage}
            </Typography>
          </DialogContent>

          <DialogActions>
            <Button
              onClick={() => setValidationDialogOpen(false)}
              variant="contained"
              color="#bd0000ff"
            >
              OK
            </Button>
          </DialogActions>
        </Dialog>
      </BigDrawer>

      <ReviewVendorDialog
        open={reviewOpen}
        values={pendingValues}
        onBack={() => setReviewOpen(false)}
        onConfirm={CreateVendorForm}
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
            Your vendor request has been created successfully!
          </Typography>
        </DialogContent>

        <DialogActions>
          <Button
            variant="contained"
            color="white"
            onClick={() => {
              setSuccessDialog(false);
              setReviewOpen(false);
              handleClose();
            }}
          >
            OK
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

const initialForm = {
  VendorCode: "",
  VendorName: "",
  Plant: new Set(),
  Region: "",
  Location: "",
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
  paceLT: { _4060: "", _4070: "", _4080: "", _4090: "" },
  dashLT: { _4060: "", _4070: "", _4080: "", _4090: "" },
  Serialization_Supplier: "",
  App_Focal: "",
  Strategy_Segment: "",
};
