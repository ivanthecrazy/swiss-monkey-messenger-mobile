import { Box } from "@mui/material";
import { AllPaymentsContent } from "@regimenthq/messenger-core";

// Admin → All Payments (ENABLE_APP_ADMIN_ALL_PAYMENTS, admins only), under More's Admin heading:
// every payment, filtered, each with its history; failed charges can be retried and drafted
// fixed-rate charges voided. The page is messenger-core's, shared with the web and the desktop; the
// back bar names the page. The admin pages and receipts open in the browser.
const AdminAllPayments = ({ onOpenWebPath }: { onOpenWebPath: (path: string) => void }) => (
  <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: 2 }}>
    <AllPaymentsContent showTitle={false} onOpenWebPath={onOpenWebPath} />
  </Box>
);

export default AdminAllPayments;
