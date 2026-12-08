import { Box } from "@mui/material";
import { Browser } from "@capacitor/browser";
import { AdminProfessionalsContent } from "@regimenthq/messenger-core";

// Admin → Professionals (ENABLE_APP_ADMIN_PROFESSIONALS, admins only), under More's Admin heading:
// every professional, with their testimonials, Swiss Monkey Recommended, notes and payouts —
// messenger-core's, shared with the web and the desktop; the back bar names the screen. Messaging a
// professional opens the support chat in Chats (`onOpenChat`); their profile, profile editor and
// admin user page go through `onOpenWebPath` (the app's own pages when it has them, see
// AdminPageStack), note attachments open in the browser.
const AdminProfessionals = ({ onOpenChat, onOpenWebPath }: {
  onOpenChat: (chatId: number) => void; onOpenWebPath: (path: string) => void;
}) => (
  <Box sx={{ flex: 1, minHeight: 0, overflowY: "auto", p: 2 }}>
    <AdminProfessionalsContent
      showTitle={false}
      onOpenChat={onOpenChat}
      onOpenWebPath={onOpenWebPath}
      onOpenUrl={(url: string) => { Browser.open({ url }).catch(() => {}); }}
    />
  </Box>
);

export default AdminProfessionals;
