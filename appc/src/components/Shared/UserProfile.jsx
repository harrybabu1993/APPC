import { Stack, Avatar, Typography } from "@mui/material";

function getInitials(name = "") {
  if (!name) return "";
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

// const UserProfile = ({ name = "User", role, size = 36 }) => {
const UserProfile = ({name, role, onClick, size = 36 }) => {
  const initials = getInitials(name);

  return (
    <Stack direction="row" spacing={1} alignItems="center">
      <Stack
        direction="column"
        sx={{
          color: "#fff",
          lineHeight: 1,
          textAlign: "right",
          alignItems: "flex-end",
        }}
        onClick={onClick}
      >
        <Typography sx={{ fontWeight: 300, fontSize: 14, color: "#fff" }}>
          {name}
        </Typography>
        {role ? (
          <Typography sx={{ fontWeight: 300, fontSize: 12, color: "#ffee58" }}>
            {role}
          </Typography>
        ) : null}
      </Stack>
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
    </Stack>
  );
};

export default UserProfile;
