import { memo, useState } from "react";
import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  IconButton,
  Avatar,
  Tooltip,
  Popover,
  Link,
  Menu,
  MenuItem,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import SpeedOutlinedIcon from "@mui/icons-material/SpeedOutlined";
import FlashOnOutlinedIcon from "@mui/icons-material/FlashOnOutlined";
import ListAltOutlinedIcon from "@mui/icons-material/ListAltOutlined";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import TrackChangesIcon from "@mui/icons-material/TrackChanges";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import KeyboardDoubleArrowLeftIcon from "@mui/icons-material/KeyboardDoubleArrowLeft";
import KeyboardDoubleArrowRightIcon from "@mui/icons-material/KeyboardDoubleArrowRight";
import AppliedIcon from "../../../assets/logoOnlyWhite.svg";
import useUser from "../../../UserProvider/useUser";
import AdminPage from "../../../Pages/Admin/Admin";
import HistoryTracking from "../../../Pages/HistoryTracking/HistoryTracking";

/* ── nav config ──────────────────────────────────────────── */
const NAV_ITEMS = [
  {
    key: "dashboard",
    label: "Dashboard",
    icon: DashboardOutlinedIcon,
    tabIndex: 0,
  },
  {
    key: "app-contracting",
    label: "APP Contracting",
    icon: AssignmentOutlinedIcon,
    tabIndex: 1,
  },
  {
    key: "pace-contracting",
    label: "PACE Contracting",
    icon: SpeedOutlinedIcon,
    tabIndex: 2,
  },
  {
    key: "dash-contracting",
    label: "DASH Contracting",
    icon: FlashOnOutlinedIcon,
    tabIndex: 3,
  },
  {
    key: "supplier-list",
    label: "APP Supplier List",
    icon: ListAltOutlinedIcon,
    tabIndex: 4,
  },
];

const ADMIN_NAV_ITEMS = [
  {
    key: "admin",
    label: "Admin",
    icon: AdminPanelSettingsOutlinedIcon,
    adminOnly: true,
  },
  {
    key: "tracklog",
    label: "Track Log",
    icon: TrackChangesIcon,
    adminOnly: true,
  },
];

const LINKS_ITEMS = [
  {
    links: [
      "PFEP Spend Dashboard",
      "Strategic Program Summary",
      "Contracting Website",
      "PACE Website",
      "PACE Removal/Resourcing",
      "DASH Removal/Resourcing",
      "Quota (APP Dual)",
    ],
  },
];

const SUPPORT_ITEMS = [
  { key: "contact", label: "Contact", icon: EmailOutlinedIcon },
  { key: "userguide", label: "User Guide", icon: HelpOutlineIcon },
];

