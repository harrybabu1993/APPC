const singleLineStyle = () => ({
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
});

import ActionCellRenderer from "./Comps/ActionCellRenderer";

// Enhanced width calculation considering both header and content
const calculateOptimalWidth = (
  header,
  sampleContent = "",
  minWidth = 80,
  maxWidth = 400
) => {
  if (!header) return minWidth;

  // Calculate header width (character count * 8px + padding 32px)
  const headerWidth = Math.ceil(header.length * 8 + 20);

  // Calculate content width based on sample or typical content
  let contentWidth = minWidth;
  if (Array.isArray(sampleContent)) {
    // For array content, find the longest string
    const longestContent = sampleContent.reduce(
      (longest, current) =>
        String(current || "").length > String(longest || "").length
          ? current
          : longest,
      ""
    );
    contentWidth = Math.ceil(String(longestContent).length * 7 + 16);
  } else if (sampleContent) {
    contentWidth = Math.ceil(String(sampleContent).length * 7 + 16);
  }

  // Return the larger of header/content width, constrained by min/max
  const optimalWidth = Math.max(headerWidth, contentWidth, minWidth);
  return Math.min(optimalWidth, maxWidth);
};

// Legacy function for backward compatibility
// minWidth so the header calculation
const headerMinWidth = (header) => {
  if (!header) return 80;
  const base = Math.ceil(header.length * 9 + 15);
  return Math.max(80, Math.min(360, base));
};

// Column Definitions for AppSupplierList
import AgreementChipsRenderer from "./Comps/AgreementChipsRenderer";
import { Box, IconButton, Typography } from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { createElement } from "react";
import { CancelRounded, CheckCircle } from "@mui/icons-material";
import { UpdateStatus } from "../../../Services/service";
import useUser from "../../../UserProvider/useUser";
import TooltipCellRenderer from "../../../Styles/TooltipCellRenderer";

// Default edit renderer for actions column (non-bulk mode)
const DefaultEditRenderer = (params) => {
  const onEdit = (e) => {
    e?.stopPropagation?.();
    console.log("Edit clicked for row:", params.data);
  };

  return createElement(
    Box,
    {
      sx: {
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      },
    },
    createElement(
      IconButton,
      {
        size: "small",
        onClick: onEdit,
        sx: {
          padding: "2px",
          "& .MuiSvgIcon-root": {
            fontSize: "16px",
            color: "#347DA2",
          },
        },
      },
      createElement(EditOutlinedIcon, { fontSize: "inherit" })
    )
  );
};

