import { Stack, Avatar, Typography, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import useUser from "../../UserProvider/useUser";

function getInitials(name = "") {
  if (!name) return "";
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return first.toUpperCase();
}

const UserProfile = ({ name, role, size = 36 }) => {
  const initials = getInitials(name);
  const user = useUser();
  const theme = useTheme();

  const isWideScreen = useMediaQuery("(min-width:1600px)");

  const displayName = (() => {
    if (!name) return "";
    // Show full name only if width ≥ 1600px
    if (isWideScreen) return name;
    // truncate for smaller displays
    return name.length > 17 ? name.slice(0, 17) + "..." : name;
  })();

  return (
    <Stack direction="row" mt={3} mr={1} spacing={1} alignItems="center">
      <Stack
        direction="column"
        sx={{
          color: "#fff",
          lineHeight: 1,
          textAlign: "right",
          alignItems: "flex-start",
        }}
      >
        <Typography
          sx={{
            fontWeight: 300,
            fontSize: 14,
            color: "#fff",
            wordWrap: "break-word",
            whiteSpace: "normal",
            width: "100%", // or a specific width like '200px'
          }}
          title={name}
        >
          {displayName}
        </Typography>
        {role ? (
          <Typography sx={{ fontWeight: 300, fontSize: 12, color: "#ffee58" }}>
            {role} {!user.isActive && <>- Deactive</>}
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
