import { Box } from "@mui/material";
import { Browser } from "@capacitor/browser";
import { AdminManualTimeRequestsContent } from "@regimenthq/messenger-core";
import { openWebPage } from "../services/webPages.ts";

// Admin → Manual Time Requests (ENABLE_APP_ADMIN_MANUAL_TIME_REQUESTS, admins only), under More's
// Admin heading: every organization's requests, filtered, each opening in a sidebar where a pending
// one is approved or declined. The page is messenger-core's, shared with the web and the desktop;
// the back bar names the page. The admin user/organization pages and a request's attachments open
// in the browser.
const AdminManualTimeRequests = () => (
  <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: 2 }}>
    <AdminManualTimeRequestsContent
      showTitle={false}
      onOpenWebPath={(path: string) => { openWebPage(path); }}
      onOpenUrl={(url: string) => { Browser.open({ url }).catch(() => {}); }}
    />
  </Box>
);

export default AdminManualTimeRequests;
