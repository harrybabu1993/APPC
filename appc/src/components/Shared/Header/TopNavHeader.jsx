import {
  AppBar,
  Toolbar,
  Typography,
  Stack,
  Box,
  Tabs,
  Tab,
  Popover,
  Link,
  Snackbar,
  Alert,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import { memo, useState, useEffect } from "react";
import { Button } from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import HelpOutlineIcon from "@mui/icons-material/HelpOutline";
import UserProfile from "../UserProfile";
import IconLabelButton from "../Buttons/IconLabelButton";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import SpeedOutlinedIcon from "@mui/icons-material/SpeedOutlined";
import FlashOnOutlinedIcon from "@mui/icons-material/FlashOnOutlined";
import ListAltOutlinedIcon from "@mui/icons-material/ListAltOutlined";
import AppliedIcon from "../../../assets/logoOnlyWhite.svg";
import { Email, PersonPinCircleOutlined } from "@mui/icons-material";
import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import useUser from "../../../UserProvider/useUser";
import AdminPage from "../../../Pages/Admin/Admin";
import { AdminPanelSettings } from "@mui/icons-material";
import TrackChangesIcon from "@mui/icons-material/TrackChanges";
import HistoryTracking from "../../../Pages/HistoryTracking/HistoryTracking";
import { useLocation, useNavigate } from "react-router";

const tabNames = [
  { name: "APP Contracting", path: "" },
  { name: "PACE Contracting", path: "pacec" },
  { name: "DASH Contracting", path: "dashc" },
  { name: "APP Supplier List", path: "appsl" },
];

// Tab rendering is controlled by parent (App.jsx)

const TopNavHeader = memo(() => {
  const theme = useTheme();
  // const [user, setUser] = useState(null);
  const user = useUser();
  const navigate = useNavigate();
  const fullPath = useLocation().pathname.split("/");
  const location = fullPath[fullPath.length - 1].toLowerCase();
  const [adminOpen, setAdminOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [trackMenuAnchorEl, setTrackMenuAnchorEl] = useState(null);

  const [anchorEl, setAnchorEl] = useState(null);

  const handleClick = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const openEmail = Boolean(anchorEl);
  const id = openEmail ? "contact-popover" : undefined;

  const handleTrackChanges = () => {
    setHistoryOpen(true);
  };

  const handleTrackMenuOpen = (event) => {
    setTrackMenuAnchorEl(event.currentTarget);
  };

  const handleTrackMenuClose = () => {
    setTrackMenuAnchorEl(null);
  };

  const handleTrackInProgress = () => {
    setOpenSnackbar(true);
    handleTrackMenuClose();
  };

  // contact details
  const contactName1 = "Lexie Han";
  const contactName2 = "Ben Zhang";
  const contactEmail1 = "Lexie_Han@amat.com";
  const contactEmail2 = "Ben_Zhang@amat.com";

  const subject = "APPC Help!";

  // screenMode driven by exact window.innerWidth breakpoints
  const [screenMode, setScreenMode] = useState(() => {
    if (typeof window === "undefined") return "all";
    const w = window.innerWidth;
    if (w >= 1600) return "all";
    if (w >= 1422) return "adminOnly";
    return "moreOnly";
  });

  // Using window.open (preferred for a new tab)
  const openPdf = () => {
    // This will open the PDF in a new tab
    window.open(
      "./APP_Supplier_List_User_Guide.pdf",
      "_blank",
      "noopener,noreferrer",
    );
  };

  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth;
      if (w >= 1600) setScreenMode("all");
      else if (w >= 1422) setScreenMode("adminOnly");
      else setScreenMode("moreOnly");
    };
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const [moreAnchorEl, setMoreAnchorEl] = useState(null);
  const handleMoreOpen = (e) => setMoreAnchorEl(e.currentTarget);
  const handleMoreClose = () => setMoreAnchorEl(null);

  function onTabChange(v) {
    console.log(v);
    navigate("/" + v);
  }

  // build Menu children as an array to avoid passing a Fragment directly to MUI Menu
  const moreMenuItems = [];
  if (screenMode === "adminOnly") {
    moreMenuItems.push(
      <MenuItem
        key="contact"
        onClick={(e) => {
          handleClick(e);
          handleMoreClose();
        }}
      >
        <ListItemIcon>
          <Email fontSize="small" />
        </ListItemIcon>
        <ListItemText>Contact</ListItemText>
      </MenuItem>,
    );
    moreMenuItems.push(
      <MenuItem
        key="userguide"
        // onClick={() => {
        //   // setOpenSnackbar(true);
        //   // handleMoreClose();

        // }}
        onClick={openPdf}
      >
        <ListItemIcon>
          <HelpOutlineIcon fontSize="small" />
        </ListItemIcon>
        <ListItemText>User Guide</ListItemText>
      </MenuItem>,
    );
  } else if (screenMode === "moreOnly") {
    if (user?.isAdmin || user?.isFocalWrite) {
      moreMenuItems.push(
        <MenuItem
          key="admin"
          onClick={() => {
            setAdminOpen(true);
            handleMoreClose();
          }}
        >
          <ListItemIcon>
            <AdminPanelSettings fontSize="small" />
          </ListItemIcon>
          <ListItemText>Admin</ListItemText>
        </MenuItem>,
      );
      moreMenuItems.push(
        <MenuItem
          key="changelog"
          onClick={(event) => {
            handleTrackMenuOpen(event);
            handleMoreClose();
          }}
        >
          <ListItemIcon>
            <TrackChangesIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Track Log</ListItemText>
        </MenuItem>,
      );
    }
    moreMenuItems.push(
      <MenuItem
        key="userguide2"
        onClick={() => {
          setOpenSnackbar(true);
          handleMoreClose();
        }}
      >
        <ListItemIcon>
          <HelpOutlineIcon fontSize="small" />
        </ListItemIcon>
        <ListItemText>User Guide</ListItemText>
      </MenuItem>,
    );
    moreMenuItems.push(
      <MenuItem
        key="contact2"
        onClick={(e) => {
          handleClick(e);
          handleMoreClose();
        }}
      >
        <ListItemIcon>
          <Email fontSize="small" />
        </ListItemIcon>
        <ListItemText>Contact</ListItemText>
      </MenuItem>,
    );
  }

  return (
    <>
      <AppBar
        position="static"
        sx={{
          background: theme.palette.custom.headerGradient,
          overflow: "visible",
        }}
      >
        <Toolbar sx={{ paddingX: "10px !important", overflow: "visible" }}>
          <Stack direction="column" width={"100%"}>
            {/* Header Row 1 */}
            <Stack
              direction="row"
              sx={{
                justifyContent: "space-between",
                alignItems: "center",
                width: "100%",
                height: "44px",
              }}
            >
              {/* Left Section - Logo, Separator, Title */}
              <Box
                sx={{
                  display: "flex",
                  gap: 2,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {/* Logo */}
                <img
                  src={AppliedIcon}
                  alt="AMAT Logo"
                  style={{
                    height: 30,
                  }}
                />

                {/* Vertical Separator */}
                <Box
                  sx={{
                    width: "1.5px",
                    height: "20px",
                    backgroundColor: "white",
                    opacity: "0.2",
                  }}
                />

                {/* Title */}
                <Typography
                  sx={{
                    fontSize: "16px",
                    fontWeight: "bold",
                    fontFamily: "Inter, sans-serif",
                  }}
                >
                  Advanced Purchasing Program
                </Typography>
              </Box>
              {/* <Stack sx={{paddingBottom:"20px"}}>
                <h5
                  style={{
                    backgroundColor: "#fcf927ff",
                    color: "black",
                    fontSize: "14px",
                  }}
                >
                  You are using QA version of this application. To see live data
                  please click{" "}
                  <a
                    href="https://dca-wb-266/APPC/#/APPSL"
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "#fa0a0aff" }}
                  >
                    {" "}
                    here
                  </a>
                </h5>
              </Stack> */}

              <Stack
                direction="row"
                spacing={2}
                alignItems="center"
                marginTop={"1.25rem"}
              >
                {/* Top global links - responsive per requested widths */}

                <Stack direction="row" spacing={3} alignItems="center">
                  <Stack direction="row" spacing={3} alignItems="center">
                    {screenMode === "all" && (
                      <>
                        <IconLabelButton
                          label="Contact"
                          Icon={Email}
                          onClick={handleClick}
                          size="sm"
                          sx={{
                            width: "3rem",
                            color: "#ffffffce",
                            transition: "background-color 120ms ease",
                            "&:hover": { color: "#fff" },
                            "&:active": { color: "#fff", opacity: 0.9 },
                          }}
                        />
                        <IconLabelButton
                          label="User Guide"
                          Icon={HelpOutlineIcon}
                          size="sm"
                          // onClick={() => {
                          //   setOpenSnackbar(true);
                          //   setTimeout(() => setOpenSnackbar(false), 3000);
                          // }}
                          onClick={openPdf}
                          sx={{
                            width: "3rem",
                            color: "#ffffffce",
                            transition: "background-color 120ms ease",
                            "&:hover": { color: "#fff" },
                            "&:active": { color: "#fff", opacity: 0.9 },
                          }}
                        />
                        {(user?.isAdmin || user?.isFocalWrite) && (
                          <>
                            <IconLabelButton
                              label="Admin"
                              Icon={AdminPanelSettings}
                              size="sm"
                              sx={{
                                width: "3rem",
                                color: "#ffffffce",
                                transition: "background-color 120ms ease",
                                "&:hover": { color: "#fff" },
                                "&:active": { color: "#fff", opacity: 0.9 },
                              }}
                              onClick={() => setAdminOpen(true)}
                            />
                            <IconLabelButton
                              label="Track Log"
                              Icon={TrackChangesIcon}
                              size="sm"
                              sx={{
                                width: "3rem",
                                color: "#ffffffce",
                                transition: "background-color 120ms ease",
                                "&:hover": { color: "#fff" },
                                "&:active": { color: "#fff", opacity: 0.9 },
                              }}
                              onClick={handleTrackMenuOpen}
                            />
                          </>
                        )}
                      </>
                    )}

                    {screenMode === "adminOnly" && (
                      <>
                        {user?.isAdmin || user?.isFocalWrite ? (
                          <>
                            <IconLabelButton
                              label="Admin"
                              Icon={AdminPanelSettings}
                              onClick={() => setAdminOpen(true)}
                              size="sm"
                              sx={{
                                width: "3rem",
                                color: "#ffffffce",
                                transition: "background-color 120ms ease",
                                "&:hover": { color: "#fff" },
                                "&:active": { color: "#fff", opacity: 0.9 },
                              }}
                            />
                            <IconLabelButton
                              label="Track Log"
                              Icon={TrackChangesIcon}
                              onClick={handleTrackMenuOpen}
                              size="sm"
                              sx={{
                                width: "3rem",
                                color: "#ffffffce",
                                transition: "background-color 120ms ease",
                                "&:hover": { color: "#fff" },
                                "&:active": { color: "#fff", opacity: 0.9 },
                              }}
                            />
                          </>
                        ) : null}
                        <IconLabelButton
                          label="More"
                          Icon={MoreHorizIcon}
                          onClick={handleMoreOpen}
                          size="sm"
                          sx={{
                            width: "3rem",
                            color: "#ffffffce",
                            transition: "background-color 120ms ease",
                            "&:hover": { color: "#fff" },
                            "&:active": { color: "#fff", opacity: 0.9 },
                          }}
                        />
                      </>
                    )}

                    {screenMode === "moreOnly" && (
                      <IconLabelButton
                        label="More"
                        Icon={MoreHorizIcon}
                        onClick={handleMoreOpen}
                        size="sm"
                        sx={{
                          width: "3rem",
                          color: "#ffffffce",
                          transition: "background-color 120ms ease",
                          "&:hover": { color: "#fff" },
                          "&:active": { color: "#fff", opacity: 0.9 },
                        }}
                      />
                    )}

                    <Menu
                      anchorEl={moreAnchorEl}
                      open={Boolean(moreAnchorEl)}
                      onClose={handleMoreClose}
                      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                      transformOrigin={{ vertical: "top", horizontal: "right" }}
                    >
                      {moreMenuItems.length ? moreMenuItems : null}
                    </Menu>
                  </Stack>

                  {/* Popover and Snackbar remain available for direct buttons as before */}
                  <Popover
                    id={id}
                    open={openEmail}
                    anchorEl={anchorEl}
                    onClose={handleClose}
                    anchorOrigin={{
                      vertical: "bottom",
                      horizontal: "center",
                    }}
                    transformOrigin={{
                      vertical: "top",
                      horizontal: "center",
                    }}
                    PaperProps={{
                      sx: {
                        p: 1.5,
                        borderRadius: 2,
                        boxShadow: 3,
                        bgcolor: "#f9f9f9",
                        minWidth: 200,
                      },
                    }}
                  >
                    <Typography
                      variant="body2"
                      sx={{ lineHeight: 1.5, maxWidth: 300 }}
                    >
                      Please contact{" "}
                      <Link
                        href={`mailto:${contactEmail1}?subject=${encodeURIComponent(
                          subject,
                        )}`}
                        underline="hover"
                        fontWeight={600}
                        color="primary"
                        sx={{ textDecoration: "underline" }}
                      >
                        {contactName1}
                      </Link>{" "}
                      and{" "}
                      <Link
                        href={`mailto:${contactEmail2}?subject=${encodeURIComponent(
                          subject,
                        )}`}
                        underline="hover"
                        fontWeight={600}
                        color="primary"
                        sx={{ textDecoration: "underline" }}
                      >
                        {contactName2}
                      </Link>{" "}
                      for any queries.
                      <Typography
                        variant="caption"
                        sx={{
                          color: "error.main",
                          display: "block",
                          marginTop: 1,
                        }}
                      >
                        Please don’t create a help-desk ticket because this tool
                        is not supported by GIS.
                      </Typography>
                    </Typography>
                  </Popover>

                  <Snackbar
                    open={openSnackbar}
                    autoHideDuration={5000}
                    anchorOrigin={{ vertical: "top", horizontal: "center" }}
                    onClose={() => setOpenSnackbar(false)}
                  >
                    <Alert severity="info" sx={{ width: "100%" }}>
                      Development In Progress...
                    </Alert>
                  </Snackbar>
                </Stack>

                {/* Divider */}
                <Box
                  aria-hidden
                  sx={{
                    width: "1px",
                    alignSelf: "stretch",
                    bgcolor: "#fff",
                    opacity: 0.2,
                  }}
                />

                {/* Right - User Info */}
                {user ? (
                  <UserProfile name={user.user_Name} role={user.role} />
                ) : (
                  <Typography variant="body2">Loading...</Typography>
                )}
              </Stack>
            </Stack>

            {/* Header Row 2 */}
            <Box
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                width: "100%",
                marginTop: "-20px",
                overflow: "visible",
              }}
            >
              <Tabs
                value={location}
                onChange={(_, v) => onTabChange(v)}
                TabIndicatorProps={{ style: { display: "none" } }}
                sx={{
                  background: "#ddeaef36",
                  borderRadius: "10px 10px 0 0",
                  boxShadow:
                    "0 -6px 24px 0 rgb(0 0 0 / 6%), 1px -5px 7px 0px rgb(0 0 0 / 6%)",
                  minHeight: 40,
                  overflow: "visible",
                  "& .MuiTabs-scroller": {
                    overflow: "visible !important",
                  },
                  "& .MuiTab-root": {
                    color: theme.palette.custom.paleBlue,
                    textTransform: "none",
                    fontSize: "12px",
                    minHeight: 40,
                    minWidth: 0,
                    borderRadius: "10px 10px 0 0",
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    gap: 0.5,
                    background: "none",
                    position: "relative",
                  },
                  "& .MuiTab-root svg": {
                    color: theme.palette.custom.paleBlue,
                  },
                  "& .MuiTab-root:not(:first-of-type)::before": {
                    content: '""',
                    position: "absolute",
                    left: 0,
                    top: "25%",
                    height: "50%",
                    width: "1px",
                    background: theme.palette.custom.paleBlue,
                    opacity: 0.1,
                  },
                  // Hide the vertical line on the selected tab
                  "& .Mui-selected::before": {
                    display: "none",
                  },
                  "& .Mui-selected + .MuiTab-root::before": {
                    display: "none",
                  },
                  "& .Mui-selected": {
                    color: theme.palette.primary.main,
                    background: theme.palette.custom.paleBlue,
                    borderTopLeftRadius: 10,
                    borderTopRightRadius: 10,
                    zIndex: 1,
                    "& svg": {
                      color: theme.palette.primary.main,
                    },
                  },
                }}
              >
                {tabNames.map((tab, index) => {
                  const icon =
                    index === 0 ? (
                      <AssignmentOutlinedIcon
                        sx={{ mr: 0.5 }}
                        fontSize="small"
                      />
                    ) : index === 1 ? (
                      <SpeedOutlinedIcon sx={{ mr: 0.5 }} fontSize="small" />
                    ) : index === 2 ? (
                      <FlashOnOutlinedIcon sx={{ mr: 0.5 }} fontSize="small" />
                    ) : index === 3 ? (
                      <ListAltOutlinedIcon sx={{ mr: 0.5 }} fontSize="small" />
                    ) : null;
                  return (
                    <Tab
                      key={index}
                      disableRipple
                      icon={icon}
                      iconPosition="start"
                      label={tab.name}
                      value={tab.path}
                    />
                  );
                })}
              </Tabs>
            </Box>
            {/* Admin modal (moved from UserProfile) */}
            <AdminPage
              open={adminOpen}
              onClose={() => setAdminOpen(false)}
              currentUserRole={user?.role}
            />
            <HistoryTracking
              open={historyOpen}
              onClose={() => setHistoryOpen(false)}
            />
            <Menu
              anchorEl={trackMenuAnchorEl}
              open={Boolean(trackMenuAnchorEl)}
              onClose={handleTrackMenuClose}
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              transformOrigin={{ vertical: "top", horizontal: "right" }}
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
                onClick={handleTrackInProgress}
                sx={{
                  borderRadius: 1,
                  mx: 1,
                  my: 0.5,
                  "&:hover": {
                    bgcolor: "rgba(9, 98, 132, 0.08)",
                  },
                }}
              >
                <ListItemText>APP Contracting Log</ListItemText>
              </MenuItem>
              <MenuItem
                onClick={handleTrackInProgress}
                sx={{
                  borderRadius: 1,
                  mx: 1,
                  my: 0.5,
                  "&:hover": {
                    bgcolor: "rgba(9, 98, 132, 0.08)",
                  },
                }}
              >
                <ListItemText>PACE Contracting Log</ListItemText>
              </MenuItem>
              <MenuItem
                onClick={handleTrackInProgress}
                sx={{
                  borderRadius: 1,
                  mx: 1,
                  my: 0.5,
                  "&:hover": {
                    bgcolor: "rgba(9, 98, 132, 0.08)",
                  },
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
                  "&:hover": {
                    bgcolor: "rgba(9, 98, 132, 0.12)",
                  },
                }}
              >
                <ListItemText>APP Supplier List Log</ListItemText>
              </MenuItem>
            </Menu>
          </Stack>
        </Toolbar>
      </AppBar>
      {/* Tab Content is rendered by parent */}
    </>
  );
});

export default TopNavHeader;
