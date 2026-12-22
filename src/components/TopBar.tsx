import { ReactNode, useEffect } from "react";
import { Box, ButtonBase, Typography } from "@mui/material";
import { Capacitor } from "@capacitor/core";
import { StatusBar, Style } from "@capacitor/status-bar";
import backIcon from "../assets/topbar/back.svg";
import bellIcon from "../assets/topbar/bell.svg";
import plusIcon from "../assets/topbar/plus.svg";
import OrganizationSwitcher from "./OrganizationSwitcher.tsx";
import { TOP_BAR } from "./topBarColors.ts";

// The app's top bar (Figma "Top Bar", dark theme). Two kinds:
// - root: a bottom-nav screen. The Alerts bell and the account avatar on the right
//   (`headerActions`), and the large screen title below; `org` puts the organization
//   switcher on the left, for the screens that show the current organization (Home, Work,
//   Billing) — Chats, Admin and the rest are organization-agnostic.
// - pushed: a screen opened from another. Back chevron, centered title, and an optional
//   action on the right; `org` adds the organization switcher row above it, for the
//   organization pages (Billing, Team, …).
// The right-hand action is off unless the desktop has the same control.
//
// It also paints behind the status bar: it takes the top safe-area inset itself, so the
// page around it must not.

const SAFE_TOP = "var(--safe-area-inset-top, env(safe-area-inset-top))";

// Light status-bar text while any top bar is on screen (they're all dark), dark text
// again once none is (Login, Signup and Onboarding are white).
let mounted = 0;
const setStatusBarStyle = (style: Style) => {
  if (!Capacitor.isNativePlatform()) return;
  StatusBar.setStyle({ style }).catch(() => {});
};
// Exported for screens that draw their own dark header (the chat room's is core's).
export const useLightStatusBar = () => {
  useEffect(() => {
    mounted += 1;
    if (mounted === 1) setStatusBarStyle(Style.Dark);
    return () => {
      mounted -= 1;
      if (mounted === 0) setStatusBarStyle(Style.Light);
    };
  }, []);
};

export type TopBarAction = {
  label: string;
  onClick: () => void;
  // Defaults to the plus.
  icon?: ReactNode;
};

type Props = {
  title?: string;
  org?: boolean;
  action?: TopBarAction;
} & (
  | { variant: "root"; headerActions?: ReactNode }
  | { variant: "pushed"; onBack: () => void }
);

const ActionButton = ({ action }: { action: TopBarAction }) => (
  <ButtonBase
    onClick={action.onClick}
    aria-label={action.label}
    sx={{
      width: 40, height: 40, flexShrink: 0, borderRadius: "999px", backgroundColor: "#FFFFFF", color: "#242427",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}
  >
    {action.icon ?? <Box component="img" src={plusIcon} alt="" sx={{ width: 20, height: 20 }} />}
  </ButtonBase>
);

const TopBar = (props: Props) => {
  useLightStatusBar();
  const { title, org, action } = props;
  const orgRow = props.variant === "root" || org;

  return (
    <Box
      component="header"
      sx={{
        position: "relative",
        flexShrink: 0,
        overflow: "hidden",
        pt: SAFE_TOP,
        backgroundColor: TOP_BAR.background,
        borderBottom: `1px solid ${TOP_BAR.border}`,
        color: TOP_BAR.text,
        fontFamily: "'Lato', sans-serif",
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: "absolute", right: -50, bottom: -81, width: 220, height: 120,
          backgroundColor: TOP_BAR.glow, filter: "blur(35px)", opacity: 0.22, pointerEvents: "none",
        }}
      />

      {orgRow && (
        <Box
          sx={{
            position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between",
            gap: 1, px: 2, py: 1, minHeight: 32,
          }}
        >
          {org && <OrganizationSwitcher />}
          {props.variant === "root" && props.headerActions && (
            // ml auto: a pro has no switcher, and the actions still sit on the right.
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexShrink: 0, ml: "auto" }}>{props.headerActions}</Box>
          )}
        </Box>
      )}

      {props.variant === "pushed" && (
        <Box sx={{ position: "relative", display: "flex", alignItems: "center", px: 1, py: 0.5 }}>
          <ButtonBase
            onClick={props.onBack}
            aria-label="Back"
            sx={{ width: 48, height: 48, flexShrink: 0, borderRadius: "999px" }}
          >
            <Box component="img" src={backIcon} alt="" sx={{ width: 24, height: 24 }} />
          </ButtonBase>
          <Typography
            component="h1"
            noWrap
            sx={{ flex: 1, minWidth: 0, textAlign: "center", fontSize: 18, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.18px" }}
          >
            {title}
          </Typography>
          {/* Always there, so the title stays centered. */}
          <Box sx={{ width: 48, height: 48, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {action && <ActionButton action={action} />}
          </Box>
        </Box>
      )}

      {props.variant === "root" && (
        <Box sx={{ position: "relative", display: "flex", alignItems: "center", gap: 1, px: 2, pt: 0.5, pb: 1.5 }}>
          <Typography
            component="h1"
            sx={{ flex: 1, minWidth: 0, fontSize: 24, fontWeight: 600, lineHeight: 1.1, letterSpacing: "-0.48px" }}
          >
            {title}
          </Typography>
          {action && <ActionButton action={action} />}
        </Box>
      )}
    </Box>
  );
};

// The root bar's Alerts bell, with the unread count.
export const AlertsButton = ({ unread, onClick }: { unread: number; onClick: () => void }) => (
  <ButtonBase
    onClick={onClick}
    aria-label={unread > 0 ? `Alerts, ${unread} unread` : "Alerts"}
    sx={{ position: "relative", width: 40, height: 40, borderRadius: "20px" }}
  >
    <Box
      component="img"
      src={bellIcon}
      alt=""
      sx={{ position: "absolute", left: "27.5%", top: "25%" }}
    />
    {unread > 0 && (
      <Box
        sx={{
          position: "absolute", left: 22, top: 4, px: "5px", py: "1px", borderRadius: "999px",
          backgroundColor: TOP_BAR.badge, border: `2px solid ${TOP_BAR.background}`,
          color: TOP_BAR.background, fontSize: 12, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.12px",
        }}
      >
        {unread > 99 ? "99+" : unread}
      </Box>
    )}
  </ButtonBase>
);

export default TopBar;
