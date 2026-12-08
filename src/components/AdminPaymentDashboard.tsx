import { Box } from "@mui/material";
import { PaymentDashboardContent } from "@regimenthq/messenger-core";

// Admin → Payment Dashboard (ENABLE_APP_ADMIN_PAYMENT_DASHBOARD, admins the dashboard lets in),
// under More's Admin heading: totals, recent failed payments and charges/payouts per position;
// an organization opens its payments sidebar. The dashboard is messenger-core's, shared with the
// web and the desktop; the back bar names the page. The admin pages, receipts and the positions
// CSV open in the browser.
const AdminPaymentDashboard = ({ onOpenWebPath }: { onOpenWebPath: (path: string) => void }) => (
  <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: 2 }}>
    <PaymentDashboardContent showTitle={false} onOpenWebPath={onOpenWebPath} />
  </Box>
);

export default AdminPaymentDashboard;
