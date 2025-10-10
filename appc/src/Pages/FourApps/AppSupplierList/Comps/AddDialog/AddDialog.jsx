import React, { useRef, useState } from "react";
import Button from "@mui/material/Button";
import BigDrawer from "../../../../../components/Shared/BigDrawer";
import VendorForm from "./AddForm";
import ReviewVendorDialog from "./ReviewVendorDialog";
import { setLoading, setNotification } from "../../../../../Services/service";

export default function AddDialog({ open, onClose }) {
  const [form, setForm] = useState(initialForm);
  const [touched, setTouched] = useState({});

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
    if (!formRef.current) return;
    const { valid } = formRef.current.validate();
    if (!valid) return;
    setPendingValues(formRef.current.getValues());
    setReviewOpen(true);
  };

  const handleConfirm = (vals) => {
    onAdd && onAdd(vals);
    setReviewOpen(false);
    onClose && onClose();
    if (formRef.current) formRef.current.reset();
    CreateVendorForm();
  };

  const handleReset = () => {
    if (formRef.current) formRef.current.reset();
    onReset && onReset();
  };

  //Create the Vendor Request Form
  function CreateVendorForm() {
    setLoading(true);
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
          body: JSON.stringify(form),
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
          handlePrimaryAdd();
          handleConfirm();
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
            onClick={onClose}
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
      </BigDrawer>

      <ReviewVendorDialog
        open={reviewOpen}
        values={pendingValues}
        onBack={() => setReviewOpen(false)}
        onConfirm={handleConfirm}
        onClose={() => setReviewOpen(false)}
      />
    </>
  );
}

const initialForm = {
  vendorCode: "",
  plants: new Set(),
  region: "",
  shippingLocation: "",
  shortNameAmendment: "",
  docusign: "",
  paceCwid: "",
  dashCwid: "",
  signed: "",
  gst4060: "",
  AppContractingFocal: "",
  paceWorkable: "",
  dashWorkable: "",
  globalPaceWorkable: "",
  consigned: "",
  comments: "",
  samEmail: "",
  sbmEmail: "",
  paceLiability: "",
  dashLiability: "",
  paceLT: { 4060: "", 4070: "", 4030: "", 4020: "" },
  dashLT: { 4060: "", 4070: "", 4030: "", 4020: "" },
  serializationSupplier: "",
  appFocal: "",
  strategySegment: "",
};
