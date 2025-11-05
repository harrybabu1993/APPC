import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  Typography,
  Divider,
  FormControlLabel,
  Checkbox,
} from "@mui/material";
import { useState } from "react";

export default function ReviewEditChangesDialog({
  open,
  diff,
  onBack,
  onConfirm,
  onClose,
}) {
  const entries = Object.entries(diff || {});
  const [ack, setAck] = useState(false);

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle
        sx={{
          background: (t) => t.palette.primary.main,
          color: "#fff",
          py: 1.5,
        }}
      >
        Confirm Changes
      </DialogTitle>
      <DialogContent dividers sx={{ maxHeight: 420 }}>
        {entries.length === 0 && (
          <Typography variant="body2" sx={{ opacity: 0.7 }}>
            No changes detected.
          </Typography>
        )}
        <Stack spacing={1.25} mt={entries.length ? 0 : 2}>
          {entries.map(([field, val]) => (
            <Stack
              key={field}
              spacing={0.5}
              sx={{ border: "1px solid #e0e7ec", borderRadius: 1, p: 1 }}
            >
              <Typography
                variant="caption"
                sx={{ fontWeight: 600, letterSpacing: 0.5 }}
              >
                {field}
              </Typography>
              <Divider />
              <Typography variant="body2" sx={{ fontSize: 12 }}>
                <strong>From:</strong> {val.from || "—"}
              </Typography>
              <Typography variant="body2" sx={{ fontSize: 12 }}>
                <strong>To:</strong> {val.to || "—"}
              </Typography>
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
          disabled={entries.length === 0 || !ack}
          onClick={() => onConfirm(entries)}
        >
          Save Changes
        </Button>
      </DialogActions>
    </Dialog>
  );
}
