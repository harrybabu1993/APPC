import React, { useState, useMemo } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Checkbox,
  FormControlLabel,
  Divider,
  Stack,
  Typography,
} from "@mui/material";

export default function ReviewVendorDialog({
  open,
  values,
  onBack,
  onConfirm,
  onClose,
}) {
  const [ack, setAck] = useState(false);
  const clean = (v) => (v === undefined || v === null || v === "" ? "—" : v);
  const joinPlants = (arr) =>
    Array.isArray(arr) ? arr.join(", ") : Array.from(arr || []).join(", ");
  const sections = useMemo(() => {
    if (!values) return [];
    return [
      {
        title: "Vendor Identification",
        fields: [
          ["Vendor Code", clean(values.vendorCode)],
          ["Short Name Amendment", clean(values.shortNameAmendment)],
          ["Vendor Name", clean(values.vendorName)],
          ["Region", clean(values.region)],
          ["Shipping Location", clean(values.shippingLocation)],
          ["Plants", joinPlants(values.plants)],
        ],
      },
      {
        title: "Agreements & Access",
        fields: [
          ["PACE CWID", clean(values.paceCwid)],
          ["DASH CWID", clean(values.dashCwid)],
          ["Docusign", clean(values.docusign)],
          ["PACE/DASH Agreement Signed", clean(values.signed)],
        ],
      },
      {
        title: "Operational Status",
        fields: [
          ["GST 4060 Agency Status", clean(values.gst4060)],
          ["PACE Workable Status", clean(values.paceWorkable)],
          ["DASH Workable Status", clean(values.dashWorkable)],
          ["Global PACE Eligibility", clean(values.globalPaceEligibility)],
          ["Consigned", clean(values.consigned)],
          ["Serialization Supplier", clean(values.serializationSupplier)],
        ],
      },
      {
        title: "Contacts & Ownership",
        fields: [
          ["APP Contracting Focal #", clean(values.focal3)],
          ["APP Contracting Focal", clean(values.focal4)],
          ["APP Focal", clean(values.appFocal)],
          ["SAM Email", clean(values.samEmail)],
          ["SBM Email", clean(values.sbmEmail)],
        ],
      },
      {
        title: "Liability & Lead Times",
        fields: [
          ["PACE Liability", clean(values.paceLiability)],
          ["DASH Liability", clean(values.dashLiability)],
          [
            "PACE LT (4060,4070,4030,4020)",
            clean(
              values.paceLT &&
                Object.values(values.paceLT).filter(Boolean).join("/")
            ),
          ],
          [
            "DASH LT (4060,4070,4030,4020)",
            clean(
              values.dashLT &&
                Object.values(values.dashLT).filter(Boolean).join("/")
            ),
          ],
        ],
      },
      {
        title: "Strategy & Notes",
        fields: [
          ["Strategy Segment", clean(values.strategySegment)],
          ["Comments", clean(values.comments)],
        ],
      },
    ];
  }, [values]);

  if (!values) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle
        sx={{
          background: (t) => t.palette.primary.main,
          color: "#fff",
          fontWeight: 600,
          fontSize: 16,
          py: 1.5,
          "& .MuiTypography-root": { color: "#fff" },
        }}
      >
        Review Vendor Details
      </DialogTitle>
      <DialogContent dividers sx={{ maxHeight: 520 }}>
        <Stack spacing={3}>
          {sections.map((sec) => (
            <Stack key={sec.title} spacing={1.2}>
              <Typography variant="subtitle1" fontWeight={600}>
                {sec.title}
              </Typography>
              <Divider />
              <Stack spacing={0.5}>
                {sec.fields.map(([label, val]) => (
                  <Stack
                    key={label}
                    direction="row"
                    justifyContent="space-between"
                    sx={{
                      fontSize: 13,
                      background: "#f7fafc",
                      border: "1px solid #e3edf3",
                      borderRadius: 1,
                      padding: "4px 8px",
                    }}
                  >
                    <span style={{ fontWeight: 500 }}>{label}</span>
                    <span
                      style={{
                        maxWidth: "60%",
                        textAlign: "right",
                        opacity: val && val !== "—" ? 0.85 : 0.5,
                        wordBreak: "break-word",
                      }}
                    >
                      {val || "—"}
                    </span>
                  </Stack>
                ))}
              </Stack>
            </Stack>
          ))}
        </Stack>
        <FormControlLabel
          sx={{ mt: 3 }}
          control={
            <Checkbox
              checked={ack}
              onChange={(e) => setAck(e.target.checked)}
              color="primary"
            />
          }
          label="I have reviewed the above information and confirm it is correct."
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onBack}>Back</Button>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="contained"
          color="primary"
          disabled={!ack}
          onClick={() => onConfirm(values)}
        >
          Add to Table
        </Button>
      </DialogActions>
    </Dialog>
  );
}
