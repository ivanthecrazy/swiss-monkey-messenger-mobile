import { useEffect, useState } from "react";
import { Box, Switch, Typography } from "@mui/material";
import toast from "react-hot-toast";
import { authGet, authPost, errorMessage } from "@regimenthq/shell-auth";
import SettingsCard from "./account/SettingsCard.tsx";

// The web Account Settings' "Manage Email Notifications" switches, over
// GET/POST /api/email_subscription, as a card of the Settings screen. Each switch saves as
// it flips. Hidden until the preferences load, so a platform that predates the route shows
// nothing.

type Preferences = { job_notification_subscribed: boolean; message_email_subscribed: boolean };
type Key = keyof Preferences;

const SWITCHES: { key: Key; label: string; description: string }[] = [
  {
    key: "job_notification_subscribed",
    label: "New job notifications",
    description: "An email when new jobs are posted.",
  },
  {
    key: "message_email_subscribed",
    label: "New message notifications",
    description: "An email when you have unread messages or someone mentions you.",
  },
];

const switchSx = {
  flexShrink: 0,
  "& .MuiSwitch-switchBase.Mui-checked": { color: "#5E00FF" },
  "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": { backgroundColor: "#5E00FF" },
};

const EmailNotificationsSettings = () => {
  const [prefs, setPrefs] = useState<Preferences | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    authGet<Preferences>("email_subscription")
      .then((res) => { if (!cancelled) setPrefs(res); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  if (!prefs) return null;

  const toggle = async (key: Key, next: boolean) => {
    const revert = (message: string) => {
      setPrefs((prev) => (prev ? { ...prev, [key]: !next } : prev));
      toast.error(message);
    };
    setPrefs((prev) => (prev ? { ...prev, [key]: next } : prev));
    setSaving(true);
    try {
      const res = await authPost<{ success?: boolean }>("email_subscription", { user: { [key]: next } });
      if (!res?.success) revert("Couldn't save preference");
    } catch (err) {
      revert(errorMessage(err, "Couldn't save preference"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <SettingsCard title="Email notifications">
      {SWITCHES.map(({ key, label, description }) => (
        <Box key={key} sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontSize: 14, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.14px", color: "#242427" }}>
              {label}
            </Typography>
            <Typography sx={{ fontSize: 12, lineHeight: 1.3, letterSpacing: "-0.12px", color: "#66666E" }}>
              {description}
            </Typography>
          </Box>
          <Switch
            checked={prefs[key]}
            onChange={(e) => toggle(key, e.target.checked)}
            disabled={saving}
            sx={switchSx}
            inputProps={{ "aria-label": label }}
          />
        </Box>
      ))}
    </SettingsCard>
  );
};

export default EmailNotificationsSettings;
