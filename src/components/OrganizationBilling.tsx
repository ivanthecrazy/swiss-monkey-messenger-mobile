import { useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import { OrganizationBillingScreen } from "@regimenthq/messenger-core";
import { canChooseOrganization, useCurrentOrganization } from "../services/currentOrganization.ts";
import OrganizationPicker from "./OrganizationPicker.tsx";

// The current organization's Billing & Payments (ENABLE_APP_ORG_BILLING), its own bottom-bar tab.
// The screen is messenger-core's, shared with the desktop and the web's billing page; the
// phone gets its own layout (variant "mobile", Figma "Mobile V2" B1–B7). The top bar's "?"
// bumps howItWorksSignal, which opens "How billing & payments work".
// The Stripe Billing Portal opens in the in-app browser; its last page says to come
// back, and the screen reloads when it closes (refreshSignal) or the app regains focus.
// Receipts stay on the web and open there signed in; a pending row's timer icon opens the
// app's Timesheets (onOpenTimesheets) while they're on, the web page otherwise.
const OrganizationBilling = ({
  onOpenUrl, onOpenWebPath, onOpenTimesheets, refreshSignal, howItWorksSignal, onSaveFile,
}: {
  onOpenUrl: (url: string) => void;
  onOpenWebPath: (path: string) => void;
  onOpenTimesheets?: (target: { slug: string; startDate: string; userId: number | string }) => void;
  refreshSignal?: unknown;
  howItWorksSignal?: number;
  // Saves a receipt's PDF to the phone (native only).
  onSaveFile?: (file: { name: string; blob: Blob }) => Promise<string>;
}) => {
  const organizations = useCurrentOrganization();
  const { loaded, current } = organizations;
  const [pickerOpen, setPickerOpen] = useState(false);

  let body = null;
  if (current?.permissions.view_billing) {
    body = (
      <OrganizationBillingScreen
        slug={current.slug}
        onOpenUrl={onOpenUrl}
        onOpenWebPath={onOpenWebPath}
        onOpenTimesheets={onOpenTimesheets}
        refreshSignal={refreshSignal}
        variant="mobile"
        howItWorksSignal={howItWorksSignal}
        onSaveFile={onSaveFile}
      />
    );
  } else if (loaded && !current && canChooseOrganization(organizations)) {
    // Nothing picked yet (an admin, or a member of several organizations).
    body = (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography sx={{ mb: 2, color: "#45454B" }}>Choose an organization to see its billing.</Typography>
        <Button variant="contained" onClick={() => setPickerOpen(true)}>Choose organization</Button>
      </Box>
    );
  } else if (loaded) {
    // Switched to an organization whose billing they can't see (its tab goes
    // away with it, but they may still be on the screen).
    body = (
      <Typography sx={{ p: 4, textAlign: "center", color: "#45454B" }}>
        {current
          ? `You don't have access to ${current.name}'s billing.`
          : "You're not a member of any organization."}
      </Typography>
    );
  }

  return (
    <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
      {body}
      <OrganizationPicker open={pickerOpen} onClose={() => setPickerOpen(false)} />
    </Box>
  );
};

export default OrganizationBilling;
