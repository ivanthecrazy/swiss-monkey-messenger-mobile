import { useState } from "react";
import { Box, Typography } from "@mui/material";
import { getTokenStore } from "@regimenthq/shell-auth";
import chevronDownIcon from "../assets/topbar/chevron-down.svg";
import { loadOrganizations, useCurrentOrganization } from "../services/currentOrganization.ts";
import OrganizationPicker from "./OrganizationPicker.tsx";
import { TOP_BAR } from "./topBarColors.ts";

// The current organization at the top bar's left (Figma "Org Switcher") — the phone's
// counterpart of the desktop's top-bar pill. With more than one to choose from it opens
// the picker; with one it only names it. Never for professionals, as on the desktop: the
// organization pages are the office side's.
const OrganizationSwitcher = () => {
  const { current, organizations, hasMore, allOrganizations } = useCurrentOrganization();
  const canSwitch = allOrganizations || hasMore || organizations.length > 1;
  const [pickerOpen, setPickerOpen] = useState(false);
  const isContractor = (getTokenStore().getUser() as { user_type?: string } | null)?.user_type === "contractor";
  if (isContractor || (!current && !canSwitch)) return null;

  const open = () => {
    if (!canSwitch) return;
    loadOrganizations(); // pick up memberships or permissions changed on the web
    setPickerOpen(true);
  };

  return (
    <>
      <Box
        role={canSwitch ? "button" : undefined}
        aria-label={canSwitch ? `Organization: ${current?.name ?? "none"}. Switch organization` : undefined}
        onClick={open}
        sx={{ minWidth: 0, display: "flex", alignItems: "center", gap: 1, cursor: canSwitch ? "pointer" : "default" }}
      >
        {current && (
          <Box
            aria-hidden
            sx={{
              width: 32, height: 32, flexShrink: 0, borderRadius: "8px", backgroundColor: TOP_BAR.orgAvatar,
              color: TOP_BAR.background, display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 14, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.14px",
            }}
          >
            {current.name.trim().charAt(0).toUpperCase()}
          </Box>
        )}
        <Typography noWrap sx={{ minWidth: 0, fontSize: 16, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.16px" }}>
          {current?.name ?? "Choose organization"}
        </Typography>
        {canSwitch && <Box component="img" src={chevronDownIcon} alt="" sx={{ flexShrink: 0 }} />}
      </Box>
      <OrganizationPicker open={pickerOpen} onClose={() => setPickerOpen(false)} />
    </>
  );
};

export default OrganizationSwitcher;
