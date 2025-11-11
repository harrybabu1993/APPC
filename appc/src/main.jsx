import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "@mui/material/styles";
import { CssBaseline } from "@mui/material";
import "./index.css";
import App from "./App.jsx";
import theme from "./Theme/index.js";
import UserProvider from "./UserProvider/UserProvider.jsx";
import { Provider } from "react-redux";
import store from "./Store/store.jsx";
import { HashRouter } from "react-router";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <UserProvider>
        <HashRouter>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            <App />
          </ThemeProvider>
        </HashRouter>
      </UserProvider>
    </Provider>
  </StrictMode>
);
