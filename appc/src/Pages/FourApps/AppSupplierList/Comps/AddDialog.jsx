import React from "react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import VendorForm from "./VendorForm";

export default function AddDialog({ open, onClose }) {
  return (
    <Dialog open={open} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ bgcolor: "#196e93ff", color: "white", px: 2, py: 1 }}
        >
          <Typography variant="h6">Add Vendor</Typography>
          <Button onClick={onClose} sx={{ color: "white" }}>
            <CloseIcon />
          </Button>
        </Stack>
      </DialogTitle>
      <DialogContent>
        <VendorForm onClose={onClose} />
      </DialogContent>
    </Dialog>
  );
}
