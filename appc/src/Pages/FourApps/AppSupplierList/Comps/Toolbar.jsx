import React, { useState } from "react";
import { Box, Button, Stack, useTheme, useMediaQuery } from "@mui/material";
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
import FilterDropdown from "../../../../components/Shared/FilterDropdown";
import MultiVendorIdInput from "./MultiVendorIdInput";

export default function Toolbar({
  onAddClick,
  onEnterBulkMode,
  onMassUploadClick,
}) {
  const theme = useTheme();
  const isNarrow = useMediaQuery(theme.breakpoints.down("lg")); 

  // filter dropdown state
  const [vendorName, setVendorName] = useState(null);
  const [sam, setSam] = useState(null);
  const [focal, setFocal] = useState(null);

  const vendorOptions = [
    { label: "Paradigm Manufacturing", value: "PARADIGM" },
    { label: "Altamira Materials", value: "ALTAMIRA" },
    { label: "ACECO Precision", value: "ACECO" },
    { label: "Bay Advanced Tech", value: "BAYADV" },
  ];
  const samOptions = [
    { label: "SAM1", value: "SAM1" },
    { label: "SAM2", value: "SAM2" },
    { label: "SAM3", value: "SAM3" },
  ];
  const focalOptions = [
    { label: "Focal1", value: "F1" },
    { label: "Focal2", value: "F2" },
    { label: "Focal3", value: "F3" },
  ];

  return (
    <Stack
      direction="row"
      flexWrap="wrap"
      gap={1}
      flex={1}
      alignItems="center"
      justifyContent={isNarrow ? "flex-start" : "space-between"}
      sx={{
        backgroundColor: "#fbfbfbff",
        position: "relative",
        zIndex: 150,
        padding: isNarrow ? "8px 8px 10px" : "0",
      }}
    >
      {/* Row 1: Left group  */}
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
        flexWrap="wrap"
        sx={{
          width: isNarrow ? "100%" : "auto",
          minHeight: 44,
        }}
      >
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

        <Box
          sx={{
            width: "1.5px",
            height: "20px",
            backgroundColor: "primary.main",
            opacity: "0.2",
            display: isNarrow ? "none" : "block",
          }}
        />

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

      {/* Row 2: Filters + buttons  */}
      <Stack
        direction="row"
        alignItems="center"
        gap={1}
        sx={{
          ...(isNarrow && { flexBasis: "100%", width: "100%", mt: 1 }),
          paddingY: isNarrow ? 0 : 1,
          paddingRight: isNarrow ? 0 : 1,
        }}
      >
        {/* Filters group */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "stretch",
            gap: 1,
          }}
        >
          <Box sx={{ height: 40, flexShrink: 0 }}>
            <MultiVendorIdInput
              width={150}
              onChange={(vals) => {
                // hook for filtering vendor IDs
                void vals;
              }}
            />
          </Box>
          <FilterDropdown
            width={175}
            placeholder="Select Vendor Name"
            options={vendorOptions}
            value={vendorName}
            onChange={setVendorName}
          />
          <FilterDropdown
            width={150}
            placeholder="Select SAM"
            options={samOptions}
            value={sam}
            onChange={setSam}
          />
          <FilterDropdown
            width={194}
            placeholder="Select Contracting Focal"
            options={focalOptions}
            value={focal}
            onChange={setFocal}
          />
        </Box>

        {/* Action buttons */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "row",
            gap: 1,
            alignItems: "stretch",
            height: 40,
          }}
        >
          <Button
            variant="contained"
            color="primary"
            startIcon={<SearchRounded />}
            sx={{ height: "100%", minWidth: 110 }}
          >
            Search
          </Button>
          <Button
            variant="outlined"
            color="primary"
            sx={{ height: "100%", minWidth: 110 }}
          >
            More Filters
          </Button>
        </Box>
      </Stack>
    </Stack>
  );
}
