import { useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import { OrganizationTeamScreen } from "@regimenthq/messenger-core";
import { canChooseOrganization, useCurrentOrganization } from "../services/currentOrganization.ts";
import OrganizationPicker from "./OrganizationPicker.tsx";

// The current organization's Team Members (ENABLE_APP_ORG_TEAM), a card on the Work tab: the
// members, inviting someone (the top bar's "+", which bumps `inviteSignal`), editing them,
// their permissions, and removing them. The screen is messenger-core's phone layout of the
// desktop's and the web's team page. The organization is the back bar's pill.
const OrganizationTeam = ({ inviteSignal }: { inviteSignal: number }) => {
  const organizations = useCurrentOrganization();
  const { loaded, current } = organizations;
  const [pickerOpen, setPickerOpen] = useState(false);

  let body = null;
  if (current?.permissions.manage_users) {
    body = <OrganizationTeamScreen slug={current.slug} variant="mobile" inviteSignal={inviteSignal} />;
  } else if (loaded && !current && canChooseOrganization(organizations)) {
    // Nothing picked yet (an admin, or a member of several organizations).
    body = (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography sx={{ mb: 2, color: "#45454B" }}>Choose an organization to see its team.</Typography>
        <Button variant="contained" onClick={() => setPickerOpen(true)}>Choose organization</Button>
      </Box>
    );
  } else if (loaded) {
    // Switched to an organization whose team they can't manage (its card goes
    // away with it, but they may still be on the screen).
    body = (
      <Typography sx={{ p: 4, textAlign: "center", color: "#45454B" }}>
        {current
          ? `You don't have access to ${current.name}'s team.`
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

export default OrganizationTeam;
