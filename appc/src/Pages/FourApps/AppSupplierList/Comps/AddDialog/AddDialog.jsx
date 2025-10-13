import React, { useRef, useState } from "react";
import Button from "@mui/material/Button";
import BigDrawer from "../../../../../components/Shared/BigDrawer";
import VendorForm from "./AddForm";
import ReviewVendorDialog from "./ReviewVendorDialog";
import { setLoading, setNotification } from "../../../../../Services/service";
import { Server } from "../../../../../../public/Environment/Server";
import { Urls } from "../../../../../../public/Environment/Urls";
import { Typography } from "@mui/material";

export default function AddDialog({ open, onClose }) {
  const [form, setForm] = useState(initialForm);
  const [touched, setTouched] = useState({});
  const [validationMessage, setValidationMessage] = useState("");

  //Reset Form
  function onReset() {
    console.log("Reset");
    setForm(initialForm);
    setTouched({});
  }

  const formRef = useRef(null);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [pendingValues, setPendingValues] = useState(null);

  const handlePrimaryAdd = () => {
    // if (!formRef.current) return;
    // const { valid } = formRef.current.validate();
    // if (!valid) return;
    setPendingValues(formRef.current.getValues());
    ValidateRequest();
  };

  // const handlePrimaryAdd = () => {
  //   if (!formRef.current) return;

  //   // Mark all required fields as touched
  //   const requiredFields = [
  //     "VendorCode",
  //     "Plant",
  //     "GST_Agency_Status",
  //     "Short_name_for_amendement",
  //     "Docusign",
  //     "cwidGroup",
  //     "APP_Contracting_Focal",
  //     "Pace_Workable_Status",
  //     "Dash_Workable_Status",
  //     "Consigned",
  //     "serializationSupplier",
  //   ];

  //   requiredFields.forEach((field) => {
  //     setTouched(field);
  //   });

  //   // Then validate
  //   const { valid } = formRef.current.validate();
  //   if (!valid) return;

  //   // Save values
  //   setPendingValues(formRef.current.getValues());
  //   ValidateRequest();
  // };

  const handleConfirm = (vals) => {
    onAdd && onAdd(vals);
    setReviewOpen(false);
    onClose && onClose();
    if (formRef.current) formRef.current.reset();
  };

  const handleReset = () => {
    if (formRef.current) formRef.current.reset();
    onReset && onReset();
  };

  //Create the Vendor Request Form
  function CreateVendorForm() {
    setLoading(true);
    const body = { ...form, Plant: [...form.Plant] };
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

      if (response.statusText === "OK") {
        setLoading(false);
        response.text().then((data) => {
          console.log("SUCCESS RESPONSE:", data);
          setNotification({
            open: true,
            message: "Form submitted successfully.",
            type: "success",
          });
        });
      } else {
        setLoading(false);
        response.text().then((text) => {
          console.error("ERROR RESPONSE:", text);
          setNotification({ open: true, message: text, type: "error" });
        });
      }
    };

    fetchData().catch((error) => {
      console.error("FETCH ERROR:", error);
      setNotification({ open: true, message: error.message, type: "error" });
      setLoading(false);
    });
  }
  // Validate request Form
  // function ValidateRequest() {
  //   setLoading(true);
  //   const body = { ...form, Plant: [...form.Plant] };
  //   const fetchData = async () => {
  //     console.log("CALLED CREATE SUPPLIER REQUEST");

  //     const response = await fetch(
  //       `${Server.URL}${Urls.APPCSupplierList.ValidateRequest}`,
  //       {
  //         method: "POST",
  //         credentials: "include",
  //         headers: {
  //           "Content-Type": "application/json",
  //         },
  //         body: JSON.stringify(body),
  //       }
  //     );

  //     if (response.statusText === "OK") {
  //       setLoading(false);
  //       response.text().then((data) => {
  //         console.log("SUCCESS RESPONSE:", data);
  //         setNotification({
  //           open: true,
  //           message: "Form submitted successfully.",
  //           type: "success",
  //         });

  //         setReviewOpen(true);
  //       });
  //     } else {
  //       setLoading(false);
  //       response.text().then((text) => {
  //         console.error("ERROR RESPONSE:", text);
  //         setNotification({ open: true, message: text, type: "error" });
  //       });
  //     }
  //   };

  //   fetchData().catch((error) => {
  //     console.error("FETCH ERROR:", error);
  //     setNotification({ open: true, message: error.message, type: "error" });
  //     setLoading(false);
  //   });
  // }

  // Validate request Form
  function ValidateRequest() {
    setLoading(true);
    const body = { ...form, Plant: [...form.Plant] };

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

        const textData = await response.text();
        setLoading(false);
        // API should return outflag message directly or within JSON (you can confirm format)
        if (textData && textData.toLowerCase().includes("already presnt")) {
          setValidationMessage(textData);
          console.warn("Validation failed:", textData);
          setNotification({
            open: true,
            message: textData, // show the message from SP
            type: "error",
          });
          return; // stop further processing
        } else {
          // ✅ If no error message, validation passed
          console.log("Validation success:", textData);
          setNotification({
            open: true,
            message: "Validation passed successfully.",
            type: "success",
          });
          setValidationMessage("");
          // Only open review dialog when validation succeeds
          setReviewOpen(true);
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

  return (
    <>
      <BigDrawer
        open={open}
        onClose={onClose}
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
            onClick={() => {
              handleReset();
              onClose();
            }}
            sx={{ borderRadius: 1, backgroundColor: "#f8f8f8" }}
          >
            Close
          </Button>,
        ]}
      >
        {validationMessage && (
          <Typography variant="body2" color="error" sx={{ mb: 1, ml: 2 }}>
            {validationMessage}
          </Typography>
        )}
        <VendorForm
          ref={formRef}
          form={form}
          setForm={setForm}
          touched={touched}
          setTouched={setTouched}
        />
      </BigDrawer>

      <ReviewVendorDialog
        open={reviewOpen}
        values={pendingValues}
        onBack={() => setReviewOpen(false)}
        onConfirm={CreateVendorForm}
        onClose={() => setReviewOpen(false)}
      />
    </>
  );
}

const initialForm = {
  VendorCode: "",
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
  serializationSupplier: "",
  App_Focal: "",
  Strategy_Segment: "",
};
