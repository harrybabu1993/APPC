import {
  AdminPanelSettings,
  ManageAccounts,
  Settings,
} from "@mui/icons-material";
import {
  Stack,
  Avatar,
  Typography,
  Badge,
  Tooltip,
  Button,
} from "@mui/material";
import AdminPage from "../../Pages/Admin/Admin";
import { useState } from "react";
import useUser from "../../UserProvider/useUser";

function getInitials(name = "") {
  if (!name) return "";
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

// const UserProfile = ({ name = "User", role, size = 36 }) => {
const UserProfile = ({ name, role, onClick, size = 36 }) => {
  const initials = getInitials(name);
  const [open, setOpen] = useState(false);
  const user = useUser();

  return (
    <Stack direction="row" mt={3} mr={1} spacing={1} alignItems="center">
      <Stack
        direction="column"
        sx={{
          color: "#fff",
          lineHeight: 1,
          textAlign: "right",
          alignItems: "flex-end",
        }}
      >
        <Typography sx={{ fontWeight: 300, fontSize: 14, color: "#fff" }}>
          {name}
        </Typography>
        {role ? (
          <Typography sx={{ fontWeight: 300, fontSize: 12, color: "#ffee58" }}>
            {role} {!user.isActive && <>- Deactive</>}
          </Typography>
        ) : null}
      </Stack>
      {user.isAdmin && (
        <Button
          size="small"
          color="light"
          startIcon={<AdminPanelSettings />}
          onClick={() => setOpen(true)}
        >
          Admin
        </Button>
      )}
      {/* <Badge
        onClick={() => (user.isAdmin ? setOpen(true) : {})}
        sx={{ cursor: user.isAdmin ? "pointer" : "default" }}
        badgeContent={
          user.isAdmin ? (
            <Tooltip title="Admin">
              <ManageAccounts sx={{ fontSize: 15 }} />
            </Tooltip>
          ) : (
            0
          )
        }
        color="primary"
      >
        <Avatar
          sx={{
            width: size,
            height: size,
            bgcolor: "transparent",
            color: "#fff",
            fontWeight: 700,
            fontSize: 14,
            border: "1px solid rgba(255,255,255,0.85)",
          }}
        >
          {initials}
        </Avatar>
      </Badge> */}
      {/* Admin Popup */}
      <AdminPage
        open={open}
        onClose={() => setOpen(false)}
        currentUserRole={role}
      />
    </Stack>
  );
};

export default UserProfile;
