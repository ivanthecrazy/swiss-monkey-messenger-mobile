import { Box } from "@mui/material";
import { PaymentDashboardContent } from "@regimenthq/messenger-core";
import { openWebPage } from "../services/webPages.ts";

// Admin → Payment Dashboard (ENABLE_APP_ADMIN_PAYMENT_DASHBOARD, admins the dashboard lets in),
// under More's Admin heading: totals, recent failed payments and charges/payouts per position;
// an organization opens its payments sidebar. The dashboard is messenger-core's, shared with the
// web and the desktop; the back bar names the page. The admin pages, receipts and the positions
// CSV open in the browser.
const AdminPaymentDashboard = () => (
  <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: 2 }}>
    <PaymentDashboardContent showTitle={false} onOpenWebPath={(path: string) => { openWebPage(path); }} />
  </Box>
);

export default AdminPaymentDashboard;
