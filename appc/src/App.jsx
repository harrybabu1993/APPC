import "./App.css";
import { Box, Snackbar, Alert, Backdrop, IconButton } from "@mui/material";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import Copyright from "./components/Shared/copyright/Copyright";
import SideNavPanel from "./components/Shared/SideNav/SideNavPanel";
import PageTitleBar from "./components/Shared/PageTitleBar/PageTitleBar";
import { useState, useMemo, useEffect, useCallback } from "react";
import Dashboard from "./Pages/Dashboard/Dashboard";
import AppContracting from "./Pages/FourApps/AppContracting/AppContracting";
import PaceContracting from "./Pages/FourApps/PaceContracting/PaceContracting";
import DashContracting from "./Pages/FourApps/DashContracting/DashContracting";
import AppSupplierList from "./Pages/FourApps/AppSupplierList/AppSupplierList";
import { useSelector } from "react-redux";
import { setNotification, getLoginUserDetails } from "./Services/service";
import { BeatLoader } from "react-spinners";

const TAB_NAMES = [
  "Dashboard",
  "APP Contracting",
  "PACE Contracting",
  "DASH Contracting",
  "APP Supplier List",
];

function App() {
  const [selectedTab, setSelectedTab] = useState(0);
  const [navState, setNavState] = useState("expanded"); // "expanded" | "collapsed" | "closed"
  const loading = useSelector((state) => state.loading);

  const tabComponents = useMemo(
    () => [
      Dashboard,
      AppContracting,
      PaceContracting,
      DashContracting,
      AppSupplierList,
    ],
    [],
  );
  const notification = useSelector((state) => state.notification);

  function handleCloseNotification() {
    setNotification({ ...notification, open: false, message: "" });
  }

  const CurrentTabComponent = tabComponents[selectedTab];
  const isDashboard = selectedTab === 0;

  const handleNavStateChange = useCallback(
    (newState) => setNavState(newState),
    [],
  );

  useEffect(() => {
    getLoginUserDetails();
  }, []);

  return (
    <>
      <Box sx={{ display: "flex", height: "100vh", overflow: "hidden" }}>
        {/* Side Navigation */}
        <SideNavPanel
          selectedTab={selectedTab}
          onTabChange={setSelectedTab}
          navState={navState}
          onNavStateChange={handleNavStateChange}
        />

        {/* Floating reopen tag — visible only when sidebar is fully closed */}
        <Box
          onClick={() => handleNavStateChange("expanded")}
          sx={{
            position: "fixed",
            left: 0,
            top: "50%",
            transform: `translateY(-50%) translateX(${navState === "closed" ? 0 : "-100%"})`,
            zIndex: 1201,
            width: 20,
            height: 44,
            bgcolor: "#0D3F66",
            borderRadius: "0 8px 8px 0",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            opacity: navState === "closed" ? 1 : 0,
            transition:
              navState === "closed"
                ? "transform 250ms cubic-bezier(0.4,0,0.2,1) 200ms, opacity 250ms cubic-bezier(0.4,0,0.2,1) 200ms"
                : "transform 150ms cubic-bezier(0.4,0,0.2,1), opacity 150ms cubic-bezier(0.4,0,0.2,1)",
            pointerEvents: navState === "closed" ? "auto" : "none",
            "&:hover": { bgcolor: "#1a5a85" },
          }}
        >
          <ChevronRightIcon sx={{ fontSize: 16, color: "#fff" }} />
        </Box>

        {/* Main content area */}
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            minWidth: 0,
            height: "100vh",
            transition: "flex 280ms cubic-bezier(0.4,0,0.2,1)",
          }}
        >
          {/* Page title bar */}
          <PageTitleBar title={TAB_NAMES[selectedTab]} />

          {/* Page content */}
          <Box
            sx={(t) => ({
              flex: 1,
              overflow: "hidden",
              p: isDashboard ? "16px 16px 4px" : 1,
              bgcolor: t.palette.custom.paleBlue,
            })}
          >
            {isDashboard ? (
              <Dashboard onNavigate={setSelectedTab} />
            ) : (
              <CurrentTabComponent />
            )}
          </Box>

          {/* Copyright Footer */}
          <Copyright />
        </Box>
      </Box>

      <Snackbar
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        open={notification.open}
        autoHideDuration={10000}
        onClose={handleCloseNotification}
      >
        <Alert
          // eslint-disable-next-line no-extra-boolean-cast
          severity={!!notification.type ? notification.type : "info"}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {notification.message}
        </Alert>
      </Snackbar>
      {loading > 0 && (
        <Backdrop
          open={loading > 0}
          sx={{ color: "#fff", zIndex: 1000, direction: "column" }}
        >
          <BeatLoader color="#baf2f4" />
        </Backdrop>
      )}
    </>
  );
}

export default App;
