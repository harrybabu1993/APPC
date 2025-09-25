import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PropTypes from "prop-types";

export default function AppDialog({
  open,
  onClose,
  title,
  tone = "primary",
  maxWidth = "sm",
  actions = [],
  children,
  PaperProps,
  showClose = true,
  ...rest
}) {
  const toneSx = {
    primary: { bg: "primary.main", fg: "primary.contrastText" },
    danger: { bg: "error.main", fg: "common.white" },
    neutral: { bg: "grey.700", fg: "common.white" },
  }[tone] ?? { bg: "primary.main", fg: "primary.contrastText" };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth={maxWidth}
      PaperProps={PaperProps}
      {...rest}
    >
      <DialogTitle
        sx={{
          height: "35px",
          bgcolor: toneSx.bg,
          color: toneSx.fg,
          fontWeight: 500,
          fontSize: "14px",
          py: 0,
          pr: 0,
          pl: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span>{title}</span>
        {showClose && (
          <IconButton
            aria-label="close"
            onClick={onClose}
            size="small"
            sx={{ ml: 2, color: toneSx.fg, height: "2.5rem", width: "2.5rem" }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        )}
      </DialogTitle>
      <DialogContent sx={{ paddingBottom: 0 }}>{children}</DialogContent>
      <DialogActions sx={{ p: 1, display: "flex", justifyContent: "center" }}>
        {actions.map((a, i) => (
          <Button
            key={i}
            onClick={a.onClick}
            color={
              a.color ?? (a.variant === "contained" ? "primary" : "inherit")
            }
            variant={a.variant ?? "text"}
            disabled={a.disabled}
            autoFocus={a.autoFocus}
          >
            {a.label}
          </Button>
        ))}
      </DialogActions>
    </Dialog>
  );
}

AppDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  title: PropTypes.node,
  tone: PropTypes.oneOf(["primary", "danger", "neutral"]),
  maxWidth: PropTypes.oneOfType([PropTypes.string, PropTypes.bool]),
  actions: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.node,
      onClick: PropTypes.func,
      variant: PropTypes.string,
      color: PropTypes.string,
      disabled: PropTypes.bool,
      autoFocus: PropTypes.bool,
    })
  ),
  children: PropTypes.node,
  PaperProps: PropTypes.object,
  showClose: PropTypes.bool,
};
