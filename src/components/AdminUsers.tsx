import { Box } from "@mui/material";
import { AdminUsersContent } from "@regimenthq/messenger-core";

// Admin → Users (ENABLE_APP_ADMIN_USERS, admins only), under More's Admin heading: every account —
// messenger-core's, shared with the web and the desktop; the back bar names the screen. Messaging a
// user opens the support chat in Chats (`onOpenChat`); a user's page goes through `onOpenWebPath`
// (AdminPageStack). "Become user" is web-only.
const AdminUsers = ({ onOpenChat, onOpenWebPath }: {
  onOpenChat: (chatId: number) => void; onOpenWebPath: (path: string) => void;
}) => (
  <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: 2 }}>
    <AdminUsersContent showTitle={false} onOpenChat={onOpenChat} onOpenWebPath={onOpenWebPath} />
  </Box>
);

export default AdminUsers;
