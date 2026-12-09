import { useState } from "react";
import { useNavigate } from "react-router";
import {
  Box, Button, ButtonBase, Dialog, DialogActions, DialogContent, DialogContentText,
  DialogTitle, Menu, MenuItem,
} from "@mui/material";
import { getTokenStore, logout } from "@regimenthq/shell-auth";
import { PresenceDot, usePresence } from "@regimenthq/messenger-core";
import { unregisterPush } from "../services/push.ts";
import { TOP_BAR } from "./topBarColors.ts";

// The stored user carries more than shell-auth's User type declares (e.g. photo_url
// from the login serializer), so read those extra fields loosely.
type CurrentUser = { id?: number; name?: string; photo_url?: string };

const initials = (name?: string) =>
  (name || "?")
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

// The signed-in user's avatar in the root top bar (Figma "Profile button"), opening the
// account menu: My Profile (onOpenProfile, the pro's own profile when the platform has it
// on — see Messenger), Settings and Sign out. The status dot is the user's own presence, as
// others see it — online while they're looking at this bar, until the server says otherwise.
const AccountButton = ({ onOpenProfile }: { onOpenProfile?: () => void }) => {
  const navigate = useNavigate();
  // Read once on mount; returning from Settings remounts this, so an avatar
  // changed there shows up without extra plumbing.
  const [user] = useState(getTokenStore().getUser() as CurrentUser | null);
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const presence = usePresence(user?.id) ?? "online";

  const signOut = async () => {
    setConfirmOpen(false);
    // Drop this device's push token first — while we're still authenticated —
    // so the next user on this device doesn't get the previous one's alerts.
    await unregisterPush();
    await logout(); // revokes the token server-side + clears the local session
    navigate("/login", { replace: true });
  };

  return (
    <>
      <ButtonBase
        onClick={(e) => setAnchor(e.currentTarget)}
        aria-label="Account menu"
        // The avatar's own size, as in the design; the touch target reaches 40px around it.
        sx={{
          position: "relative", width: 24, height: 24, borderRadius: "999px",
          "&::after": { content: '""', position: "absolute", inset: -8 },
        }}
      >
        <Box
          sx={{
            position: "relative", p: "0.674px", borderRadius: "999px", border: "0.5px solid #E8E8EF", display: "flex",
          }}
        >
          <Box
            sx={{
              width: 22.652, height: 22.652, borderRadius: "999px", overflow: "hidden",
              backgroundColor: TOP_BAR.profileAvatar, color: TOP_BAR.background,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 10, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.1px",
            }}
          >
            {user?.photo_url
              ? <Box component="img" src={user.photo_url} alt="" sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
              : initials(user?.name)}
          </Box>
          <PresenceDot state={presence} />
        </Box>
      </ButtonBase>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        {onOpenProfile && (
          <MenuItem onClick={() => { setAnchor(null); onOpenProfile(); }}>My Profile</MenuItem>
        )}
        <MenuItem onClick={() => { setAnchor(null); navigate("/settings"); }}>Settings</MenuItem>
        <MenuItem onClick={() => { setAnchor(null); setConfirmOpen(true); }}>Sign out</MenuItem>
      </Menu>

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Sign out?</DialogTitle>
        <DialogContent>
          <DialogContentText>You'll need to sign in again to use the messenger.</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button color="error" variant="contained" onClick={signOut}>Sign out</Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default AccountButton;
