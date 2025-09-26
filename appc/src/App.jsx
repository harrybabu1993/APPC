import "./App.css";
import { Typography, Stack, Box, Paper } from "@mui/material";
import Copyright from "./components/Shared/copyright/Copyright";
import TopNavHeader from "./components/Shared/Header/TopNavHeader";
import { useState, useMemo, useEffect } from "react";
import AppContracting from "./Pages/FourApps/AppContracting/AppContracting";
import PaceContracting from "./Pages/FourApps/PaceContracting/PaceContracting";
import DashContracting from "./Pages/FourApps/DashContracting/DashContracting";
import AppSupplierList from "./Pages/FourApps/AppSupplierList/AppSupplierList";

function App() {
  const [selectedTab, setSelectedTab] = useState(3);
  const tabComponents = useMemo(
    () => [AppContracting, PaceContracting, DashContracting, AppSupplierList],
    []
  );
  const CurrentTabComponent = tabComponents[selectedTab];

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
          <CurrentTabComponent />
        </Box>
      </Box>
      {/* Copyright Footer */}
      <Copyright />
    </>
  );
}

export default App;
