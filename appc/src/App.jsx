import { useState } from "react";
import AppList from "./APPList/AppList";
import "./App.css";
import {
  AppBar,
  Toolbar,
  Typography,
  Stack,
  Box,
  Avatar,
  Tabs,
  Tab,
  Paper,
} from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import AppliedIcon from "../src/assets/Applied_Logo.svg";

function App() {
  const tabs = [
    "APP Contracting",
    "PACE Contracting",
    "DASH Contracting",
    "APP Supplier List",
  ];

  // Default: last tab selected
  const [activeTab, setActiveTab] = useState(tabs.length - 1);

  const handleChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <Stack
      sx={{
        height: "100vh",
        width: "100vw",

        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <AppBar position="static" sx={{ bgcolor: "#076394ff" }}>
        <Toolbar>
          <Stack
            direction="row"
            sx={{
              width: "100%",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            {/* Left - Logo */}
            <Stack direction="row" alignItems="center">
              <img
                src={AppliedIcon}
                alt="AMAT Logo"
                style={{
                  width: 120,
                  borderRight: "1px solid white",
                  margin: "10px 5px",
                  paddingRight: "10px",
                }}
              />
            </Stack>

            {/* Center - Title */}
            <Typography
              sx={{
                fontWeight: "bold",
                flexGrow: 1,
                textAlign: "left",
                fontSize: 22,
                marginLeft: 2,
              }}
            >
              Advance Purchasing Program
            </Typography>

            {/* Right - User Info */}
            <Stack direction="row" alignItems="center" spacing={1}>
              <Avatar
                sx={{
                  bgcolor: "#fff",
                  color: "#0e4d6f",
                  width: 32,
                  height: 32,
                }}
              >
                <PersonIcon fontSize="small" />
              </Avatar>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                User
              </Typography>
            </Stack>
          </Stack>
        </Toolbar>
      </AppBar>

      {/* Tabs */}
      <Paper square backgroungColor="#e0f4fbff">
        <Tabs
          value={activeTab}
          onChange={handleChange}
          textColor="primary"
          indicatorColor="primary"
          aria-label="APP Tabs"
          variant="fullWidth"
        >
          {tabs.map((tab, index) => (
            <Tab key={tab} label={tab} />
          ))}
        </Tabs>
      </Paper>

      {/* Content */}
      <Box sx={{ flex: 1, overflow: "auto", p: 1, bgcolor: "#e0f4fbff" }}>
        {activeTab === 3 ? (
          <AppList />
        ) : (
          <Paper elevation={1} sx={{ p: 3 }}>
            <Typography variant="h6" fontWeight="bold">
              {tabs[activeTab]}
            </Typography>
            <Typography variant="body1" sx={{ mt: 1, color: "text.secondary" }}>
              Content for <b>{tabs[activeTab]}</b> goes here.
            </Typography>
          </Paper>
        )}
      </Box>
      {/* Footer */}
      <footer className="footer">© Applied Materials Confidential. 6.6</footer>
    </Stack>
  );
}

export default App;
