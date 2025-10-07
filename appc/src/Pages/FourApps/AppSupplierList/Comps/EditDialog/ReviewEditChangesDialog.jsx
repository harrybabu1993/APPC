import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Stack,
  Typography,
  Divider,
} from "@mui/material";

export default function ReviewEditChangesDialog({
  open,
  diff,
  onBack,
  onConfirm,
  onClose,
}) {
  const entries = Object.entries(diff || {});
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
      </DialogContent>
      <DialogActions>
        <Button onClick={onBack}>Back</Button>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          variant="contained"
          disabled={entries.length === 0}
          onClick={() => onConfirm(entries)}
        >
          Save Changes
        </Button>
      </DialogActions>
    </Dialog>
  );
}