function getInitials(name = "") {
  if (!name) return "";
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

/* ── transition config ───────────────────────────────────── */
const DUR = "280ms";
const EASE = "cubic-bezier(0.4, 0, 0.2, 1)";
const TR_WIDTH = `width ${DUR} ${EASE}`;
const TR_PADDING = `padding ${DUR} ${EASE}`;
const WHITE = "#fff";

/* ── fade wrapper ────────────────────────────────────────── */
const FadeContent = ({ visible, children, sx = {} }) => (
  <Box
    sx={{
      opacity: visible ? 1 : 0,
      maxWidth: visible ? 200 : 0,
      overflow: "hidden",
      whiteSpace: "nowrap",
      transition: visible
        ? `opacity ${DUR} ${EASE} 60ms, max-width ${DUR} ${EASE}`
        : `opacity 120ms ${EASE}, max-width ${DUR} ${EASE}`,
      pointerEvents: visible ? "auto" : "none",
      ...sx,
    }}
  >
    {children}
  </Box>
);

/* ── section label ───────────────────────────────────────── */
const SectionLabel = ({ label, collapsed }) => (
  <FadeContent visible={!collapsed}>
    <Typography
      sx={{
        fontSize: "10px",
        fontWeight: 700,
        color: "rgba(255,255,255,0.30)",
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        px: 1.75,
        pt: 1.25,
        pb: 0.5,
        lineHeight: 1,
        userSelect: "none",
      }}
    >
      {label}
    </Typography>
  </FadeContent>
);

/* ── component ───────────────────────────────────────────── */
const SideNavPanel = memo(
  ({ selectedTab, onTabChange, navState, onNavStateChange }) => {
    const theme = useTheme();
    const user = useUser();
    const collapsed = navState !== "expanded";
    const closed = navState === "closed";
    const W = closed
      ? theme.palette.custom.sideNavClosedWidth
      : collapsed
        ? theme.palette.custom.sideNavCollapsedWidth
        : theme.palette.custom.sideNavWidth;

    const [anchorEl, setAnchorEl] = useState(null);
    const [adminOpen, setAdminOpen] = useState(false);
    const [historyOpen, setHistoryOpen] = useState(false);
    const [trackMenuAnchorEl, setTrackMenuAnchorEl] = useState(null);

    // Contact details — from main branch
    const contactName1 = "Lexie Han";
    const contactName2 = "Ben Zhang";
    const contactEmail1 = "Lexie_Han@amat.com";
    const contactEmail2 = "Ben_Zhang@amat.com";
    const subject = "APPC Help!";

    const openPdf = () => {
      window.open(
        "./APP_Supplier_List_User_Guide.pdf",
        "_blank",
        "noopener,noreferrer",
      );
    };

    const handleTrackChanges = () => {
      setHistoryOpen(true);
    };

    const handleTrackMenuClose = () => {
      setTrackMenuAnchorEl(null);
    };

    const handleSupport = (key, e) => {
      if (key === "contact") setAnchorEl(e.currentTarget);
      if (key === "userguide") openPdf();
      if (key === "admin") setAdminOpen(true);
      if (key === "tracklog") setTrackMenuAnchorEl(e.currentTarget);
    };

    /* ── nav row ─────────────────────────────────────────── */
    const Item = ({ icon: Icon, label, active, onClick }) => {
      const inner = (
        <ListItemButton
          data-testid={`sidenav-item-${label.toLowerCase().replace(/\s+/g, "-")}`}
          onClick={onClick}
          disableRipple
          sx={{
            height: 36,
            mx: 0.75,
            px: collapsed ? 0 : 1.25,
            borderRadius: "8px",
            justifyContent: collapsed ? "center" : "flex-start",
            position: "relative",
            bgcolor: active ? "rgba(255,255,255,0.10)" : "transparent",
            "&:hover": {
              bgcolor: active
                ? "rgba(255,255,255,0.13)"
                : "rgba(255,255,255,0.05)",
            },
            transition: `background-color ${DUR} ${EASE}, padding ${DUR} ${EASE}`,
            // Left accent bar for active item
            "&::before": {
              content: '""',
              position: "absolute",
              left: 0,
              top: "20%",
              height: "60%",
              width: active && !collapsed ? 3 : 0,
              borderRadius: "0 3px 3px 0",
              bgcolor: theme.palette.custom.sideNavAccent,
              transition: `width ${DUR} ${EASE}`,
            },
          }}
        >
          <ListItemIcon
            sx={{
              minWidth: collapsed ? 0 : 32,
              justifyContent: "center",
              color: active ? WHITE : "rgba(255,255,255,0.50)",
              transition: `color ${DUR} ${EASE}, min-width ${DUR} ${EASE}`,
            }}
          >
            <Icon sx={{ fontSize: 19 }} />
          </ListItemIcon>
          <FadeContent visible={!collapsed}>
            <ListItemText
              primary={label}
              primaryTypographyProps={{
                fontSize: "12.5px",
                fontWeight: active ? 600 : 400,
                color: active ? WHITE : "rgba(255,255,255,0.72)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                lineHeight: 1,
              }}
            />
          </FadeContent>
        </ListItemButton>
      );

      return collapsed ? (
        <Tooltip title={label} placement="right" arrow>
          {inner}
        </Tooltip>
      ) : (
        inner
      );
    };

    return (
      <>
        <Drawer
          variant="permanent"
          data-testid="sidenav-drawer"
          sx={{
            width: W,
            flexShrink: 0,
            transition: `${TR_WIDTH}, visibility 0s ${closed ? DUR : "0s"}`,
            visibility: closed ? "hidden" : "visible",
            "& .MuiDrawer-paper": {
              width: W,
              transition: `${TR_WIDTH}, opacity ${DUR} ${EASE}`,
              willChange: "width, opacity",
              opacity: closed ? 0 : 1,
              background: theme.palette.custom.sideNavGradient,
              border: "none",
              boxShadow: closed ? "none" : "1px 0 12px rgba(0,0,0,0.12)",
              overflowX: "hidden",
              display: "flex",
              flexDirection: "column",
            },
          }}
        >
          {/* ── Brand ──────────────────────────────────────── */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: collapsed ? 0 : 1,
              px: collapsed ? 0 : 1.5,
              height: 56,
              minHeight: 56,
              justifyContent: collapsed ? "center" : "flex-start",
              flexShrink: 0,
              transition: `${TR_PADDING}, gap ${DUR} ${EASE}`,
            }}
          >
            <Box
              sx={{
                width: 32,
                height: 32,
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                filter: "drop-shadow(0 0 8px rgba(255,255,255,0.25))",
              }}
            >
              <img
                src={AppliedIcon}
                alt="Logo"
                style={{ height: 30, display: "block" }}
              />
            </Box>
            <FadeContent visible={!collapsed} sx={{ whiteSpace: "normal" }}>
              <Typography
                sx={{
                  fontSize: "11.5px",
                  fontWeight: 700,
                  color: WHITE,
                  letterSpacing: "0.02em",
                  lineHeight: 1.3,
                  maxWidth: 140,
                }}
              >
                Advanced
                <br />
                <Typography
                  component="span"
                  sx={{
                    fontSize: "11.5px",
                    fontWeight: 400,
                    color: "rgba(255,255,255,0.70)",
                    letterSpacing: "0.02em",
                  }}
                >
                  Purchasing Program
                </Typography>
              </Typography>
            </FadeContent>
          </Box>

          {/* ── Divider ────────────────────────────────────── */}
          <Box
            sx={{
              height: "1px",
              mx: collapsed ? 1 : 1.5,
              background:
                "linear-gradient(90deg, rgba(255,255,255,0.0) 0%, rgba(255,255,255,0.10) 50%, rgba(255,255,255,0.0) 100%)",
              transition: `margin ${DUR} ${EASE}`,
            }}
          />

          {/* ── Main nav ───────────────────────────────────── */}
          <Box
            sx={{
              flex: 1,
              overflowY: "auto",
              overflowX: "hidden",
              pt: 0.5,
              pb: 0.5,
            }}
          >
            <SectionLabel label="Navigation" collapsed={collapsed} />
            <List
              disablePadding
              sx={{ display: "flex", flexDirection: "column", gap: "1px" }}
            >
              {NAV_ITEMS.map((item) => (
                <Item
                  key={item.key}
                  icon={item.icon}
                  label={item.label}
                  active={selectedTab === item.tabIndex}
                  onClick={() => onTabChange(item.tabIndex)}
                />
              ))}
            </List>
          </Box>

          {(user?.isAdmin || user?.isFocalWrite) && (
            <Box sx={{ pb: 0.5 }}>
              <Box
                sx={{
                  height: "1px",
                  mx: collapsed ? 1 : 1.5,
                  background:
                    "linear-gradient(90deg, rgba(255,255,255,0.0) 0%, rgba(255,255,255,0.10) 50%, rgba(255,255,255,0.0) 100%)",
                  transition: `margin ${DUR} ${EASE}`,
                }}
              />
              <SectionLabel label="Admin" collapsed={collapsed} />
              <List
                disablePadding
                sx={{ display: "flex", flexDirection: "column", gap: "1px" }}
              >
                {ADMIN_NAV_ITEMS.map((item) => {
                  if (item.key === "tracklog" && !user?.isAdmin) return null;
                  return (
                    <Item
                      key={item.key}
                      icon={item.icon}
                      label={item.label}
                      active={false}
                      onClick={(e) => handleSupport(item.key, e)}
                    />
                  );
                })}
              </List>
            </Box>
          )}

          {/* ── Support ────────────────────────────────────── */}
          <Box sx={{ pb: 0.5 }}>
            <Box
              sx={{
                height: "1px",
                mx: collapsed ? 1 : 1.5,
                background:
                  "linear-gradient(90deg, rgba(255,255,255,0.0) 0%, rgba(255,255,255,0.10) 50%, rgba(255,255,255,0.0) 100%)",
                transition: `margin ${DUR} ${EASE}`,
              }}
            />
            <SectionLabel label="Support" collapsed={collapsed} />
            <List
              disablePadding
              sx={{ display: "flex", flexDirection: "column", gap: "1px" }}
            >
              {SUPPORT_ITEMS.map((item) => {
                if (item.adminOnly && !(user?.isAdmin || user?.isFocalWrite))
                  return null;
                return (
                  <Item
                    key={item.key}
                    icon={item.icon}
                    label={item.label}
                    active={false}
                    onClick={(e) => handleSupport(item.key, e)}
                  />
                );
              })}
            </List>
          </Box>

          {/* ----------------------LINKS-------------------------- */}

          <Box sx={{ pb: 0.5 }}>
            <Box
              sx={{
                height: "1px",
                mx: collapsed ? 1 : 1.5,
                background:
                  "linear-gradient(90deg, rgba(255,255,255,0.0) 0%, rgba(255,255,255,0.10) 50%, rgba(255,255,255,0.0) 100%)",
                transition: `margin ${DUR} ${EASE}`,
              }}
            />
            <SectionLabel label="Links" collapsed={collapsed} />
            {!collapsed && (
              <List
                disablePadding
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "4px",
                  px: 1.25,
                  pb: 0.5,
                }}
              >
                {LINKS_ITEMS.flatMap((group) => group.links).map((label) => (
                  <Box
                    key={label}
                    component="button"
                    type="button"
                    onClick={() => {}}
                    title={`Open ${label}`}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.75,
                      px: 0.5,
                      py: 0.5,
                      borderRadius: "6px",
                      border: "none",
                      bgcolor: "transparent",
                      color: "rgba(255,255,255,0.82)",
                      cursor: "pointer",
                      textAlign: "left",
                      font: "inherit",
                      "&:hover": {
                        bgcolor: "rgba(255,255,255,0.08)",
                      },
                      "&:focus-visible": {
                        outline: "2px solid rgba(255,255,255,0.35)",
                        outlineOffset: 2,
                      },
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: "11.5px",
                        lineHeight: 1.35,
                        textDecoration: "underline",
                      }}
                    >
                      {label}
                    </Typography>
                    <OpenInNewIcon
                      sx={{
                        fontSize: 13,
                        color: "rgba(255,255,255,0.55)",
                        flexShrink: 0,
                        ml: "auto",
                      }}
                    />
                  </Box>
                ))}
              </List>
            )}
          </Box>

          {/* ── User + collapse toggle ──────────────────────── */}
          <Box
            data-testid="sidenav-user-section"
            sx={{
              display: "flex",
              flexDirection: collapsed ? "column" : "row",
              alignItems: "center",
              justifyContent: collapsed ? "center" : "space-between",
              px: collapsed ? 0 : 1,
              py: 0.75,
              borderTop: "1px solid rgba(255,255,255,0.06)",
              flexShrink: 0,
              gap: 0.5,
              transition: TR_PADDING,
            }}
          >
            <Tooltip
              title={collapsed ? user?.user_Name || "" : ""}
              placement="right"
              arrow
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 0.75,
                  overflow: "hidden",
                  flex: 1,
                  minWidth: 0,
                  justifyContent: collapsed ? "center" : "flex-start",
                  px: collapsed ? 0 : 0.5,
                  transition: TR_PADDING,
                }}
              >
                <Avatar
                  sx={{
                    width: 30,
                    height: 30,
                    bgcolor: "rgba(255,255,255,0.12)",
                    border: "1px solid rgba(255,255,255,0.10)",
                    color: WHITE,
                    fontSize: 11,
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {getInitials(user?.user_Name)}
                </Avatar>
                <FadeContent visible={!collapsed}>
                  <Box sx={{ overflow: "hidden", minWidth: 0 }}>
                    <Typography
                      noWrap
                      sx={{
                        fontSize: "11.5px",
                        fontWeight: 600,
                        color: "rgba(255,255,255,0.90)",
                        lineHeight: 1.3,
                      }}
                      title={user?.user_Name}
                    >
                      {user?.user_Name || "Loading..."}
                    </Typography>
                    <Typography
                      noWrap
                      sx={{
                        fontSize: "10px",
                        color: "rgba(255,255,255,0.50)",
                        lineHeight: 1.3,
                      }}
                    >
                      {user?.role}
                      {user && !user.isActive && " · Inactive"}
                    </Typography>
                  </Box>
                </FadeContent>
              </Box>
            </Tooltip>

            {/* Collapse / Expand / Close toggles */}
            {collapsed ? (
              <Box sx={{ display: "flex", gap: 0.25, alignSelf: "center" }}>
                <IconButton
                  data-testid="sidenav-expand-toggle"
                  onClick={() => onNavStateChange("expanded")}
                  size="small"
                  sx={{
                    width: 26,
                    height: 26,
                    color: "rgba(255,255,255,0.35)",
                    borderRadius: "6px",
                    transition: `color ${DUR} ${EASE}, background-color ${DUR} ${EASE}`,
                    "&:hover": {
                      color: "rgba(255,255,255,0.8)",
                      bgcolor: "rgba(255,255,255,0.08)",
                    },
                    flexShrink: 0,
                  }}
                >
                  <KeyboardDoubleArrowRightIcon sx={{ fontSize: 15 }} />
                </IconButton>
                <IconButton
                  data-testid="sidenav-close-toggle"
                  onClick={() => onNavStateChange("closed")}
                  size="small"
                  sx={{
                    width: 26,
                    height: 26,
                    color: "rgba(255,255,255,0.35)",
                    borderRadius: "6px",
                    transition: `color ${DUR} ${EASE}, background-color ${DUR} ${EASE}`,
                    "&:hover": {
                      color: "rgba(255,255,255,0.8)",
                      bgcolor: "rgba(255,255,255,0.08)",
                    },
                    flexShrink: 0,
                  }}
                >
                  <KeyboardDoubleArrowLeftIcon sx={{ fontSize: 15 }} />
                </IconButton>
              </Box>
            ) : (
              <IconButton
                data-testid="sidenav-collapse-toggle"
                onClick={() => onNavStateChange("collapsed")}
                size="small"
                sx={{
                  width: 26,
                  height: 26,
                  color: "rgba(255,255,255,0.35)",
                  borderRadius: "6px",
                  transition: `color ${DUR} ${EASE}, background-color ${DUR} ${EASE}`,
                  "&:hover": {
                    color: "rgba(255,255,255,0.8)",
                    bgcolor: "rgba(255,255,255,0.08)",
                  },
                  flexShrink: 0,
                }}
              >
                <KeyboardDoubleArrowLeftIcon sx={{ fontSize: 15 }} />
              </IconButton>
            )}
          </Box>
        </Drawer>

        {/* ── Contact Popover ──────────────────────────────── */}
        <Popover
          open={Boolean(anchorEl)}
          anchorEl={anchorEl}
          onClose={() => setAnchorEl(null)}
          anchorOrigin={{ vertical: "center", horizontal: "right" }}
          transformOrigin={{ vertical: "center", horizontal: "left" }}
          slotProps={{
            paper: {
              sx: {
                p: 1.5,
                borderRadius: "8px",
                boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                minWidth: 200,
                fontSize: "12px",
              },
            },
          }}
        >
          <Typography sx={{ fontSize: "12px", lineHeight: 1.6 }}>
            Please contact{" "}
            <Link
              href={`mailto:${contactEmail1}?subject=${encodeURIComponent(subject)}`}
              underline="hover"
              fontWeight={600}
              color="primary"
            >
              {contactName1}
            </Link>{" "}
            and{" "}
            <Link
              href={`mailto:${contactEmail2}?subject=${encodeURIComponent(subject)}`}
              underline="hover"
              fontWeight={600}
              color="primary"
            >
              {contactName2}
            </Link>{" "}
            for any queries.
            <Typography
              component="span"
              sx={{
                color: "error.main",
                display: "block",
                mt: 0.5,
                fontSize: "11px",
              }}
            >
              Do not create a help-desk ticket — not supported by GIS.
            </Typography>
          </Typography>
        </Popover>

        {/* ── Track Log Menu ───────────────────────────────── */}
        <Menu
          anchorEl={trackMenuAnchorEl}
          open={Boolean(trackMenuAnchorEl)}
          onClose={handleTrackMenuClose}
          anchorOrigin={{ vertical: "center", horizontal: "right" }}
          transformOrigin={{ vertical: "center", horizontal: "left" }}
          PaperProps={{
            sx: {
              borderRadius: 2,
              mt: 1,
              minWidth: 260,
              boxShadow: "0 12px 24px rgba(0, 0, 0, 0.12)",
              border: "1px solid rgba(255, 255, 255, 0.12)",
              backdropFilter: "blur(6px)",
            },
          }}
        >
          <MenuItem
            onClick={() => handleTrackMenuClose()}
            sx={{
              borderRadius: 1,
              mx: 1,
              my: 0.5,
              "&:hover": { bgcolor: "rgba(9, 98, 132, 0.08)" },
            }}
          >
            <ListItemText>APP Contracting Log</ListItemText>
          </MenuItem>
          <MenuItem
            onClick={() => handleTrackMenuClose()}
            sx={{
              borderRadius: 1,
              mx: 1,
              my: 0.5,
              "&:hover": { bgcolor: "rgba(9, 98, 132, 0.08)" },
            }}
          >
            <ListItemText>PACE Contracting Log</ListItemText>
          </MenuItem>
          <MenuItem
            onClick={() => handleTrackMenuClose()}
            sx={{
              borderRadius: 1,
              mx: 1,
              my: 0.5,
              "&:hover": { bgcolor: "rgba(9, 98, 132, 0.08)" },
            }}
          >
            <ListItemText>DASH Contracting Log</ListItemText>
          </MenuItem>
          <MenuItem
            onClick={() => {
              handleTrackChanges();
              handleTrackMenuClose();
            }}
            sx={{
              borderRadius: 1,
              mx: 1,
              my: 0.5,
              "&:hover": { bgcolor: "rgba(9, 98, 132, 0.12)" },
            }}
          >
            <ListItemText>APP Supplier List Log</ListItemText>
          </MenuItem>
        </Menu>

        <AdminPage
          open={adminOpen}
          onClose={() => setAdminOpen(false)}
          currentUserRole={user?.role}
        />

        <HistoryTracking
          open={historyOpen}
          onClose={() => setHistoryOpen(false)}
        />
      </>
    );
  },
);

export default SideNavPanel;
