import { useState } from "react";
import { Box, Button, Typography } from "@mui/material";
import { PracticePlaybookScreen } from "@regimenthq/messenger-core";
import { canChooseOrganization, useCurrentOrganization } from "../services/currentOrganization.ts";
import OrganizationPicker from "./OrganizationPicker.tsx";

// The Practice Playbook (ENABLE_APP_PRACTICE_PLAYBOOK): an organization's Practice Locations,
// each office's playbook opening as a page over them. The screen is messenger-core's, shared
// with the desktop and the web's /organizations/:slug/office pages. An office user's is the
// current organization's (a Work card; the back bar's pill switches it); `link` is a playbook
// link's organization and office (a pro's office dashboard, a contract), which wins over it.
// Documents open in the in-app browser. Adding a location is the top bar's "+", which bumps
// `addSignal`.
const PracticePlaybook = ({
  link, addSignal, onOpenUrl,
}: {
  link: { slug: string; officeId: number | null } | null;
  addSignal: number;
  onOpenUrl: (url: string) => void;
}) => {
  const organizations = useCurrentOrganization();
  const { loaded, current } = organizations;
  const [pickerOpen, setPickerOpen] = useState(false);
  const slug = link?.slug ?? current?.slug;

  let body = null;
  if (slug) {
    body = (
      <PracticePlaybookScreen
        slug={slug}
        initialOfficeId={link?.officeId ?? null}
        onOpenUrl={onOpenUrl}
        variant="mobile"
        addSignal={addSignal}
      />
    );
  } else if (loaded && !current && canChooseOrganization(organizations)) {
    // Nothing picked yet (an admin, or a member of several organizations).
    body = (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography sx={{ mb: 2, color: "#45454B" }}>Choose an organization to see its practice playbook.</Typography>
        <Button variant="contained" onClick={() => setPickerOpen(true)}>Choose organization</Button>
      </Box>
    );
  } else if (loaded) {
    body = (
      <Typography sx={{ p: 4, textAlign: "center", color: "#45454B" }}>
        You&rsquo;re not a member of any organization.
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

export default PracticePlaybook;
