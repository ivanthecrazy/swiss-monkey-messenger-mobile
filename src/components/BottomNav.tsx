import { Box, ButtonBase, Typography } from "@mui/material";
import homeIcon from "../assets/nav/home.svg";
import homeActiveIcon from "../assets/nav/home-active.svg";
import chatsIcon from "../assets/nav/chats.svg";
import chatsActiveIcon from "../assets/nav/chats-active.svg";
import workIcon from "../assets/nav/work.svg";
import workActiveIcon from "../assets/nav/work-active.svg";
import billingIcon from "../assets/nav/billing.svg";
import billingActiveIcon from "../assets/nav/billing-active.svg";
import adminIcon from "../assets/nav/admin.svg";
import adminActiveIcon from "../assets/nav/admin-active.svg";

// Every screen at the list level. Home, Chats, Work, Billing (an office user's) or Payments
// (a pro's) and Admin (Swiss Monkey admins') have their own bar buttons; Alerts is the top
// bar's bell (no bar button is highlighted on it). The pages under Work and Admin keep their
// parent's button highlighted.
export type MessengerTab =
  "home" | "chats" | "alerts" | "work" | "admin" | "files" | "time" | "reports" | "payments" | "compliance" | "billing" | "team"
  | "contracts" | "timesheets" | "orgReports" | "opsAssistant" | "adminDashboard" | "adminTimeTracking" | "adminPaymentDashboard"
  | "adminAllPayments" | "adminPositions" | "adminManualTimeRequests" | "adminConfirmationRequests" | "adminOrganizations"
  | "adminProfessionals" | "adminUsers" | "playbook";

export type BarTab = "home" | "chats" | "work" | "billing" | "payments" | "admin";

export const WORK_TABS: MessengerTab[] = [
  "work", "files", "time", "reports", "compliance", "contracts", "timesheets", "orgReports", "team", "playbook",
];
export const ADMIN_TABS: MessengerTab[] = ["admin", "opsAssistant", "adminDashboard", "adminTimeTracking", "adminPaymentDashboard",
  "adminAllPayments", "adminPositions", "adminManualTimeRequests", "adminConfirmationRequests", "adminOrganizations",
  "adminProfessionals", "adminUsers"];

// The bar button a screen belongs to (none for Alerts).
export const barTabFor = (tab: MessengerTab): BarTab | null => {
  if (WORK_TABS.includes(tab)) return "work";
  if (ADMIN_TABS.includes(tab)) return "admin";
  if (tab === "alerts") return null;
  return tab as BarTab;
};

const ITEMS: Record<BarTab, { label: string; icon: string; activeIcon: string }> = {
  home: { label: "Home", icon: homeIcon, activeIcon: homeActiveIcon },
  chats: { label: "Chats", icon: chatsIcon, activeIcon: chatsActiveIcon },
  work: { label: "Work", icon: workIcon, activeIcon: workActiveIcon },
  billing: { label: "Billing", icon: billingIcon, activeIcon: billingActiveIcon },
  payments: { label: "Payments", icon: billingIcon, activeIcon: billingActiveIcon },
  admin: { label: "Admin", icon: adminIcon, activeIcon: adminActiveIcon },
};

const ORDER: BarTab[] = ["home", "chats", "work", "billing", "payments", "admin"];

// Mobile primary navigation (Figma "Bottom Tab Bar") — the phone analog of the desktop
// LeftRail. Sits at the bottom of the list level and takes the bottom safe-area inset itself,
// so its colour runs under the home indicator; the parent hides it while a conversation is
// open. `tabs` are the buttons this user gets; Chats carries the unread-chats badge.
const BottomNav = ({
  tab, tabs, onChange, chatsUnread = 0,
}: {
  tab: MessengerTab;
  tabs: BarTab[];
  onChange: (t: BarTab) => void;
  chatsUnread?: number;
}) => {
  const activeTab = barTabFor(tab);
  return (
    <Box
      component="nav"
      sx={{
        flexShrink: 0,
        display: "flex",
        justifyContent: "center",
        px: 1,
        pt: 1,
        pb: "calc(2px + var(--safe-area-inset-bottom, env(safe-area-inset-bottom)))",
        borderTop: "1px solid #EBEBF1",
        backgroundColor: "#FAFAFF",
        fontFamily: "'Lato', sans-serif",
      }}
    >
      {ORDER.filter((key) => tabs.includes(key)).map((key) => {
        const { label, icon, activeIcon } = ITEMS[key];
        const active = key === activeTab;
        const badge = key === "chats" && chatsUnread > 0 ? chatsUnread : 0;
        return (
          <ButtonBase
            key={key}
            onClick={() => onChange(key)}
            aria-current={active ? "page" : undefined}
            aria-label={badge ? `${label}, ${badge} unread` : label}
            sx={{
              flex: 1, minWidth: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: "2px", py: 0.5,
              borderRadius: "14px",
            }}
          >
            <Box sx={{ position: "relative", width: 56, height: 28, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Box component="img" src={active ? activeIcon : icon} alt="" sx={{ width: 24, height: 24 }} />
              {badge > 0 && (
                <Box
                  sx={{
                    position: "absolute", left: 32, top: -2, px: "5px", py: "1px", borderRadius: "999px",
                    backgroundColor: "#5E00FF", border: "2px solid #FAFAFF", color: "#FFFFFF",
                    fontSize: 12, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.12px",
                  }}
                >
                  {badge > 99 ? "99+" : badge}
                </Box>
              )}
            </Box>
            <Typography
              noWrap
              sx={{
                fontSize: 12, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.12px",
                color: active ? "#3A0099" : "#66666E",
              }}
            >
              {label}
            </Typography>
          </ButtonBase>
        );
      })}
    </Box>
  );
};

export default BottomNav;