export const columnDefs = (GetAPPCSupplierList, user) => {
  const isNotUser =
    !user?.isAdmin &&
    !user?.isContractingFocal &&
    !user?.isFocalWrite &&
    !user?.isFocal;
  return [
    {
      headerName: "",
      field: "actions",
      pinned: "left",
      lockPinned: true,
      suppressMovable: true,
      width: 25,
      minWidth: 25,
      maxWidth: 56,
      resizable: false,
      sortable: false,
      filter: false,
      suppressMenu: true,
      headerClass: "custom-header no-underline",
      cellClass: "action-col",
      cellStyle: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      },
      cellRenderer: ActionCellRenderer,
      hide: !user?.isAdmin && !user?.isContractingFocal && !user?.isFocalWrite,
    },

    {
      headerName: "Active Status",
      field: "Status",
      width: 90,
      minWidth: 90,
      pinned: "left",
      lockPinned: true,
      filter: true,
      floatingFilter: true,
      headerStyle: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        whiteSpace: "normal",
      },
      cellRenderer: (params) => {
        const status = (params?.data?.Status || "Active")
          .toString()
          .toLowerCase();
        const isActive = status === "active";

        const labelStyle = {
          borderRadius: "8px",
          backgroundColor: isActive ? "#C8E6C9" : "#FFCDD2",
          color: isActive ? "#2E7D32" : "#C62828",
          fontWeight: "bold",
          fontSize: "12px",
          textAlign: "center",
          width: "100%",
        };

        return (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
            }}
          >
            <div style={labelStyle}>{isActive ? "Active" : "Deactive"}</div>
          </div>
        );
      },
    },

    {
      headerName: "Vendor Code",
      field: "VendorCode",
      cellStyle: singleLineStyle,
      width: calculateOptimalWidth("Vendor Code", "9000112157", 110, 140),
      minWidth: 110,
      resizable: true,
      filter: true,
      floatingFilter: true,
      pinned: "left",
      lockPinned: true,
    },
    {
      headerName: "Vendor Name",
      field: "VendorName",
      cellRenderer: TooltipCellRenderer,
      cellStyle: () => ({ ...singleLineStyle(), fontWeight: 600 }),
      width: 242,
      minWidth: 242,
      maxWidth: 242,
      resizable: true,
      filter: true,
      floatingFilter: true,
      pinned: "left",
      lockPinned: true,
    },

    {
      headerName: "Plant",
      field: "Plant",
      cellStyle: singleLineStyle,
      width: 85,
      minWidth: 85,
      resizable: true,
      filter: true,
      floatingFilter: true,
      pinned: "left",
      lockPinned: true,
    },
    {
      headerName: "Unique ID",
      field: "UniqueID",
      cellStyle: singleLineStyle,
      width: 123,
      minWidth: 123,
      resizable: true,
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "PACE/DASH Agreement Signed",
      field: "pace_dash_agreement_signed",
      cellStyle: () => ({
        ...singleLineStyle(),
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }),
      width: 203,
      minWidth: 203,
      filter: true,
      floatingFilter: true,
      cellRenderer: AgreementChipsRenderer,
    },
    {
      headerName: "OA #",
      field: "OA",
      cellStyle: singleLineStyle,
      minWidth: headerMinWidth("4300001959"),
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "PACE SA #",
      field: "PaceSA",
      cellStyle: singleLineStyle,
      minWidth: headerMinWidth("PACE SA # ."),
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "PACE2 SA #",
      field: "PaceSA1",
      cellStyle: singleLineStyle,
      minWidth: headerMinWidth("PACE2 SA # ."),
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "DASH SA #",
      field: "DashSA",
      cellStyle: singleLineStyle,
      minWidth: headerMinWidth("DASH SA #  ."),
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "4060 GST Agency Status",
      field: "GST_Agency_Status",
      width: 120,
      minWidth: 120,
      cellStyle: singleLineStyle,
      // minWidth: headerMinWidth("4060 GST Agency Status"),
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "APP Contracting Focal",
      field: "Pace_Dash_Contracting_Focal",
      cellStyle: singleLineStyle,
      width: calculateOptimalWidth(
        "APP Contracting Focal",
        "Patricia Moore",
        160,
        200
      ),
      minWidth: 160,
      maxWidth: 220,
      resizable: true,
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "SAM",
      field: "SAM",
      cellRenderer: TooltipCellRenderer,
      minWidth: 160,
      maxWidth: 220,
      cellStyle: singleLineStyle,
      // minWidth: headerMinWidth("SAM"),
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "SBM",
      field: "SBM",
      cellRenderer: TooltipCellRenderer,
      minWidth: 160,
      maxWidth: 220,
      cellStyle: singleLineStyle,
      // minWidth: headerMinWidth("SBM"),
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "Region",
      field: "Region",
      cellStyle: singleLineStyle,

      minWidth: 110,
      maxWidth: 120,
      resizable: true,
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "Supplier Shipping Location",
      field: "Supplier_shipping_location",
      width: 130,
      minWidth: 130,
      cellStyle: singleLineStyle,
      width: calculateOptimalWidth(
        "Supplier Shipping Location",
        ["Singapore", "Germany", "Netherlands"],
        180,
        250
      ),
      resizable: true,
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "PACE LT",
      field: "Pace_LT",
      cellStyle: singleLineStyle,
      minWidth: headerMinWidth("PACE LT  ."),
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "DASH LT",
      field: "Dash_LT",
      cellStyle: singleLineStyle,
      minWidth: headerMinWidth("DASH LT  ."),
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "PACE Workable Status",
      field: "Pace_Workable_Status",
      cellStyle: singleLineStyle,
      width: 153,
      minWidth: 153,
      maxWidth: 200,
      resizable: true,
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "DASH Workable Status",
      field: "Dash_Workable_Status",
      cellStyle: singleLineStyle,
      width: 156,
      minWidth: 156,
      maxWidth: 200,
      resizable: true,
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "Global PACE Eligibility",
      field: "Global_Pace_Eligibility",
      cellStyle: singleLineStyle,
      width: 156,
      minWidth: 156,
      maxWidth: 200,
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "Consigned",
      field: "Consigned",
      cellStyle: singleLineStyle,
      minWidth: 120,
      maxWidth: 120,
      // minWidth: headerMinWidth("Consigned"),
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "Serialization Supplier",
      field: "Serialization_Supplier",
      cellStyle: singleLineStyle,
      width: 150,
      minWidth: 150,
      maxWidth: 200,
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "Short Name for Amendment",
      field: "Short_name_for_ammendement",
      cellStyle: singleLineStyle,
      minWidth: headerMinWidth("Short Name for Amendment"),
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "Docusign Yes/No",
      field: "Docusign",
      cellStyle: singleLineStyle,
      minWidth: headerMinWidth("Docusign Yes/No"),
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "PACE CWID",
      field: "Pace_CWID",
      cellStyle: singleLineStyle,
      width: calculateOptimalWidth(
        "PACE CWID",
        ["PACE-12345", "PACE-67890"],
        110,
        150
      ),
      minWidth: 100,
      maxWidth: 170,
      resizable: true,
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "DASH CWID",
      field: "Dash_CWID",
      cellStyle: singleLineStyle,
      width: calculateOptimalWidth(
        "DASH CWID",
        ["DASH-12345", "DASH-67890"],
        110,
        150
      ),
      minWidth: 100,
      maxWidth: 170,
      resizable: true,
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "PACE Liability Term",
      field: "Pace_liability_Term",
      cellStyle: singleLineStyle,
      cellRenderer: TooltipCellRenderer,
      width: 138,
      minWidth: 138,
      maxWidth: 200,
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "DASH Liability Term",
      field: "Dash_liability_Term",
      cellRenderer: TooltipCellRenderer,
      cellStyle: singleLineStyle,
      width: 145,
      minWidth: 145,
      maxWidth: 200,
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "PACT Yes/No",
      field: "Pact",
      cellStyle: singleLineStyle,
      minWidth: headerMinWidth("PACT Yes/No"),
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "APP Focal",
      field: "App_Focal",
      cellStyle: singleLineStyle,
      minWidth: headerMinWidth("APP Focal"),
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "Supplier Hierarchy Status Eligibility",
      field: "Supplier_Status_Eligibility",
      cellStyle: singleLineStyle,
      minWidth: headerMinWidth("APP Eligibility"),
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "Supplier Hierarchy Status",
      field: "VendorStatus",
      cellStyle: singleLineStyle,
      width: 150,
      minWidth: 150,
      resizable: true,
      filter: true,
      floatingFilter: true,

      cellStyle: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        height: "100%",
      },
    },
    {
      headerName: "Strategy Segment",
      field: "Strategy_Segment",
      cellStyle: singleLineStyle,
      minWidth: headerMinWidth("Strategy Segment"),
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "Contracting Comment",
      field: "Comments",
      cellRenderer: TooltipCellRenderer,
      hide: isNotUser,
      cellStyle: singleLineStyle,
      width: calculateOptimalWidth(
        "Comments",
        "Quality remediation in progress",
        150,
        300
      ),
      minWidth: 120,
      maxWidth: 350,
      resizable: true,
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "Created By",
      field: "Created_By",
      cellStyle: singleLineStyle,
      minWidth: headerMinWidth("Strategy Segment"),
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "Created Date",
      field: "Created_Date",
      cellStyle: singleLineStyle,
      minWidth: headerMinWidth("Strategy Segment"),
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "Updated By",
      field: "Updated_By",
      hide: isNotUser,
      cellStyle: singleLineStyle,
      minWidth: headerMinWidth("Strategy Segment"),
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "Updated Date",
      field: "Updated_Date",
      hide: isNotUser,
      cellStyle: singleLineStyle,
      minWidth: headerMinWidth("Strategy Segment"),
      filter: true,
      floatingFilter: true,
    },
    {
      headerName: "Location/Region/LT Modified by Focal",
      field: "Modefied_By_Focal",
      hide: !(user?.isAdmin || user?.isContractingFocal),
      cellStyle: singleLineStyle,
      width: 130,
      minWidth: 130,
      resizable: true,
      filter: true,
      floatingFilter: true,
    },
  ];
};
