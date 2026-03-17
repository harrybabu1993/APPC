import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import { Server } from "../../public/Environment/Server";
import { Urls } from "../../public/Environment/Urls";
import * as actions from "../Actions/actions";
import store from "../Store/store";

export function setNotification(notification) {
  store.dispatch(actions.setNotification(notification));
}

export function setLoading(loading) {
  store.dispatch(actions.setLoading(loading));
}
export function getLoginUserDetails() {
  setLoading(true);

  const fetchData = async () => {
    const response = await fetch(
      `${Server.URL}${Urls.User.GetLoginUserDetails}`,
      {
        method: "GET",
        credentials: "include",
      }
    );
    if (response.statusText === "OK") {
      setLoading(false);
      await response.json().then((data) => {
        store.dispatch(actions.setUserDetails(data));
        // store.dispatch(actions.setUserDetails({...data, user_Name:"Lexie Han"}));
      });
    } else {
      setLoading(false);
      response.text().then((data) => {
        console.error(data);
      });
    }
  };

  fetchData().catch((e) => {
    setLoading(false);
    console.error(e);
  });
}

export async function getUserChangeLog(uniqueIds) {
  if (!uniqueIds || uniqueIds.length === 0) return [];

  setLoading(true);
  try {
    const response = await fetch(
      `${Server.URL}${Urls.APPCSupplierList.GetUserChangeLog}`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ UniqueIds: uniqueIds }),
      }
    );

    if (response.ok) {
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    }

    const text = await response.text();
    setNotification({
      open: true,
      message: text || "Failed to fetch change log.",
      type: "error",
    });
    return [];
  } catch (error) {
    console.error(error);
    setNotification({ open: true, message: error.message, type: "error" });
    return [];
  } finally {
    setLoading(false);
  }
}

export function UpdateStatus(newStatus, uniqueIDs, GetAPPCSupplierList) {
  if (!uniqueIDs) return;

  setLoading(true);
  const fetchData = async () => {
    const response = await fetch(
      `${Server.URL}${Urls.APPCSupplierList.UpdateStatus}`,
      {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          UniqueIDs: uniqueIDs,
          Status: newStatus,
        }),
      }
    );

    if (response.statusText === "OK") {
      setLoading(false);
      response.text().then((text) => {
        setNotification({ open: true, message: text, type: "success" });
        // 🔄 Optionally reload data table
        GetAPPCSupplierList();
      });
    } else {
      setLoading(false);
      response.text().then((text) => {
        console.error(text);
        setNotification({ open: true, message: text, type: "error" });
      });
    }
  };

  fetchData().catch((error) => {
    setLoading(false);
    console.error(error);
    setNotification({ open: true, message: error.message, type: "error" });
  });
}

export function downloadExcel(filename, fileType) {
  setLoading(true);
  console.log("EXPORT CLICKED");
  fetch(`${Server.URL}${Urls.APPCSupplierList.DownloadExport}/${filename}`, {
    method: "GET",
    credentials: "include",
  })
    .then((response) => {
      setLoading(false);
      let filename = "APPC " + fileType + ".xlsx";
      if (response.status == 200) {
        response.blob().then((blob) => {
          console.log(blob);
          if (blob.type === "application/octet-stream") {
            let url = window.URL.createObjectURL(blob);
            let a = document.createElement("a");
            a.href = url;
            a.download = filename;
            a.click();
          } else {
            setNotification({
              open: true,
              message: "Some error occured.",
              type: "error",
            });
          }
        });
      } else {
        response.text().then((text) => {
          console.error(text);
          setNotification({ open: true, type: "error", message: text });
        });
      }
    })
    .catch((error) => {
      setLoading(false);
      console.error(error);
      setNotification({ open: true, type: "error", message: error.message });
    });
}

export default function ConfirmDialog({
  open,
  title,
  message,
  onConfirm,
  onCancel,
}) {
  return (
    <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth>
      {title && (
        <DialogTitle sx={{ background: "#0a7ea5ff", color: "#fff" }}>
          {title}
        </DialogTitle>
      )}

      <DialogContent dividers>
        <Typography>{message}</Typography>
      </DialogContent>

      <DialogActions>
        <Button onClick={onCancel} color="secondary">
          Cancel
        </Button>
        <Button onClick={onConfirm} color="primary" variant="contained">
          Confirm
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export function InsertUserCount() {
  setLoading(true);

  const fetchData = async () => {
    const response = await fetch(
      `${Server.URL}${Urls.APPCSupplierList.InsertUserCount}`,
      {
        method: "POST",
        credentials: "include",
      }
    );

    if (response.statusText === "OK") {
      setLoading(false);
      response.text().then((data) => {
        console.log("User count inserted successfully:", data);
      });
    } else {
      setLoading(false);
      response.text().then((data) => {
        console.error("Failed to insert user count:", data);
      });
    }
  };

  fetchData().catch((e) => {
    setLoading(false);
    console.error("API error while inserting user count:", e);
  });
}
