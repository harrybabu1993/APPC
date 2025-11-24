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
          ["Vendor Code", clean(values.VendorCode)],
          ["Short Name Amendment", clean(values.Short_name_for_amendement)],
          ["Vendor Name", clean(values.vendorName)],
          ["Region", clean(values.Region)],
          ["Shipping Location", clean(values.Location)],
          ["Plants", joinPlants(values.Plant)],
        ],
      },
      {
        title: "Agreements & Access",
        fields: [
          ["PACE CWID", clean(values.Pace_CWID)],
          ["DASH CWID", clean(values.Dash_CWID)],
          ["Docusign", clean(values.Docusign)],
          [
            "PACE/DASH Agreement Signed",
            clean(values.pace_dash_agreement_signed),
          ],
        ],
      },
      {
        title: "Operational Status",
        fields: [
          ["GST 4060 Agency Status", clean(values.GST_Agency_Status)],
          ["PACE Workable Status", clean(values.Pace_Workable_Status)],
          ["DASH Workable Status", clean(values.Dash_Workable_Status)],
          // ["Global PACE Eligibility", clean(values.Global_Pace_Eligibility)],
          [
            "Global PACE Eligibility (checked plants)",
            clean(
              values.Plant && values.Global_Pace_Eligibility
                ? Array.from(values.Plant)
                    .map((p) => {
                      const val = values.Global_Pace_Eligibility["_" + p];
                      return val ? `${p}: ${val}` : null;
                    })
                    .filter(Boolean)
                    .join(" / ")
                : ""
            ),
          ],
          ["Consigned", clean(values.Consigned)],
          ["Serialization Supplier", clean(values.Serialization_Supplier)],
        ],
      },
      {
        title: "Contacts & Ownership",
        fields: [
          ["APP Contracting Focal", clean(values.APP_Contracting_Focal)],
          ["APP Focal", clean(values.App_Focal)],
          ["SAM Email", clean(values.SAMEmail)],
          ["SBM Email", clean(values.SBMEmail)],
        ],
      },
      {
        title: "Liability & Lead Times",
        fields: [
          ["PACE Liability", clean(values.Pace_liability_Term)],
          ["DASH Liability", clean(values.Dash_liability_Term)],
          [
            "PACE LT (checked plants)",
            clean(
              values.Plant && values.paceLT && values.Pace_CWID
                ? Array.from(values.Plant)
                    .map((p) => {
                      const val = values.paceLT["_" + p];
                      return val ? `${p}: ${val}` : null;
                    })
                    .filter(Boolean)
                    .join(" / ")
                : ""
            ),
          ],
          [
            "DASH LT (checked plants)",
            clean(
              values.Plant && values.dashLT && values.Dash_CWID
                ? Array.from(values.Plant)
                    .map((p) => {
                      const val = values.dashLT["_" + p];
                      return val ? `${p}: ${val}` : null;
                    })
                    .filter(Boolean)
                    .join(" / ")
                : ""
            ),
          ],
        ],
      },
      {
        title: "Strategy & Notes",
        fields: [
          ["Strategy Segment", clean(values.Strategy_Segment)],
          ["Comments", clean(values.Comments)],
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
          label="I have reviewed and verified the accuracy of the above information."
        />
      </DialogContent>
      <DialogActions>
        <Button
          onClick={() => {
            setAck(false);
            onBack();
          }}
        >
          Back
        </Button>
        {/* <Button
          onClick={() => {
            setAck(false);
            onClose();
          }}
        >
          Cancel
        </Button> */}
        <Button
          variant="contained"
          color="primary"
          disabled={!ack}
          onClick={onConfirm}
        >
          Submit
        </Button>
      </DialogActions>
    </Dialog>
  );
}
