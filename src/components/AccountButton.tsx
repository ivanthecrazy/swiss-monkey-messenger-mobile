import { useState } from "react";
import { useNavigate } from "react-router";
import {
  Box, Button, ButtonBase, Dialog, DialogActions, DialogContent, DialogContentText,
  DialogTitle, Typography,
} from "@mui/material";
import { Browser } from "@capacitor/browser";
import { getTokenStore, logout } from "@regimenthq/shell-auth";
import {
  PresenceDot, openReferPractice, resourceUrl, usePracticeReferralsEnabled, usePresence,
} from "@regimenthq/messenger-core";
import { unregisterPush } from "../services/push.ts";
import { PLATFORM_ORIGIN } from "../services/config.ts";
import { TOP_BAR } from "./topBarColors.ts";
import BottomSheet from "./account/BottomSheet.tsx";
import MenuRow, { MenuCard } from "./account/MenuRow.tsx";
import initials from "./account/initials.ts";
import settingsIcon from "../assets/account/settings.svg";
import helpIcon from "../assets/account/help.svg";
import signOutIcon from "../assets/account/sign-out.svg";
import referIcon from "../assets/account/refer.svg";
import profileIcon from "../assets/work/user-check.svg";

// The stored user carries more than shell-auth's User type declares (e.g. photo_url
// from the login serializer), so read those extra fields loosely.
type CurrentUser = { id?: number; name?: string; email?: string; photo_url?: string; user_type?: string };

// The help center for the user's side (the web's "Resources"): this platform's own /help
// once it's live, the production one until then.
const helpCenterUrl = (contractor: boolean) => {
  const track = contractor ? "/help/contractors" : "/help/organizations";
  const url = resourceUrl(`https://platform.swissmonkey.io${track}`, track);
  return url.startsWith("/") ? `${PLATFORM_ORIGIN}${url}` : url;
};

// Who's signed in, at the top of the sheet (Figma "Profile Card"). Display only.
const ProfileCard = ({ user }: { user: CurrentUser | null }) => (
  <Box
    sx={{
      display: "flex", alignItems: "center", gap: 1.5, p: 2,
      backgroundColor: "#FFFFFF", border: "1px solid #EBEBF1", borderRadius: "12px",
    }}
  >
    <Box
      sx={{
        width: 48, height: 48, flexShrink: 0, borderRadius: "999px", overflow: "hidden", backgroundColor: "#5E00FF",
        display: "flex", alignItems: "center", justifyContent: "center",
        color: "#FFFFFF", fontSize: 16, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.16px",
      }}
    >
      {user?.photo_url
        ? <Box component="img" src={user.photo_url} alt="" sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
        : initials(user?.name)}
    </Box>
    <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: "2px" }}>
      <Typography noWrap sx={{ fontSize: 18, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.18px", color: "#242427" }}>
        {user?.name || "Signed in"}
      </Typography>
      {user?.email && (
        <Typography noWrap sx={{ fontSize: 14, lineHeight: 1.3, letterSpacing: "-0.14px", color: "#66666E" }}>
          {user.email}
        </Typography>
      )}
    </Box>
  </Box>
);

// The signed-in user's avatar in the root top bar (Figma "Profile button"), opening the
// Account sheet (Figma "AC1 · Account"): who you are, then My profile (onOpenProfile, the
// pro's own profile when the platform has it on — see Messenger), Settings, Refer a practice, Help center
// and Sign out. The status dot is the user's own presence, as others see it — online while
// they're looking at this bar, until the server says otherwise.
const AccountButton = ({ onOpenProfile }: { onOpenProfile?: () => void }) => {
  const navigate = useNavigate();
  // Read once on mount; returning from Settings remounts this, so an avatar
  // changed there shows up without extra plumbing.
  const [user] = useState(getTokenStore().getUser() as CurrentUser | null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const presence = usePresence(user?.id) ?? "online";

  const canReferPractice = usePracticeReferralsEnabled();

  const choose = (action: () => void) => () => { setSheetOpen(false); action(); };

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
        onClick={() => setSheetOpen(true)}
        aria-label="Account"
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

      <BottomSheet open={sheetOpen} onClose={() => setSheetOpen(false)} title="Account">
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          <ProfileCard user={user} />
          <MenuCard>
            {onOpenProfile && <MenuRow icon={profileIcon} label="My profile" onClick={choose(onOpenProfile)} />}
            <MenuRow icon={settingsIcon} label="Settings" onClick={choose(() => navigate("/settings"))} />
            {canReferPractice && <MenuRow icon={referIcon} label="Refer a practice" onClick={choose(openReferPractice)} />}
            <MenuRow
              icon={helpIcon}
              label="Help center"
              trailing="external"
              onClick={choose(() => { Browser.open({ url: helpCenterUrl(user?.user_type === "contractor") }).catch(() => {}); })}
            />
            <MenuRow
              icon={signOutIcon}
              label="Sign out"
              color="#D92D20"
              trailing="none"
              divider={false}
              onClick={choose(() => setConfirmOpen(true))}
            />
          </MenuCard>
        </Box>
      </BottomSheet>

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
