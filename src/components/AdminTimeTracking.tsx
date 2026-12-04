import { Box } from "@mui/material";
import { TimeTrackingDashboardContent } from "@regimenthq/messenger-core";
import { openWebPage } from "../services/webPages.ts";

// Admin → Time Tracking (ENABLE_APP_ADMIN_TIME_TRACKING, admins only), under More's Admin
// heading: time per user and per position, each position's work diary and detailed report.
// The dashboard is messenger-core's, shared with the web and the desktop; the back bar names
// the page. The user, organization and office links open the web pages in the browser.
const AdminTimeTracking = () => (
  <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: 2 }}>
    <TimeTrackingDashboardContent showTitle={false} onOpenWebPath={(path: string) => { openWebPage(path); }} />
  </Box>
);

export default AdminTimeTracking;
