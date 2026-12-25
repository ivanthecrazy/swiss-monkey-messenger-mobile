import { useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import { OrganizationHomeScreen } from "@regimenthq/messenger-core";
import { canChooseOrganization, useCurrentOrganization } from "../services/currentOrganization.ts";
import OrganizationPicker from "./OrganizationPicker.tsx";

// An office user's Home (ENABLE_APP_DASHBOARD): the current organization's dashboard. The
// organization is switched from the top bar.
const OrganizationHome = ({
  onOpenUrl, onOpenWebPath, onOpenReports,
}: {
  onOpenUrl: (url: string) => void;
  onOpenWebPath: (path: string) => void;
  onOpenReports?: () => void;
}) => {
  const organizations = useCurrentOrganization();
  const { loaded, current } = organizations;
  const [pickerOpen, setPickerOpen] = useState(false);

  let body = null;
  if (current) {
    body = (
      <OrganizationHomeScreen
        organization={current}
        onOpenUrl={onOpenUrl}
        onOpenWebPath={onOpenWebPath}
        onOpenReports={onOpenReports}
      />
    );
  } else if (loaded && !current && canChooseOrganization(organizations)) {
    // Nothing picked yet (an admin, or a member of several organizations).
    body = (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography sx={{ mb: 2, color: "#45454B" }}>Choose an organization to see its dashboard.</Typography>
        <Button variant="contained" onClick={() => setPickerOpen(true)}>Choose organization</Button>
      </Box>
    );
  } else if (loaded) {
    body = <Typography sx={{ p: 4, textAlign: "center", color: "#45454B" }}>You&apos;re not a member of any organization.</Typography>;
  }

  return (
    <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
      {body}
      <OrganizationPicker open={pickerOpen} onClose={() => setPickerOpen(false)} />
    </Box>
  );
};

export default OrganizationHome;
