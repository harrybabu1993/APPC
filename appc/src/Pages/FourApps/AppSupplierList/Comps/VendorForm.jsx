import React from "react";
import {
  Box,
  Stack,
  TextField,
  Typography,
  Checkbox,
  FormControlLabel,
  Button,
  Select,
  MenuItem,
  Radio,
  RadioGroup,
  Paper,
  IconButton,
  FormControl,
  InputLabel,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

export default function VendorForm({ onClose }) {
  return (
    <Box sx={{ p: 0 }}>
      

      {/* Form Content */}
      <Box sx={{ p: 3 }}>
        {/* Row 1: Vendor Info + Commodity Ownership */}
        <Stack direction="row" spacing={3} mb={3}>
          <FormSection title="1. Vendor Information">
            <TextField label="Vendor Code" size="small" fullWidth />
            <TextField label="Vendor Name" size="small" fullWidth />
            <TextField
              label="Vendor Status"
              size="small"
              value="Active"
              disabled
              fullWidth
            />
            <TextField
              label="Unique ID"
              size="small"
              value="40709000013704"
              disabled
              fullWidth
            />
          </FormSection>

          <FormSection title="5. Commodity Ownership">
            <TextField
              label="SAM"
              size="small"
              value="xxxxx@amat.com"
              disabled
              fullWidth
            />
            <TextField
              label="SBM"
              size="small"
              value="xxxxx@amat.com"
              disabled
              fullWidth
            />
          </FormSection>
        </Stack>

        {/* Row 2: Plant & Region + Liability Terms */}
        <Stack direction="row" spacing={3} mb={3}>
          <FormSection title="2. Plant & Region Details">
            <Stack direction="row" spacing={2}>
              {["4060", "4070", "4030", "4020"].map((code) => (
                <FormControlLabel
                  key={code}
                  control={
                    <Checkbox
                      defaultChecked={["4060", "4070"].includes(code)}
                    />
                  }
                  label={code}
                />
              ))}
            </Stack>
            <FormControl fullWidth size="small">
              <InputLabel>Region</InputLabel>
              <Select label="Region" displayEmpty>
                <MenuItem value="">Select Region</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth size="small">
              <InputLabel>Supplier Shipping Location</InputLabel>
              <Select label="Supplier Shipping Location" displayEmpty>
                <MenuItem value="">Select Location</MenuItem>
              </Select>
            </FormControl>
          </FormSection>

          <FormSection title="6. Liability Terms">
            <TextField label="PACE Liability Term" size="small" fullWidth />
            <TextField label="DASH Liability Term" size="small" fullWidth />
          </FormSection>
        </Stack>

        {/* Row 3: Agreements + Logistics */}
        <Stack direction="row" spacing={3} mb={3}>
          <FormSection title="3. Agreements / Contracts">
            <TextField label="Short Name for Amendment" required fullWidth />
            <Stack direction="row" spacing={2} alignItems="center">
              <Typography sx={{ minWidth: "90px" }}>Docusign:</Typography>
              <RadioGroup row defaultValue="yes">
                <FormControlLabel value="yes" control={<Radio />} label="Yes" />
                <FormControlLabel value="no" control={<Radio />} label="No" />
              </RadioGroup>
            </Stack>
            <TextField label="PACE CWID" fullWidth />
            <TextField label="DASH CWID" fullWidth />
            <FormControl fullWidth size="small">
              <InputLabel>PACE/DASH Agreement Signed?</InputLabel>
              <Select label="PACE/DASH Agreement Signed?" displayEmpty>
                <MenuItem value="">Select</MenuItem>
              </Select>
            </FormControl>
          </FormSection>

          <FormSection title="7. Logistics & Supply Chain">
            <Stack direction="row" spacing={2}>
              {["4060", "4070", "4030", "4020"].map((code) => (
                <FormControlLabel
                  key={code}
                  control={
                    <Checkbox
                      defaultChecked={["4060", "4070"].includes(code)}
                    />
                  }
                  label={code}
                />
              ))}
            </Stack>
            <Stack direction="row" spacing={2}>
              {[...Array(4)].map((_, i) => (
                <TextField key={`pace-${i}`} label="PACE LT" size="small" />
              ))}
            </Stack>
            <Stack direction="row" spacing={2}>
              {[...Array(4)].map((_, i) => (
                <TextField key={`dash-${i}`} label="DASH LT" size="small" />
              ))}
            </Stack>
            <Stack direction="row" spacing={2} alignItems="center">
              <Typography sx={{ minWidth: "150px" }}>
                Serialization Supplier:
              </Typography>
              <RadioGroup row defaultValue="yes">
                <FormControlLabel value="yes" control={<Radio />} label="Yes" />
                <FormControlLabel value="no" control={<Radio />} label="No" />
              </RadioGroup>
            </Stack>
          </FormSection>
        </Stack>

        {/* Row 4: Contracting Ops + Strategy */}
        <Stack direction="row" spacing={3} mb={3}>
          <FormSection title="4. Contracting Ops">
            <Typography>4060 GST Agency Status *</Typography>
            <RadioGroup row defaultValue="Completed">
              <FormControlLabel
                value="Completed"
                control={<Radio />}
                label="Completed"
              />
              <FormControlLabel
                value="Not Required"
                control={<Radio />}
                label="Not Required"
              />
              <FormControlLabel
                value="Pending Sign"
                control={<Radio />}
                label="Pending Sign"
              />
            </RadioGroup>

            <FormControl fullWidth size="small">
              <InputLabel>APP Contracting Focal *</InputLabel>
              <Select label="APP Contracting Focal">
                <MenuItem value="">Select</MenuItem>
                {/* Add dynamic options here */}
              </Select>
            </FormControl>

            <FormControl fullWidth size="small">
              <InputLabel>PACE Workable Status *</InputLabel>
              <Select label="PACE Workable Status">
                <MenuItem value="">Select</MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth size="small">
              <InputLabel>DASH Workable Status *</InputLabel>
              <Select label="DASH Workable Status">
                <MenuItem value="">Select</MenuItem>
              </Select>
            </FormControl>

            <Typography>Global PACE Workable:</Typography>
            <RadioGroup row defaultValue="yes">
              <FormControlLabel value="yes" control={<Radio />} label="Yes" />
              <FormControlLabel value="no" control={<Radio />} label="No" />
            </RadioGroup>

            <Typography>Cosigned *</Typography>
            <RadioGroup row defaultValue="yes">
              <FormControlLabel value="yes" control={<Radio />} label="Yes" />
              <FormControlLabel value="no" control={<Radio />} label="No" />
            </RadioGroup>

            <TextField
              label="Comments"
              multiline
              rows={3}
              fullWidth
              variant="outlined"
              size="small"
            />

            <Typography>Global PACE w/ Active PN:</Typography>
            <RadioGroup row defaultValue="yes">
              <FormControlLabel value="yes" control={<Radio />} label="Yes" />
              <FormControlLabel value="no" control={<Radio />} label="No" />
            </RadioGroup>
          </FormSection>

          <FormSection title="8. Strategy & APP Focal">
            <FormControl fullWidth size="small">
              <InputLabel>APP Focal</InputLabel>
              <Select label="APP Focal" displayEmpty>
                <MenuItem value="">Select APP Focal</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="Strategy Segment"
              value="Strategy Segment value"
              fullWidth
            />
          </FormSection>
        </Stack>

        {/* Action Buttons */}
        <Stack
          direction="row"
          spacing={2}
          justifyContent="center"
          sx={{ mt: 3 }}
        >
          <Button variant="contained" color="primary">
            Add
          </Button>
          <Button variant="outlined">Reset</Button>
          <Button variant="outlined" onClick={onClose}>
            Close
          </Button>
        </Stack>
      </Box>
    </Box>
  );
}

// Reusable section wrapper
function FormSection({ title, children }) {
  return (
    <Paper
      sx={(theme) => ({
        flex: 1,
        p: theme.spacing(3),
        borderRadius: theme.shape.borderRadius,
        boxShadow: theme.shadows[3],
      })}
    >
      <Typography
        variant="subtitle1"
        sx={(theme) => ({
          fontWeight: 600,
          mb: theme.spacing(2),
          borderLeft: `4px solid ${theme.palette.primary.main}`,
          pl: theme.spacing(1),
        })}
      >
        {title}
      </Typography>
      <Stack spacing={2}>{children}</Stack>
    </Paper>
  );
}
