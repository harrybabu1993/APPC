import "./App.css";
import {
  Typography,
  Stack,
  Box,
  Paper,
  Snackbar,
  Alert,
  Backdrop,
} from "@mui/material";
import Copyright from "./components/Shared/copyright/Copyright";
import TopNavHeader from "./components/Shared/Header/TopNavHeader";
import { useState, useMemo, useEffect } from "react";
import AppContracting from "./Pages/FourApps/AppContracting/AppContracting";
import PaceContracting from "./Pages/FourApps/PaceContracting/PaceContracting";
import DashContracting from "./Pages/FourApps/DashContracting/DashContracting";
import AppSupplierList from "./Pages/FourApps/AppSupplierList/AppSupplierList";
import { useSelector } from "react-redux";
import { setNotification, getLoginUserDetails } from "./Services/service";
import { BeatLoader } from "react-spinners";
import { Route, Routes } from "react-router";

function App() {
  const [selectedTab, setSelectedTab] = useState(3);
  const loading = useSelector((state) => state.loading);

  const tabComponents = useMemo(
    () => [AppContracting, PaceContracting, DashContracting, AppSupplierList],
    []
  );
  const notification = useSelector((state) => state.notification);

  function handleCloseNotification() {
    setNotification({ ...notification, open: false, message: "" });
  }
  const CurrentTabComponent = tabComponents[selectedTab];

  useEffect(() => {
    getLoginUserDetails();
  }, []);

  return (
    <>
      <Box
        className="d-flex flex-column gap-2"
        sx={{ height: "calc(100vh - 20px)" }}
      >
        {/* Header */}
        <TopNavHeader selectedTab={selectedTab} onTabChange={setSelectedTab} />
        {/* Tab content */}
        <Box
          sx={(theme) => ({
            flex: 1,
            position: "relative",
            zIndex: 2,
            overflow: "hidden",
            p: 1,
            bgcolor: theme.palette.custom?.paleBlue ?? "#e0f4fb",
            height: "calc(100vh - 64px - 16px)",
          })}
        >
          <Routes>
            <Route path="/" element={<AppContracting />} index ></Route>
            <Route path="/PACEC" element={<PaceContracting />}></Route>
            <Route path="/DASHC" element={<DashContracting />}></Route>
            <Route path="/APPSL" element={<AppSupplierList />}></Route>
          </Routes>
        </Box>
      </Box>
      {/* Copyright Footer */}
      <Copyright />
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
          sx={{ color: "#fff", zIndex: 2000, direction: "column" }}
        >
          <BeatLoader color="#baf2f4" />
        </Backdrop>
      )}
    </>
  );
}

export default App;
