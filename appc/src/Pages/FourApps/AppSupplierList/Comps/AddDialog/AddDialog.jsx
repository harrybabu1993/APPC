import React, { useRef, useState } from "react";
import Button from "@mui/material/Button";
import BigDrawer from "../../../../../components/Shared/BigDrawer";
import VendorForm from "./AddForm";
import ReviewVendorDialog from "./ReviewVendorDialog";

export default function AddDialog({ open, onClose, onAdd, onReset }) {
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
  };

  const handleReset = () => {
    if (formRef.current) formRef.current.reset();
    onReset && onReset();
  };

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
        <VendorForm ref={formRef} />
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
