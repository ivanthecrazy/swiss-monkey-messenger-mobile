import { Box } from "@mui/material";
import { ConfirmationRequestsContent } from "@regimenthq/messenger-core";
import { openWebPage } from "../services/webPages.ts";

// Admin → Confirmation Requests (ENABLE_APP_ADMIN_CONFIRMATION_REQUESTS, admins only), under More's
// Admin heading: the hires, rate changes and ends of engagement sent to practice owners for
// approval, filtered; a pending one's email can be resent. The page is messenger-core's, shared with
// the web and the desktop; the back bar names the page. A practice's job management opens in the
// browser.
const AdminConfirmationRequests = () => (
  <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: 2 }}>
    <ConfirmationRequestsContent showTitle={false} onOpenWebPath={(path: string) => { openWebPage(path); }} />
  </Box>
);

export default AdminConfirmationRequests;
