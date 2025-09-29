import React from "react";
import { Box, Button, MenuItem, Stack } from "@mui/material";
import {
  CheckBox,
  FileDownload,
  FileUploadTwoTone,
  SearchRounded,
} from "@mui/icons-material";
import AddCircleOutlineOutlinedIcon from "@mui/icons-material/AddCircleOutlineOutlined";
import MeasuredTextField from "../../../../components/Shared/TextFields/MeasuredTextField";
import MeasuredSelect from "../../../../components/Shared/TextFields/MeasuredSelect";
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
          <MeasuredTextField
            label="Vendor ID"
            size="small"
            variant="outlined"
            placeholder="Enter Vendor ID"
            multiline
            minRows={2}
            sx={{
              height: "100%",
              "& .MuiOutlinedInput-root": {
                height: "100%",
                alignItems: "flex-start",
              },
            }}
          />

          <MeasuredSelect
            label="Vendor Name"
            size="small"
            variant="outlined"
            sx={{ minWidth: 175 }}
          >
            <MenuItem value="">
              <em>Select Vendor Name</em>
            </MenuItem>
            <MenuItem value="Paradigm Manufacturing Incorp...">
              Paradigm Manufacturing
            </MenuItem>
          </MeasuredSelect>

          <MeasuredSelect
            label="SAM"
            size="small"
            variant="outlined"
            sx={{ minWidth: 150 }}
          >
            <MenuItem value="">
              <em>Select SAM</em>
            </MenuItem>
            <MenuItem value="SAM1">SAM1</MenuItem>
          </MeasuredSelect>

          <MeasuredSelect
            label="Contracting Focal"
            size="small"
            variant="outlined"
            sx={{ minWidth: 194 }}
          >
            <MenuItem value="">
              <em>Select Contracting Focal</em>
            </MenuItem>
            <MenuItem value="Focal1">Focal1</MenuItem>
          </MeasuredSelect>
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
