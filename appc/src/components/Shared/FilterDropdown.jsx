import React, { useState, useEffect, useRef } from "react";
import {
  Box,
  Button,
  Checkbox,
  Chip,
  IconButton,
  List,
  ListItem,
  Paper,
  Popover,
  TextField,
  Typography,
  Tooltip,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import CloseRounded from "@mui/icons-material/CloseRounded";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import CheckBoxIcon from "@mui/icons-material/CheckBox";
import { ArrowDropDown } from "@mui/icons-material";

/**
 * Controlled Popover-based FilterDropdown
 * Props:
 * - options: [{ label, value }]
 * - placeholder
 * - value: array of values
 * - onChange: (newValues) => void
 * - width
 * - maxMenuHeight
 * - disabled
 * - maxTagChars
 * - minWidth: string | number (optional) -  minimum width for the Popover
 */
/**
 * Controlled Popover-based FilterDropdown
 * Props:
 * - options: [{ label, value }]
 * - placeholder
 * - value: array of values
 * - onChange: (newValues) => void
 * - width: field width (default "100%")
 * - popoverWidth: override popover width (number or string, optional)
 * - maxMenuHeight
 * - disabled
 * - maxTagChars
 */
export default function FilterDropdown({
  options = [],
  placeholder = "Select",
  value = [],
  onChange,
  width = "100%",
  popoverWidth: popoverWidthProp,
  maxMenuHeight = 500,
  disabled = false,
  maxTagChars = 15,
}) {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const [pendingValue, setPendingValue] = useState(value || []);
  const [search, setSearch] = useState("");
  const inputRef = useRef(null);
  const [popoverWidth, setPopoverWidth] = useState(width);

  useEffect(() => setPendingValue(value || []), [value]);

  const muiOptions = options.map((o) => ({ ...o }));
  const filteredOptions = search
    ? muiOptions.filter((opt) =>
        opt.label.toLowerCase().includes(search.toLowerCase())
      )
    : muiOptions;

  const selectedOptions = muiOptions.filter((opt) =>
    pendingValue.includes(opt.value)
  );

  const truncatedLabel = (label) =>
    !label
      ? ""
      : label.length <= maxTagChars
      ? label
      : label.slice(0, maxTagChars) + "...";

  const handleOpen = (e) => {
    if (disabled) return;
    openPopover(e.currentTarget);
  };

  const openPopover = (anchor) => {
    if (disabled) return;
    const anchorEl = anchor || inputRef.current;
    if (popoverWidthProp !== undefined && popoverWidthProp !== null) {
      setPopoverWidth(popoverWidthProp);
    } else if (anchorEl && (width === "100%" || typeof width === "string")) {
      const rect = anchorEl.getBoundingClientRect();
      setPopoverWidth(rect.width);
    }
    setAnchorEl(anchorEl);
    requestAnimationFrame(() => {
      const el = document.querySelector("#filter-dropdown-search");
      if (el) el.focus();
    });
  };

  const handleClose = () => setAnchorEl(null);

  const toggleOption = (val) => {
    setPendingValue((pv) =>
      pv.includes(val) ? pv.filter((v) => v !== val) : [...pv, val]
    );
  };

  return (
    <Box sx={{ width }}>
      <Paper
        onClick={handleOpen}
        ref={inputRef}
        sx={{
          display: "flex",
          alignItems: "center",
          px: 1,
          height: 32,
          background: "#F4FBFF",
          border: "1px solid rgba(52,125,162,0.35)",
          cursor: disabled ? "default" : "pointer",
          boxShadow: open ? 3 : 0,
        }}
      >
        <Box
          sx={{
            display: "flex",
            gap: 0.5,
            alignItems: "center",
            minWidth: 0,
            maxWidth: "100%",
          }}
        >
          {selectedOptions && selectedOptions.length > 0 ? (
            <Box
              sx={{
                display: "flex",
                gap: 0.5,
                alignItems: "center",
                minWidth: 0,
                maxWidth: "100%",
              }}
            >
              <Chip
                label={
                  <Typography
                    sx={{
                      fontSize: 10,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      display: "block",
                      maxWidth: "100%",
                    }}
                  >
                    {truncatedLabel(selectedOptions[0].label)}
                  </Typography>
                }
                size="small"
              />
              {selectedOptions.length > 1 && (
                <Chip
                  label={`+${selectedOptions.length - 1}`}
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    openPopover(inputRef.current);
                  }}
                  sx={{ cursor: "pointer", fontSize: 10 }}
                />
              )}
            </Box>
          ) : (
            <Typography
              sx={{
                color: (t) => t.palette.primary.dark,
                fontSize: 12,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                display: "block",
                maxWidth: "100%",
              }}
            >
              {placeholder}
            </Typography>
          )}
        </Box>
        <Box sx={{ flex: 1 }} />
        <IconButton
          size="small"
          sx={{ p: 0.5 }}
          aria-label={
            pendingValue && pendingValue.length > 0
              ? "Clear selections"
              : "Open search"
          }
          onClick={(e) => {
            e.stopPropagation();
            if (pendingValue && pendingValue.length > 0) {
              setPendingValue([]);
            } else {
              handleOpen(e);
            }
          }}
        >
          {pendingValue && pendingValue.length > 0 ? (
            <CloseRounded fontSize="small" />
          ) : (
            <ArrowDropDown fontSize="small" />
          )}
        </IconButton>
      </Paper>

      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
        transformOrigin={{ vertical: "top", horizontal: "left" }}
        PaperProps={{
          sx: {
            width:
              typeof popoverWidth === "number"
                ? `${popoverWidth}px`
                : popoverWidth,
            minWidth:
              typeof popoverWidth === "number"
                ? `${popoverWidth}px`
                : popoverWidth,
          },
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            maxHeight: maxMenuHeight,
            width: "100%",
          }}
        >
          <Box
            sx={{
              p: 1,
              display: "flex",
              gap: 1,
              flexWrap: "wrap",
              maxHeight: "10rem",
              overflow: "auto",
              flex: "0 0 auto",
              borderBottom: (t) => `1px solid ${t.palette.divider}`,
              position: "relative",
              "&:hover .filter-chips-clear": { opacity: 1 },
            }}
          >
            {pendingValue && pendingValue.length > 0 ? (
              <>
                {selectedOptions.map((opt) => (
                  <Chip
                    key={opt.value}
                    label={opt.label}
                    size="small"
                    onDelete={() => toggleOption(opt.value)}
                  />
                ))}
                <Tooltip title="Clear selections">
                  <IconButton
                    size="small"
                    className="filter-chips-clear"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPendingValue([]);
                    }}
                    sx={{
                      position: "absolute",
                      right: 6,
                      top: 6,
                      p: 0.5,
                      opacity: 0,
                      transition: "opacity 160ms ease",
                      background: (t) => t.palette.background.paper,
                      "&:hover": { opacity: 0.9 },
                    }}
                    aria-label="Clear selections"
                  >
                    <CloseRounded fontSize="small" />
                  </IconButton>
                </Tooltip>
              </>
            ) : (
              <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
                No selections
              </Typography>
            )}
          </Box>

          <Box sx={{ p: 1, pt: 1, pb: 0 }}>
            <TextField
              id="filter-dropdown-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search..."
              size="small"
              variant="outlined"
              fullWidth
              InputProps={{ sx: { fontSize: 12, borderRadius: 1 } }}
            />
          </Box>

          <Box sx={{ overflow: "auto", flex: 1, minHeight: 0 }}>
            <List dense disablePadding>
              {filteredOptions.map((opt) => {
                const checked = pendingValue.includes(opt.value);
                return (
                  <ListItem
                    key={opt.value}
                    button
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => toggleOption(opt.value)}
                    sx={{ px: 1, cursor: "pointer", height: 28 }}
                  >
                    <Checkbox
                      checked={checked}
                      onChange={() => toggleOption(opt.value)}
                      onMouseDown={(e) => e.stopPropagation()}
                      icon={<CheckBoxOutlineBlankIcon fontSize="small" />}
                      checkedIcon={<CheckBoxIcon fontSize="small" />}
                      size="small"
                      sx={{ mr: 1 }}
                    />
                    <Typography sx={{ fontSize: 11.5 }}>{opt.label}</Typography>
                  </ListItem>
                );
              })}
            </List>
          </Box>

          {pendingValue && pendingValue.length > 0 && (
            <Box
              sx={{
                position: "sticky",
                bottom: 0,
                display: "flex",
                justifyContent: "flex-end",
                gap: 1,
                p: 1,
                borderTop: (t) => `1px solid ${t.palette.divider}`,
                background: (t) => t.palette.background.paper,
                zIndex: 2,
              }}
            >
              <Button
                size="small"
                color="inherit"
                onClick={() => {
                  setPendingValue([]);
                }}
              >
                Clear
              </Button>
              <Button
                size="small"
                color="primary"
                variant="contained"
                onClick={() => {
                  onChange?.(pendingValue);
                  handleClose();
                }}
              >
                Apply
              </Button>
            </Box>
          )}
        </Box>
      </Popover>
    </Box>
  );
}
