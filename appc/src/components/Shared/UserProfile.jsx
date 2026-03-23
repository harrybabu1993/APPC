import { Stack, Avatar, Typography, useMediaQuery } from "@mui/material";
import { useTheme } from "@mui/material/styles";
import useUser from "../../UserProvider/useUser";

function getInitials(name = "") {
  if (!name) return "";
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] || "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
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
    <Stack direction="row" mr={1} spacing={1} alignItems="center">
      <Stack
        direction="column"
        sx={{
          color: "#fff",
          lineHeight: 1,
          textAlign: "right",
          alignItems: "flex-end",
        }}
      >
        <Typography
          sx={{
            fontWeight: 500,
            fontSize: 13,
            color: "#fff",
            wordWrap: "break-word",
            whiteSpace: "normal",
            width: "100%",
            textAlign: "right",
          }}
          title={name}
        >
          {displayName}
        </Typography>
        {role ? (
          <Typography
            sx={{
              fontWeight: 400,
              fontSize: 11,
              color: "rgba(255,255,255,0.65)",
            }}
          >
            {role} {!user.isActive && <>- Deactive</>}
          </Typography>
        ) : null}
      </Stack>
      <Avatar
        sx={{
          width: size,
          height: size,
          bgcolor: "rgba(255,255,255,0.15)",
          color: "#fff",
          fontWeight: 700,
          fontSize: 13,
          border: "2px solid rgba(255,255,255,0.5)",
        }}
      >
        {initials}
      </Avatar>
    </Stack>
  );
};

export default UserProfile;
