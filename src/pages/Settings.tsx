import { ChangeEvent, useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Box, Button, Typography } from "@mui/material";
import { Browser } from "@capacitor/browser";
import { authGet, getTokenStore } from "@regimenthq/shell-auth";
import { PresenceDot, usePresence } from "@regimenthq/messenger-core";
import initials from "../components/account/initials.ts";
import AvatarEditSheet from "../components/account/AvatarEditSheet.tsx";
import ConfirmToast from "../components/account/ConfirmToast.tsx";
import MenuRow from "../components/account/MenuRow.tsx";
import SettingsCard from "../components/account/SettingsCard.tsx";
import EmailNotificationsSettings from "../components/EmailNotificationsSettings.tsx";
import TopBar from "../components/TopBar.tsx";
import { openWebPage } from "../services/webPages.ts";
import { useCurrentOrganization } from "../services/currentOrganization.ts";

type CurrentUser = {
  id?: number; name?: string; email?: string; photo_url?: string; user_type?: string; admin?: boolean;
};

const ROLE_LABELS: Record<string, string> = {
  owner: "Owner", manager: "Manager", team: "Team member", admin: "Admin",
};

const Field = ({ label, value }: { label: string; value: string }) => (
  <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
    <Typography sx={{ width: 120, flexShrink: 0, fontSize: 14, lineHeight: 1.3, letterSpacing: "-0.14px", color: "#66666E" }}>
      {label}
    </Typography>
    <Typography
      sx={{ flex: 1, minWidth: 0, overflowWrap: "anywhere", fontSize: 14, lineHeight: 1.3, letterSpacing: "-0.14px", color: "#171718" }}
    >
      {value}
    </Typography>
  </Box>
);

// Settings (Figma "ST1 · Settings"), opened from the Account sheet: the profile photo,
// account details, the email-notification switches, and the in-app account deletion path
// that the App Store expects (guideline 5.1.1(v)).
const Settings = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(getTokenStore().getUser() as CurrentUser | null);
  const presence = usePresence(user?.id) ?? "online";
  const { current: organization, allOrganizations } = useCurrentOrganization();
  const fileRef = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<File | null>(null);
  const [toastOpen, setToastOpen] = useState(false);
  const closeToast = useCallback(() => setToastOpen(false), []);

  const contractor = user?.user_type === "contractor";
  const admin = Boolean(user?.admin) || allOrganizations;
  const role = contractor ? "Professional" : admin ? "Admin" : ROLE_LABELS[organization?.role ?? ""];
  // A professional works with several practices and an admin sees them all: only an office
  // user belongs to the one in the switcher.
  const organizationName = !contractor && !admin ? organization?.name : undefined;

  // Account deletion lives on the platform; open it signed in.
  const openAccountSettings = () => openWebPage(user?.id ? `/profiles/${user.id}/edit` : "/");

  // Back from the browser: if they deleted the account, the 401 signs them out here.
  useEffect(() => {
    const handle = Browser.addListener("browserFinished", () => {
      authGet("config").catch(() => {});
    });
    return () => { handle.then((h) => h.remove()).catch(() => {}); };
  }, []);

  // The phone's own menu (Photo Library, Take Photo, Choose File) comes up for the input.
  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const chosen = e.target.files?.[0];
    e.target.value = "";
    if (chosen) setPicked(chosen);
  };

  const onAvatarUploaded = (photoUrl?: string) => {
    setPicked(null);
    setToastOpen(true);
    const store = getTokenStore();
    const current = store.getUser();
    if (!current) return;
    const updated = { ...current, photo_url: photoUrl };
    store.setUser(updated);
    setUser(updated as CurrentUser);
  };

  return (
    <Box
      sx={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        boxSizing: "border-box",
        bgcolor: "#FFFFFF",
        // The top bar takes the top inset itself, so its colour runs under the status bar.
        pb: "var(--safe-area-inset-bottom, env(safe-area-inset-bottom))",
      }}
    >
      <TopBar variant="pushed" onBack={() => navigate("/")} title="Settings" />

      <Box sx={{ flex: 1, overflowY: "auto", p: 2, display: "flex", flexDirection: "column", gap: 1.5 }}>
        <Box
          component="section"
          sx={{
            display: "flex", alignItems: "center", gap: 1.5, p: 2, minHeight: 100, boxSizing: "border-box", flexShrink: 0,
            backgroundColor: "#FFFFFF", border: "1px solid #EBEBF1", borderRadius: "12px",
          }}
        >
          <Box sx={{ position: "relative", p: "1.124px", borderRadius: "999px", border: "0.831px solid #E8E8EF", display: "flex", flexShrink: 0 }}>
            <Box
              sx={{
                width: 37.753, height: 37.753, borderRadius: "999px", overflow: "hidden", backgroundColor: "#C7C2FF",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#171718", fontSize: 16, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.16px",
              }}
            >
              {user?.photo_url
                ? <Box component="img" src={user.photo_url} alt="" sx={{ width: "100%", height: "100%", objectFit: "cover" }} />
                : initials(user?.name)}
            </Box>
            <PresenceDot state={presence} />
          </Box>
          <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: "2px" }}>
            <Typography sx={{ fontSize: 16, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.16px", color: "#242427" }}>
              Profile photo
            </Typography>
            <Typography sx={{ fontSize: 12, lineHeight: 1.3, letterSpacing: "-0.12px", color: "#66666E" }}>
              Your team sees it in chats
            </Typography>
          </Box>
          <Button
            variant="outlined"
            onClick={() => fileRef.current?.click()}
            sx={{
              flexShrink: 0, height: 32, px: 4, borderRadius: "99999px", textTransform: "none", whiteSpace: "nowrap",
              fontSize: 14, fontWeight: 500, lineHeight: "normal",
              backgroundColor: "#FFFFFF", color: "#171718", borderColor: "#EBEBF1",
              "&:hover": { backgroundColor: "#FFFFFF", borderColor: "#EBEBF1" },
            }}
          >
            Change photo
          </Button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={pick} />
        </Box>

        <SettingsCard title="Account details">
          <Field label="Name" value={user?.name || "—"} />
          {user?.email && <Field label="Email" value={user.email} />}
          {role && <Field label="Role" value={role} />}
          {organizationName && <Field label="Organization" value={organizationName} />}
        </SettingsCard>

        <EmailNotificationsSettings />

        <SettingsCard title="Delete account">
          <Typography sx={{ fontSize: 14, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.14px", color: "#66666E" }}>
            Account deletion is handled on the Swiss Monkey website. This opens your account settings there,
            where you can delete your account.
          </Typography>
          {/* The row's tap area spans the card; its label lines up with the text above. */}
          <Box sx={{ mx: -2 }}>
            <MenuRow
              label="Delete account"
              color="#D92D20"
              trailing="none"
              divider={false}
              onClick={openAccountSettings}
            />
          </Box>
        </SettingsCard>
      </Box>

      <AvatarEditSheet file={picked} onClose={() => setPicked(null)} onUploaded={onAvatarUploaded} />
      <ConfirmToast open={toastOpen} text="Profile photo updated" onClose={closeToast} />
    </Box>
  );
};

export default Settings;
