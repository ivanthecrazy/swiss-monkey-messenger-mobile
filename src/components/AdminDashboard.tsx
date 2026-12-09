import { Box } from "@mui/material";
import { AdminDashboardContent } from "@regimenthq/messenger-core";

// Admin → Dashboard (ENABLE_APP_ADMIN_DASHBOARD, admins only), a card on the Admin tab: the
// platform's current status, billing, signups, talent and statistics. The dashboard is
// messenger-core's, shared with the web and the desktop. No XLS downloads here: a web view
// can't save a file.
const AdminDashboard = () => (
  <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: 2 }}>
    <AdminDashboardContent />
  </Box>
);

export default AdminDashboard;
