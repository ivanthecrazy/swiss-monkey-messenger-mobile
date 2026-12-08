import { Box } from "@mui/material";
import { Browser } from "@capacitor/browser";
import {
  AdminOrganizationContent, AdminProfessionalEditContent, AdminProfessionalProfileContent, AdminUserContent,
  adminAppPage, adminAppPageEnabled, type AdminAppPage,
} from "@regimenthq/messenger-core";
import { openWebPage } from "../services/webPages.ts";

// The admin pages link to each other by their web paths (a user's page, a professional's profile or
// editor, an organization). The ones the app has (core's adminAppPage) open over everything here,
// stacked — each back pops one — when the platform has them on (/api/config); everything else opens
// in the browser.

export const ADMIN_PAGE_TITLES: Record<AdminAppPage["page"], string> = {
  user: "User",
  professionalEdit: "Edit Profile",
  professionalProfile: "Profile",
  organization: "Organization",
};

// The admin pages' onOpenWebPath: `push` the app's page when it has it on, the browser otherwise.
export const openAdminWebPath = (
  path: string, config: Record<string, unknown> | null, push: (target: AdminAppPage) => void,
) => {
  const target = adminAppPage(path);
  if (target && adminAppPageEnabled(target, config)) push(target);
  else openWebPage(path);
};

// The top page of the stack. Keyed by the caller, so a page pushed over another starts fresh.
const AdminPageStack = ({ target, onBack, onOpenWebPath }: {
  target: AdminAppPage;
  onBack: () => void;
  onOpenWebPath: (path: string) => void;
}) => {
  const onOpenUrl = (url: string) => { Browser.open({ url }).catch(() => {}); };
  let page;
  switch (target.page) {
    case "user":
      page = (
        <AdminUserContent
          userId={target.id}
          initialOrganization={target.organizationId ?? null}
          showTitle={false}
          onBack={onBack}
          onOpenWebPath={onOpenWebPath}
          onOpenUrl={onOpenUrl}
        />
      );
      break;
    case "professionalEdit":
      page = <AdminProfessionalEditContent userId={target.id} showTitle={false} onBack={onBack} />;
      break;
    case "professionalProfile":
      page = <AdminProfessionalProfileContent userId={target.id} onBack={onBack} onOpenWebPath={onOpenWebPath} />;
      break;
    case "organization":
    default:
      page = (
        <AdminOrganizationContent
          organizationId={target.id}
          showTitle={false}
          onBack={onBack}
          onOpenWebPath={onOpenWebPath}
          onOpenUrl={onOpenUrl}
        />
      );
  }
  // The profile's section tabs follow this panel's scroll.
  return <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: 2 }}>{page}</Box>;
};

export default AdminPageStack;
