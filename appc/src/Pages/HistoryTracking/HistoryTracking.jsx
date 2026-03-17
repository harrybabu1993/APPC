//component created using GitHub Copilot, with some manual adjustments for styling and structure. This component displays a dialog with a table of historical changes made to an application, including details such as who made the change, when it was made, and what fields were updated.
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useTheme } from "@mui/material/styles";
import CloseIcon from "@mui/icons-material/Close";
import { getUserChangeLog } from "../../Services/service";

const emptyStateStyles = {
  border: "1px dashed #b7d7e6",
  borderRadius: 2,
  p: 3,
  textAlign: "center",
  bgcolor: "#f4fbff",
};

const HistoryTracking = ({ open, onClose }) => {
  const theme = useTheme();
  const [query, setQuery] = useState("");
  const [rows, setRows] = useState([]);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) {
      setQuery("");
      setRows([]);
      setSearched(false);
      setError("");
    }
  }, [open]);

  const parsedIds = useMemo(() => {
    return Array.from(
      new Set(
        query
          .split(/[\n,\s]+/)
          .map((value) => value.trim())
          .filter(Boolean)
      )
    );
  }, [query]);

  const normalizeRow = (item) => {
    return {
      uniqueId: item.Unique_ID ?? item.uniqueId ?? item.unique_id ?? "",
      updatedBy: item.Updated_By ?? item.updatedBy ?? "",
      updatedDate: item.Updated_Date ?? item.updatedDate ?? "",
      valuesUpdated: item.Values_Updated ?? item.valuesUpdated ?? "",
    };
  };

  const formatValuesUpdated = (values) => {
    if (!values) return [];

    if (Array.isArray(values)) {
      return values.map((entry, index) => {
        if (typeof entry === "string") {
          return { field: `Field ${index + 1}`, value: entry };
        }
        if (typeof entry === "object" && entry) {
          const field = entry.field || entry.Field || entry.name || "Field";
          const value = entry.value ?? entry.Value ?? "";
          return { field, value };
        }
        return { field: `Field ${index + 1}`, value: String(entry) };
      });
    }

    if (typeof values === "object") {
      return Object.entries(values).map(([field, value]) => ({
        field,
        value,
      }));
    }

    if (typeof values === "string") {
      const cleaned = values.replace(/^Value\s*:\s*/i, "").trim();
      const pairs = cleaned
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean)
        .map((part) => {
          const [field, ...rest] = part.split(":");
          const value = rest.join(":").trim();
          return {
            field: field?.trim() || "Field",
            value: value || "",
          };
        });

      return pairs.length > 0
        ? pairs
        : [{ field: "Value", value: String(values) }];
    }

    return [{ field: "Value", value: String(values) }];
  };

  const handleSearch = async () => {
    setError("");

    if (parsedIds.length === 0) {
      setRows([]);
      setSearched(false);
      setError("Enter at least one Unique ID to search.");
      return;
    }

    const data = await getUserChangeLog(parsedIds);
    const normalized = Array.isArray(data) ? data.map(normalizeRow) : [];
    setRows(normalized);
    setSearched(true);
  };

  const handleClear = () => {
    setQuery("");
    setRows([]);
    setSearched(false);
    setError("");
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      PaperProps={{
        sx: {
          width: "80vw",
          height: "80vh",
          maxWidth: "80vw",
          borderRadius: 2,
          bgcolor: theme.palette.custom?.paleBlue ?? "#e0f4fb",
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          pr: 1,
          background: theme.palette.custom?.headerGradient,
          color: "#fff",
        }}
      >
        <Typography variant="h6" fontWeight={700}>
          APP Supplier List Log
        </Typography>
        <IconButton
          onClick={onClose}
          size="small"
          aria-label="close"
          sx={{ color: "#fff" }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent
        dividers
        sx={{ p: 2, bgcolor: theme.palette.custom?.paleBlue ?? "#e0f4fb" }}
      >
        <Stack spacing={2}>
          <Paper
            elevation={0}
            sx={{
              p: 2,
              borderRadius: 2,
              border: "1px solid #d6eef5",
              bgcolor: "#ffffff",
              boxShadow: "0 6px 14px rgba(0, 0, 0, 0.04)",
            }}
          >
            <Stack spacing={2}>
              <Stack
                direction={{ xs: "column", md: "row" }}
                spacing={2}
                alignItems={{ xs: "stretch", md: "flex-start" }}
              >
                <TextField
                  label="Search Unique ID (s)"
                  placeholder="Enter one or more Unique ID's separated by comma or newline"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  fullWidth
                  multiline
                  minRows={2}
                  maxRows={5}
                  error={Boolean(error)}
                  helperText={error || "Example: 0123456789, 9876543210"}
                />
                <Stack direction="row" spacing={1}>
                  <Button
                    variant="contained"
                    onClick={handleSearch}
                    sx={{ minHeight: 40 }}
                  >
                    Search
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={handleClear}
                    sx={{ minHeight: 40 }}
                  >
                    Clear
                  </Button>
                </Stack>
              </Stack>

              {!searched && rows.length === 0 && (
                <Box sx={emptyStateStyles}>
                  <Typography variant="body1" fontWeight={600}>
                    No history loaded
                  </Typography>
                  <Typography variant="body2" color="#2e2e2e">
                    Search by Unique ID to view change history.
                  </Typography>
                </Box>
              )}

              {searched && rows.length === 0 && (
                <Box sx={emptyStateStyles}>
                  <Typography variant="body1" fontWeight={600}>
                    No changes found
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Try a different Unique ID.
                  </Typography>
                </Box>
              )}
            </Stack>
          </Paper>

          {rows.length > 0 && (
            <Paper
              elevation={0}
              sx={{
                p: 2,
                borderRadius: 2,
                border: "1px solid #d6eef5",
                bgcolor: "#ffffff",
              }}
            >
              <TableContainer sx={{ maxHeight: "calc(80vh - 320px)" }}>
                <Table size="small" aria-label="history tracking table" stickyHeader>
                  <TableHead>
                    <TableRow
                      sx={{
                        "& th": {
                          fontWeight: 700,
                          color: theme.palette.custom?.paleBlue ?? "#e0f4fb",
                          backgroundColor: theme.palette.primary.main,
                          borderBottom: "none",
                        },
                      }}
                    >
                      <TableCell>Unique ID</TableCell>
                      <TableCell>Updated By</TableCell>
                      <TableCell>Updated Date</TableCell>
                      <TableCell>Values Updated</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {rows.map((row, index) => (
                      <TableRow
                        key={`${row.uniqueId}-${index}`}
                        hover
                        sx={{ "& td": { borderBottom: "1px solid #eef6f9" } }}
                      >
                        <TableCell>{row.uniqueId}</TableCell>
                        <TableCell>{row.updatedBy}</TableCell>
                        <TableCell>{row.updatedDate}</TableCell>
                        <TableCell sx={{ minWidth: 260 }}>
                          <Typography
                            variant="body2"
                            sx={{
                              whiteSpace: "normal",
                              lineHeight: 1.5,
                            }}
                          >
                            {(() => {
                              const entries = formatValuesUpdated(
                                row.valuesUpdated
                              );
                              return entries.map((item, itemIndex) => (
                                <Box component="span" key={`${row.uniqueId}-${itemIndex}`}>
                                  <Box
                                    component="span"
                                    sx={{ color: "#d2d4d4", fontWeight: 600 }}
                                  >
                                    {item.field}:
                                  </Box>{" "}
                                  <Box
                                    component="span"
                                    sx={{ color: "#347DA2", fontWeight: 700 }}
                                  >
                                    {String(item.value)}
                                  </Box>
                                  {itemIndex < entries.length - 1 ? ", " : ""}
                                </Box>
                              ));
                            })()}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          )}
        </Stack>
      </DialogContent>
    </Dialog>
  );
};

export default HistoryTracking;
