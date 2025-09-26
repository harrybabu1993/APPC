import React from "react";
import Button from "@mui/material/Button";
import BigDrawer from "../../../../../components/Shared/BigDrawer";
import VendorForm from "./AddForm";

export default function AddDialog({ open, onClose, onAdd, onReset }) {
  return (
    <BigDrawer
      open={open}
      onClose={onClose}
      title="Add Vendor"
      actions={[
        <Button
          variant="contained"
          color="primary"
          onClick={onAdd}
          sx={{ borderRadius: 1 }}
        >
          Add
        </Button>,
        <Button
          variant="outlined"
          color="primary"
          onClick={onReset}
          sx={{ borderRadius: 1, backgroundColor: "#f8f8f8" }}
        >
          Reset
        </Button>,
        <Button
          variant="outlined"
          color="primary"
          onClick={onClose}
          sx={{ borderRadius: 1, backgroundColor: "#f8f8f8" }}
        >
          Close
        </Button>,
      ]}
    >
      <VendorForm />
    </BigDrawer>
  );
}
