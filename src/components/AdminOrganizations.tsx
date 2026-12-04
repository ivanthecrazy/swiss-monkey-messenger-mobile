import { useState } from "react";
import { Box } from "@mui/material";
import { Browser } from "@capacitor/browser";
import { AdminOrganizationContent, AdminOrganizationsContent } from "@regimenthq/messenger-core";
import { openWebPage } from "../services/webPages.ts";

// Admin → Organizations (ENABLE_APP_ADMIN_ORGANIZATIONS, admins only), under More's Admin heading:
// every practice, and in place of the list one organization's page (its Back returns to the list)
// with its subscription, settings, owners, users and offices. Both are messenger-core's, shared with
// the web and the desktop; the back bar names the screen. Messaging an owner opens the support chat
// in Chats (`onOpenChat`); the admin user pages, receipts, Stripe and note attachments open in the
// browser.
const AdminOrganizations = ({ onOpenChat }: { onOpenChat: (chatId: number) => void }) => {
  const [organizationId, setOrganizationId] = useState<number | null>(null);
  const onOpenWebPath = (path: string) => { openWebPage(path); };
  const onOpenUrl = (url: string) => { Browser.open({ url }).catch(() => {}); };

  return (
    <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: 2 }}>
      {organizationId ? (
        <AdminOrganizationContent
          key={organizationId}
          organizationId={organizationId}
          showTitle={false}
          onBack={() => setOrganizationId(null)}
          onOpenWebPath={onOpenWebPath}
          onOpenUrl={onOpenUrl}
        />
      ) : (
        <AdminOrganizationsContent
          showTitle={false}
          onOpenOrganization={setOrganizationId}
          onOpenChat={onOpenChat}
          onOpenWebPath={onOpenWebPath}
          onOpenUrl={onOpenUrl}
        />
      )}
    </Box>
  );
};

export default AdminOrganizations;
