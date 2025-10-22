import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from "@mui/material";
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

export default function ConfirmDialog({ open, title, message, onConfirm, onCancel }) {
  return (
    <Dialog open={open} onClose={onCancel} maxWidth="xs" fullWidth>
      {title && <DialogTitle sx={{background:'#0a7ea5ff', color:'#fff'}}>{title}</DialogTitle>}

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
