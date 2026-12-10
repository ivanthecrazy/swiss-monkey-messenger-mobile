import { useEffect, useState } from "react";
import { Box, Divider, Switch, Typography } from "@mui/material";
import toast from "react-hot-toast";
import { authGet, authPost, errorMessage } from "@regimenthq/shell-auth";

// The web Account Settings' "Manage Email Notifications" switches, over
// GET/POST /api/email_subscription. Each switch saves as it flips. Hidden until
// the preferences load, so a platform that predates the route shows nothing —
// the divider after it included.

type Preferences = { job_notification_subscribed: boolean; message_email_subscribed: boolean };
type Key = keyof Preferences;

const SWITCHES: { key: Key; label: string; description: string }[] = [
  {
    key: "job_notification_subscribed",
    label: "New Job Notifications",
    description: "Receive an email when new jobs are posted.",
  },
  {
    key: "message_email_subscribed",
    label: "New Message Notifications",
    description: "Receive an email when you have unread messages or someone mentions you.",
  },
];

const switchSx = {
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
    <Box>
      <Typography sx={{ fontWeight: 700, fontSize: 15, mb: 1 }}>Email notifications</Typography>
      <Box sx={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {SWITCHES.map(({ key, label, description }) => (
          // A grid, so the description starts where the label does whatever the
          // switch's width, and the switch centres on the label's row.
          <Box
            key={key}
            sx={{ display: "grid", gridTemplateColumns: "auto 1fr", columnGap: "8px", alignItems: "center" }}
          >
            <Switch
              checked={prefs[key]}
              onChange={(e) => toggle(key, e.target.checked)}
              disabled={saving}
              sx={switchSx}
              inputProps={{ "aria-label": label }}
            />
            <Typography sx={{ fontSize: 15, fontWeight: 500, color: "#171718" }}>
              {label}
            </Typography>
            <Typography sx={{ fontSize: 14, color: "#45454B", gridColumn: 2 }}>
              {description}
            </Typography>
          </Box>
        ))}
      </Box>
      <Divider sx={{ my: 3 }} />
    </Box>
  );
};

export default EmailNotificationsSettings;
