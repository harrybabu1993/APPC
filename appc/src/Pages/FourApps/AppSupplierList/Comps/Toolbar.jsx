import React from "react";
import { Box, Button, Stack } from "@mui/material";
import {
  CheckBox,
  FileDownload,
  FileUploadTwoTone,
  SearchRounded,
} from "@mui/icons-material";
import AddCircleOutlineOutlinedIcon from "@mui/icons-material/AddCircleOutlineOutlined";
import IconLabelButton, {
  IconLabelButtonGroup,
} from "../../../../components/Shared/Buttons/IconLabelButton";

export default function Toolbar({
  onAddClick,
  onEnterBulkMode,
  onMassUploadClick,
}) {
  return (
    <Stack
      direction="row"
      gap={1}
      flex={1}
      justifyContent="space-between"
      sx={{ backgroundColor: "#fbfbfbff", maxHeight: "60px" }}
    >
      {/* Left side */}
      <Stack direction="row" alignItems="center" spacing={1}>
        {/* group 1 */}
        <IconLabelButtonGroup size="md">
          <IconLabelButton
            label="Add"
            Icon={AddCircleOutlineOutlinedIcon}
            color="primary"
            onClick={onAddClick}
          />
          <IconLabelButton
            label="Actions"
            Icon={CheckBox}
            color="error"
            onClick={onEnterBulkMode}
          />
        </IconLabelButtonGroup>

        {/* Vertical Separator */}
        <Box
          sx={{
            width: "1.5px",
            height: "20px",
            backgroundColor: "primary.main",
            opacity: "0.2",
          }}
        />

        {/* group 2 */}
        <IconLabelButtonGroup size="md">
          <IconLabelButton
            label="Mass Upload"
            Icon={FileUploadTwoTone}
            color="primary"
            onClick={onMassUploadClick}
          />
          <IconLabelButton label="Export" Icon={FileDownload} color="primary" />
        </IconLabelButtonGroup>
      </Stack>

      {/* Right Side */}
      <Stack
        direction="row"
        alignItems="center"
        gap={1}
        paddingY={1}
        paddingRight={1}
      >
        {/* Filters */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            height: "100%",
            gap: 1,
          }}
        >
          {/* Vendor ID - native textarea with placeholder, no label */}
          <Box sx={{ height: "100%" }}>
            <textarea
              placeholder="Enter Vendor ID"
              style={{
                height: "100%",
                minWidth: 150,
                boxSizing: "border-box",
                border: "1px solid rgba(52,125,162,0.35)",
                borderRadius: 3,
                background: "#F4FBFF",
                fontSize: 12,
                color: "#1f1f1f",
                padding: "6px 8px",
                outline: "none",
                resize: "none",
              }}
            />
          </Box>

          {/* Vendor Name - native select with placeholder */}
          <select
            defaultValue=""
            style={{
              minWidth: 175,
              height: 34,
              boxSizing: "border-box",
              border: "1px solid rgba(52,125,162,0.35)",
              borderRadius: 3,
              background: "#F4FBFF",
              fontSize: 12,
              color: "#1f1f1f",
              padding: "6px 8px",
              paddingRight: 28,
              appearance: "none",
              WebkitAppearance: "none",
              MozAppearance: "none",
              backgroundImage:
                "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236F8B9B' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'/></svg>\")",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right 8px center",
              backgroundSize: "16px 16px",
              outline: "none",
            }}
          >
            <option value="" disabled>
              Select Vendor Name
            </option>
            <option value="Paradigm Manufacturing Incorp...">
              Paradigm Manufacturing
            </option>
          </select>

          {/* SAM - native select */}
          <select
            defaultValue=""
            style={{
              minWidth: 150,
              height: 34,
              boxSizing: "border-box",
              border: "1px solid rgba(52,125,162,0.35)",
              borderRadius: 3,
              background: "#F4FBFF",
              fontSize: 12,
              color: "#1f1f1f",
              padding: "6px 8px",
              paddingRight: 28,
              appearance: "none",
              WebkitAppearance: "none",
              MozAppearance: "none",
              backgroundImage:
                "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236F8B9B' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'/></svg>\")",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right 8px center",
              backgroundSize: "16px 16px",
              outline: "none",
            }}
          >
            <option value="" disabled>
              Select SAM
            </option>
            <option value="SAM1">SAM1</option>
          </select>

          {/* Contracting Focal - native select */}
          <select
            defaultValue=""
            style={{
              minWidth: 194,
              height: 34,
              boxSizing: "border-box",
              border: "1px solid rgba(52,125,162,0.35)",
              borderRadius: 3,
              background: "#F4FBFF",
              fontSize: 12,
              color: "#1f1f1f",
              padding: "6px 8px",
              paddingRight: 28,
              appearance: "none",
              WebkitAppearance: "none",
              MozAppearance: "none",
              backgroundImage:
                "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%236F8B9B' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'/></svg>\")",
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right 8px center",
              backgroundSize: "16px 16px",
              outline: "none",
            }}
          >
            <option value="" disabled>
              Select Contracting Focal
            </option>
            <option value="Focal1">Focal1</option>
          </select>
        </Box>

        {/* buttons */}
        <Box
          sx={{
            display: "flex",
            gap: 1,
            alignItems: "stretch",
            height: "100%",
          }}
        >
          <Button
            variant="outlined"
            color="primary"
            startIcon={<SearchRounded />}
            sx={{ height: "100%" }}
          >
            Search
          </Button>
          <Button variant="contained" color="primary" sx={{ height: "100%" }}>
            More filters
          </Button>
        </Box>
      </Stack>
    </Stack>
  );
}
